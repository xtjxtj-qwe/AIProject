#!/usr/bin/env python3
"""Auxiliary F0 check for the T131 Qwen Uncle_Fu speed test.

This is a measurement only. It downsamples to 24 kHz for pyin analysis and
does not modify any deliverable audio. Median F0 is reported for voiced frames;
it is not a substitute for listening.
"""
from __future__ import annotations

import json
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT.parent.parent / "audio" / "standardized"
OUT = ROOT / "report" / "pitch_check.json"


def median_f0(path: Path) -> dict:
    y, sr = sf.read(path, dtype="float32", always_2d=False)
    if y.ndim != 1:
        y = y.mean(axis=1)
    y24 = librosa.resample(y, orig_sr=sr, target_sr=24000)
    f0, voiced, prob = librosa.pyin(
        y24,
        fmin=60,
        fmax=400,
        sr=24000,
        frame_length=2048,
        hop_length=256,
        fill_na=np.nan,
    )
    vals = f0[np.isfinite(f0) & voiced]
    if vals.size == 0:
        vals = f0[np.isfinite(f0)]
    return {
        "file": str(path),
        "duration_s": round(len(y) / sr, 6),
        "voiced_frames": int(vals.size),
        "median_f0_hz": round(float(np.median(vals)), 4) if vals.size else None,
        "mean_f0_hz": round(float(np.mean(vals)), 4) if vals.size else None,
        "p10_f0_hz": round(float(np.percentile(vals, 10)), 4) if vals.size else None,
        "p90_f0_hz": round(float(np.percentile(vals, 90)), 4) if vals.size else None,
        "voiced_probability_mean": round(float(np.mean(prob[voiced])), 4)
        if np.any(voiced)
        else None,
    }


def main() -> int:
    rows = []
    for seg in ("P01", "P03", "P16"):
        ref = SRC / f"qwen3tts_unclefu_{seg}_48k24.wav"
        base = median_f0(ref)
        base["segment"] = seg
        base["speed"] = 1.0
        base["version"] = "original"
        rows.append(base)
        for p in sorted((ROOT / "wav").glob(f"{seg}_*.wav")):
            rec = median_f0(p)
            rec["segment"] = seg
            rec["speed"] = float(p.name.split("_")[1].rstrip("x"))
            rec["version"] = "phase_vocoder"
            if base["median_f0_hz"] and rec["median_f0_hz"]:
                rec["median_f0_delta_cents"] = round(
                    1200 * np.log2(rec["median_f0_hz"] / base["median_f0_hz"]), 3
                )
            else:
                rec["median_f0_delta_cents"] = None
            rows.append(rec)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    for r in rows:
        print(json.dumps(r, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
