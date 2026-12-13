import { describe, expect, it, vi } from "vitest";
import { fakeStream } from "../test/camera";
import { createCameraController } from "./controller";

const named = (name: string) => Object.assign(new Error(name), { name });

describe("createCameraController", () => {
  it("pede a câmera traseira sem áudio", async () => {
    const getUserMedia = vi.fn(async (_constraints?: MediaStreamConstraints) => fakeStream().stream);
    const controller = createCameraController({ getUserMedia });
    await controller.start();

    expect(controller.state.status).toBe("active");
    expect(getUserMedia.mock.calls[0]![0]).toMatchObject({
      audio: false,
      video: { facingMode: { ideal: "environment" } },
    });
  });

  it.each([
    ["NotAllowedError", "denied"],
    ["NotFoundError", "unavailable"],
  ])("erro %s vira o estado %s", async (name, status) => {
    const controller = createCameraController({ getUserMedia: vi.fn().mockRejectedValue(named(name)) });
    await controller.start();
    expect(controller.state.status).toBe(status);
  });

  it("sem API de câmera fica indisponível", async () => {
    const controller = createCameraController(undefined);
    await controller.start();
    expect(controller.state.status).toBe("unavailable");
  });

  it("trilha encerrada interrompe, e voltar ao primeiro plano retoma", async () => {
    const first = fakeStream();
    const getUserMedia = vi.fn().mockResolvedValueOnce(first.stream).mockResolvedValue(fakeStream().stream);
    const controller = createCameraController({ getUserMedia });
    await controller.start();

    first.track.readyState = "ended";
    first.track.dispatchEvent(new Event("ended"));
    expect(controller.state.status).toBe("interrupted");

    await controller.resume();
    expect(controller.state.status).toBe("active");
    expect(getUserMedia).toHaveBeenCalledTimes(2);
  });

  it("retoma quando a trilha morreu sem avisar, e não mexe na que está viva", async () => {
    const first = fakeStream();
    const getUserMedia = vi.fn().mockResolvedValueOnce(first.stream).mockResolvedValue(fakeStream().stream);
    const controller = createCameraController({ getUserMedia });
    await controller.start();
    await controller.resume();
    expect(getUserMedia).toHaveBeenCalledTimes(1);

    first.track.readyState = "ended";
    await controller.resume();
    expect(getUserMedia).toHaveBeenCalledTimes(2);
  });

  it("stop encerra todas as trilhas", async () => {
    const { stream, track } = fakeStream();
    const controller = createCameraController({ getUserMedia: async () => stream });
    await controller.start();
    controller.stop();
    expect(track.stop).toHaveBeenCalled();
    expect(controller.state.status).toBe("idle");
  });

  it("uma resposta que chega depois de stop é descartada", async () => {
    const { stream, track } = fakeStream();
    let resolve!: (value: MediaStream) => void;
    const controller = createCameraController({ getUserMedia: () => new Promise((r) => (resolve = r)) });
    const starting = controller.start();
    controller.stop();
    resolve(stream);
    await starting;

    expect(track.stop).toHaveBeenCalled();
    expect(controller.state.status).toBe("idle");
  });
});
