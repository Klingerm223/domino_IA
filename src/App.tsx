import { useEffect, useState } from "react";
import { createCameraController, type CameraController } from "./camera/controller";
import { CameraView } from "./camera/CameraView";

export function App({ camera }: { camera?: CameraController }) {
  const [controller] = useState(() => camera ?? createCameraController(navigator.mediaDevices));
  useEffect(() => () => controller.stop(), [controller]);

  return (
    <main>
      <h1>Dominó ao vivo</h1>
      <CameraView controller={controller} />
    </main>
  );
}
