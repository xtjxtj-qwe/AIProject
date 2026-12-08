# -*- coding: utf-8 -*-
"""R8: QC for the contrast preview WAVs (measurement only)."""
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


def dbfs(x: float):
    return round(20.0 * np.log10(x), 3) if x > 0 else None


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dir", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    rows = []
    for p in sorted(Path(args.dir).glob("*.wav")):
        x, sr = sf.read(str(p), dtype="float64", always_2d=True)
        mono = x.mean(axis=1) if x.shape[1] > 1 else x[:, 0]
        info = sf.info(str(p))
        peak = float(np.max(np.abs(mono)))
        tp = float(np.max(np.abs(resample_poly(mono, 4, 1))))
        lufs = None
        if pyln is not None:
            try:
                lufs = round(float(pyln.Meter(sr).integrated_loudness(mono)), 3)
            except Exception:
                lufs = None
        rows.append({
            "file": str(p),
            "duration_s": round(len(mono) / sr, 3),
            "sample_rate": sr,
            "subtype": info.subtype,
            "channels": info.channels,
            "peak_dbfs": dbfs(peak),
            "true_peak_dbtp_4x": dbfs(tp),
            "lufs_integrated": lufs,
            "clipping_samples": int(np.sum(np.abs(mono) >= 0.999)),
            "dc_offset": round(float(mono.mean()), 10),
        })
        print(json.dumps(rows[-1], ensure_ascii=False), flush=True)

    Path(args.out).write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
