export interface QualityThresholds {
  /** Brilho médio mínimo, de 0 a 255. */
  minBrightness: number;
  /** Fração máxima de pixels estourados. */
  maxSaturated: number;
  /** Variância mínima do laplaciano. */
  minSharpness: number;
}

/** Valores iniciais, a calibrar no aparelho de referência. */
export const defaultThresholds: QualityThresholds = { minBrightness: 60, maxSaturated: 0.25, minSharpness: 40 };

export type QualityIssue = "dark" | "saturated" | "blurred";

export interface PixelData {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export function assessQuality({ data, width, height }: PixelData, thresholds = defaultThresholds): QualityIssue[] {
  const gray = new Float64Array(width * height);
  let sum = 0;
  let saturated = 0;
  for (let i = 0; i < gray.length; i += 1) {
    const value = 0.299 * data[i * 4]! + 0.587 * data[i * 4 + 1]! + 0.114 * data[i * 4 + 2]!;
    gray[i] = value;
    sum += value;
    if (value >= 250) saturated += 1;
  }
  // Uma imagem escura ou estourada não permite medir o foco.
  if (sum / gray.length < thresholds.minBrightness) return ["dark"];
  if (saturated / gray.length > thresholds.maxSaturated) return ["saturated"];

  let total = 0;
  let squares = 0;
  let count = 0;
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      const value = gray[i - 1]! + gray[i + 1]! + gray[i - width]! + gray[i + width]! - 4 * gray[i]!;
      total += value;
      squares += value * value;
      count += 1;
    }
  }
  return squares / count - (total / count) ** 2 < thresholds.minSharpness ? ["blurred"] : [];
}

/** Lê o vídeo numa escala pequena; devolve undefined enquanto não houver imagem. */
export function readVideoPixels(video: HTMLVideoElement, width = 320): PixelData | undefined {
  if (!video.videoWidth) return undefined;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * video.videoHeight) / video.videoWidth);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return undefined;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}
