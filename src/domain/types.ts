export type PipValue = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type Player = 1 | 2 | 3 | 4;
export const players: readonly Player[] = [1, 2, 3, 4];

export interface Point {
  x: number;
  y: number;
}

/** [x1, y1, x2, y2], normalizado entre zero e um como as zonas. */
export type Box = [number, number, number, number];

export interface PlayerZone {
  player: Player;
  polygon: Point[];
}

export interface TableLayout {
  zones: PlayerZone[];
  center: Point[];
}

export interface TileDetection {
  box: Box;
  detectionConfidence: number;
  leftPips?: PipValue;
  rightPips?: PipValue;
  readingConfidence?: number;
}

export interface FrameResult {
  capturedAt: number;
  detections: TileDetection[];
  processingMs: number;
}

export interface TrackObservation {
  box: Box;
  capturedAt: number;
  detectionConfidence: number;
  leftPips?: PipValue;
  rightPips?: PipValue;
  readingConfidence?: number;
}

export interface TileTrack {
  id: string;
  originPlayer?: Player;
  observations: TrackObservation[];
  stableFrames: number;
  status: "tracking" | "confirmed" | "uncertain" | "discarded";
}

export interface MoveEvent {
  id: string;
  matchId: string;
  player: Player;
  leftPips: PipValue;
  rightPips: PipValue;
  sequence: number;
  confidence: number;
  playedAt: number;
}

export type UncertainReason = "unknown-origin" | "unreadable" | "inconsistent-reading" | "low-confidence";

export interface UncertainEvent {
  id: string;
  matchId: string;
  at: number;
  reason: UncertainReason;
  player?: Player;
  pips?: [PipValue, PipValue];
  confidence: number;
}
