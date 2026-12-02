import { useState, type JSX, type PointerEvent } from "react";
import { useGame } from "../store";

interface Drag {
    name: string; // кого тащим
    x: number; // координаты пальца
    y: number;
    overTeam: number | null; // над какой командой сейчас палец
}

// какая карточка команды находится под точкой (x, y)
function getTeamAt(x: number, y: number): number | null {
    const card = document
        .elementFromPoint(x, y)
        ?.closest<HTMLElement>("[data-team]");
    return card ? Number(card.dataset.team) : null;
}

export function TeamsBoard(): JSX.Element {
    const players = useGame((s) => s.players);
    const teamsCount = useGame((s) => s.teamsCount);
    const setPlayerTeam = useGame((s) => s.setPlayerTeam);
    const [drag, setDrag] = useState<Drag | null>(null);

    const handleDown = (
        e: PointerEvent<HTMLButtonElement>,
        name: string,
    ): void => {
        // палец «прилипает» к ручке, пока не отпустим
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({
            name,
            x: e.clientX,
            y: e.clientY,
            overTeam: getTeamAt(e.clientX, e.clientY),
        });
    };

    const handleMove = (e: PointerEvent<HTMLButtonElement>): void => {
        if (!drag) return;
        setDrag({
            ...drag,
            x: e.clientX,
            y: e.clientY,
            overTeam: getTeamAt(e.clientX, e.clientY),
        });
    };

    const handleUp = (e: PointerEvent<HTMLButtonElement>): void => {
        if (!drag) return;
        const team = getTeamAt(e.clientX, e.clientY);
        if (team !== null) setPlayerTeam(drag.name, team);
        setDrag(null);
    };

    return (
        <>
            {Array.from({ length: teamsCount }, (_, team) => {
                const members = players.filter((p) => p.team === team);

                return (
                    <article
                        key={team}
                        data-team={team}
                        className={
                            drag?.overTeam === team ? "team team--over" : "team"
                        }
                    >
                        <TeamNameInput team={team} />

                        {members.length === 0 && (
                            <p className="hint">Перетащите игрока сюда</p>
                        )}

                        {members.map((player) => (
                            <div
                                key={player.name}
                                className={
                                    drag?.name === player.name
                                        ? "team__member team__member--dragging"
                                        : "team__member"
                                }
                            >
                                <span className="list__name">
                                    {player.name}
                                </span>
                                <button
                                    type="button"
                                    className="drag-handle"
                                    aria-label={`Перетащить ${player.name}`}
                                    onPointerDown={(e) =>
                                        handleDown(e, player.name)
                                    }
                                    onPointerMove={handleMove}
                                    onPointerUp={handleUp}
                                    onPointerCancel={() => setDrag(null)}
                                >
                                    ⠿
                                </button>
                            </div>
                        ))}
                    </article>
                );
            })}

            {drag && (
                <div
                    className="drag-ghost"
                    style={{ transform: `translate(${drag.x}px, ${drag.y}px)` }}
                >
                    {drag.name}
                </div>
            )}
        </>
    );
}

function TeamNameInput({ team }: { team: number }): JSX.Element {
    const name = useGame((s) => s.teamNames[team]);
    const renameTeam = useGame((s) => s.renameTeam);
    const [draft, setDraft] = useState(name);

    const commit = (): void => {
        renameTeam(team, draft);
        setDraft(useGame.getState().teamNames[team]);
    };

    return (
        <input
            className="team__name"
            type="text"
            maxLength={24}
            value={draft}
            aria-label="Название команды"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
            }}
        />
    );
}
