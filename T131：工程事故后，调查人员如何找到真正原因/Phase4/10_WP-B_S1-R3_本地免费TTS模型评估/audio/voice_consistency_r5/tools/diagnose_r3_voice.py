#!/usr/bin/env python3
"""R5 diagnosis: measure timbre-related features of R3 Qwen P01/P03/P16.

Purpose: produce evidence about the perceived voice mismatch between the
approved P01 and the rejected P03/P16, before any regeneration.

This is an auxiliary acoustic measurement. It is NOT a listening test and
NOT a speaker-verification system.
"""
from __future__ import annotations

import json
from pathlib import Path

import librosa
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

R3 = Path(__file__).resolve().parents[3]
R5 = Path(__file__).resolve().parents[1]

SAMPLES = {
    "P01_raw": R3 / "audio/raw/qwen3tts_unclefu_P01_raw.wav",
    "P03_raw": R3 / "audio/raw/qwen3tts_unclefu_P03_raw.wav",
    "P16_raw": R3 / "audio/raw/qwen3tts_unclefu_P16_raw.wav",
    "P01_std": R3 / "audio/standardized/qwen3tts_unclefu_P01_48k24.wav",
    "P03_std": R3 / "audio/standardized/qwen3tts_unclefu_P03_48k24.wav",
    "P16_std": R3 / "audio/standardized/qwen3tts_unclefu_P16_48k24.wav",
    "P01_r4_1.22x": R3 / "audio/speed_test/wav/P01_1.22x_phase_vocoder.wav",
    "P03_r4_1.22x": R3 / "audio/speed_test/wav/P03_1.22x_phase_vocoder.wav",
    "P16_r4_1.22x": R3 / "audio/speed_test/wav/P16_1.22x_phase_vocoder.wav",
}


def db(x: float) -> float:
    return float(20.0 * np.log10(max(x, 1e-12)))


def analyse(path: Path) -> dict:
    y, sr = sf.read(path, dtype="float64", always_2d=True)
    mono = y.mean(axis=1) if y.shape[1] > 1 else y[:, 0]
    peak = float(np.max(np.abs(mono)))
    rms = float(np.sqrt(np.mean(mono**2)))
    meter = pyln.Meter(sr)
    lufs = float(meter.integrated_loudness(mono))

    y24 = librosa.resample(mono.astype(np.float32), orig_sr=sr, target_sr=24000)
    f0, voiced, _ = librosa.pyin(
        y24, fmin=60, fmax=350, sr=24000, frame_length=2048, hop_length=256
    )
    f0v = f0[np.isfinite(f0) & voiced & (f0 >= 70)]
    med = float(np.median(f0v)) if f0v.size else float("nan")
    p10 = float(np.percentile(f0v, 10)) if f0v.size else float("nan")
    p90 = float(np.percentile(f0v, 90)) if f0v.size else float("nan")

    cent = librosa.feature.spectral_centroid(y=y24, sr=24000)[0]
    rolloff = librosa.feature.spectral_rolloff(y=y24, sr=24000, roll_percent=0.85)[0]
    mfcc = librosa.feature.mfcc(y=y24, sr=24000, n_mfcc=20)
    mfcc_mean = mfcc.mean(axis=1)
    mfcc_std = mfcc.std(axis=1)

    # crude F0 range in semitones (p10..p90) to separate "pitch level" from "expressiveness"
    st_span = float(12 * np.log2(p90 / p10)) if p10 > 0 else float("nan")
    return {
        "path": str(path),
        "sr": sr,
        "duration_s": round(len(mono) / sr, 6),
        "peak_dbfs": round(db(peak), 3),
        "rms_dbfs": round(db(rms), 3),
        "lufs": round(lufs, 2),
        "f0_median_hz": round(med, 2),
        "f0_p10_hz": round(p10, 2),
        "f0_p90_hz": round(p90, 2),
        "f0_p10_p90_semitones": round(st_span, 2),
        "f0_voiced_frames": int(f0v.size),
        "spectral_centroid_mean_hz": round(float(cent.mean()), 1),
        "spectral_rolloff85_mean_hz": round(float(rolloff.mean()), 1),
        "mfcc_mean": [round(float(v), 4) for v in mfcc_mean],
        "mfcc_std": [round(float(v), 4) for v in mfcc_std],
    }


def cosine(a, b) -> float:
    a = np.asarray(a, dtype=np.float64)
    b = np.asarray(b, dtype=np.float64)
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12))


def main() -> int:
    rows = {}
    for key, path in SAMPLES.items():
        if path.exists():
            rows[key] = analyse(path)
        else:
            rows[key] = {"path": str(path), "missing": True}

    ref_key = "P01_std"
    ref = rows[ref_key]
    summary = []
    for key, row in rows.items():
        if row.get("missing"):
            summary.append({"id": key, "missing": True})
            continue
        cents = (
            1200 * np.log2(row["f0_median_hz"] / ref["f0_median_hz"])
            if key != ref_key
            else 0.0
        )
        summary.append(
            {
                "id": key,
                "duration_s": row["duration_s"],
                "f0_median_hz": row["f0_median_hz"],
                "f0_delta_cents_vs_P01std": round(float(cents), 1),
                "f0_p10_p90_st": row["f0_p10_p90_semitones"],
                "centroid_hz": row["spectral_centroid_mean_hz"],
                "lufs": row["lufs"],
                "mfcc_cos_vs_P01std": round(
                    cosine(row["mfcc_mean"], ref["mfcc_mean"]), 4
                ),
                "mfcc_std_cos_vs_P01std": round(
                    cosine(row["mfcc_std"], ref["mfcc_std"]), 4
                ),
            }
        )

    out = {"reference": ref_key, "features": rows, "summary": summary}
    (R5 / "report").mkdir(parents=True, exist_ok=True)
    (R5 / "report/voice_diagnosis.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print(f"{'id':16s} {'dur':>7s} {'F0med':>7s} {'cents':>7s} {'p10-90st':>9s} {'centroid':>9s} {'LUFS':>7s} {'mfcc_cos':>8s}")
    for s in summary:
        if s.get("missing"):
            print(f"{s['id']:16s} MISSING")
            continue
        print(
            f"{s['id']:16s} {s['duration_s']:7.2f} {s['f0_median_hz']:7.1f} "
            f"{s['f0_delta_cents_vs_P01std']:7.0f} {s['f0_p10_p90_st']:9.2f} "
            f"{s['centroid_hz']:9.0f} {s['lufs']:7.1f} {s['mfcc_cos_vs_P01std']:8.3f}"
        )
    print(f"REPORT {R5 / 'report/voice_diagnosis.json'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
