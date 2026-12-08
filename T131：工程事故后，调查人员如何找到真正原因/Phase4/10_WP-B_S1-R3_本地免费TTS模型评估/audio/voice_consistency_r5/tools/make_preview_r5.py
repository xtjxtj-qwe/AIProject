#!/usr/bin/env python3
"""Build loudness-matched listening previews for R5 (copies only)."""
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


def true_peak(x: np.ndarray) -> float:
    return db(float(np.max(np.abs(resample_poly(x, 4, 1)))))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--files", nargs="+", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--gap", type=float, default=0.6)
    ap.add_argument("--target-lufs", type=float, default=-23.8)
    ap.add_argument("--ceiling-dbtp", type=float, default=-1.5)
    args = ap.parse_args()

    pieces = []
    rows = []
    sr_out = 48000
    for f in args.files:
        y, sr = sf.read(f, dtype="float64", always_2d=True)
        mono = y.mean(axis=1) if y.shape[1] > 1 else y[:, 0]
        if sr != sr_out:
            mono = resample_poly(mono, sr_out // np.gcd(sr, sr_out), sr // np.gcd(sr, sr_out))
        lufs = float(pyln.Meter(sr_out).integrated_loudness(mono))
        gain_db = args.target_lufs - lufs
        gain = 10 ** (gain_db / 20)
        z = mono * gain
        tp = true_peak(z)
        limited = False
        if tp > args.ceiling_dbtp:
            extra = args.ceiling_dbtp - tp
            z = z * 10 ** (extra / 20)
            gain_db += extra
            limited = True
            tp = true_peak(z)
        pieces.append(z)
        rows.append(
            {
                "file": str(f),
                "name": Path(f).name,
                "duration_s": round(len(mono) / sr_out, 6),
                "lufs_in": round(lufs, 2),
                "gain_db_applied": round(gain_db, 3),
                "peak_dbfs_out": round(db(float(np.max(np.abs(z)))), 3),
                "true_peak_dbtp_out": round(tp, 3),
                "ceiling_limited": limited,
            }
        )
    gap = np.zeros(int(args.gap * sr_out))
    seq = []
    for i, p in enumerate(pieces):
        if i:
            seq.append(gap)
        seq.append(p)
    out = np.concatenate(seq) if seq else np.zeros(0)
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    sf.write(args.out, out, sr_out, subtype="PCM_24")
    info = sf.info(args.out)
    manifest = {
        "output": args.out,
        "sr": info.samplerate,
        "subtype": info.subtype,
        "duration_s": round(info.frames / info.samplerate, 6),
        "gap_s": args.gap,
        "target_lufs": args.target_lufs,
        "ceiling_dbtp": args.ceiling_dbtp,
        "segments": rows,
        "note": "仅试听副本；主 WAV 未做响度或增益处理。",
    }
    Path(args.manifest).write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
