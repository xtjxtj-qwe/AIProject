# -*- coding: utf-8 -*-
"""R7 SHA256 manifest for generated audio, kept separate by processing stage."""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path

import soundfile as sf


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True)
    parser.add_argument("--p01", required=True)
    parser.add_argument("--out-json", required=True)
    parser.add_argument("--out-csv", required=True)
    args = parser.parse_args()

    root = Path(args.root)
    eval_dir = root.parents[1]
    p01 = Path(args.p01)
    records = []

    def add(path: Path, stage: str, note: str) -> None:
        if not path.exists():
            raise FileNotFoundError(path)
        info = sf.info(path)
        try:
            rel = str(path.relative_to(root))
        except ValueError:
            rel = str(path.relative_to(eval_dir))
        records.append({
            "stage": stage,
            "relative_path": rel,
            "sha256": sha256_file(path),
            "sample_rate": info.samplerate,
            "channels": info.channels,
            "subtype": info.subtype,
            "frames": info.frames,
            "duration_s": round(info.frames / info.samplerate, 6),
            "note": note,
        })

    add(p01, "reference_p01", "locked reference audio reused unchanged; Qwen3-TTS synthetic P01, not a real person")
    for sub, stage in (("raw", "raw_model_output"), ("standardized", "standardized_48k24"), ("preview", "preview_concatenation")):
        d = root / "audio" / sub
        for p in sorted(d.glob("*.wav")):
            add(p, stage, f"{sub} stage; raw and post-processing hashes recorded separately")

    out_json = Path(args.out_json)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
    with Path(args.out_csv).open("w", newline="", encoding="utf-8-sig") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(records[0].keys()))
        writer.writeheader()
        writer.writerows(records)
    for r in records:
        print(json.dumps(r, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
