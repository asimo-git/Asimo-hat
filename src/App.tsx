import type { JSX } from "react";
import "./App.css";
import { TeamsSection } from "./components/TeamsSection";
import { SettingsSection } from "./components/SettingsSection";
import { PlayersSection } from "./components/PlayersSection";
import { useGame } from "./store";
import { GameScreen } from "./components/GameScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { ReviewScreen } from "./components/ReviewScreen";

function App(): JSX.Element {
    const { screen, startGame } = useGame((s) => s);
    const playersCount = useGame((s) => s.players.length);
    const hasSave = useGame((s) => s.words.length > 0);
    const loadGame = useGame((s) => s.loadGame);

    let content: JSX.Element;

    if (screen === "game") content = <GameScreen />;
    else if (screen === "review") content = <ReviewScreen />;
    else if (screen === "results") content = <ResultsScreen />;
    else
        content = (
            <div className="app">
                <header className="app__header">
                    <img src="/logo.png" alt="Logo" className="app__logo" />
                    <h1 className="app__title">Шляпа</h1>
                </header>

                <main className="app__main">
                    <PlayersSection />
                    <TeamsSection />
                    <SettingsSection />
                </main>

                <footer className="app__footer">
                    {hasSave && (
                        <button
                            type="button"
                            className="btn btn--secondary btn--block"
                            onClick={loadGame}
                        >
                            Продолжить игру
                        </button>
                    )}
                    <button
                        type="button"
                        className="btn btn--primary btn--block"
                        disabled={playersCount < 2}
                        onClick={startGame}
                    >
                        Начать игру
                    </button>
                </footer>
            </div>
        );

    return (
        <div key={screen} className="screen-anim">
            {content}
        </div>
    );
}

export default App;
