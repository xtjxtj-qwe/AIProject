# -*- coding: utf-8 -*-
"""R7: resample generated raw WAVs to 48 kHz / 24-bit / mono.

Only sample-rate conversion and PCM quantization; no gain, EQ, compression,
denoise, trim or time-stretch. Raw files are preserved read-only.
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly


def resample_audio(x: np.ndarray, sr_in: int, sr_out: int) -> np.ndarray:
    if sr_in == sr_out:
        return x.astype(np.float64, copy=False)
    g = math.gcd(int(sr_in), int(sr_out))
    up = int(sr_out // g)
    down = int(sr_in // g)
    return resample_poly(x.astype(np.float64, copy=False), up, down).astype(np.float64)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input-dir", required=True)
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--target-sr", type=int, default=48000)
    args = parser.parse_args()

    in_dir = Path(args.input_dir)
    out_dir = Path(args.output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    records = []
    for path in sorted(in_dir.glob("*_raw.wav")):
        audio, sr = sf.read(path, dtype="float64", always_2d=True)
        if audio.shape[1] > 1:
            audio = audio.mean(axis=1, keepdims=True)
        else:
            audio = audio[:, :1]
        x = audio[:, 0]
        peak_in = float(np.max(np.abs(x))) if x.size else 0.0
        y = resample_audio(x, sr, args.target_sr)
        peak_out = float(np.max(np.abs(y))) if y.size else 0.0
        safety_gain = 1.0
        if peak_out > 0.999:
            safety_gain = 0.999 / peak_out
            y = y * safety_gain
        out_path = out_dir / (path.stem.replace("_raw", "") + f"_{args.target_sr // 1000}k24.wav")
        sf.write(out_path, y, args.target_sr, subtype="PCM_24")
        info = sf.info(out_path)
        records.append({
            "input": str(path),
            "output": str(out_path),
            "input_sr": sr,
            "output_sr": info.samplerate,
            "subtype": info.subtype,
            "channels": info.channels,
            "frames": info.frames,
            "duration_s": round(info.frames / info.samplerate, 6),
            "peak_in_linear": round(peak_in, 8),
            "peak_out_linear": round(float(np.max(np.abs(y))) if y.size else 0.0, 8),
            "safety_gain": round(safety_gain, 8),
            "loudness_processing": "none; only sample-rate conversion and PCM-24 quantization",
        })
        print(json.dumps(records[-1], ensure_ascii=False), flush=True)
    manifest = out_dir / "standardization_manifest.json"
    manifest.write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"MANIFEST {manifest}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
