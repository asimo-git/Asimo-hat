import type { JSX } from "react";
import { useGame } from "../store";

export function ResultsScreen(): JSX.Element {
    const { mode, players, scores, exitGame, round, nextRound, teamNames } =
        useGame((s) => s);

    const results = (
        mode === "teams"
            ? [...new Set(players.map((p) => p.team))].map((t) => ({
                  name: teamNames[t],
                  score: scores[t] ?? 0,
              }))
            : players.map((p) => ({ name: p.name, score: scores[p.name] ?? 0 }))
    ).sort((a, b) => b.score - a.score);

    const best = results[0].score;

    return (
        <div className="results">
            <h1 className="results__title">{`Раунд ${round + 1} завершён`}</h1>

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
                    onClick={nextRound}
                >
                    Следующий раунд
                </button>

                <button
                    type="button"
                    className="btn btn--ghost btn--block"
                    onClick={exitGame}
                >
                    Закончить игру
                </button>
            </div>
        </div>
    );
}
