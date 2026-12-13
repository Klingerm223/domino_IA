import type { TileDetection } from "../domain/types";
import type { VisionPipeline } from "./pipeline";
import { demoMoves, scriptMatch } from "./script";

/** Pipeline provisório: ignora a imagem e devolve um roteiro. Sai quando o detector real chegar. */
export function createFakePipeline(frames: TileDetection[][] = scriptMatch(demoMoves)): VisionPipeline {
  let index = 0;
  return {
    async initialize() {},
    async analyze(_frame, capturedAt) {
      const detections = frames[Math.min(index, frames.length - 1)] ?? [];
      index += 1;
      return { capturedAt, detections, processingMs: 0 };
    },
    reset() {
      index = 0;
    },
    async dispose() {},
  };
}
