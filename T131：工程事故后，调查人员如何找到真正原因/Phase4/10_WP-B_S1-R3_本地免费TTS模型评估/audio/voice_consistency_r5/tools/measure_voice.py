#!/usr/bin/env python3
"""Measure voice-related features for arbitrary WAVs against the P01 baseline.

Auxiliary only: numbers cannot replace a listening test.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import librosa
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

R5 = Path(__file__).resolve().parents[1]
R3 = R5.parents[1]
P01_STD = R3 / "audio/standardized/qwen3tts_unclefu_P01_48k24.wav"


def db(x: float) -> float:
    return float(20.0 * np.log10(max(x, 1e-12)))


def analyse(path: Path) -> dict:
    y, sr = sf.read(path, dtype="float64", always_2d=True)
    mono = y.mean(axis=1) if y.shape[1] > 1 else y[:, 0]
    y24 = librosa.resample(mono.astype(np.float32), orig_sr=sr, target_sr=24000)
    f0, voiced, _ = librosa.pyin(y24, fmin=60, fmax=350, sr=24000, frame_length=2048, hop_length=256)
    f0v = f0[np.isfinite(f0) & voiced & (f0 >= 70)]
    med = float(np.median(f0v)) if f0v.size else float("nan")
    p10 = float(np.percentile(f0v, 10)) if f0v.size else float("nan")
    p90 = float(np.percentile(f0v, 90)) if f0v.size else float("nan")
    cent = librosa.feature.spectral_centroid(y=y24, sr=24000)[0]
    mfcc = librosa.feature.mfcc(y=y24, sr=24000, n_mfcc=20)
    return {
        "file": str(path),
        "sr": sr,
        "duration_s": round(len(mono) / sr, 6),
        "peak_dbfs": round(db(float(np.max(np.abs(mono)))), 3),
        "lufs": round(float(pyln.Meter(sr).integrated_loudness(mono)), 2),
        "f0_median_hz": round(med, 2),
        "f0_p10_hz": round(p10, 2),
        "f0_p90_hz": round(p90, 2),
        "f0_p10_p90_st": round(float(12 * np.log2(p90 / p10)), 2) if p10 > 0 else None,
        "centroid_hz": round(float(cent.mean()), 1),
        "mfcc_mean": [round(float(v), 4) for v in mfcc.mean(axis=1)],
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    ref = analyse(P01_STD)
    rows = []
    for f in args.files:
        p = Path(f)
        if not p.exists():
            rows.append({"file": str(p), "missing": True})
            continue
        r = analyse(p)
        r["f0_delta_cents_vs_P01"] = round(float(1200 * np.log2(r["f0_median_hz"] / ref["f0_median_hz"])), 1)
        r["centroid_delta_pct"] = round(float(100 * (r["centroid_hz"] / ref["centroid_hz"] - 1)), 1)
        a = np.asarray(r.pop("mfcc_mean"))
        b = np.asarray(ref["mfcc_mean"])
        r["mfcc_cos_vs_P01"] = round(float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))), 4)
        rows.append(r)
    out = {"reference": str(P01_STD), "reference_features": {k: v for k, v in ref.items() if k != "mfcc_mean"}, "items": rows}
    Path(args.out).write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"{'file':46s} {'dur':>7s} {'F0':>7s} {'cents':>6s} {'span':>6s} {'cent%':>6s} {'LUFS':>7s} {'mfcc':>6s}")
    for r in rows:
        name = Path(r["file"]).name
        if r.get("missing"):
            print(f"{name:46s} MISSING")
            continue
        print(f"{name:46s} {r['duration_s']:7.2f} {r['f0_median_hz']:7.1f} {r['f0_delta_cents_vs_P01']:6.0f} "
              f"{r['f0_p10_p90_st']:6.1f} {r['centroid_delta_pct']:6.1f} {r['lufs']:7.1f} {r['mfcc_cos_vs_P01']:6.3f}")
    print(f"OUT {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
