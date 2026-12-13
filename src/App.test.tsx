import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { createCameraController } from "./camera/controller";
import { createUpdateController } from "./pwa/update";
import { createRepository } from "./state/db";
import { fakeFrame, fakeStream } from "./test/camera";
import { inMemoryWorker } from "./test/worker";
import { createVisionClient } from "./vision/client";
import { createFakePipeline } from "./vision/fakePipeline";
import { boxAt, scriptMatch } from "./vision/script";

// O jsdom não decodifica vídeo: a avaliação da imagem é testada à parte.
vi.mock("./setup/captureQuality", () => ({ readVideoPixels: () => ({}), assessQuality: () => [] }));

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "readyState", "get").mockReturnValue(4);
  vi.stubGlobal("createImageBitmap", vi.fn(async () => fakeFrame()));
});
afterEach(() => vi.unstubAllGlobals());

const stray = { box: boxAt(0.5, 0.65), detectionConfidence: 0.9, leftPips: 0 as const, rightPips: 3 as const, readingConfidence: 0.9 };

describe("App", () => {
  it("prepara, registra jogadas, avisa a incerteza, encerra e começa outra", async () => {
    const frames = scriptMatch([{ player: 2, pips: [6, 3] }, { player: 4, pips: [1, 1] }]);
    const last = frames.at(-1)!;
    frames.push(...Array.from({ length: 8 }, () => [...last, stray]));
    const updates = createUpdateController();
    const inProgress = vi.spyOn(updates, "setMatchInProgress");
    render(
      <App
        camera={createCameraController({ getUserMedia: async () => fakeStream().stream })}
        createClient={() => createVisionClient(inMemoryWorker(createFakePipeline(frames)))}
        repository={createRepository("app-test")}
        updates={updates}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Dominó ao vivo" })).toBeInTheDocument();
    fireEvent.click(await screen.findByRole("button", { name: "Ativar câmera" }));
    fireEvent.click(screen.getByRole("checkbox"));
    const start = screen.getByRole("button", { name: "Iniciar partida" });
    await vi.waitFor(() => expect(start).toBeEnabled(), { timeout: 3000 });
    fireEvent.click(start);
    expect(inProgress).toHaveBeenLastCalledWith(true);

    expect(await screen.findByRole("alert", {}, { timeout: 10_000 })).toHaveTextContent("(0/3)");
    const second = screen.getByRole("region", { name: "Jogador 2" });
    expect(within(second).getByText("3/6")).toBeInTheDocument();
    const fourth = screen.getByRole("region", { name: "Jogador 4" });
    expect(within(fourth).getByText("★ nova")).toBeInTheDocument();
    expect(within(second).queryByText("★ nova")).not.toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Jogador 1" })).getByText("Nenhuma jogada")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Encerrar partida" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar encerramento" }));
    expect(screen.getByRole("region", { name: "Resultado" })).toHaveTextContent("Jogadas sem registro: 1");
    expect(inProgress).toHaveBeenLastCalledWith(false);

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Nova partida" })));
    expect(screen.getByRole("region", { name: "Preparação" })).toBeInTheDocument();
  }, 20_000);

  it("avisa quando não consegue ler o que estava salvo", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const repository = { load: async () => Promise.reject(new Error("x")), save: async () => {}, clear: async () => {} };
    render(<App repository={repository} createClient={() => createVisionClient(inMemoryWorker(createFakePipeline()))} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("salvar");
  });
});
