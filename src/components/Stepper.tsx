import type { JSX } from "react";

interface StepperProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    onChange: (value: number) => void;
}

export function Stepper({
    label,
    value,
    min,
    max,
    step = 1,
    unit,
    onChange,
}: StepperProps): JSX.Element {
    return (
        <div className="stepper">
            <span className="stepper__label">{label}</span>
            <div className="stepper__control">
                <button
                    type="button"
                    className="btn btn--icon"
                    aria-label="Уменьшить"
                    disabled={value <= min}
                    onClick={() => onChange(Math.max(min, value - step))}
                >
                    −
                </button>
                <span className="stepper__value">
                    {value}
                    {unit && ` ${unit}`}
                </span>
                <button
                    type="button"
                    className="btn btn--icon"
                    aria-label="Увеличить"
                    disabled={value >= max}
                    onClick={() => onChange(Math.min(max, value + step))}
                >
                    +
                </button>
            </div>
        </div>
    );
}
