import { useEffect, useState } from "react";
import { createCameraController, type CameraController } from "./camera/controller";
import { CameraView } from "./camera/CameraView";
import { Panel } from "./diagnostics/Panel";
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
  const vision = useVision(createClient, () => {});
  const diagnostics = import.meta.env.DEV || new URLSearchParams(location.search).has("diag");

  return (
    <main>
      <h1>Dominó ao vivo</h1>
      <CameraView controller={controller} onFrame={vision.onFrame} onDrop={vision.onDrop} />
      {diagnostics && <Panel metrics={vision.metrics} />}
    </main>
  );
}
