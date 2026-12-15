"""Uso: python split_dataset.py data/raw data/dataset [data/external]

Divide por sessão, para que fotos quase iguais não caiam em conjuntos diferentes.
As sessões de data/external (dados de terceiros) vão sempre para o treino: validação e teste
são só das nossas fotos, porque é nelas que o modelo será usado.
"""

import random
import shutil
import sys
from pathlib import Path

from dataset import images, sessions
from validate_dataset import validate

SPLITS = ("train", "val", "test")


def assign(names: list[str], seed: int = 0, val: float = 0.15, test: float = 0.15) -> dict[str, str]:
    if len(names) < len(SPLITS):
        raise ValueError("São necessárias pelo menos 3 sessões: treino, validação e teste")
    shuffled = sorted(names)
    random.Random(seed).shuffle(shuffled)
    n_val = max(1, round(len(shuffled) * val))
    n_test = max(1, round(len(shuffled) * test))
    order = ["val"] * n_val + ["test"] * n_test + ["train"] * (len(shuffled) - n_val - n_test)
    return dict(zip(shuffled, order))


def _external_sessions(external: Path) -> list[Path]:
    return [folder for source in sessions(external) for folder in sessions(source)]


def split(raw: Path, out: Path, seed: int = 0, external: Path | None = None) -> dict[str, str]:
    errors, _ = validate(raw)
    if errors:
        raise ValueError(f"Corrija os {len(errors)} erro(s) apontados por validate_dataset.py")
    if out.exists() and any(out.iterdir()):
        raise ValueError(f"{out} não está vazia; apague-a ou escolha outra pasta")
    plan = assign([s.name for s in sessions(raw)], seed)
    extra = {}
    if external is not None:
        errors = [e for source in sessions(external) for e in validate(source)[0]]
        if errors:
            raise ValueError(f"Corrija os {len(errors)} erro(s) em {external}")
        extra = {f"{folder.parent.name}-{folder.name}": folder for folder in _external_sessions(external)}
        plan |= {name: "train" for name in extra}
    for kind in ("images", "labels"):
        for name in SPLITS:
            (out / kind / name).mkdir(parents=True, exist_ok=True)
    for name, session in [(s.name, s) for s in sessions(raw)] + list(extra.items()):
        for image in images(session):
            # O prefixo evita que nomes repetidos entre sessões se sobrescrevam.
            stem = f"{name}__{image.stem}"
            target = plan[name]
            shutil.copy2(image, out / "images" / target / f"{stem}{image.suffix.lower()}")
            shutil.copy2(image.with_suffix(".txt"), out / "labels" / target / f"{stem}.txt")
    (out / "data.yaml").write_text(
        f"path: {out.resolve().as_posix()}\ntrain: images/train\nval: images/val\ntest: images/test\n"
        "names:\n  0: domino\n",
        encoding="utf-8",
    )
    return plan


def main(argv: list[str]) -> int:
    if len(argv) not in (2, 3) or not Path(argv[0]).is_dir():
        print(__doc__)
        return 2
    try:
        plan = split(Path(argv[0]), Path(argv[1]), external=Path(argv[2]) if len(argv) == 3 else None)
    except ValueError as error:
        print(error)
        return 1
    for name, target in sorted(plan.items()):
        print(f"{target:5}  {name}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
