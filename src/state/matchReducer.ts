import type { MoveEvent, TableLayout, UncertainEvent } from "../domain/types";
import type { TrackerEvent } from "../tracking/tracker";

export interface Match {
  id: string;
  status: "setup" | "running" | "paused" | "finished";
  startedAt?: number;
  finishedAt?: number;
  lastSequence: number;
  schemaVersion: 1;
}

export interface Snapshot {
  match: Match;
  layout: TableLayout;
  moves: MoveEvent[];
  uncertain: UncertainEvent[];
}

/** `undefined` significa que não há partida: a aplicação está na preparação. */
export type MatchState = Snapshot | undefined;

export type MatchAction =
  | { type: "start"; id: string; at: number; layout: TableLayout }
  | { type: "restore"; snapshot: Snapshot }
  | { type: "event"; event: TrackerEvent }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "finish"; at: number }
  | { type: "discard" };

export function matchReducer(state: MatchState, action: MatchAction): MatchState {
  if (action.type === "start") {
    return {
      match: { id: action.id, status: "running", startedAt: action.at, lastSequence: 0, schemaVersion: 1 },
      layout: action.layout,
      moves: [],
      uncertain: [],
    };
  }
  if (action.type === "restore") {
    const { match, moves } = action.snapshot;
    // Sem câmera logo após recarregar, a partida volta pausada.
    const status = match.status === "running" ? "paused" : match.status;
    return { ...action.snapshot, match: { ...match, status }, moves: [...moves].sort((a, b) => a.sequence - b.sequence) };
  }
  if (action.type === "discard" || !state) return undefined;

  const { match } = state;
  const withStatus = (status: Match["status"]) => ({ ...state, match: { ...match, status } });
  switch (action.type) {
    case "pause":
      return match.status === "running" ? withStatus("paused") : state;
    case "resume":
      return match.status === "paused" ? withStatus("running") : state;
    case "finish":
      return match.status === "finished" ? state : { ...state, match: { ...match, status: "finished", finishedAt: action.at } };
    case "event": {
      if (match.status !== "running") return state;
      if (action.event.type === "uncertain") {
        const { event } = action.event;
        return state.uncertain.some((u) => u.id === event.id) ? state : { ...state, uncertain: [...state.uncertain, event] };
      }
      const { move } = action.event;
      if (move.matchId !== match.id || state.moves.some((m) => m.id === move.id)) return state;
      return { ...state, match: { ...match, lastSequence: move.sequence }, moves: [...state.moves, move] };
    }
  }
}
