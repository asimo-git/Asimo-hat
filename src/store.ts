import { create } from "zustand";
import type { Mode, Player, Word } from "./types";
import { DICTIONARIES } from "./data";
import { getTurn } from "./utils";

interface GameStore {
    screen: "setup" | "game" | "results";
    players: Player[];
    mode: Mode;
    teamsCount: number;
    dictionaryIds: string[];
    wordsCount: number;
    turnSeconds: number;
    turn: number;
    scores: Record<string, number>;

    words: Word[];
    currentWord: string | null;
    isLoading: boolean;

    timeLeft: number;
    isRunning: boolean;

    startTurn: () => void;
    pauseTurn: () => void;
    tick: () => void;

    addPlayer: (name: string) => void;
    removePlayer: (name: string) => void;

    setMode: (mode: Mode) => void;
    setTeamsCount: (count: number) => void;
    setPlayerTeam: (name: string, team: number) => void;
    shuffleTeams: () => void;

    toggleDictionary: (id: string) => void;
    setWordsCount: (count: number) => void;
    setTurnSeconds: (seconds: number) => void;

    startGame: () => void;
    exitGame: () => void;
    showNextWord: () => void;
    guessWord: () => void;
    skipWord: () => void;
}

// номер самой малочисленной команды
function smallestTeam(players: Player[], teamsCount: number): number {
    const sizes = Array.from(
        { length: teamsCount },
        (_, team) => players.filter((p) => p.team === team).length,
    );
    return sizes.indexOf(Math.min(...sizes));
}

export const useGame = create<GameStore>((set, get) => ({
    screen: "setup",
    players: [],
    mode: "teams",
    teamsCount: 2,
    dictionaryIds: ["general"],
    wordsCount: 40,
    turnSeconds: 45,
    turn: 0,
    scores: {},

    words: [],
    currentWord: null,
    isLoading: false,

    timeLeft: 0,
    isRunning: false,

    addPlayer: (name) =>
        set((s) => {
            const trimmed = name.trim();
            const isDuplicate = s.players.some(
                (p) => p.name.toLowerCase() === trimmed.toLowerCase(),
            );
            if (!trimmed || isDuplicate) return s;

            const team = smallestTeam(s.players, s.teamsCount);
            return { players: [...s.players, { name: trimmed, team }] };
        }),

    removePlayer: (name) =>
        set((s) => ({ players: s.players.filter((p) => p.name !== name) })),

    setMode: (mode) => set({ mode }),

    setTeamsCount: (count) =>
        set((s) => {
            // игроки удалённых команд переезжают в самые малочисленные
            let placed = s.players.filter((p) => p.team < count);
            const players = s.players.map((p) => {
                if (p.team < count) return p;
                const moved = { ...p, team: smallestTeam(placed, count) };
                placed = [...placed, moved];
                return moved;
            });
            return { teamsCount: count, players };
        }),

    setPlayerTeam: (name, team) =>
        set((s) => ({
            players: s.players.map((p) =>
                p.name === name ? { ...p, team } : p,
            ),
        })),

    shuffleTeams: () =>
        set((s) => {
            const teamsCount = Math.floor(s.players.length / 2);
            const teamByName = new Map(
                shuffle(s.players).map((p, i) => [
                    p.name,
                    Math.min(Math.floor(i / 2), teamsCount - 1),
                ]),
            );

            return {
                teamsCount,
                players: s.players.map((p) => ({
                    ...p,
                    team: teamByName.get(p.name) ?? 0,
                })),
            };
        }),

    toggleDictionary: (id) =>
        set((s) => {
            const isSelected = s.dictionaryIds.includes(id);

            // последний выбранный словарь снять нельзя
            if (isSelected && s.dictionaryIds.length === 1) return s;

            return {
                dictionaryIds: isSelected
                    ? s.dictionaryIds.filter((d) => d !== id)
                    : [...s.dictionaryIds, id],
            };
        }),

    setWordsCount: (wordsCount) => set({ wordsCount }),

    setTurnSeconds: (turnSeconds) => set({ turnSeconds }),

    startGame: async () => {
        const { dictionaryIds, wordsCount, turnSeconds } = get();
        set({ isLoading: true });

        const selected = DICTIONARIES.filter((d) =>
            dictionaryIds.includes(d.id),
        );
        const lists = await Promise.all(selected.map((d) => d.load()));

        console.log(
            "Loaded dictionaries:",
            selected.map((d) => d.id),
        );
        console.log(
            "Loaded dictionaries:",
            lists.map((d) => d.length),
        );

        // слова могут повторяться между словарями
        const unique = [...new Set(lists.flat())];
        const words = pickRandom(unique, wordsCount).map((text) => ({
            text,
            guessed: false,
        }));

        set({
            words,
            currentWord: null,
            isLoading: false,
            screen: "game",
            timeLeft: turnSeconds,
            isRunning: false,
            turn: 0,
            scores: {},
        });
    },

    exitGame: () =>
        set({
            screen: "setup",
            words: [],
            currentWord: null,
            isRunning: false,
            turn: 0,
            scores: {},
        }),

    showNextWord: () =>
        set((s) => {
            const left = s.words.filter((w) => !w.guessed);
            if (left.length === 0) return { currentWord: null };

            // стараемся не показывать подряд одно и то же
            const options =
                left.length > 1
                    ? left.filter((w) => w.text !== s.currentWord)
                    : left;
            const next = options[Math.floor(Math.random() * options.length)];
            return { currentWord: next.text };
        }),

    guessWord: () => {
        const { players, mode, turn, words, currentWord } = get();
        const { explainer, guesser, team } = getTurn(players, mode, turn);

        // кому идёт очко
        const winners =
            mode === "teams"
                ? [`Команда ${(team ?? 0) + 1}`]
                : mode === "circle" && guesser
                  ? [explainer, guesser]
                  : [explainer];

        const scores = { ...get().scores };
        winners.forEach((name) => {
            scores[name] = (scores[name] ?? 0) + 1;
        });

        const newWords = words.map((w) =>
            w.text === currentWord ? { ...w, guessed: true } : w,
        );

        // шляпа опустела: показываем итоги
        if (newWords.every((w) => w.guessed)) {
            set({
                words: newWords,
                scores,
                currentWord: null,
                isRunning: false,
                screen: "results",
            });
            return;
        }

        set({ words: newWords, scores });
        get().showNextWord();
    },

    skipWord: () => get().showNextWord(),

    // начать ход: сбросить таймер, запустить и показать слово
    startTurn: () => {
        const { timeLeft, turnSeconds } = get();
        set({
            timeLeft: timeLeft > 0 ? timeLeft : turnSeconds,
            isRunning: true,
        });
        get().showNextWord();
    },

    // пауза: останавливаем таймер и прячем слово
    pauseTurn: () => set({ isRunning: false, currentWord: null }),

    // вызывается раз в секунду, пока isRunning
    tick: () =>
        set((s) => {
            const timeLeft = s.timeLeft - 1;
            if (timeLeft > 0) return { timeLeft };
            // время вышло
            return {
                timeLeft: 0,
                isRunning: false,
                currentWord: null,
                turn: s.turn + 1,
            };
        }),
}));

function shuffle<T>(items: T[]): T[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

export function pickRandom<T>(items: T[], count: number): T[] {
    const pool = [...items];
    const n = Math.min(count, pool.length);

    for (let i = 0; i < n; i++) {
        const j = i + Math.floor(Math.random() * (pool.length - i));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, n);
}
