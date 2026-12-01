import type { PersistStorage, StorageValue } from "zustand/middleware";

const WRITE_DELAY = 5000;

const pending = new Map<string, unknown>();
let timer: number | undefined;

// записать накопленное на диск
export function flushStorage(): void {
    clearTimeout(timer);
    timer = undefined;

    pending.forEach((value, name) => {
        try {
            localStorage.setItem(name, JSON.stringify(value));
        } catch {
            // хранилище переполнено или недоступно, игра от этого не ломается
        }
    });
    pending.clear();
}

export function createThrottledStorage<S>(): PersistStorage<S> {
    return {
        getItem: (name) => {
            try {
                const raw = localStorage.getItem(name);
                return raw ? (JSON.parse(raw) as StorageValue<S>) : null;
            } catch {
                return null;
            }
        },
        setItem: (name, value) => {
            pending.set(name, value);
            timer ??= window.setTimeout(flushStorage, WRITE_DELAY);
        },
        removeItem: (name) => {
            pending.delete(name);
            try {
                localStorage.removeItem(name);
            } catch {
                // хранилище недоступно, удалять нечего
            }
        },
    };
}
