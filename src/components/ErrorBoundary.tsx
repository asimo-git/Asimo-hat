// components/ErrorBoundary.tsx
import { Component, type ReactNode } from "react";
import { useGame } from "../store";

interface State {
    hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(): State {
        return { hasError: true };
    }

    handleReset = (): void => {
        useGame.setState({ isRunning: false });
        useGame.persist.clearStorage();
        window.location.reload();
    };

    render(): ReactNode {
        if (!this.state.hasError) return this.props.children;

        return (
            <div className="results">
                <h1 className="results__title">Что-то пошло не так</h1>
                <p className="hint">
                    Если ошибка повторяется, начните заново. Сохранённая игра,
                    игроки и настройки будут удалены.
                </p>
                <button
                    type="button"
                    className="btn btn--primary btn--block"
                    onClick={this.handleReset}
                >
                    Начать заново
                </button>
            </div>
        );
    }
}
