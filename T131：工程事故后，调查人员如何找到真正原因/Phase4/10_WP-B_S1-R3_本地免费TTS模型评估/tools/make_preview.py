#!/usr/bin/env python3
"""Concatenate standardized samples into audition WAVs with short gaps."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input-dir", required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--gap", type=float, default=1.0)
    args = parser.parse_args()
    in_dir = Path(args.input_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    qwen = [in_dir / f"qwen3tts_unclefu_{sid}_48k24.wav" for sid in ("P01", "P03", "P16")]
    cosy = [in_dir / f"cosyvoice3_synthprompt_{sid}_48k24.wav" for sid in ("P01", "P03", "P16")]
    groups = {
        "R3_试听_Qwen3TTS_UncleFu_P01-P03-P16.wav": qwen,
        "R3_试听_CosyVoice3_合成参考_P01-P03-P16.wav": cosy,
        "R3_试听合集_Qwen3TTS_CosyVoice3_P01-P03-P16.wav": qwen + cosy,
    }
    sr = 48000
    gap = np.zeros(int(round(args.gap * sr)), dtype=np.float64)
    manifest = []
    for name, paths in groups.items():
        missing = [str(p) for p in paths if not p.exists()]
        if missing:
            raise SystemExit(f"missing inputs for {name}: {missing}")
        parts = []
        for p in paths:
            x, file_sr = sf.read(p, dtype="float64", always_2d=True)
            if file_sr != sr:
                raise SystemExit(f"{p} sample rate {file_sr} != {sr}")
            parts.append(x[:, 0])
            parts.append(gap)
        y = np.concatenate(parts[:-1]) if parts else np.zeros(0)
        out = out_dir / name
        sf.write(out, y, sr, subtype="PCM_24")
        info = sf.info(out)
        manifest.append({
            "file": str(out),
            "inputs": [str(p) for p in paths],
            "gap_s": args.gap,
            "duration_s": round(info.frames / info.samplerate, 6),
            "sample_rate": info.samplerate,
            "subtype": info.subtype,
            "channels": info.channels,
            "processing": "concatenation with silence gaps only; no gain/EQ/compression",
        })
        print(json.dumps(manifest[-1], ensure_ascii=False), flush=True)
    (out_dir / "preview_manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
