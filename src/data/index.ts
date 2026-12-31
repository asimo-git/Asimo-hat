export interface Dictionary {
    id: string;
    title: string;
    load: () => Promise<string[]>;
}

export const DICTIONARIES: Dictionary[] = [
    {
        id: "easy",
        title: "Простые",
        load: () => import("./easy.json").then((m) => m.default),
    },
    {
        id: "medium",
        title: "Средние",
        load: () => import("./medium.json").then((m) => m.default),
    },
    {
        id: "hard",
        title: "Сложные",
        load: () => import("./hard.json").then((m) => m.default),
    },
    {
        id: "movies",
        title: "Фильмы",
        load: () => import("./movies.json").then((m) => m.default),
    },
    {
        id: "easy-en",
        title: "Easy(en)",
        load: () => import("./easy-en.json").then((m) => m.default),
    },
    {
        id: "medium-en",
        title: "Medium(en)",
        load: () => import("./medium-en.json").then((m) => m.default),
    },
    {
        id: "characters",
        title: "Персонажи",
        load: () => import("./characters.json").then((m) => m.default),
    },
    {
        id: "sex-education",
        title: "18+",
        load: () => import("./sex-education.json").then((m) => m.default),
    },
    {
        id: "new-year",
        title: "New Year",
        load: () => import("./new-year.json").then((m) => m.default),
    },
];
