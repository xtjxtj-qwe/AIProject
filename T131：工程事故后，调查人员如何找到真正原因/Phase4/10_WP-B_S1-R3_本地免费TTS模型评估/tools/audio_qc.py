#!/usr/bin/env python3
"""Technical QC for T131 R3 TTS WAVs.

Metrics are measurement-only: no gain, EQ, compression, denoise, trim, or
time-stretch is applied. LUFS uses pyloudnorm when available; otherwise the
field is null and the report must say so.
"""
from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

try:
    import pyloudnorm as pyln
except Exception:  # pragma: no cover
    pyln = None


def dbfs(x: float) -> float | None:
    if x <= 0:
        return None
    return round(20.0 * np.log10(x), 3)


def analyze(path: Path) -> dict:
    audio, sr = sf.read(path, dtype="float64", always_2d=True)
    if audio.shape[1] > 1:
        mono = audio.mean(axis=1)
    else:
        mono = audio[:, 0]
    info = sf.info(path)
    n = len(mono)
    peak = float(np.max(np.abs(mono))) if n else 0.0
    rms = float(np.sqrt(np.mean(mono ** 2))) if n else 0.0
    # 4x oversampled true-peak estimate (measurement only; not written back).
    if n:
        over = resample_poly(mono, 4, 1)
        true_peak = float(np.max(np.abs(over)))
    else:
        true_peak = 0.0
    clip_count = int(np.sum(np.abs(mono) >= 0.999)) if n else 0
    silence_count = int(np.sum(np.abs(mono) < 10 ** (-60 / 20))) if n else 0
    # Leading/trailing silence at -50 dBFS, 10 ms resolution.
    threshold = 10 ** (-50 / 20)
    above = np.flatnonzero(np.abs(mono) >= threshold)
    if above.size:
        lead = above[0] / sr
        tail = (n - 1 - above[-1]) / sr
    else:
        lead = n / sr
        tail = n / sr
    lufs = None
    if pyln is not None and n and sr:
        try:
            meter = pyln.Meter(sr)
            lufs = round(float(meter.integrated_loudness(mono)), 3)
        except Exception:
            lufs = None
    return {
        "file": str(path),
        "duration_s": round(n / sr, 6),
        "sample_rate": sr,
        "channels": info.channels,
        "subtype": info.subtype,
        "frames": n,
        "peak_linear": round(peak, 8),
        "peak_dbfs": dbfs(peak),
        "true_peak_linear_4x": round(true_peak, 8),
        "true_peak_dbtp_4x": dbfs(true_peak),
        "rms_dbfs": dbfs(rms),
        "lufs_integrated": lufs,
        "clipping_samples_ge_minus_0_001db": clip_count,
        "silence_ratio_below_minus_60dbfs": round(silence_count / n, 6) if n else None,
        "leading_silence_s_at_minus_50dbfs": round(float(lead), 4),
        "trailing_silence_s_at_minus_50dbfs": round(float(tail), 4),
        "dc_offset": round(float(np.mean(mono)), 10) if n else None,
        "lufs_tool": "pyloudnorm" if pyln is not None else "unavailable",
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input-dir", required=True)
    parser.add_argument("--out-json", required=True)
    parser.add_argument("--out-csv", required=True)
    args = parser.parse_args()
    rows = [analyze(p) for p in sorted(Path(args.input_dir).glob("*.wav"))]
    out_json = Path(args.out_json)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    fields = list(rows[0].keys()) if rows else []
    with Path(args.out_csv).open("w", newline="", encoding="utf-8-sig") as fh:
        writer = csv.DictWriter(fh, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    for row in rows:
        print(json.dumps(row, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
