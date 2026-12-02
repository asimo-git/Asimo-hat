import startUrl from "../assets/start.mp3";
import endUrl from "../assets/end.mp3";
import warningUrl from "../assets/warning.mp3";
import skipUrl from "../assets/skip.mp3";
import winUrl from "../assets/win.mp3";

const sounds = {
    start: new Audio(startUrl),
    end: new Audio(endUrl),
    warning: new Audio(warningUrl),
    skip: new Audio(skipUrl),
    win: new Audio(winUrl),
};

export type SoundName = keyof typeof sounds;

export function playSound(name: SoundName): void {
    const sound = sounds[name];
    sound.currentTime = 0;
    sound.play().catch(() => {
        // браузер заблокировал звук, игра от этого не должна ломаться
    });
}

let isUnlocked = false;

// вызывать из обработчика нажатия: после этого звуки можно играть из таймера
export function unlockSounds(): void {
    if (isUnlocked) return;
    isUnlocked = true;

    // start не трогаем: он и так играется прямо по нажатию
    const timerSounds = [sounds.end, sounds.warning, sounds.skip];
    timerSounds.forEach((sound) => {
        sound.muted = true;
        sound
            .play()
            .then(() => {
                sound.pause();
                sound.currentTime = 0;
            })
            .catch(() => {})
            .finally(() => {
                sound.muted = false;
            });
    });
}
