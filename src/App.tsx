import type { JSX } from "react";
import "./App.css";
import { TeamsSection } from "./components/TeamsSection";
import { SettingsSection } from "./components/SettingsSection";
import { ProgressSection } from "./components/ProgressSection";
import { PlayersSection } from "./components/PlayersSection";
import { useGame } from "./store";
import { GameScreen } from "./components/GameScreen";
import { ResultsScreen } from "./components/ResultsScreen";

function App(): JSX.Element {
    const { screen, startGame } = useGame((s) => s);
    const playersCount = useGame((s) => s.players.length);

    if (screen === "game") return <GameScreen />;
    if (screen === "results") return <ResultsScreen />;

    return (
        <div className="app">
            <header className="app__header">
                <h1 className="app__title">Шляпа</h1>
            </header>

            <main className="app__main">
                <PlayersSection />
                <TeamsSection />
                <SettingsSection />
                {/* <ProgressSection /> */}
            </main>

            <footer className="app__footer">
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
}

export default App;
