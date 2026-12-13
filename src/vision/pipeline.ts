import type { FrameResult } from "../domain/types";

export interface VisionPipeline {
  initialize(modelUrl: string): Promise<void>;
  /** Não é dono do quadro: quem chama o fecha depois. */
  analyze(frame: ImageBitmap, capturedAt: number): Promise<FrameResult>;
  reset(): void;
  dispose(): Promise<void>;
}
