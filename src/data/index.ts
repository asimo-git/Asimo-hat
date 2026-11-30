export interface Dictionary {
    id: string;
    title: string;
    load: () => Promise<string[]>;
}

export const DICTIONARIES: Dictionary[] = [
    {
        id: "general",
        title: "Общий",
        load: () => import("./general.json").then((m) => m.default),
    },
    {
        id: "movies",
        title: "Фильмы",
        load: () => import("./movies.json").then((m) => m.default),
    },
];
