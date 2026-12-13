import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { TableLayout } from "../domain/types";
import { defaultLayout } from "../domain/zones";
import { SetupScreen } from "./SetupScreen";
import { ZoneEditor } from "./ZoneEditor";

afterEach(() => vi.useRealTimers());

const start = () => screen.getByRole("button", { name: "Iniciar partida" });

describe("SetupScreen", () => {
  it("só libera o início com câmera, imagem avaliada e visibilidade confirmada", async () => {
    vi.useFakeTimers();
    const onStart = vi.fn();
    render(<SetupScreen cameraActive checkQuality={() => []} onStart={onStart} />);
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(start()).toBeDisabled();

    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(start());
    expect(onStart).toHaveBeenCalled();
  });

  it("mostra o aviso de captura ruim", async () => {
    vi.useFakeTimers();
    render(<SetupScreen cameraActive checkQuality={() => ["dark"]} onStart={() => {}} />);
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(screen.getByRole("alert")).toHaveTextContent("escura");
  });

  it("sem câmera o início fica bloqueado", () => {
    render(<SetupScreen cameraActive={false} checkQuality={() => []} onStart={() => {}} />);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(start()).toBeDisabled();
  });
});

function Editor({ onLayout }: { onLayout: (layout: TableLayout) => void }) {
  const [layout, setLayout] = useState(defaultLayout);
  return (
    <ZoneEditor
      layout={layout}
      editable
      onChange={(next) => {
        setLayout(next);
        onLayout(next);
      }}
    />
  );
}

describe("ZoneEditor", () => {
  const corner = () => screen.getByRole("button", { name: "Canto 1 da zona do jogador 1" });

  it("move um canto pelas setas e recusa sobreposição", () => {
    const onLayout = vi.fn();
    render(<Editor onLayout={onLayout} />);
    fireEvent.keyDown(corner(), { key: "ArrowRight" });
    expect(onLayout.mock.lastCall![0].zones[0].polygon[0].x).toBeCloseTo(0.22);

    for (let i = 0; i < 3; i += 1) fireEvent.keyDown(corner(), { key: "ArrowUp" });
    expect(screen.getByRole("alert")).toHaveTextContent("invade");
    expect(onLayout).toHaveBeenCalledTimes(1);
  });

  it("move um canto arrastando", () => {
    const onLayout = vi.fn();
    render(<Editor onLayout={onLayout} />);
    vi.spyOn(HTMLDivElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect);
    // O jsdom não tem um ponteiro real para capturar.
    HTMLButtonElement.prototype.setPointerCapture = vi.fn();
    fireEvent.pointerDown(corner());
    fireEvent(corner(), new MouseEvent("pointermove", { bubbles: true, clientX: 60, clientY: 85 }));
    fireEvent.pointerUp(corner());
    expect(onLayout.mock.lastCall![0].zones[0].polygon[0]).toEqual({ x: 0.3, y: 0.85 });
  });
});
