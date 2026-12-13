export type FrameConsumer = (frame: ImageBitmap, capturedAt: number) => Promise<void>;

export interface FrameSampler {
  /** Recebe um quadro novo. O sampler fecha os descartados; o consumidor fica dono dos entregues. */
  push(frame: ImageBitmap, capturedAt: number): void;
  clear(): void;
  readonly dropped: number;
}

export function createFrameSampler(consume: FrameConsumer): FrameSampler {
  let busy = false;
  let dropped = 0;
  let pending: { frame: ImageBitmap; capturedAt: number } | undefined;

  const drop = () => {
    if (!pending) return;
    pending.frame.close();
    pending = undefined;
    dropped += 1;
  };

  const deliver = async (frame: ImageBitmap, capturedAt: number) => {
    busy = true;
    try {
      await consume(frame, capturedAt);
    } catch (error) {
      console.error("Falha ao processar quadro", error);
    } finally {
      busy = false;
      const next = pending;
      pending = undefined;
      if (next) void deliver(next.frame, next.capturedAt);
    }
  };

  return {
    push(frame, capturedAt) {
      if (!busy) {
        void deliver(frame, capturedAt);
        return;
      }
      drop();
      pending = { frame, capturedAt };
    },
    clear: drop,
    get dropped() {
      return dropped;
    },
  };
}
