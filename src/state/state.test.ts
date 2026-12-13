import { describe, expect, it } from "vitest";
import type { MoveEvent, Player } from "../domain/types";
import { defaultLayout } from "../domain/zones";
import { createRepository } from "./db";
import { matchReducer, type MatchState } from "./matchReducer";

const layout = defaultLayout();
const move = (id: string, sequence: number, player: Player = 1): MoveEvent => ({
  id, matchId: "m", player, leftPips: 1, rightPips: 2, sequence, confidence: 0.9, playedAt: sequence,
});
const add = (state: MatchState, m: MoveEvent) => matchReducer(state, { type: "event", event: { type: "move", move: m } });
const started = () => matchReducer(undefined, { type: "start", id: "m", at: 1, layout });

describe("matchReducer", () => {
  it("ignora evento repetido e jogada de outra partida", () => {
    let state = add(add(started(), move("a", 1)), move("a", 1));
    state = add(state, { ...move("z", 2), matchId: "outra" });
    expect(state!.moves).toHaveLength(1);
  });

  it("ignora jogada com a partida pausada ou encerrada", () => {
    const paused = matchReducer(started(), { type: "pause" });
    expect(add(paused, move("a", 1))).toBe(paused);
    const finished = matchReducer(paused, { type: "finish", at: 9 });
    expect(add(finished, move("a", 1))).toBe(finished);
    expect(matchReducer(finished, { type: "resume" })).toBe(finished);
    expect(matchReducer(finished, { type: "finish", at: 10 })).toBe(finished);
  });

  it("restaura uma partida em andamento como pausada e em ordem", () => {
    const running = add(add(started(), move("a", 1)), move("b", 2))!;
    const restored = matchReducer(undefined, { type: "restore", snapshot: { ...running, moves: [...running.moves].reverse() } });
    expect(restored!.match.status).toBe("paused");
    expect(restored!.moves.map((m) => m.id)).toEqual(["a", "b"]);
  });

  it("descartar volta à preparação", () => {
    expect(matchReducer(started(), { type: "discard" })).toBeUndefined();
    expect(matchReducer(undefined, { type: "pause" })).toBeUndefined();
  });
});

describe("repositório", () => {
  it("mantém a ordem das jogadas e não grava campos binários", async () => {
    const repository = createRepository("db-test");
    expect(await repository.load()).toBeUndefined();
    const state = add(add(started(), move("z", 1, 3)), move("a", 2, 3))!;
    await repository.save(state);
    const loaded = (await createRepository("db-test").load())!;
    expect(loaded).toEqual(state);
    expect(loaded.moves.map((m) => m.id)).toEqual(["z", "a"]);
    expect(JSON.parse(JSON.stringify(loaded))).toEqual(loaded);

    await repository.clear();
    expect(await repository.load()).toBeUndefined();
  });
});
