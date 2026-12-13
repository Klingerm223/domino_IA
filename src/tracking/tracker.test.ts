import { describe, expect, it } from "vitest";
import type { MoveEvent, PipValue, Player, TileDetection } from "../domain/types";
import { defaultLayout } from "../domain/zones";
import { fakeFrame } from "../test/camera";
import { inMemoryWorker } from "../test/worker";
import { createVisionClient } from "../vision/client";
import { createFakePipeline } from "../vision/fakePipeline";
import { boxAt, scriptMatch, type ScriptedMove } from "../vision/script";
import { defaultTrackerConfig } from "./config";
import { createTracker, type TrackerEvent } from "./tracker";

function tile(x: number, y: number, a?: PipValue, b?: PipValue, confidence = 0.95): TileDetection {
  return { box: boxAt(x, y), detectionConfidence: confidence, leftPips: a, rightPips: b, readingConfidence: confidence };
}

function run(frames: TileDetection[][], registered?: MoveEvent[]) {
  let id = 0;
  const tracker = createTracker({ matchId: "m", layout: defaultLayout(), registered, createId: () => `e${++id}` });
  const events = frames.flatMap((detections, i) => tracker.update({ capturedAt: i * 200, detections, processingMs: 0 }));
  return { tracker, events };
}

const moves = (events: TrackerEvent[]) => events.flatMap((e) => (e.type === "move" ? [e.move] : []));
const uncertain = (events: TrackerEvent[]) => events.flatMap((e) => (e.type === "uncertain" ? [e.event] : []));
const repeat = (frame: TileDetection[], times: number) => Array.from({ length: times }, () => frame);
/** Pedra que sai de `from` e para em `to`. */
const travel = (from: [number, number], to: [number, number], a: PipValue, b: PipValue) =>
  Array.from({ length: 6 }, (_, i) => [tile(from[0] + ((to[0] - from[0]) * i) / 5, from[1] + ((to[1] - from[1]) * i) / 5, a, b)]);
const fromTop = (a: PipValue, b: PipValue, to: [number, number] = [0.5, 0.45]) => travel([0.5, 0.1], to, a, b);

describe("rastreador", () => {
  it("atribui à zona de origem a pedra que estabiliza no centro", () => {
    const { events } = run([...fromTop(4, 2), ...repeat([tile(0.5, 0.45, 4, 2)], 6)]);
    expect(moves(events)).toEqual([expect.objectContaining({ player: 3, leftPips: 2, rightPips: 4, sequence: 1 })]);
    expect(uncertain(events)).toEqual([]);
  });

  it("não confirma enquanto a pedra está parada na zona do jogador", () => {
    expect(run(repeat([tile(0.5, 0.9, 1, 1)], 30)).events).toEqual([]);
  });

  it("pedra que aparece direto no centro gera evento incerto, uma vez", () => {
    const { events } = run(repeat([tile(0.5, 0.5, 3, 4)], 30));
    expect(moves(events)).toEqual([]);
    expect(uncertain(events)).toEqual([expect.objectContaining({ reason: "unknown-origin", pips: [3, 4] })]);
  });

  it("pedra já registrada e movida não gera nova jogada", () => {
    const { events } = run([
      ...fromTop(6, 6),
      ...repeat([tile(0.5, 0.45, 6, 6)], 6),
      ...travel([0.5, 0.45], [0.35, 0.6], 6, 6),
      ...repeat([tile(0.35, 0.6, 6, 6)], 20),
    ]);
    expect(events).toHaveLength(1);
  });

  it("leitura que alterna entre 5 e 6 não é confirmada", () => {
    const flicker = Array.from({ length: 30 }, (_, i) => [tile(0.5, 0.45, i % 2 ? 5 : 6, 1)]);
    const { events } = run([...fromTop(5, 1), ...flicker]);
    expect(moves(events)).toEqual([]);
    expect(uncertain(events)).toEqual([expect.objectContaining({ reason: "inconsistent-reading", player: 3 })]);
  });

  it.each([
    ["sem leitura", [tile(0.5, 0.45)], "unreadable"],
    ["com pouca confiança", [tile(0.5, 0.45, 2, 3, 0.5)], "low-confidence"],
  ])("pedra %s vira evento incerto", (_name, rest, reason) => {
    const approach = travel([0.5, 0.1], [0.5, 0.45], 2, 3).slice(0, 5);
    const { events } = run([...approach, ...repeat(rest, 30)]);
    expect(moves(events)).toEqual([]);
    expect(uncertain(events)).toEqual([expect.objectContaining({ reason, player: 3 })]);
  });

  it("oclusão breve pela mão mantém o mesmo rastro e a origem", () => {
    const path = fromTop(1, 2);
    const { events } = run([
      ...path.slice(0, 5),
      ...repeat([], defaultTrackerConfig.maxMissedFrames),
      ...repeat([tile(0.5, 0.45, 1, 2)], 6),
    ]);
    expect(moves(events)).toEqual([expect.objectContaining({ player: 3 })]);
  });

  it("rastro coberto por tempo demais perde a origem e não inventa o jogador", () => {
    const { events } = run([
      ...fromTop(1, 2).slice(0, 3),
      ...repeat([], defaultTrackerConfig.maxMissedFrames + 1),
      ...repeat([tile(0.5, 0.45, 1, 2)], 30),
    ]);
    expect(moves(events)).toEqual([]);
    expect(uncertain(events)).toEqual([expect.objectContaining({ reason: "unknown-origin" })]);
  });

  it("um salto grande entre quadros mantém a origem pela leitura", () => {
    const { events } = run([[tile(0.5, 0.1, 4, 5)], ...repeat([tile(0.5, 0.6, 4, 5)], 6)]);
    expect(moves(events)).toEqual([expect.objectContaining({ player: 3 })]);
  });

  it("duas pedras novas simultâneas não trocam de jogador", () => {
    const top = fromTop(2, 2, [0.47, 0.48]);
    const bottom = travel([0.5, 0.9], [0.53, 0.54], 3, 3);
    const both = top.map((frame, i) => [...frame, ...bottom[i]!]);
    const { events } = run([...both, ...repeat(both.at(-1)!, 6)]);
    expect(moves(events).map((m) => [m.player, m.leftPips]).sort()).toEqual([
      [1, 3],
      [3, 2],
    ]);
  });

  it("ao recuperar, ignora as pedras registradas e continua a sequência", () => {
    const registered: MoveEvent[] = [
      { id: "a", matchId: "m", player: 1, leftPips: 6, rightPips: 6, sequence: 7, confidence: 1, playedAt: 0 },
    ];
    const onTable = tile(0.3, 0.3, 6, 6);
    const next = fromTop(0, 1).map((f) => [onTable, ...f]);
    const { events } = run([...repeat([onTable], 20), ...next, ...repeat(next.at(-1)!, 6)], registered);
    expect(events).toHaveLength(1);
    expect(moves(events)[0]!.sequence).toBe(8);
  });

  it("um roteiro das 28 pedras pelo Worker produz os quatro históricos sem duplicatas", async () => {
    const scripted: ScriptedMove[] = [];
    for (let a = 0; a <= 6; a += 1) {
      for (let b = a; b <= 6; b += 1) {
        scripted.push({ player: ((scripted.length % 4) + 1) as Player, pips: [a as PipValue, b as PipValue] });
      }
    }
    const frames = scriptMatch(scripted);
    const client = createVisionClient(inMemoryWorker(createFakePipeline(frames)));
    await client.initialize("");
    const tracker = createTracker({ matchId: "m", layout: defaultLayout() });
    const events: TrackerEvent[] = [];
    for (let i = 0; i < frames.length; i += 1) events.push(...tracker.update(await client.analyze(fakeFrame(), i * 200)));

    expect(uncertain(events)).toEqual([]);
    expect(moves(events).map((m) => [m.player, [m.leftPips, m.rightPips]])).toEqual(scripted.map((s) => [s.player, s.pips]));
  });
});
