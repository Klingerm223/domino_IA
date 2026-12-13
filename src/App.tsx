import { useCallback, useEffect, useRef, useState } from "react";
import { createCameraController, type CameraController, type CameraStatus } from "./camera/controller";
import { CameraView } from "./camera/CameraView";
import { Panel } from "./diagnostics/Panel";
import type { TableLayout } from "./domain/types";
import { defaultLayout } from "./domain/zones";
import { LiveScreen } from "./match/LiveScreen";
import { SummaryScreen } from "./match/SummaryScreen";
import { updateController, type UpdateController } from "./pwa/update";
import { assessQuality, readVideoPixels } from "./setup/captureQuality";
import { SetupScreen } from "./setup/SetupScreen";
import { ZoneEditor } from "./setup/ZoneEditor";
import { createRepository, type Repository } from "./state/db";
import { useMatch } from "./state/useMatch";
import type { VisionClient } from "./vision/client";
import { createVisionWorkerClient } from "./vision/createWorker";
import { useVision } from "./vision/useVision";

interface Props {
  camera?: CameraController;
  createClient?: () => VisionClient;
  repository?: Repository;
  updates?: UpdateController;
}

export function App({ camera, createClient = createVisionWorkerClient, repository, updates = updateController }: Props) {
  const [controller] = useState(() => camera ?? createCameraController(navigator.mediaDevices));
  const [storage] = useState(() => repository ?? createRepository());
  useEffect(() => () => controller.stop(), [controller]);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [layout, setLayout] = useState<TableLayout>(defaultLayout);
  const video = useRef<HTMLVideoElement>(null);
  const match = useMatch(storage, updates);
  const vision = useVision(createClient, match.processFrame);
  const diagnostics = import.meta.env.DEV || new URLSearchParams(location.search).has("diag");

  const phase = match.state?.match.status;
  const playing = phase === "running" || phase === "paused";
  const { pause, resume } = match;

  useEffect(() => {
    if (status === "active") resume();
    else pause();
  }, [status, phase, pause, resume]);

  useEffect(() => {
    if (phase !== "finished") return;
    controller.stop();
    setStatus("idle");
  }, [phase, controller]);

  const checkQuality = useCallback(() => {
    const pixels = video.current && readVideoPixels(video.current);
    return pixels ? assessQuality(pixels) : undefined;
  }, []);

  return (
    <main className={playing ? "playing" : undefined}>
      <h1>Dominó ao vivo</h1>
      <p className="demo">Modo demonstração: as jogadas são simuladas, o reconhecimento real ainda não foi instalado.</p>
      {match.storageFailed && <p role="alert">⚠ Não foi possível salvar a partida neste aparelho.</p>}
      {playing && vision.metrics.errors > 0 && (
        <p role="alert">⚠ O reconhecimento teve falhas. Confira o histórico.</p>
      )}
      {match.state && playing && (
        <LiveScreen
          moves={match.state.moves}
          uncertain={match.state.uncertain}
          paused={phase === "paused"}
          resyncing={match.resyncing}
          onFinish={match.finish}
        />
      )}
      {match.state && phase === "finished" && (
        <SummaryScreen moves={match.state.moves} uncertain={match.state.uncertain} onNewMatch={match.discard} />
      )}
      {match.loaded && phase !== "finished" && (
        <CameraView
          controller={controller}
          videoRef={video}
          onStatus={setStatus}
          onFrame={phase === "running" ? vision.onFrame : undefined}
          onDrop={vision.onDrop}
          overlay={<ZoneEditor layout={match.state?.layout ?? layout} editable={!match.state} onChange={setLayout} />}
        />
      )}
      {match.loaded && !match.state && (
        <SetupScreen
          cameraActive={status === "active"}
          checkQuality={checkQuality}
          onStart={() => {
            vision.reset();
            match.start(layout);
          }}
        />
      )}
      {diagnostics && <Panel metrics={vision.metrics} />}
    </main>
  );
}
