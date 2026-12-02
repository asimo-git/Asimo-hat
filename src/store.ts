import { create } from "zustand";
import type { Mode, Player, Word } from "./types";
import { DICTIONARIES } from "./data";
import { getTurn } from "./utils/utils";
import { playSound, unlockSounds } from "./utils/sounds";
import { createThrottledStorage, flushStorage } from "./utils/throttledStorage";
import { persist } from "zustand/middleware";

export const MIN_PLAYERS_FOR_TEAMS = 4;
export const TEAM_NAMES = [
    "Пушистые тапки",
    "Ленивые ниндзя",
    "Грозные котики",
    "Летучие пельмени",
    "Хитрые бегемоты",
    "Сонные совы",
    "Дикие огурцы",
    "Танцующие пингвины",
    "Бешеные кабачки",
    "Весёлые зомби",
    "Крепкие орешки",
    "Космические хомяки",
    "Мудрые бобры",
    "Голодные драконы",
    "Тайные агенты",
    "Рыжие тараканы",
    "Дружные вафли",
    "Великие комбинаторы",
    "Бравые лягушки",
    "Мохнатые шмели",
];

interface GameStore {
    screen: "setup" | "game" | "review" | "results";

    // настройки
    players: Player[];
    mode: Mode;
    teamsCount: number;
    dictionaryIds: string[];
    wordsCount: number;
    turnSeconds: number;

    // игра
    words: Word[];
    roundWords: Word[];
    currentWord: string | null;
    timeLeft: number;
    turn: number;
    scores: Record<string, number>;
    isRunning: boolean;
    isLoading: boolean;
    round: number;
    teamNames: string[];
    renameTeam: (team: number, name: string) => void;
    nextRound: () => void;

    addPlayer: (name: string) => void;
    removePlayer: (name: string) => void;

    setMode: (mode: Mode) => void;
    setTeamsCount: (count: number) => void;
    setPlayerTeam: (name: string, team: number) => void;
    shuffleTeams: () => void;

    toggleDictionary: (id: string) => void;
    setWordsCount: (count: number) => void;
    setTurnSeconds: (seconds: number) => void;

    startGame: () => Promise<void>;
    loadGame: () => void;
    exitGame: () => void;

    startTurn: () => void;
    pauseTurn: () => void;
    tick: () => void;
    showNextWord: () => void;
    guessWord: () => void;
    skipWord: () => void;
    toggleRoundWord: (text: string) => void;
    finishRound: () => void;
}

// игровые данные в «чистом» состоянии
const emptyGame = {
    words: [],
    roundWords: [],
    currentWord: null,
    timeLeft: 0,
    turn: 0,
    round: 0,
    scores: {},
    isRunning: false,
};

export const useGame = create<GameStore>()(
    persist(
        (set, get) => ({
            screen: "setup",

            players: [],
            mode: "single",
            teamsCount: 2,
            dictionaryIds: ["easy"],
            wordsCount: 40,
            turnSeconds: 45,
            teamNames: resizeTeamNames([], 2),

            ...emptyGame,
            isLoading: false,

            // ---------- Игроки и команды ----------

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
                set((s) => {
                    const players = s.players.filter((p) => p.name !== name);
                    // команды возможны только от 4 игроков
                    const mode =
                        players.length < MIN_PLAYERS_FOR_TEAMS &&
                        s.mode === "teams"
                            ? "single"
                            : s.mode;
                    return { players, mode };
                }),

            setMode: (mode) => set({ mode }),

            setTeamsCount: (count) =>
                set((s) => {
                    // игроки удалённых команд переезжают в самые малочисленные
                    let placed = s.players.filter((p) => p.team < count);
                    const players = s.players.map((p) => {
                        if (p.team < count) return p;
                        const moved = {
                            ...p,
                            team: smallestTeam(placed, count),
                        };
                        placed = [...placed, moved];
                        return moved;
                    });
                    return {
                        teamsCount: count,
                        teamNames: resizeTeamNames(s.teamNames, count),
                        players,
                    };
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
                        teamNames: resizeTeamNames(s.teamNames, teamsCount),
                        players: s.players.map((p) => ({
                            ...p,
                            team: teamByName.get(p.name) ?? 0,
                        })),
                    };
                }),

            renameTeam: (team, name) =>
                set((s) => {
                    const trimmed = name.trim();
                    const isDuplicate = s.teamNames.some(
                        (n, i) =>
                            i !== team &&
                            n.toLowerCase() === trimmed.toLowerCase(),
                    );

                    // пустые названия и повторы игнорируем
                    if (!trimmed || isDuplicate) return s;

                    return {
                        teamNames: s.teamNames.map((n, i) =>
                            i === team ? trimmed : n,
                        ),
                    };
                }),

            // ---------- Настройки ----------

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

            // ---------- Старт, выход, загрузка ----------

            startGame: async () => {
                const { dictionaryIds, wordsCount, turnSeconds } = get();
                set({ isLoading: true });

                const selected = DICTIONARIES.filter((d) =>
                    dictionaryIds.includes(d.id),
                );
                const lists = await Promise.all(selected.map((d) => d.load()));

                // слова могут повторяться между словарями
                const unique = [...new Set(lists.flat())];
                const words = pickRandom(unique, wordsCount).map((text) => ({
                    text,
                    guessed: false,
                }));

                set({
                    ...emptyGame,
                    words,
                    timeLeft: turnSeconds,
                    isLoading: false,
                    screen: "game",
                });
            },

            // вернуться к сохранённой игре (она уже на паузе)
            loadGame: () => set({ screen: "game", isRunning: false }),

            exitGame: () => {
                // итоги просмотрены: игра закончена, чистим игровые данные
                if (get().screen === "results") {
                    set({ ...emptyGame, screen: "setup" });
                    return;
                }
                // игра не закончена: ставим на паузу и сохраняем всё как есть
                set({ screen: "setup", isRunning: false });
            },

            // ---------- Ход ----------

            // начать или продолжить ход; время сбрасывается в finishRound
            startTurn: () => {
                const { timeLeft, turnSeconds, currentWord } = get();

                unlockSounds();
                // сигнал только в начале хода, не после паузы
                if (timeLeft === turnSeconds) playSound("start");

                set({ isRunning: true });
                if (currentWord === null) get().showNextWord();
            },

            // пауза: слово остаётся, просто не показывается
            pauseTurn: () => set({ isRunning: false }),

            tick: () => {
                const timeLeft = get().timeLeft - 1;

                if (timeLeft === 5) playSound("warning");

                if (timeLeft > 0) {
                    set({ timeLeft });
                    return;
                }

                // время вышло: последнее слово остаётся в currentWord
                playSound("end");
                set({ timeLeft: 0, isRunning: false, screen: "review" });
            },

            // случайное неугаданное слово, записывается в слова раунда
            showNextWord: () =>
                set((s) => {
                    const left = s.words.filter((w) => !w.guessed);
                    if (left.length === 0) return { currentWord: null };

                    // стараемся не показывать подряд одно и то же
                    const options =
                        left.length > 1
                            ? left.filter((w) => w.text !== s.currentWord)
                            : left;
                    const next =
                        options[Math.floor(Math.random() * options.length)];

                    // пропущенное слово может выпасть снова, дубль в списке не нужен
                    const isInRound = s.roundWords.some(
                        (w) => w.text === next.text,
                    );
                    return {
                        currentWord: next.text,
                        roundWords: isInRound
                            ? s.roundWords
                            : [
                                  ...s.roundWords,
                                  { text: next.text, guessed: false },
                              ],
                    };
                }),

            guessWord: () => {
                const { currentWord } = get();
                const mark = (w: Word): Word =>
                    w.text === currentWord ? { ...w, guessed: true } : w;

                set((s) => ({
                    words: s.words.map(mark),
                    roundWords: s.roundWords.map(mark),
                }));

                // шляпа опустела: раунд закончен досрочно
                if (get().words.every((w) => w.guessed)) {
                    playSound("end");
                    set({
                        isRunning: false,
                        currentWord: null,
                        screen: "review",
                    });
                    return;
                }
                get().showNextWord();
            },

            skipWord: () => {
                playSound("skip");
                get().showNextWord();
            },

            // ---------- Итоги раунда ----------

            toggleRoundWord: (text) => {
                const toggle = (w: Word): Word =>
                    w.text === text ? { ...w, guessed: !w.guessed } : w;

                set((s) => ({
                    words: s.words.map(toggle),
                    roundWords: s.roundWords.map(toggle),
                }));
            },

            // «Дальше»: начислить очки, перейти к следующему ходу
            finishRound: () => {
                const {
                    players,
                    mode,
                    turn,
                    roundWords,
                    words,
                    scores,
                    turnSeconds,
                } = get();
                const { explainer, guesser, team } = getTurn(
                    players,
                    mode,
                    turn,
                );

                // кому идут очки
                const winners =
                    mode === "teams"
                        ? [String(team ?? 0)]
                        : mode === "circle" && guesser
                          ? [explainer, guesser]
                          : [explainer];

                const guessedCount = roundWords.filter((w) => w.guessed).length;
                const newScores = { ...scores };
                winners.forEach((name) => {
                    newScores[name] = (newScores[name] ?? 0) + guessedCount;
                });

                set({
                    scores: newScores,
                    roundWords: [],
                    currentWord: null,
                    turn: turn + 1,
                    timeLeft: turnSeconds,
                    isRunning: false,
                    // слова остаются: они понадобятся в следующем раунде
                    screen: words.every((w) => w.guessed) ? "results" : "game",
                });
            },

            nextRound: () =>
                set((s) => ({
                    round: s.round + 1,
                    words: s.words.map((w) => ({ ...w, guessed: false })),
                    roundWords: [],
                    currentWord: null,
                    timeLeft: s.turnSeconds,
                    isRunning: false,
                    screen: "game",
                })),
        }),
        {
            name: "hat:autosave",
            version: 2,
            storage: createThrottledStorage<GameStore>(),
            // после перезагрузки таймер всегда стоит
            merge: (saved, current) => ({
                ...current,
                ...(saved as Partial<GameStore>),
                isRunning: false,
                isLoading: false,
            }),
        },
    ),
);

// уход с вкладки: пауза и немедленная запись таймера на диск
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    if (useGame.getState().isRunning) useGame.getState().pauseTurn();
    flushStorage();
});

// закрытие страницы (на iOS visibilitychange срабатывает не всегда)
window.addEventListener("pagehide", flushStorage);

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

// номер самой малочисленной команды
function smallestTeam(players: Player[], teamsCount: number): number {
    const sizes = Array.from(
        { length: teamsCount },
        (_, team) => players.filter((p) => p.team === team).length,
    );
    return sizes.indexOf(Math.min(...sizes));
}

function pickTeamName(used: string[]): string {
    const usedLower = used.map((n) => n.toLowerCase());
    const free = TEAM_NAMES.filter((n) => !usedLower.includes(n.toLowerCase()));
    if (free.length > 0) return free[Math.floor(Math.random() * free.length)];

    // забавные названия закончились
    let n = used.length + 1;
    while (usedLower.includes(`команда ${n}`)) n++;
    return `Команда ${n}`;
}

// список названий нужной длины: лишние убираем, недостающие добавляем
function resizeTeamNames(names: string[], count: number): string[] {
    const result = names.slice(0, count);
    while (result.length < count) result.push(pickTeamName(result));
    return result;
}
