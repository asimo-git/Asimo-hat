export type Mode = "single" | "circle" | "teams";

export interface Player {
    name: string; // уникально, используется как идентификатор
    team: number;
}

export interface GameState {
    players: Player[];
}

export interface Team {
    id: string;
    name: string;
}

export interface Settings {
    dictionaryId: string;
    wordsCount: number;
    turnSeconds: number;
}

export interface Word {
    text: string;
    guessed: boolean;
}

// export interface GameState {
//     players: Player[];
//     teams: Team[];
//     settings: Settings;
// }
