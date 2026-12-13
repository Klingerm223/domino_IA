export type CameraStatus = "idle" | "requesting" | "active" | "denied" | "unavailable" | "interrupted";

export interface CameraState {
  status: CameraStatus;
  stream?: MediaStream;
}

export interface CameraController {
  readonly state: CameraState;
  subscribe(listener: (state: CameraState) => void): () => void;
  start(): Promise<void>;
  /** Chamado quando a aplicação volta ao primeiro plano. */
  resume(): Promise<void>;
  stop(): void;
}

const constraints: MediaStreamConstraints = {
  audio: false,
  video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
};

export function createCameraController(devices: Pick<MediaDevices, "getUserMedia"> | undefined): CameraController {
  let state: CameraState = { status: "idle" };
  // Cada start/stop invalida pedidos de câmera que ainda não responderam.
  let generation = 0;
  const listeners = new Set<(state: CameraState) => void>();

  const set = (next: CameraState) => {
    state = next;
    listeners.forEach((listener) => listener(state));
  };

  const release = () => state.stream?.getTracks().forEach((track) => track.stop());

  const start = async () => {
    if (state.status === "requesting" || state.status === "active") return;
    if (!devices) return set({ status: "unavailable" });
    const current = ++generation;
    release();
    set({ status: "requesting" });
    try {
      const stream = await devices.getUserMedia(constraints);
      if (current !== generation) return stream.getTracks().forEach((track) => track.stop());
      stream.getVideoTracks().forEach((track) =>
        track.addEventListener("ended", () => {
          if (current === generation) set({ status: "interrupted" });
        }),
      );
      set({ status: "active", stream });
    } catch (error) {
      if (current !== generation) return;
      const name = error instanceof Error ? error.name : "";
      set({ status: name === "NotAllowedError" || name === "SecurityError" ? "denied" : "unavailable" });
    }
  };

  return {
    get state() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    start,
    async resume() {
      const ended = state.stream?.getVideoTracks().every((track) => track.readyState === "ended");
      if (state.status === "interrupted" || (state.status === "active" && ended)) {
        release();
        set({ status: "interrupted" });
        await start();
      }
    },
    stop() {
      generation += 1;
      release();
      set({ status: "idle" });
    },
  };
}
