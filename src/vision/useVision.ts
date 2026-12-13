import { useCallback, useEffect, useRef, useState } from "react";
import { emptyMetrics, type Metrics } from "../diagnostics/metrics";
import type { FrameResult } from "../domain/types";
import type { VisionClient } from "./client";

/** Liga os quadros da câmera ao Worker e acumula as métricas. */
export function useVision(createClient: () => VisionClient, onResult: (result: FrameResult) => void) {
  const client = useRef<VisionClient>(undefined);
  const listener = useRef(onResult);
  listener.current = onResult;
  const [ready, setReady] = useState(false);
  const [metrics, setMetrics] = useState<Metrics>(emptyMetrics);

  const fail = useCallback((error: unknown) => {
    const lastError = error instanceof Error ? error.message : String(error);
    setMetrics((m) => ({ ...m, errors: m.errors + 1, lastError }));
  }, []);

  useEffect(() => {
    let active = true;
    let created: VisionClient;
    try {
      created = createClient();
    } catch (error) {
      fail(error);
      return;
    }
    client.current = created;
    created.initialize("").then(() => active && setReady(true), (error) => active && fail(error));
    return () => {
      active = false;
      client.current = undefined;
      setReady(false);
      void created.dispose().catch(() => {});
    };
  }, [createClient, fail]);

  const onFrame = useCallback(
    async (frame: ImageBitmap, capturedAt: number) => {
      const current = client.current;
      if (!current) return frame.close();
      try {
        const result = await current.analyze(frame, capturedAt);
        setMetrics((m) => ({ ...m, analyzed: m.analyzed + 1, lastMs: result.processingMs, detections: result.detections.length }));
        listener.current(result);
      } catch (error) {
        fail(error);
      }
    },
    [fail],
  );

  const onDrop = useCallback((dropped: number) => setMetrics((m) => (m.dropped === dropped ? m : { ...m, dropped })), []);

  const reset = useCallback(() => void client.current?.reset().catch(fail), [fail]);

  return { ready, metrics, reset, onFrame: ready ? onFrame : undefined, onDrop };
}
