"""Prepare the files needed by the offline reader. Python 3.11+, no pip packages."""
from pathlib import Path
import argparse
import hashlib
import json
import os
import shutil
import tempfile
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parent
WWW = ROOT / "www"
MODEL = "https://huggingface.co/onnx-community/Kokoro-82M-v1.1-zh-ONNX/resolve/main/onnx/model_quantized.onnx"
MODEL_SHA = "a39469be791eeaa3089c1ed5e58b8731d1f2462ea0e7dae2bc44388e58f973d8"
MODEL_SIZE = 127356597
PART_SIZE = 16 * 1024 * 1024
QWEN = "https://modelscope.cn/models/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice/resolve/master/"
CMAPS_SHA = "4142353f75362d0926ffb57738b33e70121b531a2e9cdc51e2c72ce7a00ee2e4"


def digest(p):
    with p.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def obtain(url, out, size, expected):
    if out.is_file() and out.stat().st_size == size and digest(out) == expected:
        return
    out.parent.mkdir(exist_ok=True, parents=True)
    print("Downloading", out.name, flush=True)
    tmp = out.with_suffix(out.suffix + ".partial")
    with urllib.request.urlopen(url, timeout=120) as response, tmp.open("wb") as f:
        shutil.copyfileobj(response, f, length=1024 * 1024)
    if tmp.stat().st_size != size or digest(tmp) != expected:
        raise ValueError(f"Download failed verification: {out.name}. Retry with a stable connection.")
    os.replace(tmp, out)


def valid_parts(folder):
    sha = hashlib.sha256()
    for i in range(8):
        part = folder / f"part{i}.bin"
        if not part.is_file() or part.stat().st_size != min(PART_SIZE, MODEL_SIZE - i * PART_SIZE):
            return False
        sha.update(part.read_bytes())
    return sha.hexdigest() == MODEL_SHA


def prepare_assets(source=None):
    cmap_file = ROOT / "assets/pdf-cmaps.zip"
    if digest(cmap_file) != CMAPS_SHA:
        raise ValueError("PDF CMap archive checksum mismatch")
    (WWW / "cmaps").mkdir(exist_ok=True)
    with zipfile.ZipFile(cmap_file) as archive:
        for info in archive.infolist():
            name = info.filename
            if name != Path(name).name or (name != "LICENSE" and not name.endswith(".bcmap")):
                raise ValueError("Invalid CMap file name")
            (WWW / "cmaps" / name).write_bytes(archive.read(info))
    output = WWW / "model"
    if valid_parts(output):
        print("Kokoro and CMaps ready")
        return
    if source is None:
        source = ROOT / "build/model_quantized.onnx"
        obtain(MODEL, source, MODEL_SIZE, MODEL_SHA)
    source = Path(source)
    output.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as staging:
        staging = Path(staging)
        if source.is_dir():
            for i in range(8):
                shutil.copyfile(source / f"part{i}.bin", staging / f"part{i}.bin")
        else:
            if source.stat().st_size != MODEL_SIZE:
                raise ValueError("Wrong Kokoro model size")
            with source.open("rb") as f:
                for i in range(8):
                    (staging / f"part{i}.bin").write_bytes(f.read(PART_SIZE))
        if not valid_parts(staging):
            raise ValueError("Kokoro model checksum mismatch")
        for part in staging.iterdir():
            os.replace(part, output / part.name)
    print("Kokoro and CMaps ready")


def prepare_studio():
    folder = ROOT / "release/Studio/model"
    resources = json.loads((ROOT / "assets/qwen.json").read_text("utf8"))
    for name, (size, expected) in resources.items():
        dest = folder / name
        if not dest.resolve().is_relative_to(folder.resolve()):
            raise ValueError("Invalid model path")
        obtain(QWEN + name, dest, size, expected)
    print("Studio model verified")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, help="Local ONNX file or folder containing the eight model parts")
    parser.add_argument("--studio", action="store_true", help="Also download and verify Qwen3-TTS")
    args = parser.parse_args()
    prepare_assets(args.source)
    if args.studio:
        prepare_studio()
