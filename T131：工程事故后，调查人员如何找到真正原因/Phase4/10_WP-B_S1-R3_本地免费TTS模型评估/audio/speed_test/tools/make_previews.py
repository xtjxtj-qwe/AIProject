#!/usr/bin/env python3
"""Build labelled previews for the T131 Qwen Uncle_Fu speed test.

The speed WAVs in `wav/` are the primary deliverables and are not gain-adjusted.
Preview WAVs are gain-matched to the corresponding original only to remove the
~2-4 dB level drop introduced by the phase vocoder; no compression, limiting,
EQ, denoise, reverb, or timbre change is applied. Gain is capped so the preview
stays below -1.0 dBTP. One second of digital silence separates segments.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT.parent.parent / "audio" / "standardized"
SPEED_DIR = ROOT / "wav"
OUT = ROOT / "preview"
OUT.mkdir(parents=True, exist_ok=True)
GAP = 48000  # 1.0 s at 48 kHz


def read(path: Path):
    y, sr = sf.read(path, dtype="float64", always_2d=False)
    if y.ndim != 1:
        y = y.mean(axis=1)
    if sr != 48000:
        raise ValueError(f"expected 48 kHz: {path} {sr}")
    return y


def lufs(y: np.ndarray, sr: int = 48000) -> float:
    return float(pyln.Meter(sr).integrated_loudness(y))


def true_peak(y: np.ndarray) -> float:
    return float(np.max(np.abs(resample_poly(y, 4, 1))))


def gain_to_match(y: np.ndarray, ref_lufs: float) -> tuple[np.ndarray, dict]:
    cur = lufs(y)
    gain_db = ref_lufs - cur
    y2 = y * (10 ** (gain_db / 20))
    tp = true_peak(y2)
    # Never let a preview exceed -1.0 dBTP; back off if needed.
    if tp > 10 ** (-1.0 / 20):
        gain_db -= 20 * np.log10(tp / (10 ** (-1.0 / 20)))
        y2 = y * (10 ** (gain_db / 20))
        tp = true_peak(y2)
    return y2, {
        "lufs_before": round(cur, 3),
        "gain_db": round(float(gain_db), 3),
        "lufs_after": round(float(lufs(y2)), 3),
        "true_peak_after_dbtp": round(20 * np.log10(tp), 3) if tp > 0 else None,
    }


def write(path: Path, y: np.ndarray):
    sf.write(path, y, 48000, subtype="PCM_24", format="WAV")


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    meta = {"gap_s": 1.0, "level_matching": "preview only; primary wav/ files unchanged",
            "items": []}
    originals = {s: SRC / f"qwen3tts_unclefu_{s}_48k24.wav" for s in ("P01", "P03", "P16")}
    ref_lufs = {s: lufs(read(p)) for s, p in originals.items()}

    # 1) Rate-group previews: P01 + P03 + P16, each segment level-matched.
    rate_files = {}
    for rate in (1.08, 1.15, 1.22):
        parts = []
        for seg in ("P01", "P03", "P16"):
            src = SPEED_DIR / f"{seg}_{rate:.2f}x_phase_vocoder.wav"
            y, info = gain_to_match(read(src), ref_lufs[seg])
            parts.append(y)
            if rate == 1.08:
                rate_files.setdefault(seg, {})[rate] = src
            meta["items"].append({
                "kind": "rate_group_component", "segment": seg, "speed": rate,
                "source": str(src), "gain": info,
            })
        out = OUT / f"R4_预览_{rate:.2f}x_P01-P03-P16.wav"
        joined = np.concatenate([parts[0], np.zeros(GAP), parts[1], np.zeros(GAP), parts[2]])
        write(out, joined)
        meta["items"].append({
            "kind": "rate_group", "speed": rate, "output": str(out),
            "duration_s": round(len(joined) / 48000, 6),
            "sha256": sha(out),
        })

    # 2) P03 1.30x pressure test, separately labelled.
    src = SPEED_DIR / "P03_1.30x_phase_vocoder.wav"
    y, info = gain_to_match(read(src), ref_lufs["P03"])
    out = OUT / "R4_预览_1.30x_P03_压力测试.wav"
    write(out, y)
    meta["items"].append({
        "kind": "pressure_test", "segment": "P03", "speed": 1.30,
        "source": str(src), "gain": info, "output": str(out),
        "duration_s": round(len(y) / 48000, 6), "sha256": sha(out),
    })

    # 3) Optional A/B: original then each speed, 1 s gaps.
    for seg in ("P01", "P03", "P16"):
        parts = [read(originals[seg])]
        rates = [1.08, 1.15, 1.22] + ([1.30] if seg == "P03" else [])
        for rate in rates:
            p = SPEED_DIR / f"{seg}_{rate:.2f}x_phase_vocoder.wav"
            y, info = gain_to_match(read(p), ref_lufs[seg])
            parts.append(y)
            meta["items"].append({
                "kind": "ab_component", "segment": seg, "speed": rate,
                "source": str(p), "gain": info,
            })
        joined = np.empty(0, dtype=np.float64)
        for i, part in enumerate(parts):
            if i:
                joined = np.concatenate([joined, np.zeros(GAP)])
            joined = np.concatenate([joined, part])
        out = OUT / f"R4_AB_{seg}_原速到{rates[-1]:.2f}x.wav"
        write(out, joined)
        meta["items"].append({
            "kind": "ab", "segment": seg, "rates": [1.0] + rates,
            "output": str(out), "duration_s": round(len(joined) / 48000, 6),
            "sha256": sha(out),
        })

    (ROOT / "logs" / "preview_manifest.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(meta, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
