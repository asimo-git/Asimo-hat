import { useEffect, type JSX } from "react";
import { useGame } from "../store";
import { getTurn } from "../utils/utils";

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
        teamNames,
        round,
    } = useGame((s) => s);

    // один интервал на время, пока таймер запущен
    useEffect(() => {
        if (!isRunning) return;
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [isRunning, tick]);

    const wordsLeft = words.filter((w) => !w.guessed).length;

    const { explainer, guesser, team } = getTurn(players, mode, turn);
    const teamTitle = team === null ? null : teamNames[team];

    const minutes = Math.floor(timeLeft / 60);
    const seconds = String(timeLeft % 60).padStart(2, "0");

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

                <span className="game__team">Раунд {round + 1}</span>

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
                {teamTitle && <p className="game__team">{teamTitle}</p>}
                <div>
                    <span className="game__player">{explainer}</span>
                    <span className="game__arrow">➔</span>
                    <span className="game__player">{guesser ?? "все"}</span>
                </div>
            </div>

            <div className="game__timer">
                {minutes}:{seconds}
            </div>

            <main className="game__stage">
                {isRunning ? (
                    <button
                        type="button"
                        className="word-card"
                        onClick={guessWord}
                    >
                        {currentWord}
                    </button>
                ) : (
                    <button
                        type="button"
                        className="word-card"
                        disabled={isLoading}
                        onClick={startTurn}
                    >
                        {isLoading ? "Загрузка…" : "Играть"}
                    </button>
                )}
            </main>

            {isRunning && (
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
