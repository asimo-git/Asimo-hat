import type { JSX } from "react";
import { useGame } from "../store";

export function ResultsScreen(): JSX.Element {
    const { mode, players, scores, isLoading, startGame, exitGame } = useGame(
        (s) => s,
    );

    // участники: команды или игроки, в зависимости от режима
    const names =
        mode === "teams"
            ? [...new Set(players.map((p) => p.team))].map(
                  (t) => `Команда ${t + 1}`,
              )
            : players.map((p) => p.name);

    const results = names
        .map((name) => ({ name, score: scores[name] ?? 0 }))
        .sort((a, b) => b.score - a.score);

    const best = results[0].score;

    return (
        <div className="results">
            <h1 className="results__title">Игра окончена</h1>

            <ol className="results__list">
                {results.map(({ name, score }) => (
                    <li
                        key={name}
                        className={
                            score === best
                                ? "results__item results__item--winner"
                                : "results__item"
                        }
                    >
                        <span className="results__name">
                            {score === best && "🏆 "}
                            {name}
                        </span>
                        <span className="results__score">{score}</span>
                    </li>
                ))}
            </ol>

            <div className="results__actions">
                <button
                    type="button"
                    className="btn btn--primary btn--block"
                    disabled={isLoading}
                    onClick={startGame}
                >
                    {isLoading ? "Загрузка…" : "Играть снова"}
                </button>
                <button
                    type="button"
                    className="btn btn--ghost btn--block"
                    onClick={exitGame}
                >
                    В меню
                </button>
            </div>
        </div>
    );
}
