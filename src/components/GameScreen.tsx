import { useEffect, type JSX } from "react";
import { useGame } from "../store";
import { getTurn } from "../utils";

export function GameScreen(): JSX.Element {
    const {
        mode,
        players,
        turn,
        isLoading,
        timeLeft,
        isRunning,
        exitGame,
        words,
        currentWord,
        startTurn,
        pauseTurn,
        tick,
        guessWord,
        skipWord,
    } = useGame((s) => s);

    // один интервал на время, пока таймер запущен
    useEffect(() => {
        if (!isRunning) return;
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [isRunning, tick]);

    const wordsLeft = words.filter((w) => !w.guessed).length;

    const { explainer, guesser, team } = getTurn(players, mode, turn);
    const teamTitle = team === null ? null : `Команда ${team + 1}`;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = String(timeLeft % 60).padStart(2, "0");

    // что написано на карточке, когда слова нет
    const startLabel = isLoading
        ? "Загрузка…"
        : timeLeft === 0
          ? "Следующий ход"
          : "Продолжить";

    return (
        <div className="game">
            <header className="game__top">
                <button
                    type="button"
                    className="btn btn--icon btn--ghost"
                    aria-label="Выйти из игры"
                    onClick={exitGame}
                >
                    ◀
                </button>

                <span className="game__team">{teamTitle}</span>

                <button
                    type="button"
                    className="btn btn--icon"
                    aria-label="Пауза"
                    disabled={!isRunning}
                    onClick={pauseTurn}
                >
                    ❚❚
                </button>
            </header>

            <div className="game__turn">
                <span className="game__player">{explainer}</span>
                <span className="game__arrow">➔</span>
                <span className="game__player">{guesser ?? "все"}</span>
            </div>

            <div className="game__timer">
                {minutes}:{seconds}
            </div>

            <main className="game__stage">
                {wordsLeft === 0 ? (
                    <div className="word-card">Слова закончились</div>
                ) : currentWord === null ? (
                    <button
                        type="button"
                        className="word-card"
                        onClick={startTurn}
                    >
                        {startLabel}
                    </button>
                ) : (
                    <button
                        type="button"
                        className="word-card"
                        onClick={guessWord}
                    >
                        {currentWord}
                    </button>
                )}
            </main>

            {currentWord !== null && wordsLeft > 0 && (
                <button
                    type="button"
                    className="btn btn--secondary btn--block"
                    onClick={skipWord}
                >
                    Пропустить
                </button>
            )}

            <footer className="game__bottom">
                В шляпе: <strong>{wordsLeft}</strong>
            </footer>
        </div>
    );
}
