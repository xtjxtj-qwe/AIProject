# -*- coding: utf-8 -*-
"""R8: pitch-preservation check for the speed parameter.

The speed path resamples the mel frame axis (F.interpolate on tts_mel) and leaves
each frame's spectrum untouched, so the fundamental frequency should stay the
same while duration shrinks. This script estimates median F0 with a plain
autocorrelation method (no new dependency) on the R7 baseline and the R8
candidate of the same text, then reports the semitone difference.

Supporting evidence only: it shows whether speed shifted pitch globally, not
whether the result sounds natural.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf


def f0_track(x: np.ndarray, sr: int, fmin: float = 70.0, fmax: float = 350.0) -> np.ndarray:
    win = int(0.04 * sr)
    hop = int(0.01 * sr)
    if len(x) < win:
        return np.array([])
    frames = 1 + (len(x) - win) // hop
    idx = np.arange(win)[None, :] + hop * np.arange(frames)[:, None]
    fr = x[idx]
    fr = fr - fr.mean(axis=1, keepdims=True)
    energy = np.sqrt((fr ** 2).mean(axis=1))
    thr = max(energy.max() * 0.15, 1e-4)
    lag_min = int(sr / fmax)
    lag_max = int(sr / fmin)
    out = []
    for i in range(frames):
        if energy[i] < thr:
            continue
        seg = fr[i]
        ac = np.correlate(seg, seg, mode="full")[len(seg) - 1:]
        ac = ac / (ac[0] + 1e-12)
        lo, hi = lag_min, min(lag_max, len(ac) - 1)
        if hi <= lo:
            continue
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] < 0.3:
            continue
        out.append(sr / lag)
    return np.array(out)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pairs", required=True, help="JSON list of {id, baseline, candidate, speed}")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    payload = json.loads(Path(args.pairs).read_text(encoding="utf-8"))
    pairs = payload["pairs"] if isinstance(payload, dict) else payload
    rows = []
    for p in pairs:
        base, sr_b = sf.read(p["baseline"], dtype="float64", always_2d=True)
        cand, sr_c = sf.read(p["candidate"], dtype="float64", always_2d=True)
        base = base.mean(axis=1) if base.shape[1] > 1 else base[:, 0]
        cand = cand.mean(axis=1) if cand.shape[1] > 1 else cand[:, 0]
        f0_b = f0_track(base, sr_b)
        f0_c = f0_track(cand, sr_c)
        med_b = float(np.median(f0_b)) if f0_b.size else None
        med_c = float(np.median(f0_c)) if f0_c.size else None
        semis = round(12 * np.log2(med_c / med_b), 3) if med_b and med_c else None
        rows.append({
            "id": p["id"],
            "speed": p["speed"],
            "baseline": p["baseline"],
            "candidate": p["candidate"],
            "baseline_duration_s": round(len(base) / sr_b, 3),
            "candidate_duration_s": round(len(cand) / sr_c, 3),
            "duration_ratio": round((len(base) / sr_b) / (len(cand) / sr_c), 4),
            "median_f0_baseline_hz": round(med_b, 2) if med_b else None,
            "median_f0_candidate_hz": round(med_c, 2) if med_c else None,
            "median_f0_semitone_diff": semis,
            "f0_frames_baseline": int(f0_b.size),
            "f0_frames_candidate": int(f0_c.size),
            "note": "autocorrelation F0 on voiced frames; supporting evidence for pitch preservation only",
        })
        print(json.dumps(rows[-1], ensure_ascii=False), flush=True)

    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
