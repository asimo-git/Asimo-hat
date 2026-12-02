import type { Mode, Player } from "../types";

export interface Turn {
    explainer: string;
    guesser: string | null; // null: угадывают все (или в команде один игрок)
    team: number | null; // только для режима «По командам»
}

export function getTurn(players: Player[], mode: Mode, turn: number): Turn {
    const count = players.length;

    if (mode === "single") {
        return {
            explainer: players[turn % count].name,
            guesser: null,
            team: null,
        };
    }

    if (mode === "circle") {
        const explainerIndex = turn % count;
        // номер круга определяет, через скольких игроков сидит партнёр
        const offset = (Math.floor(turn / count) % (count - 1)) + 1;
        return {
            explainer: players[explainerIndex].name,
            guesser: players[(explainerIndex + offset) % count].name,
            team: null,
        };
    }

    // по командам: только те, в которых есть игроки
    const teams = [...new Set(players.map((p) => p.team))].sort(
        (a, b) => a - b,
    );
    const team = teams[turn % teams.length];
    const members = players.filter((p) => p.team === team);
    const round = Math.floor(turn / teams.length); // какой по счёту ход у этой команды

    return {
        explainer: members[round % members.length].name,
        guesser:
            members.length > 1
                ? members[(round + 1) % members.length].name
                : null,
        team,
    };
}
