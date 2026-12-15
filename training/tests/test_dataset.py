from pathlib import Path

import pytest

import split_dataset
import validate_dataset
from split_dataset import assign, split
from validate_dataset import validate

BOX = "0 0.5 0.5 0.2 0.1\n"


def session(raw: Path, name: str, labels: dict[str, str | None], values: str = "") -> Path:
    folder = raw / name
    folder.mkdir(parents=True)
    for stem, label in labels.items():
        (folder / f"{stem}.jpg").write_bytes(b"foto")
        if label is not None:
            (folder / f"{stem}.txt").write_text(label, encoding="utf-8")
    if values:
        (folder / "values.csv").write_text("image,box,left,right\n" + values, encoding="utf-8")
    return folder


@pytest.mark.parametrize(
    "label, message",
    [
        ("0 0.95 0.5 0.2 0.1", "fora dos limites"),
        ("1 0.5 0.5 0.2 0.1", "única classe"),
        ("0 0.5 0.5", "classe, x, y"),
    ],
)
def test_rotulo_invalido_e_reportado(tmp_path, label, message):
    session(tmp_path, "s1", {"a": label})
    errors, _ = validate(tmp_path)
    assert len(errors) == 1 and message in errors[0]


@pytest.mark.parametrize(
    "row, message",
    [("a.jpg,0,7,1", "fora de 0 a 6"), ("a.jpg,3,1,1", "não tem essa caixa"), ("a.jpg,x,1,1", "obrigatórias")],
)
def test_valor_invalido_e_reportado(tmp_path, row, message):
    session(tmp_path, "s1", {"a": BOX}, row + "\n")
    errors, _ = validate(tmp_path)
    assert len(errors) == 1 and message in errors[0]


def test_resumo_conta_negativos_e_pedras_faltando(tmp_path):
    session(tmp_path, "s1", {"a": BOX, "vazia": ""}, "a.jpg,0,4,2\n")
    errors, summary = validate(tmp_path)
    assert errors == []
    assert (summary["images"], summary["boxes"], summary["negatives"]) == (2, 1, 1)
    assert "2/4" not in summary["missing_tiles"] and len(summary["missing_tiles"]) == 27


def test_foto_sem_rotulo_e_rotulo_sem_foto(tmp_path):
    folder = session(tmp_path, "s1", {"a": None})
    (folder / "b.txt").write_text(BOX, encoding="utf-8")
    errors, _ = validate(tmp_path)
    assert len(errors) == 2


def test_divisao_exige_tres_sessoes():
    with pytest.raises(ValueError):
        assign(["a", "b"])


def test_cada_sessao_fica_inteira_num_so_conjunto(tmp_path):
    raw, out = tmp_path / "raw", tmp_path / "dataset"
    for name in ("s1", "s2", "s3", "s4"):
        session(raw, name, {"a": BOX, "b": ""})
    plan = split(raw, out)

    assert set(plan.values()) == {"train", "val", "test"}
    for name, target in plan.items():
        found = {p.parent.name for p in out.glob(f"images/*/{name}__*.jpg")}
        assert found == {target}
    assert len(list(out.glob("labels/*/*.txt"))) == 8
    assert "0: domino" in (out / "data.yaml").read_text(encoding="utf-8")
    with pytest.raises(ValueError, match="não está vazia"):
        split(raw, out)


def test_divisao_recusa_dados_com_erro(tmp_path):
    session(tmp_path / "raw", "s1", {"a": None})
    with pytest.raises(ValueError, match="Corrija"):
        split(tmp_path / "raw", tmp_path / "out")


def test_linha_de_comando(tmp_path, capsys):
    raw = tmp_path / "raw"
    for name in ("s1", "s2", "s3"):
        session(raw, name, {"a": BOX})
    assert validate_dataset.main([str(raw)]) == 0
    assert split_dataset.main([str(raw), str(tmp_path / "out")]) == 0
    assert split_dataset.main([str(raw), str(tmp_path / "out")]) == 1
    assert validate_dataset.main([]) == 2
    assert split_dataset.main([]) == 2
    assert "3 sessões" in capsys.readouterr().out


def export(root: Path, splits: dict[str, list[tuple[str, str]]]) -> Path:
    for name, items in splits.items():
        (root / name / "images").mkdir(parents=True)
        (root / name / "labels").mkdir(parents=True)
        for stem, label in items:
            (root / name / "images" / f"{stem}.jpg").write_bytes(b"foto")
            (root / name / "labels" / f"{stem}.txt").write_text(label, encoding="utf-8")
    return root


def test_importador_junta_as_classes_e_preserva_as_divisoes(tmp_path):
    import import_roboflow

    source = export(
        tmp_path / "rf",
        {"train": [("a", "7 0.5 0.5 0.2 0.1\n3 0.2 0.2 0.1 0.1\n")], "valid": [("b", "12 0.5 0.5 0.2 0.1\n")], "test": []},
    )
    target = tmp_path / "ext" / "rf"
    assert import_roboflow.import_export(source, target) == {"train": 1, "valid": 1, "test": 0}
    assert (target / "train" / "a.txt").read_text(encoding="utf-8") == "0 0.5 0.5 0.2 0.1\n0 0.2 0.2 0.1 0.1\n"
    assert validate(target)[0] == []


def test_importador_recusa_pasta_errada_e_destino_ocupado(tmp_path):
    import import_roboflow

    with pytest.raises(ValueError, match="não parece"):
        import_roboflow.import_export(tmp_path, tmp_path / "x")
    source = export(tmp_path / "rf", {"train": [("a", BOX)]})
    (tmp_path / "ocupada").mkdir()
    (tmp_path / "ocupada" / "arquivo").write_text("x")
    with pytest.raises(ValueError, match="não está vazia"):
        import_roboflow.import_export(source, tmp_path / "ocupada")


def test_importador_sem_rotulo_vira_foto_sem_pedra_e_linha_de_comando(tmp_path, capsys):
    import import_roboflow

    source = export(tmp_path / "rf", {"train": [("a", BOX)]})
    (source / "train" / "labels" / "a.txt").unlink()
    assert import_roboflow.main([str(source), str(tmp_path / "out")]) == 0
    assert (tmp_path / "out" / "train" / "a.txt").read_text(encoding="utf-8") == ""
    assert import_roboflow.main([str(source), str(tmp_path / "out")]) == 1
    assert import_roboflow.main([]) == 2
    assert "train: 1 fotos" in capsys.readouterr().out


def test_dados_externos_vao_so_para_o_treino(tmp_path):
    raw, ext, out = tmp_path / "raw", tmp_path / "ext", tmp_path / "dataset"
    for name in ("s1", "s2", "s3"):
        session(raw, name, {"a": BOX})
    for name in ("train", "valid", "test"):
        session(ext / "fonte", name, {"a": BOX})
    plan = split(raw, out, external=ext)

    assert {plan[n] for n in ("fonte-train", "fonte-valid", "fonte-test")} == {"train"}
    assert len(list(out.glob("images/val/*.jpg"))) == 1 and len(list(out.glob("images/test/*.jpg"))) == 1
    assert len(list(out.glob("images/train/fonte-*__a.jpg"))) == 3


def test_externo_com_erro_impede_a_divisao(tmp_path):
    raw, ext = tmp_path / "raw", tmp_path / "ext"
    for name in ("s1", "s2", "s3"):
        session(raw, name, {"a": BOX})
    session(ext / "fonte", "train", {"a": "0 0.99 0.5 0.2 0.1"})
    with pytest.raises(ValueError, match="Corrija"):
        split(raw, tmp_path / "out", external=ext)
