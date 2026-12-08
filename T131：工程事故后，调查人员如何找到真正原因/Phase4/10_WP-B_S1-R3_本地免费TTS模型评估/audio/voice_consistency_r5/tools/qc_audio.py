#!/usr/bin/env python3
"""QC for R5 WAVs: format, levels, true peak, silence, clipping, DC."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly


def db(x: float) -> float:
    return float(20.0 * np.log10(max(x, 1e-12)))


def true_peak_db(x: np.ndarray, sr: int) -> float:
    if x.size == 0:
        return -120.0
    y = resample_poly(x, 4, 1)
    return db(float(np.max(np.abs(y))))


def edge_silence(x: np.ndarray, sr: int, thresh_db: float = -50.0) -> tuple[float, float]:
    if x.size == 0:
        return 0.0, 0.0
    win = max(1, int(0.02 * sr))
    n = len(x) // win
    if n == 0:
        return 0.0, 0.0
    frames = x[: n * win].reshape(n, win)
    rms = np.sqrt(np.mean(frames**2, axis=1))
    active = np.where(rms > 10 ** (thresh_db / 20))[0]
    if active.size == 0:
        return len(x) / sr, 0.0
    lead = active[0] * win / sr
    tail = (len(x) - (active[-1] + 1) * win) / sr
    return float(lead), float(max(0.0, tail))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--files", nargs="+", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    rows = []
    for f in args.files:
        p = Path(f)
        y, sr = sf.read(p, dtype="float64", always_2d=True)
        mono = y.mean(axis=1) if y.shape[1] > 1 else y[:, 0]
        info = sf.info(p)
        peak = float(np.max(np.abs(mono)))
        rms = float(np.sqrt(np.mean(mono**2)))
        lead, tail = edge_silence(mono, sr)
        rows.append(
            {
                "file": str(p),
                "name": p.name,
                "sr": info.samplerate,
                "subtype": info.subtype,
                "channels": info.channels,
                "duration_s": round(info.frames / info.samplerate, 6),
                "peak_dbfs": round(db(peak), 3),
                "true_peak_dbtp": round(true_peak_db(mono, sr), 3),
                "rms_dbfs": round(db(rms), 3),
                "lufs": round(float(pyln.Meter(sr).integrated_loudness(mono)), 2),
                "clipped_samples": int(np.sum(np.abs(mono) >= 0.999)),
                "dc_offset": round(float(np.mean(mono)), 8),
                "leading_silence_s_at_minus_50dbfs": round(lead, 4),
                "trailing_silence_s_at_minus_50dbfs": round(tail, 4),
            }
        )
        print(json.dumps(rows[-1], ensure_ascii=False), flush=True)
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OUT {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
