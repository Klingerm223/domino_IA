import type { FrameResult } from "../domain/types";
import type { WorkerRequest, WorkerResponse } from "./messages";

export interface WorkerLike {
  postMessage(message: WorkerRequest, transfer?: Transferable[]): void;
  onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  terminate(): void;
}

export interface VisionClient {
  initialize(modelUrl: string): Promise<void>;
  /** Transfere o quadro ao Worker, que o fecha. */
  analyze(frame: ImageBitmap, capturedAt: number): Promise<FrameResult>;
  reset(): Promise<void>;
  dispose(): Promise<void>;
}

type Payload = WorkerRequest extends infer R ? (R extends WorkerRequest ? Omit<R, "id"> : never) : never;

export function createVisionClient(worker: WorkerLike): VisionClient {
  let nextId = 0;
  let dead: Error | undefined;
  const waiting = new Map<number, { resolve: (r: WorkerResponse) => void; reject: (e: Error) => void }>();

  const failAll = (error: Error) => {
    dead = error;
    waiting.forEach(({ reject }) => reject(error));
    waiting.clear();
  };

  worker.onmessage = ({ data }) => {
    const entry = waiting.get(data.id);
    if (!entry) return;
    waiting.delete(data.id);
    if (data.type === "ERROR") entry.reject(new Error(`${data.code}: ${data.message}`));
    else entry.resolve(data);
  };
  worker.onerror = (event) => failAll(new Error(`O Worker de visão parou: ${event.message}`));

  const send = (payload: Payload, transfer: Transferable[] = []) =>
    new Promise<WorkerResponse>((resolve, reject) => {
      if (dead) return reject(dead);
      const id = ++nextId;
      waiting.set(id, { resolve, reject });
      worker.postMessage({ ...payload, id } as WorkerRequest, transfer);
    });

  return {
    async initialize(modelUrl) {
      await send({ type: "INITIALIZE", modelUrl });
    },
    async analyze(frame, capturedAt) {
      if (dead) {
        frame.close();
        throw dead;
      }
      const response = await send({ type: "ANALYZE_FRAME", frame, capturedAt }, [frame]);
      if (response.type !== "FRAME_RESULT") throw new Error("Resposta inesperada do Worker");
      return response.result;
    },
    async reset() {
      await send({ type: "RESET" });
    },
    async dispose() {
      if (dead) return;
      await send({ type: "DISPOSE" });
      worker.terminate();
      failAll(new Error("Worker de visão encerrado"));
    },
  };
}
