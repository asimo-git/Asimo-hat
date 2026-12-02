import type { JSX } from "react";
import { useGame } from "../store";
import { getTurn } from "../utils/utils";

export function ReviewScreen(): JSX.Element {
    const {
        mode,
        players,
        turn,
        roundWords,
        toggleRoundWord,
        finishRound,
        teamNames,
    } = useGame((s) => s);

    const { explainer, guesser, team } = getTurn(players, mode, turn);
    const guessedCount = roundWords.filter((w) => w.guessed).length;

    return (
        <div className="review">
            <header className="review__header">
                <h1 className="review__title">Итоги раунда</h1>
                <p className="hint">
                    <b>{team !== null && `${teamNames[team]}: `}</b>
                    {explainer} ➔ {guesser ?? "все"}
                </p>
                <p className="review__count">
                    Угадано: <strong>{guessedCount}</strong> из{" "}
                    {roundWords.length}
                </p>
            </header>

            <ul className="review__list">
                {roundWords.map((word) => (
                    <li key={word.text}>
                        <label
                            className={
                                word.guessed
                                    ? "review__item review__item--guessed"
                                    : "review__item"
                            }
                        >
                            <input
                                type="checkbox"
                                checked={word.guessed}
                                onChange={() => toggleRoundWord(word.text)}
                            />
                            <span className="review__text">
                                <span>{word.text}</span>
                            </span>
                        </label>
                    </li>
                ))}
            </ul>

            {roundWords.length === 0 && (
                <p className="hint">В этом раунде слов не было.</p>
            )}

            <button
                type="button"
                className="btn btn--primary btn--block"
                onClick={finishRound}
            >
                Дальше
            </button>
        </div>
    );
}
