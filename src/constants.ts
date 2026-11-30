export const LIMITS = {
    teams: { min: 2, max: 8, step: 1 },
    words: { min: 10, max: 200, step: 5 },
    turnSeconds: { min: 10, max: 120, step: 5 },
} as const;
