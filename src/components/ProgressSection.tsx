import type { JSX } from "react";
import { Section } from "./Section";

export function ProgressSection(): JSX.Element {
    return (
        <Section title="Прогресс">
            <div className="row">
                <button type="button" className="btn btn--secondary btn--grow">
                    Сохранить
                </button>
                <button type="button" className="btn btn--secondary btn--grow">
                    Загрузить
                </button>
            </div>
            <button type="button" className="btn btn--ghost btn--block">
                Сбросить всё
            </button>
        </Section>
    );
}
