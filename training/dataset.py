"""Leitura das sessões de captura: uma pasta por sessão com fotos, rótulos YOLO e values.csv."""

import csv
from pathlib import Path

IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png"}


def sessions(raw: Path) -> list[Path]:
    return sorted(p for p in raw.iterdir() if p.is_dir())


def images(session: Path) -> list[Path]:
    return sorted(p for p in session.iterdir() if p.suffix.lower() in IMAGE_SUFFIXES)


def read_values(session: Path) -> list[dict[str, str]]:
    path = session / "values.csv"
    if not path.exists():
        return []
    with path.open(newline="", encoding="utf-8-sig") as file:
        return list(csv.DictReader(file))
