# -*- coding: utf-8 -*-
"""R8: resample generated raw WAVs to 48 kHz / 24-bit / mono.

Only sample-rate conversion and PCM-24 quantization. No gain, EQ, compression,
denoise, trim, time-stretch or speed change. Raw files stay read-only.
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
    return resample_poly(x.astype(np.float64, copy=False), int(sr_out // g), int(sr_in // g)).astype(np.float64)


def convert(in_dir: Path, out_dir: Path, target_sr: int) -> list:
    out_dir.mkdir(parents=True, exist_ok=True)
    records = []
    for path in sorted(in_dir.glob("*_raw.wav")):
        audio, sr = sf.read(path, dtype="float64", always_2d=True)
        audio = audio.mean(axis=1, keepdims=True) if audio.shape[1] > 1 else audio[:, :1]
        x = audio[:, 0]
        peak_in = float(np.max(np.abs(x))) if x.size else 0.0
        y = resample_audio(x, sr, target_sr)
        peak_out = float(np.max(np.abs(y))) if y.size else 0.0
        safety_gain = 1.0
        if peak_out > 0.999:
            safety_gain = 0.999 / peak_out
            y = y * safety_gain
        out_path = out_dir / (path.stem.replace("_raw", "") + f"_{target_sr // 1000}k24.wav")
        sf.write(out_path, y, target_sr, subtype="PCM_24")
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
    return records


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True)
    parser.add_argument("--target-sr", type=int, default=48000)
    args = parser.parse_args()

    root = Path(args.root)
    all_records = []
    for in_sub, out_sub, tag in (
        ("audio/raw", "audio/standardized", "narration_candidate"),
        ("audio/probes/raw", "audio/probes/standardized", "pronunciation_probe"),
    ):
        recs = convert(root / in_sub, root / out_sub, args.target_sr)
        for r in recs:
            r["group"] = tag
        all_records.extend(recs)

    manifest = root / "audio" / "standardization_manifest.json"
    manifest.write_text(json.dumps(all_records, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"MANIFEST {manifest}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
