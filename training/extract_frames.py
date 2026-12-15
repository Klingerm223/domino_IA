"""Uso: python extract_frames.py video.mp4 data/raw/2026-12-20-partida-1 [opções]

Extrai de um vídeo os quadros que valem como foto de treino: um a cada `--every` segundos,
sem os borrados e sem os quase idênticos ao último guardado. Cada vídeo é uma sessão.
Cria também frames.csv (quadro e instante), útil para alinhar com a lista de jogadas.

  --every S         intervalo entre candidatos, em segundos (padrão 1.5)
  --min-diff N      diferença média mínima para a cena ser considerada nova (padrão 6)
  --min-sharpness N nitidez mínima, de 0 em diante (padrão 40)
  --max-width N     largura máxima das fotos salvas (padrão 1920)
"""

import csv
import sys
from collections import Counter
from pathlib import Path

import cv2
import numpy as np

from dataset import IMAGE_SUFFIXES

ANALYSIS_WIDTH = 640


def _analysis_gray(frame: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    if gray.shape[1] > ANALYSIS_WIDTH:
        scale = ANALYSIS_WIDTH / gray.shape[1]
        gray = cv2.resize(gray, (ANALYSIS_WIDTH, round(gray.shape[0] * scale)), interpolation=cv2.INTER_AREA)
    return gray


def sharpness(gray: np.ndarray) -> float:
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def difference(a: np.ndarray, b: np.ndarray) -> float:
    return float(np.mean(np.abs(a - b)))


def extract(
    video: Path,
    out: Path,
    every: float = 1.5,
    min_diff: float = 6.0,
    min_sharpness: float = 40.0,
    max_width: int = 1920,
    quality: int = 92,
) -> Counter:
    if every <= 0:
        raise ValueError("--every deve ser maior que zero")
    if not video.is_file():
        raise ValueError(f"{video} não existe")
    if out.exists() and any(p.suffix.lower() in IMAGE_SUFFIXES for p in out.iterdir()):
        raise ValueError(f"{out} já tem fotos; use uma pasta nova (cada vídeo é uma sessão)")
    capture = cv2.VideoCapture(str(video))
    if not capture.isOpened():
        raise ValueError(f"Não foi possível abrir {video}")

    fps = capture.get(cv2.CAP_PROP_FPS) or 30.0
    step = max(1, round(every * fps))
    out.mkdir(parents=True, exist_ok=True)
    stats: Counter = Counter()
    kept: list[tuple[str, float]] = []
    last: np.ndarray | None = None
    index = 0
    try:
        while capture.grab():
            if index % step == 0:
                ok, frame = capture.retrieve()
                if ok:
                    stats["candidates"] += 1
                    gray = _analysis_gray(frame)
                    small = cv2.resize(gray, (64, 36), interpolation=cv2.INTER_AREA).astype(np.float32)
                    if sharpness(gray) < min_sharpness:
                        stats["blurred"] += 1
                    elif last is not None and difference(small, last) < min_diff:
                        stats["duplicate"] += 1
                    else:
                        if frame.shape[1] > max_width:
                            scale = max_width / frame.shape[1]
                            frame = cv2.resize(frame, (max_width, round(frame.shape[0] * scale)), interpolation=cv2.INTER_AREA)
                        name = f"frame_{index:06d}.jpg"
                        cv2.imwrite(str(out / name), frame, [cv2.IMWRITE_JPEG_QUALITY, quality])
                        kept.append((name, index / fps))
                        last = small
                        stats["kept"] += 1
            index += 1
    finally:
        capture.release()

    with (out / "frames.csv").open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(["image", "time_s"])
        writer.writerows((name, f"{time:.2f}") for name, time in kept)
    return stats


def main(argv: list[str]) -> int:
    options = {"--every": 1.5, "--min-diff": 6.0, "--min-sharpness": 40.0, "--max-width": 1920}
    paths: list[str] = []
    args = iter(argv)
    try:
        for arg in args:
            if arg in options:
                options[arg] = float(next(args))
            elif arg.startswith("--"):
                raise ValueError(f"Opção desconhecida: {arg}")
            else:
                paths.append(arg)
        if len(paths) != 2:
            raise ValueError("")
        stats = extract(
            Path(paths[0]),
            Path(paths[1]),
            options["--every"],
            options["--min-diff"],
            options["--min-sharpness"],
            int(options["--max-width"]),
        )
    except (ValueError, StopIteration) as error:
        print(str(error) or __doc__)
        return 2 if not str(error) else 1
    print(
        f"{stats['kept']} fotos guardadas de {stats['candidates']} candidatas "
        f"({stats['blurred']} borradas, {stats['duplicate']} repetidas)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
