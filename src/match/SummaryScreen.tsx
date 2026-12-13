import type { MoveEvent, UncertainEvent } from "../domain/types";
import { Histories } from "./Histories";

interface Props {
  moves: MoveEvent[];
  uncertain: UncertainEvent[];
  onNewMatch: () => void;
}

export function SummaryScreen({ moves, uncertain, onNewMatch }: Props) {
  return (
    <section aria-label="Resultado">
      <h2>Partida encerrada</h2>
      {uncertain.length > 0 && <p>⚠ Jogadas sem registro: {uncertain.length}. O histórico pode estar incompleto.</p>}
      <Histories moves={moves} />
      <button type="button" onClick={onNewMatch}>
        Nova partida
      </button>
    </section>
  );
}
