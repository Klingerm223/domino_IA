import { useState } from "react";
import type { MoveEvent, UncertainEvent } from "../domain/types";
import { Histories } from "./Histories";
import { UncertainNotice } from "./UncertainNotice";

interface Props {
  moves: MoveEvent[];
  uncertain: UncertainEvent[];
  paused: boolean;
  resyncing: boolean;
  onFinish: () => void;
}

export function LiveScreen({ moves, uncertain, paused, resyncing, onFinish }: Props) {
  const [confirming, setConfirming] = useState(false);
  return (
    <section aria-label="Partida">
      <p role="status">
        {paused ? "⏸ Partida pausada até a câmera voltar" : resyncing ? "⟳ Conferindo a mesa…" : "▶ Partida em andamento"}
      </p>
      <UncertainNotice events={uncertain} />
      <Histories moves={moves} highlightId={moves.at(-1)?.id} />
      {confirming ? (
        <p>
          <button type="button" onClick={onFinish}>
            Confirmar encerramento
          </button>{" "}
          <button type="button" onClick={() => setConfirming(false)}>
            Continuar jogando
          </button>
        </p>
      ) : (
        <p>
          <button type="button" onClick={() => setConfirming(true)}>
            Encerrar partida
          </button>
        </p>
      )}
    </section>
  );
}
