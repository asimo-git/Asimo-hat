import { useState, type FormEvent, type JSX } from "react";
import { Section } from "./Section";
import { useGame } from "../store";

export function PlayersSection(): JSX.Element {
    const players = useGame((s) => s.players);
    const addPlayer = useGame((s) => s.addPlayer);
    const removePlayer = useGame((s) => s.removePlayer);
    const [name, setName] = useState("");

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        addPlayer(name);
        setName("");
    };

    return (
        <Section title={`Игроки (${players.length})`}>
            <form className="row" onSubmit={handleSubmit}>
                <input
                    className="input"
                    type="text"
                    placeholder="Имя игрока"
                    aria-label="Имя игрока"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={!name.trim()}
                >
                    Добавить
                </button>
            </form>

            {players.length === 0 ? (
                <p className="hint">
                    Добавьте хотя бы двух игроков, чтобы начать.
                </p>
            ) : (
                <ul className="list">
                    {players.map((player) => (
                        <li key={player.name} className="list__item">
                            <span className="list__name">{player.name}</span>
                            <button
                                type="button"
                                className="btn btn--icon btn--ghost"
                                aria-label={`Удалить ${player.name}`}
                                onClick={() => removePlayer(player.name)}
                            >
                                ×
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </Section>
    );
}
