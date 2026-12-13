import type { Box, PipValue, Player, TileDetection } from "../domain/types";

/** Centro de partida de cada zona padrão: 1 embaixo, 2 à esquerda, 3 em cima, 4 à direita. */
const origins: Record<Player, [number, number]> = { 1: [0.5, 0.9], 2: [0.1, 0.5], 3: [0.5, 0.1], 4: [0.9, 0.5] };

export interface ScriptedMove {
  player: Player;
  pips: [PipValue, PipValue];
}

export function boxAt(x: number, y: number): Box {
  return [x - 0.03, y - 0.02, x + 0.03, y + 0.02];
}

/** Lugar na mesa da n-ésima pedra: uma grade 7×4 dentro da área central. */
export function slot(index: number): [number, number] {
  return [0.26 + (index % 7) * 0.08, 0.32 + Math.floor(index / 7) * 0.12];
}

function tile(x: number, y: number, [leftPips, rightPips]: [PipValue, PipValue]): TileDetection {
  return { box: boxAt(x, y), detectionConfidence: 0.95, leftPips, rightPips, readingConfidence: 0.95 };
}

/** Quadros em que cada pedra sai da zona do jogador, chega à mesa e fica parada. */
export function scriptMatch(moves: ScriptedMove[], travelFrames = 5, restFrames = 6): TileDetection[][] {
  const frames: TileDetection[][] = [];
  const onTable: TileDetection[] = [];
  moves.forEach((move, index) => {
    const [fromX, fromY] = origins[move.player];
    const [toX, toY] = slot(index);
    for (let step = 0; step <= travelFrames; step += 1) {
      const t = step / travelFrames;
      frames.push([...onTable, tile(fromX + (toX - fromX) * t, fromY + (toY - fromY) * t, move.pips)]);
    }
    onTable.push(tile(toX, toY, move.pips));
    for (let i = 0; i < restFrames; i += 1) frames.push([...onTable]);
  });
  return frames;
}

export const demoMoves: ScriptedMove[] = [
  { player: 1, pips: [6, 6] },
  { player: 2, pips: [3, 6] },
  { player: 3, pips: [2, 2] },
  { player: 4, pips: [2, 4] },
  { player: 1, pips: [2, 5] },
  { player: 2, pips: [1, 5] },
];
