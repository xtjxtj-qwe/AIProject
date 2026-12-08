#!/usr/bin/env python3
"""Inspect F0 distributions to check for octave errors before trusting medians."""
from __future__ import annotations

import json
import sys
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

R5 = Path(__file__).resolve().parents[1]
R3 = R5.parents[1]


def dist(path: Path) -> dict:
    y, sr = sf.read(path, dtype="float64", always_2d=True)
    mono = y.mean(axis=1) if y.shape[1] > 1 else y[:, 0]
    y24 = librosa.resample(mono.astype(np.float32), orig_sr=sr, target_sr=24000)
    f0, _, _ = librosa.pyin(y24, fmin=60, fmax=350, sr=24000, frame_length=2048, hop_length=256)
    f0v = f0[np.isfinite(f0)]
    yin = librosa.yin(y24, fmin=60, fmax=350, sr=24000, frame_length=2048, hop_length=256)
    yinv = yin[np.isfinite(yin)]
    hist, edges = np.histogram(f0v, bins=np.arange(60, 361, 20))
    top = sorted(zip(hist.tolist(), edges[:-1].tolist()), reverse=True)[:5]
    return {
        "file": path.name,
        "pyin_p05": round(float(np.percentile(f0v, 5)), 1),
        "pyin_p25": round(float(np.percentile(f0v, 25)), 1),
        "pyin_p50": round(float(np.percentile(f0v, 50)), 1),
        "pyin_p75": round(float(np.percentile(f0v, 75)), 1),
        "pyin_p95": round(float(np.percentile(f0v, 95)), 1),
        "yin_p50": round(float(np.median(yinv)), 1),
        "top_bins_hz_count": [[int(b), int(c)] for c, b in top],
    }


def main() -> int:
    paths = [Path(p) for p in sys.argv[1:]]
    out = [dist(p) for p in paths]
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
