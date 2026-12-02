import type { JSX } from "react";
import { Section } from "./Section";
import { Stepper } from "./Stepper";
import { useGame } from "../store";
import type { Mode } from "../types";
import { TeamsBoard } from "./TeamsBoard";
import { MIN_PLAYERS_FOR_TEAMS } from "../constants";

const MODES: { id: Mode; title: string; hint: string }[] = [
    {
        id: "single",
        title: "Каждый за себя",
        hint: "Один объясняет, остальные угадывают, очки получает только объясняющий",
    },
    {
        id: "circle",
        title: "Каждый за себя: по кругу",
        hint: "Партнёр меняется каждый раунд, очки получают и объясняющий, и угадывающий",
    },
    {
        id: "teams",
        title: "По командам",
        hint: "Случайное разделение или свои команды",
    },
];

export function TeamsSection(): JSX.Element {
    const playersCount = useGame((s) => s.players.length);
    const mode = useGame((s) => s.mode);
    const teamsCount = useGame((s) => s.teamsCount);
    const setMode = useGame((s) => s.setMode);
    const setTeamsCount = useGame((s) => s.setTeamsCount);
    const shuffleTeams = useGame((s) => s.shuffleTeams);

    return (
        <Section title="Режим игры">
            <div className="modes">
                {MODES.map((m) => {
                    const isDisabled =
                        m.id === "teams" &&
                        playersCount < MIN_PLAYERS_FOR_TEAMS;

                    return (
                        <label
                            key={m.id}
                            className={
                                isDisabled ? "mode mode--disabled" : "mode"
                            }
                        >
                            <input
                                type="radio"
                                name="mode"
                                checked={mode === m.id}
                                disabled={isDisabled}
                                onChange={() => setMode(m.id)}
                            />
                            <span className="mode__text">
                                <span className="mode__title">{m.title}</span>
                                <span className="hint">
                                    {isDisabled
                                        ? `Нужно минимум ${MIN_PLAYERS_FOR_TEAMS} игрока`
                                        : m.hint}
                                </span>
                            </span>
                        </label>
                    );
                })}
            </div>

            {mode === "teams" && (
                <>
                    <Stepper
                        label="Количество команд"
                        value={teamsCount}
                        min={2}
                        max={Math.max(2, playersCount)}
                        onChange={setTeamsCount}
                    />

                    <button
                        type="button"
                        className="btn btn--secondary btn--block"
                        disabled={playersCount < MIN_PLAYERS_FOR_TEAMS}
                        onClick={shuffleTeams}
                    >
                        Разделить случайно
                    </button>

                    <p className="hint">
                        Чтобы перенести игрока в другую команду, перетащите его
                        за ⠿
                    </p>

                    <TeamsBoard />
                </>
            )}
        </Section>
    );
}
