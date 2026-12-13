import type { WorkerRequest, WorkerResponse } from "./messages";
import type { VisionPipeline } from "./pipeline";

/** Lógica do Worker, separada para ser testada sem um Worker de verdade. */
export function createWorkerHost(pipeline: VisionPipeline, post: (response: WorkerResponse) => void) {
  let ready = false;
  let busy = false;

  return async function handle(request: WorkerRequest): Promise<void> {
    const { id } = request;
    const fail = (error: unknown) =>
      post({ type: "ERROR", id, code: "PIPELINE_FAILED", message: error instanceof Error ? error.message : String(error) });

    switch (request.type) {
      case "INITIALIZE":
        try {
          await pipeline.initialize(request.modelUrl);
          ready = true;
          post({ type: "DONE", id });
        } catch (error) {
          fail(error);
        }
        return;
      case "ANALYZE_FRAME":
        try {
          if (!ready) {
            post({ type: "ERROR", id, code: "NOT_INITIALIZED", message: "Pipeline não inicializado" });
          } else if (busy) {
            post({ type: "ERROR", id, code: "BUSY", message: "Já há um quadro em processamento" });
          } else {
            busy = true;
            try {
              post({ type: "FRAME_RESULT", id, result: await pipeline.analyze(request.frame, request.capturedAt) });
            } catch (error) {
              fail(error);
            } finally {
              busy = false;
            }
          }
        } finally {
          request.frame.close();
        }
        return;
      case "RESET":
        pipeline.reset();
        post({ type: "DONE", id });
        return;
      case "DISPOSE":
        ready = false;
        try {
          await pipeline.dispose();
          post({ type: "DONE", id });
        } catch (error) {
          fail(error);
        }
    }
  };
}
