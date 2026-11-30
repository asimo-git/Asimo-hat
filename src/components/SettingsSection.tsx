import type { JSX } from "react";
import { Section } from "./Section";
import { Stepper } from "./Stepper";
import { useGame } from "../store";
import { DICTIONARIES } from "../data";

export function SettingsSection(): JSX.Element {
    const {
        dictionaryIds,
        wordsCount,
        turnSeconds,
        toggleDictionary,
        setWordsCount,
        setTurnSeconds,
    } = useGame((s) => s);

    return (
        <Section title="Настройки игры">
            <div className="field">
                <span className="field__label">Словари</span>
                <div className="toggles">
                    {DICTIONARIES.map((d) => {
                        const isSelected = dictionaryIds.includes(d.id);

                        return (
                            <button
                                key={d.id}
                                type="button"
                                className={
                                    isSelected ? "toggle toggle--on" : "toggle"
                                }
                                aria-pressed={isSelected}
                                onClick={() => toggleDictionary(d.id)}
                            >
                                {d.title}
                            </button>
                        );
                    })}
                </div>
            </div>

            <Stepper
                label="Слов в шляпе"
                value={wordsCount}
                min={10}
                max={200}
                step={5}
                onChange={setWordsCount}
            />

            <Stepper
                label="Время на ход"
                value={turnSeconds}
                min={10}
                max={120}
                step={5}
                unit="сек"
                onChange={setTurnSeconds}
            />
        </Section>
    );
}
