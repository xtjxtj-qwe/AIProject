# -*- coding: utf-8 -*-
"""R8 pronunciation probe analysis (objective only, not a substitute for ears).

For the three NTSB input forms (literal / hyphen / space) it measures duration
and counts voiced syllable nuclei from a smoothed short-time energy envelope.
Letter-by-letter "N-T-S-B" should show roughly four nuclei; a single blended
word would show one or two. This is supporting evidence only: the final call on
whether NTSB is spelled out belongs to human listening + GPT review.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf


def envelope(x: np.ndarray, sr: int, win_ms: float = 20.0, hop_ms: float = 5.0) -> np.ndarray:
    win = max(1, int(sr * win_ms / 1000))
    hop = max(1, int(sr * hop_ms / 1000))
    if len(x) < win:
        return np.array([float(np.sqrt(np.mean(x ** 2)))]) if len(x) else np.array([0.0])
    frames = 1 + (len(x) - win) // hop
    idx = np.arange(win)[None, :] + hop * np.arange(frames)[:, None]
    return np.sqrt(np.mean(x[idx] ** 2, axis=1))


def count_nuclei(x: np.ndarray, sr: int) -> dict:
    env = envelope(x, sr)
    if env.size == 0 or env.max() <= 0:
        return {"nuclei": 0, "threshold_dbfs": None, "regions": []}
    env_db = 20 * np.log10(np.maximum(env, 1e-12))
    peak_db = float(env_db.max())
    thr = peak_db - 22.0  # 22 dB below envelope peak: keeps letter onsets, drops noise floor
    above = env_db >= thr
    regions = []
    start = None
    for i, v in enumerate(above):
        if v and start is None:
            start = i
        elif not v and start is not None:
            regions.append((start, i - 1))
            start = None
    if start is not None:
        regions.append((start, len(above) - 1))
    min_len = int(40 / 5)  # >= 40 ms above threshold counts as a nucleus
    kept = [r for r in regions if (r[1] - r[0]) >= min_len]
    # merge regions separated by less than 30 ms (same vowel split by consonant dip)
    merged = []
    for r in kept:
        if merged and (r[0] - merged[-1][1]) * 5 < 30:
            merged[-1] = (merged[-1][0], r[1])
        else:
            merged.append(list(r))
    return {
        "nuclei": len(merged),
        "threshold_dbfs": round(thr, 2),
        "regions": [
            {"start_s": round(a * 0.005, 3), "end_s": round(b * 0.005, 3)} for a, b in merged
        ],
    }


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
        nuc = count_nuclei(mono, sr)
        rows.append({
            "file": str(p),
            "duration_s": round(len(mono) / sr, 6),
            "sample_rate": sr,
            "subtype": info.subtype,
            "nuclei": nuc["nuclei"],
            "threshold_dbfs": nuc["threshold_dbfs"],
            "regions": nuc["regions"],
            "note": "energy-envelope nuclei count is supporting evidence only",
        })
        print(json.dumps(rows[-1], ensure_ascii=False), flush=True)

    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
