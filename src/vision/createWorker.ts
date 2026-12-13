import { createVisionClient, type VisionClient } from "./client";

export function createVisionWorkerClient(): VisionClient {
  return createVisionClient(new Worker(new URL("./worker.ts", import.meta.url), { type: "module" }));
}
