import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { CameraController, CameraState } from "./controller";
import { createFrameSampler, type FrameConsumer } from "./frameSampler";

interface Props {
  controller: CameraController;
  onFrame?: FrameConsumer;
  intervalMs?: number;
  onDrop?: (dropped: number) => void;
  /** Conteúdo desenhado sobre a prévia, no mesmo retângulo do vídeo. */
  overlay?: ReactNode;
  onStatus?: (status: CameraState["status"]) => void;
  videoRef?: RefObject<HTMLVideoElement | null>;
}

const problems: Partial<Record<CameraState["status"], string>> = {
  denied: "A câmera foi bloqueada. Libere a permissão de câmera nas configurações do site e tente de novo.",
  unavailable: "Nenhuma câmera disponível. Feche outros aplicativos que a usam e tente de novo.",
  interrupted: "A câmera foi interrompida.",
};

export function CameraView({ controller, onFrame, onDrop, intervalMs = 200, overlay, onStatus, videoRef }: Props) {
  const [state, setState] = useState(controller.state);
  const ownVideo = useRef<HTMLVideoElement>(null);
  const video = videoRef ?? ownVideo;
  const statusListener = useRef(onStatus);
  statusListener.current = onStatus;
  const consumer = useRef(onFrame);
  consumer.current = onFrame;
  const dropListener = useRef(onDrop);
  dropListener.current = onDrop;

  useEffect(() => {
    setState(controller.state);
    return controller.subscribe(setState);
  }, [controller]);

  useEffect(() => statusListener.current?.(state.status), [state.status]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") void controller.resume();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [controller]);

  useEffect(() => {
    const element = video.current;
    if (state.status !== "active" || !element) return;
    element.srcObject = state.stream ?? null;
    void element.play()?.catch(() => {});

    const sampler = createFrameSampler(async (frame, capturedAt) => {
      if (consumer.current) await consumer.current(frame, capturedAt);
      else frame.close();
    });
    let capturing = false;
    let stopped = false;
    const timer = setInterval(async () => {
      if (capturing || !consumer.current || document.visibilityState === "hidden" || element.readyState < 2) return;
      capturing = true;
      try {
        const capturedAt = Date.now();
        const frame = await createImageBitmap(element);
        if (stopped) frame.close();
        else {
          sampler.push(frame, capturedAt);
          dropListener.current?.(sampler.dropped);
        }
      } catch (error) {
        console.error("Falha ao capturar quadro", error);
      } finally {
        capturing = false;
      }
    }, intervalMs);

    return () => {
      stopped = true;
      clearInterval(timer);
      sampler.clear();
    };
  }, [state, intervalMs, video]);

  const problem = problems[state.status];

  return (
    <section aria-label="Câmera">
      {state.status === "idle" && (
        <>
          <p>
            A câmera observa a mesa para registrar as jogadas. As imagens são processadas só neste aparelho e não são
            gravadas nem enviadas.
          </p>
          <button type="button" onClick={() => void controller.start()}>
            Ativar câmera
          </button>
        </>
      )}
      {state.status === "requesting" && <p role="status">Aguardando a permissão da câmera…</p>}
      {problem && (
        <>
          <p role="alert">⚠ {problem}</p>
          <button type="button" onClick={() => void controller.start()}>
            Tentar de novo
          </button>
        </>
      )}
      <div className="preview" hidden={state.status !== "active"}>
        <video ref={video} muted playsInline aria-label="Prévia da mesa" />
        {overlay}
      </div>
    </section>
  );
}
