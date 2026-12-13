import type { FrameResult } from "../domain/types";

export type WorkerRequest =
  | { type: "INITIALIZE"; id: number; modelUrl: string }
  | { type: "ANALYZE_FRAME"; id: number; frame: ImageBitmap; capturedAt: number }
  | { type: "RESET"; id: number }
  | { type: "DISPOSE"; id: number };

export type WorkerErrorCode = "NOT_INITIALIZED" | "BUSY" | "PIPELINE_FAILED";

export type WorkerResponse =
  | { type: "DONE"; id: number }
  | { type: "FRAME_RESULT"; id: number; result: FrameResult }
  | { type: "ERROR"; id: number; code: WorkerErrorCode; message: string };
