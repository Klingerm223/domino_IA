import type { UncertainEvent, UncertainReason } from "../domain/types";

const reasons: Record<UncertainReason, string> = {
  "unknown-origin": "não vi de qual jogador ela veio",
  unreadable: "não consegui ler os pontos",
  "inconsistent-reading": "a leitura dos pontos ficou mudando",
  "low-confidence": "a leitura ficou pouco confiável",
};

export function UncertainNotice({ events }: { events: UncertainEvent[] }) {
  const last = events.at(-1);
  if (!last) return null;
  return (
    <div role="alert" className="notice">
      <p>
        ⚠ Uma pedra{last.pips ? ` (${last.pips[0]}/${last.pips[1]})` : ""}
        {last.player ? ` do Jogador ${last.player}` : ""} não foi registrada: {reasons[last.reason]}.
      </p>
      {events.length > 1 && <p>{events.length} jogadas sem registro nesta partida.</p>}
    </div>
  );
}
