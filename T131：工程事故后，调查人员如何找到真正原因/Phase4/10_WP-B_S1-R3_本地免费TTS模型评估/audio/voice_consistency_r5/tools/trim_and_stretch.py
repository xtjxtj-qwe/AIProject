#!/usr/bin/env python3
"""Trim edge silence with a small margin, then pitch-preserving time-stretch to a target duration.

This produces a *separate* Cue alternative; it never modifies the natural or full-length files.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

R5 = Path(__file__).resolve().parents[1]


def trim_edges(x: np.ndarray, sr: int, thresh_db: float, margin_s: float) -> tuple[np.ndarray, dict]:
    win = max(1, int(0.02 * sr))
    n = len(x) // win
    frames = x[: n * win].reshape(n, win)
    rms = np.sqrt(np.mean(frames**2, axis=1))
    active = np.where(rms > 10 ** (thresh_db / 20))[0]
    if active.size == 0:
        raise SystemExit("no active frames above threshold")
    start = max(0, int(active[0] * win - margin_s * sr))
    end = min(len(x), int((active[-1] + 1) * win + margin_s * sr))
    seg = x[start:end].copy()
    fade = max(1, int(0.01 * sr))
    if len(seg) > 2 * fade:
        seg[:fade] *= np.linspace(0.0, 1.0, fade, endpoint=False)
        seg[-fade:] *= np.linspace(1.0, 0.0, fade, endpoint=False)
    info = {
        "lead_removed_s": round(start / sr, 6),
        "tail_removed_s": round((len(x) - end) / sr, 6),
        "trimmed_duration_s": round(len(seg) / sr, 6),
        "fade_s": round(fade / sr, 6),
    }
    return seg, info


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True)
    ap.add_argument("--target", type=float, required=True, help="target duration in seconds")
    ap.add_argument("--out", required=True)
    ap.add_argument("--thresh-db", type=float, default=-50.0)
    ap.add_argument("--margin-s", type=float, default=0.03)
    args = ap.parse_args()

    y, sr = sf.read(args.input, dtype="float64", always_2d=True)
    mono = y.mean(axis=1) if y.shape[1] > 1 else y[:, 0]
    if sr != 48000:
        raise SystemExit("expects 48 kHz input")
    seg, info = trim_edges(mono, sr, args.thresh_db, args.margin_s)
    rate = len(seg) / sr / args.target
    if not 1.0 <= rate <= 1.30:
        raise SystemExit(f"rate out of allowed range: {rate:.4f}")
    stretched = librosa.effects.time_stretch(
        seg.astype(np.float32), rate=rate, n_fft=2048, hop_length=512
    )
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    sf.write(args.out, stretched, sr, subtype="PCM_24")
    rec = {
        "input": args.input,
        "output": args.out,
        "target_duration_s": args.target,
        **info,
        "rate": round(rate, 6),
        "algorithm": f"librosa {librosa.__version__} effects.time_stretch, n_fft=2048, hop_length=512",
        "duration_out_s": round(len(stretched) / sr, 6),
        "error_s": round(abs(len(stretched) / sr - args.target), 6),
    }
    print(json.dumps(rec, ensure_ascii=False, indent=2))
    log = R5 / "logs" / "13_trim_speed_variants.jsonl"
    with log.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
