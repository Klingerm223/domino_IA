import { players, type PlayerZone, type Point, type TableLayout } from "./types";

const EPSILON = 1e-9;

const cross = (o: Point, a: Point, b: Point) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

function onSegment(p: Point, a: Point, b: Point): boolean {
  return (
    Math.abs(cross(a, b, p)) < EPSILON &&
    p.x >= Math.min(a.x, b.x) - EPSILON &&
    p.x <= Math.max(a.x, b.x) + EPSILON &&
    p.y >= Math.min(a.y, b.y) - EPSILON &&
    p.y <= Math.max(a.y, b.y) + EPSILON
  );
}

const edges = (polygon: Point[]) => polygon.map((a, i) => [a, polygon[(i + 1) % polygon.length]!] as const);

/** A borda conta como dentro. */
export function contains(polygon: Point[], p: Point): boolean {
  let inside = false;
  for (const [a, b] of edges(polygon)) {
    if (onSegment(p, a, b)) return true;
    if (a.y > p.y !== b.y > p.y && p.x < a.x + ((p.y - a.y) / (b.y - a.y)) * (b.x - a.x)) inside = !inside;
  }
  return inside;
}

const strictlyContains = (polygon: Point[], p: Point) =>
  contains(polygon, p) && !edges(polygon).some(([a, b]) => onSegment(p, a, b));

/** Verdadeiro quando há área em comum; encostar as bordas é permitido. */
export function overlaps(a: Point[], b: Point[]): boolean {
  const crosses = edges(a).some(([p, q]) =>
    edges(b).some(([r, s]) => cross(p, q, r) * cross(p, q, s) < -EPSILON && cross(r, s, p) * cross(r, s, q) < -EPSILON),
  );
  return crosses || sharesArea(a, b);
}

/** Amostra a interseção das caixas envolventes: cobre sobreposições com bordas alinhadas, que não se cruzam. */
function sharesArea(a: Point[], b: Point[], steps = 24): boolean {
  const range = (axis: "x" | "y") => {
    const from = Math.max(Math.min(...a.map((p) => p[axis])), Math.min(...b.map((p) => p[axis])));
    const to = Math.min(Math.max(...a.map((p) => p[axis])), Math.max(...b.map((p) => p[axis])));
    return { from, size: to - from };
  };
  const x = range("x");
  const y = range("y");
  if (x.size <= EPSILON || y.size <= EPSILON) return false;
  for (let i = 0; i < steps; i += 1) {
    for (let j = 0; j < steps; j += 1) {
      const p = { x: x.from + (x.size * (i + 0.5)) / steps, y: y.from + (y.size * (j + 0.5)) / steps };
      if (strictlyContains(a, p) && strictlyContains(b, p)) return true;
    }
  }
  return false;
}

export function zoneAt(zones: PlayerZone[], p: Point) {
  return zones.find((zone) => contains(zone.polygon, p))?.player;
}

export function layoutProblems(layout: TableLayout): string[] {
  const problems: string[] = [];
  if (players.some((player) => layout.zones.filter((z) => z.player === player).length !== 1)) {
    problems.push("Cada um dos quatro jogadores precisa de uma zona.");
  }
  layout.zones.forEach((a, i) => {
    layout.zones.slice(i + 1).forEach((b) => {
      if (overlaps(a.polygon, b.polygon)) problems.push(`As zonas dos jogadores ${a.player} e ${b.player} se sobrepõem.`);
    });
    if (overlaps(a.polygon, layout.center)) problems.push(`A zona do jogador ${a.player} invade a mesa central.`);
  });
  return problems;
}

const rect = (x1: number, y1: number, x2: number, y2: number): Point[] => [
  { x: x1, y: y1 },
  { x: x2, y: y1 },
  { x: x2, y: y2 },
  { x: x1, y: y2 },
];

/** Jogador 1 embaixo, 2 à esquerda, 3 em cima e 4 à direita. */
export function defaultLayout(): TableLayout {
  return {
    zones: [
      { player: 1, polygon: rect(0.2, 0.8, 0.8, 1) },
      { player: 2, polygon: rect(0, 0.2, 0.2, 0.8) },
      { player: 3, polygon: rect(0.2, 0, 0.8, 0.2) },
      { player: 4, polygon: rect(0.8, 0.2, 1, 0.8) },
    ],
    center: rect(0.2, 0.2, 0.8, 0.8),
  };
}
