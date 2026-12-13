import { players, type MoveEvent } from "../domain/types";
import { playerSymbols } from "./symbols";
import { TileView } from "./TileView";

export function Histories({ moves, highlightId }: { moves: MoveEvent[]; highlightId?: string }) {
  return (
    <div className="histories">
      {players.map((player) => {
        const own = moves.filter((m) => m.player === player);
        return (
          <section key={player} aria-label={`Jogador ${player}`}>
            <h2>
              {playerSymbols[player]} Jogador {player}
            </h2>
            {own.length === 0 ? (
              <p>Nenhuma jogada</p>
            ) : (
              <ol>
                {own.map((move) => (
                  <li key={move.id} className={move.id === highlightId ? "latest" : undefined}>
                    <TileView left={move.leftPips} right={move.rightPips} />
                    {move.id === highlightId && <strong> ★ nova</strong>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        );
      })}
    </div>
  );
}
