from pathlib import Path

import cv2
import numpy as np
import pytest

import extract_frames
from extract_frames import extract

FPS = 10


def scene(kind: str) -> np.ndarray:
    board = np.indices((240, 320)).sum(axis=0) // 8 % 2 * 200 + 20
    frame = np.dstack([board] * 3).astype(np.uint8)
    if kind != "a":
        frame[40:200, 60:260] = 255
    return cv2.GaussianBlur(frame, (0, 0), 6) if kind == "blurred" else frame


def make_video(path: Path, kinds: list[str]) -> Path:
    writer = cv2.VideoWriter(str(path), cv2.VideoWriter_fourcc(*"MJPG"), FPS, (320, 240))
    for kind in kinds:
        writer.write(scene(kind))
    writer.release()
    return path


def names(out: Path) -> list[str]:
    return sorted(p.name for p in out.glob("*.jpg"))


def test_guarda_cena_nova_e_pula_repetida_e_borrada(tmp_path):
    video = make_video(tmp_path / "v.avi", ["a"] * 10 + ["a"] * 10 + ["b"] * 10 + ["blurred"] * 10)
    stats = extract(video, tmp_path / "out", every=1.0)

    assert (stats["candidates"], stats["kept"], stats["duplicate"], stats["blurred"]) == (4, 2, 1, 1)
    assert names(tmp_path / "out") == ["frame_000000.jpg", "frame_000020.jpg"]
    rows = (tmp_path / "out" / "frames.csv").read_text(encoding="utf-8").splitlines()
    assert rows == ["image,time_s", "frame_000000.jpg,0.00", "frame_000020.jpg,2.00"]


def test_respeita_o_intervalo_e_a_largura_maxima(tmp_path):
    video = make_video(tmp_path / "v.avi", ["a", "b"] * 20)
    stats = extract(video, tmp_path / "out", every=0.2, min_diff=1, max_width=160)
    assert stats["candidates"] == 20
    assert cv2.imread(str(tmp_path / "out" / names(tmp_path / "out")[0])).shape[1] == 160


@pytest.mark.parametrize(
    "setup, message",
    [("sem_video", "não existe"), ("pasta_usada", "já tem fotos"), ("invalido", "Não foi possível abrir"), ("intervalo", "maior que zero")],
)
def test_erros(tmp_path, setup, message):
    video, out, every = tmp_path / "v.avi", tmp_path / "out", 1.0
    if setup != "sem_video":
        make_video(video, ["a"] * 10)
    if setup == "pasta_usada":
        out.mkdir()
        (out / "x.jpg").write_bytes(b"x")
    if setup == "invalido":
        video.write_bytes("isto não é um vídeo".encode())
    if setup == "intervalo":
        every = 0
    with pytest.raises(ValueError, match=message):
        extract(video, out, every=every)


def test_linha_de_comando(tmp_path, capsys):
    video = make_video(tmp_path / "v.avi", ["a"] * 10 + ["b"] * 10)
    out = tmp_path / "out"
    assert extract_frames.main([str(video), str(out), "--every", "1", "--min-sharpness", "10"]) == 0
    assert "2 fotos guardadas de 2 candidatas" in capsys.readouterr().out
    assert extract_frames.main([str(video), str(out)]) == 1
    assert extract_frames.main(["--inexistente", "x"]) == 1
    assert extract_frames.main([str(video)]) == 2
    assert "Uso:" in capsys.readouterr().out
