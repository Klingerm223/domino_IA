import { useCallback, useEffect, useRef, useState } from "react";
import { createCameraController, type CameraController, type CameraStatus } from "./camera/controller";
import { CameraView } from "./camera/CameraView";
import { Panel } from "./diagnostics/Panel";
import type { TableLayout } from "./domain/types";
import { defaultLayout } from "./domain/zones";
import { assessQuality, readVideoPixels } from "./setup/captureQuality";
import { SetupScreen } from "./setup/SetupScreen";
import { ZoneEditor } from "./setup/ZoneEditor";
import type { VisionClient } from "./vision/client";
import { createVisionWorkerClient } from "./vision/createWorker";
import { useVision } from "./vision/useVision";

interface Props {
  camera?: CameraController;
  createClient?: () => VisionClient;
}

export function App({ camera, createClient = createVisionWorkerClient }: Props) {
  const [controller] = useState(() => camera ?? createCameraController(navigator.mediaDevices));
  useEffect(() => () => controller.stop(), [controller]);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [layout, setLayout] = useState<TableLayout>(defaultLayout);
  const [started, setStarted] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const vision = useVision(createClient, () => {});
  const diagnostics = import.meta.env.DEV || new URLSearchParams(location.search).has("diag");

  const checkQuality = useCallback(() => {
    const pixels = video.current && readVideoPixels(video.current);
    return pixels ? assessQuality(pixels) : undefined;
  }, []);

  return (
    <main>
      <h1>Dominó ao vivo</h1>
      <CameraView
        controller={controller}
        videoRef={video}
        onStatus={setStatus}
        onFrame={started ? vision.onFrame : undefined}
        onDrop={vision.onDrop}
        overlay={<ZoneEditor layout={layout} editable={!started} onChange={setLayout} />}
      />
      {!started && (
        <SetupScreen cameraActive={status === "active"} checkQuality={checkQuality} onStart={() => setStarted(true)} />
      )}
      {started && <p role="status">Partida em andamento</p>}
      {diagnostics && <Panel metrics={vision.metrics} />}
    </main>
  );
}
