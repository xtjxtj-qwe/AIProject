#!/usr/bin/env python3
"""Rank R5 candidate takes by auxiliary similarity to the P01 baseline.

The score is a screening aid, not an identity verdict. It combines:
  - median F0 distance in cents (register)
  - spectral centroid distance (brightness)
  - F0 p10-p90 span distance (expressiveness)
Lower score = closer to P01 on these coarse features.
"""
from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

R5 = Path(__file__).resolve().parents[1]
R3 = R5.parents[1]
P01 = R3 / "audio/standardized/qwen3tts_unclefu_P01_48k24.wav"


def features(path: Path) -> dict:
    y, sr = sf.read(path, dtype="float64", always_2d=True)
    mono = y.mean(axis=1) if y.shape[1] > 1 else y[:, 0]
    y24 = librosa.resample(mono.astype(np.float32), orig_sr=sr, target_sr=24000)
    f0, voiced, _ = librosa.pyin(y24, fmin=60, fmax=350, sr=24000, frame_length=2048, hop_length=256)
    f0v = f0[np.isfinite(f0) & voiced & (f0 >= 70)]
    med = float(np.median(f0v))
    p10, p90 = float(np.percentile(f0v, 10)), float(np.percentile(f0v, 90))
    cent = float(librosa.feature.spectral_centroid(y=y24, sr=24000)[0].mean())
    return {
        "duration_s": round(len(mono) / sr, 6),
        "f0_median_hz": round(med, 2),
        "f0_span_st": round(float(12 * np.log2(p90 / p10)), 2),
        "centroid_hz": round(cent, 1),
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dirs", nargs="+", required=True)
    ap.add_argument("--out-prefix", required=True)
    args = ap.parse_args()

    ref = features(P01)
    rows = []
    for d in args.dirs:
        for p in sorted(Path(d).glob("*_raw.wav")):
            f = features(p)
            cents = 1200 * np.log2(f["f0_median_hz"] / ref["f0_median_hz"])
            cent_pct = 100 * (f["centroid_hz"] / ref["centroid_hz"] - 1)
            span_diff = abs(f["f0_span_st"] - ref["f0_span_st"])
            score = abs(cents) / 100 * 1.0 + abs(cent_pct) / 5 * 1.0 + span_diff * 1.0
            rows.append(
                {
                    "file": p.name,
                    "path": str(p),
                    **f,
                    "cents_vs_p01": round(float(cents), 1),
                    "centroid_delta_pct": round(float(cent_pct), 1),
                    "span_diff_st": round(span_diff, 2),
                    "score": round(float(score), 3),
                }
            )
    rows.sort(key=lambda r: r["score"])
    (Path(args.out_prefix + ".json")).write_text(
        json.dumps({"reference": ref, "ranking": rows}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    with Path(args.out_prefix + ".csv").open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=["file", "duration_s", "f0_median_hz", "cents_vs_p01", "f0_span_st", "span_diff_st", "centroid_hz", "centroid_delta_pct", "score"])
        w.writeheader()
        for r in rows:
            w.writerow({k: r[k] for k in w.fieldnames})
    print(f"reference={ref}")
    print(f"{'rank':>4s} {'file':42s} {'dur':>7s} {'F0':>7s} {'cents':>6s} {'span':>6s} {'cent%':>6s} {'score':>7s}")
    for i, r in enumerate(rows, 1):
        print(f"{i:4d} {r['file']:42s} {r['duration_s']:7.2f} {r['f0_median_hz']:7.1f} {r['cents_vs_p01']:6.0f} {r['f0_span_st']:6.1f} {r['centroid_delta_pct']:6.1f} {r['score']:7.2f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
