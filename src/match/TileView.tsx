import { normalizePips } from "../domain/tile";
import type { PipValue } from "../domain/types";

/** Posições dos pontos em uma metade de 30×30. */
const spots: Record<PipValue, [number, number][]> = {
  0: [],
  1: [[15, 15]],
  2: [[8, 8], [22, 22]],
  3: [[8, 8], [15, 15], [22, 22]],
  4: [[8, 8], [22, 8], [8, 22], [22, 22]],
  5: [[8, 8], [22, 8], [15, 15], [8, 22], [22, 22]],
  6: [[8, 7], [22, 7], [8, 15], [22, 15], [8, 23], [22, 23]],
};

export function TileView({ left, right }: { left: PipValue; right: PipValue }) {
  const [a, b] = normalizePips(left, right);
  return (
    <span className="tile">
      <svg viewBox="0 0 62 30" aria-hidden="true">
        <rect x="0.5" y="0.5" width="61" height="29" rx="4" />
        <line x1="31" y1="3" x2="31" y2="27" />
        {[a, b].flatMap((value, half) =>
          spots[value].map(([x, y]) => <circle key={`${half}-${x}-${y}`} cx={x + half * 32} cy={y} r="2.8" />),
        )}
      </svg>
      <span className="tile-text">
        {a}/{b}
      </span>
    </span>
  );
}
