#!/usr/bin/env python3
"""Pitch-preserving time stretch for R5 Cue variants (librosa phase vocoder)."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

R5 = Path(__file__).resolve().parents[1]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True)
    ap.add_argument("--rate", type=float, required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    y, sr = sf.read(args.input, dtype="float64", always_2d=True)
    mono = y.mean(axis=1) if y.shape[1] > 1 else y[:, 0]
    stretched = librosa.effects.time_stretch(mono.astype(np.float32), rate=args.rate, n_fft=2048, hop_length=512)
    if sr != 48000:
        raise SystemExit("expects 48 kHz input")
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    sf.write(args.out, stretched, sr, subtype="PCM_24")
    rec = {
        "input": args.input,
        "output": args.out,
        "rate": args.rate,
        "algorithm": f"librosa {librosa.__version__} effects.time_stretch, n_fft=2048, hop_length=512",
        "duration_in_s": round(len(mono) / sr, 6),
        "duration_out_s": round(len(stretched) / sr, 6),
        "expected_out_s": round(len(mono) / sr / args.rate, 6),
        "error_s": round(abs(len(stretched) / sr - len(mono) / sr / args.rate), 6),
    }
    print(json.dumps(rec, ensure_ascii=False, indent=2))
    log = R5 / "logs" / "12_speed_variants.jsonl"
    with log.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
