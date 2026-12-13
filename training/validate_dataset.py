"""Uso: python validate_dataset.py data/raw"""

import sys
from collections import Counter
from pathlib import Path

from dataset import images, read_values, sessions

ALL_TILES = [(a, b) for a in range(7) for b in range(a, 7)]
TOLERANCE = 1e-6


def check_label(path: Path) -> tuple[list[str], int]:
    errors: list[str] = []
    boxes = 0
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if not line.strip():
            continue
        boxes += 1
        where = f"{path}:{number}"
        parts = line.split()
        try:
            if len(parts) != 5:
                raise ValueError
            x, y, width, height = (float(v) for v in parts[1:])
        except ValueError:
            errors.append(f"{where}: a linha deve ter classe, x, y, largura e altura")
            continue
        if parts[0] != "0":
            errors.append(f"{where}: classe {parts[0]}; a única classe é 0 (domino)")
        outside = (
            width <= 0
            or height <= 0
            or x - width / 2 < -TOLERANCE
            or y - height / 2 < -TOLERANCE
            or x + width / 2 > 1 + TOLERANCE
            or y + height / 2 > 1 + TOLERANCE
        )
        if outside:
            errors.append(f"{where}: caixa fora dos limites da imagem")
    return errors, boxes


def validate(raw: Path) -> tuple[list[str], dict[str, object]]:
    errors: list[str] = []
    seen: Counter[tuple[int, int]] = Counter()
    totals = Counter(sessions=0, images=0, negatives=0, boxes=0)

    for session in sessions(raw):
        totals["sessions"] += 1
        boxes_by_image: dict[str, int] = {}
        stems = set()
        for image in images(session):
            stems.add(image.stem)
            totals["images"] += 1
            label = image.with_suffix(".txt")
            if not label.exists():
                errors.append(f"{image}: sem arquivo de rótulo (crie um vazio se não houver pedra)")
                continue
            found, count = check_label(label)
            errors += found
            boxes_by_image[image.name] = count
            totals["boxes"] += count
            totals["negatives"] += count == 0
        for label in session.glob("*.txt"):
            if label.stem not in stems and label.name != "classes.txt":
                errors.append(f"{label}: rótulo sem foto correspondente")

        for row in read_values(session):
            where = f"{session / 'values.csv'}: {row.get('image')} caixa {row.get('box')}"
            try:
                box, left, right = int(row["box"]), int(row["left"]), int(row["right"])
            except (KeyError, TypeError, ValueError):
                errors.append(f"{where}: colunas image, box, left e right são obrigatórias")
                continue
            if not (0 <= left <= 6 and 0 <= right <= 6):
                errors.append(f"{where}: valor fora de 0 a 6")
                continue
            if not 0 <= box < boxes_by_image.get(row["image"], 0):
                errors.append(f"{where}: a foto não tem essa caixa")
                continue
            seen[(min(left, right), max(left, right))] += 1

    summary = dict(totals) | {"missing_tiles": [f"{a}/{b}" for a, b in ALL_TILES if not seen[(a, b)]]}
    return errors, summary


def main(argv: list[str]) -> int:
    if len(argv) != 1 or not Path(argv[0]).is_dir():
        print(__doc__)
        return 2
    errors, summary = validate(Path(argv[0]))
    print("\n".join(errors))
    print(
        f"{summary['sessions']} sessões, {summary['images']} fotos "
        f"({summary['negatives']} sem pedra), {summary['boxes']} caixas"
    )
    if summary["missing_tiles"]:
        print("Pedras sem valor anotado:", " ".join(summary["missing_tiles"]))
    print(f"{len(errors)} erro(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
