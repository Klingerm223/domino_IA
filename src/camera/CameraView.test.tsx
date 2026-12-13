import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeFrame, fakeStream } from "../test/camera";
import { createCameraController } from "./controller";
import { CameraView } from "./CameraView";

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "readyState", "get").mockReturnValue(4);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("CameraView", () => {
  it("explica o uso da câmera antes de pedir a permissão", () => {
    const getUserMedia = vi.fn();
    render(<CameraView controller={createCameraController({ getUserMedia })} />);
    expect(screen.getByText(/não são gravadas nem enviadas/)).toBeInTheDocument();
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("permissão negada mostra como liberar a câmera", async () => {
    const denied = Object.assign(new Error(), { name: "NotAllowedError" });
    render(<CameraView controller={createCameraController({ getUserMedia: vi.fn().mockRejectedValue(denied) })} />);
    fireEvent.click(screen.getByRole("button", { name: "Ativar câmera" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Libere a permissão");
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
  });

  it("entrega quadros ao consumidor e para quando a tela fica oculta", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("createImageBitmap", vi.fn(async () => fakeFrame()));
    const controller = createCameraController({ getUserMedia: async () => fakeStream().stream });
    const onFrame = vi.fn(async (_frame: ImageBitmap) => {});
    const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    render(<CameraView controller={controller} onFrame={onFrame} />);
    await act(() => controller.start());

    await act(() => vi.advanceTimersByTimeAsync(400));
    expect(onFrame).toHaveBeenCalledTimes(2);

    visibility.mockReturnValue("hidden");
    await act(() => vi.advanceTimersByTimeAsync(400));
    expect(onFrame).toHaveBeenCalledTimes(2);

    visibility.mockReturnValue("visible");
    fireEvent(document, new Event("visibilitychange"));
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(onFrame).toHaveBeenCalledTimes(3);
  });
});
