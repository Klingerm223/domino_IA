import { describe, expect, it, vi } from "vitest";
import { assessQuality, readVideoPixels } from "./captureQuality";

function image(value: (x: number, y: number) => number, size = 32) {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) data.fill(value(x, y), (y * size + x) * 4, (y * size + x) * 4 + 4);
  }
  return { data, width: size, height: size };
}

describe("assessQuality", () => {
  it.each([
    ["quase preta", image(() => 5), ["dark"]],
    ["saturada", image(() => 255), ["saturated"]],
    ["desfocada", image((x) => 100 + x), ["blurred"]],
    ["nítida", image((x, y) => ((x + y) % 2 ? 180 : 80)), []],
  ])("imagem %s", (_name, pixels, expected) => {
    expect(assessQuality(pixels)).toEqual(expected);
  });

  it("sem vídeo não há pixels", () => {
    expect(readVideoPixels({ videoWidth: 0 } as HTMLVideoElement)).toBeUndefined();
  });

  it("reduz o quadro para a largura de análise", () => {
    const drawImage = vi.fn();
    const getImageData = vi.fn((_x: number, _y: number, width: number, height: number) => ({ width, height }));
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage, getImageData } as never);
    const pixels = readVideoPixels({ videoWidth: 1920, videoHeight: 1080 } as HTMLVideoElement);
    expect(pixels).toMatchObject({ width: 320, height: 180 });
    vi.restoreAllMocks();
  });
});
