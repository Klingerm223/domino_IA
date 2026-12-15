"""Uso: python import_roboflow.py data/roboflow-v2 data/external/roboflow-domino-v2

Converte uma exportação YOLOv8 do Roboflow para o nosso formato: todas as classes viram
`domino` (0) e cada divisão original (train, valid, test) vira uma pasta, tratada como sessão.
"""

import shutil
import sys
from pathlib import Path

from dataset import IMAGE_SUFFIXES

ORIGINAL_SPLITS = ("train", "valid", "test")


def convert_label(text: str) -> str:
    lines = []
    for line in text.splitlines():
        parts = line.split()
        lines.append(" ".join(["0", *parts[1:]]) if parts else "")
    return "\n".join(line for line in lines if line) + ("\n" if any(lines) else "")


def import_export(source: Path, target: Path) -> dict[str, int]:
    if not any((source / name / "images").is_dir() for name in ORIGINAL_SPLITS):
        raise ValueError(f"{source} não parece uma exportação YOLOv8 do Roboflow")
    if target.exists() and any(target.iterdir()):
        raise ValueError(f"{target} não está vazia; apague-a ou escolha outra pasta")
    counts: dict[str, int] = {}
    for name in ORIGINAL_SPLITS:
        images = source / name / "images"
        if not images.is_dir():
            continue
        out = target / name
        out.mkdir(parents=True)
        counts[name] = 0
        for image in sorted(images.iterdir()):
            if image.suffix.lower() not in IMAGE_SUFFIXES:
                continue
            label = source / name / "labels" / f"{image.stem}.txt"
            text = label.read_text(encoding="utf-8") if label.exists() else ""
            shutil.copy2(image, out / image.name)
            (out / f"{image.stem}.txt").write_text(convert_label(text), encoding="utf-8")
            counts[name] += 1
    return counts


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print(__doc__)
        return 2
    try:
        counts = import_export(Path(argv[0]), Path(argv[1]))
    except ValueError as error:
        print(error)
        return 1
    print(", ".join(f"{name}: {total} fotos" for name, total in counts.items()))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
