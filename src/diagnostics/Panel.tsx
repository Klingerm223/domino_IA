import type { Metrics } from "./metrics";

export function Panel({ metrics }: { metrics: Metrics }) {
  const rows: [string, string | number][] = [
    ["Quadros analisados", metrics.analyzed],
    ["Quadros descartados", metrics.dropped],
    ["Tempo por quadro (ms)", Math.round(metrics.lastMs)],
    ["Pedras detectadas", metrics.detections],
    ["Erros", metrics.errors],
    ["Último erro", metrics.lastError ?? "nenhum"],
    ...Object.entries(metrics.extra),
  ];
  return (
    <aside aria-label="Diagnóstico">
      <dl>
        {rows.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
