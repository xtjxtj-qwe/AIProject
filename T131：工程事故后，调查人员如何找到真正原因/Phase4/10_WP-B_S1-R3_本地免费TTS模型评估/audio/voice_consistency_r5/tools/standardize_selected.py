#!/usr/bin/env python3
"""Standardize selected R5 WAVs to 48 kHz / PCM_24 / mono (no loudness work)."""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

R5 = Path(__file__).resolve().parents[1]


def resample(x: np.ndarray, sr_in: int, sr_out: int) -> np.ndarray:
    g = math.gcd(sr_in, sr_out)
    return resample_poly(x, sr_out // g, sr_in // g).astype(np.float64)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--files", nargs="+", required=True)
    ap.add_argument("--out-dir", required=True)
    args = ap.parse_args()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    rows = []
    for f in args.files:
        p = Path(f)
        y, sr = sf.read(p, dtype="float64", always_2d=True)
        mono = y.mean(axis=1) if y.shape[1] > 1 else y[:, 0]
        peak_in = float(np.max(np.abs(mono)))
        z = resample(mono, sr, 48000) if sr != 48000 else mono
        peak_out = float(np.max(np.abs(z)))
        gain = 1.0
        if peak_out > 0.999:
            gain = 0.999 / peak_out
            z = z * gain
        name = p.stem.replace("_raw", "") + "_48k24.wav"
        out = out_dir / name
        sf.write(out, z, 48000, subtype="PCM_24")
        info = sf.info(out)
        rows.append(
            {
                "input": str(p),
                "output": str(out),
                "input_sr": sr,
                "output_sr": info.samplerate,
                "subtype": info.subtype,
                "channels": info.channels,
                "duration_s": round(info.frames / info.samplerate, 6),
                "peak_in_linear": round(peak_in, 8),
                "peak_out_linear": round(float(np.max(np.abs(z))), 8),
                "safety_gain": round(gain, 8),
                "loudness_processing": "none; resample + PCM-24 only",
            }
        )
        print(json.dumps(rows[-1], ensure_ascii=False), flush=True)
    manifest = out_dir / "standardization_manifest_r5.json"
    manifest.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"MANIFEST {manifest}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
