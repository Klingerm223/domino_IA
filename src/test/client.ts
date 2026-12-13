import { vi } from "vitest";
import type { VisionClient } from "../vision/client";

export const stubClient = (): VisionClient => ({
  initialize: vi.fn(async () => {}),
  analyze: vi.fn(async () => ({ capturedAt: 0, detections: [], processingMs: 1 })),
  reset: vi.fn(async () => {}),
  dispose: vi.fn(async () => {}),
});
