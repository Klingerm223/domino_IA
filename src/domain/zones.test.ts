import { describe, expect, it } from "vitest";
import { contains, defaultLayout, layoutProblems, overlaps, zoneAt } from "./zones";

const square = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
];
const shift = (dx: number) => square.map((p) => ({ x: p.x + dx, y: p.y }));

describe("zonas", () => {
  it.each([
    ["dentro", { x: 0.5, y: 0.5 }, true],
    ["fora", { x: 1.5, y: 0.5 }, false],
    ["na borda", { x: 1, y: 0.5 }, true],
    ["no vértice", { x: 0, y: 0 }, true],
  ])("classifica um ponto %s", (_name, point, expected) => {
    expect(contains(square, point)).toBe(expected);
  });

  it("encostar não é sobrepor; área em comum é", () => {
    expect(overlaps(square, shift(1))).toBe(false);
    expect(overlaps(square, shift(0.5))).toBe(true);
    expect(overlaps(square, square)).toBe(true);
  });

  it("o layout padrão é válido e cada lado pertence a um jogador", () => {
    const layout = defaultLayout();
    expect(layoutProblems(layout)).toEqual([]);
    expect(zoneAt(layout.zones, { x: 0.5, y: 0.9 })).toBe(1);
    expect(zoneAt(layout.zones, { x: 0.1, y: 0.5 })).toBe(2);
    expect(zoneAt(layout.zones, { x: 0.5, y: 0.5 })).toBeUndefined();
  });

  it("rejeita zonas sobrepostas, zona no centro e jogador faltando", () => {
    const layout = defaultLayout();
    layout.zones[1]!.polygon = layout.zones[0]!.polygon;
    layout.zones[3]!.polygon = layout.center;
    layout.zones.splice(2, 1);
    expect(layoutProblems(layout).join(" ")).toMatch(/precisa de uma zona.*1 e 2.*invade/);
  });
});
