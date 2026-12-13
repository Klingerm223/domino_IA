import type { WorkerLike } from "../vision/client";
import { createWorkerHost } from "../vision/host";
import type { VisionPipeline } from "../vision/pipeline";

/** Worker em memória: mesma lógica e mesmo protocolo, sem outra thread. */
export function inMemoryWorker(pipeline: VisionPipeline): WorkerLike {
  const worker: WorkerLike = {
    onmessage: null,
    onerror: null,
    terminate() {},
    postMessage(message) {
      queueMicrotask(() => void handle(message));
    },
  };
  const handle = createWorkerHost(pipeline, (data) => worker.onmessage?.({ data } as MessageEvent));
  return worker;
}
