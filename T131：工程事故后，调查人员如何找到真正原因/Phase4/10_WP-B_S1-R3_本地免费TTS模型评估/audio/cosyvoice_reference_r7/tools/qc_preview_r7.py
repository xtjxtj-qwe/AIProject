# -*- coding: utf-8 -*-
"""R7 preview concatenation QC (measurement only)."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

try:
    import pyloudnorm as pyln
except Exception:
    pyln = None


def dbfs(x: float) -> float | None:
    return round(20.0 * np.log10(x), 3) if x > 0 else None


def analyze(path: Path) -> dict:
    audio, sr = sf.read(path, dtype="float64", always_2d=True)
    mono = audio.mean(axis=1) if audio.shape[1] > 1 else audio[:, 0]
    info = sf.info(path)
    n = len(mono)
    peak = float(np.max(np.abs(mono))) if n else 0.0
    rms = float(np.sqrt(np.mean(mono ** 2))) if n else 0.0
    true_peak = float(np.max(np.abs(resample_poly(mono, 4, 1)))) if n else 0.0
    lufs = None
    if pyln is not None and n and sr:
        try:
            lufs = round(float(pyln.Meter(sr).integrated_loudness(mono)), 3)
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
        "clipping_samples_ge_minus_0_001db": int(np.sum(np.abs(mono) >= 0.999)) if n else 0,
        "dc_offset": round(float(np.mean(mono)), 10) if n else None,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    row = analyze(Path(args.preview))
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(row, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(row, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
