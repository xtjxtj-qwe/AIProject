# -*- coding: utf-8 -*-
"""R7: concatenate P01 reference -> P03 -> P16 standardized samples.

Order is fixed P01 -> P03 -> P16; only silence gaps are inserted. No gain,
EQ, compression, time-stretch or loudness processing.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--p01", required=True)
    parser.add_argument("--std-dir", required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--gap", type=float, default=1.0)
    args = parser.parse_args()

    std_dir = Path(args.std_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    paths = [
        Path(args.p01),
        std_dir / "P03_CosyVoice3_P01ref_48k24.wav",
        std_dir / "P16_CosyVoice3_P01ref_48k24.wav",
    ]
    missing = [str(p) for p in paths if not p.exists()]
    if missing:
        raise SystemExit(f"missing inputs: {missing}")

    sr = 48000
    gap = np.zeros(int(round(args.gap * sr)), dtype=np.float64)
    parts = []
    for p in paths:
        x, file_sr = sf.read(p, dtype="float64", always_2d=True)
        if file_sr != sr:
            raise SystemExit(f"{p} sample rate {file_sr} != {sr}")
        parts.append(x[:, 0])
        parts.append(gap)
    y = np.concatenate(parts[:-1]) if parts else np.zeros(0)
    out = out_dir / "R7_连续试听_P01-P03-P16.wav"
    sf.write(out, y, sr, subtype="PCM_24")
    info = sf.info(out)
    manifest = {
        "file": str(out),
        "order": ["P01_reference", "P03_R7", "P16_R7"],
        "inputs": [str(p) for p in paths],
        "gap_s": args.gap,
        "duration_s": round(info.frames / info.samplerate, 6),
        "sample_rate": info.samplerate,
        "subtype": info.subtype,
        "channels": info.channels,
        "processing": "concatenation with silence gaps only; no gain/EQ/compression/time-stretch",
    }
    (out_dir / "preview_manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(manifest, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
