#!/usr/bin/env python3
"""Pitch-preserving time-stretch for the T131 Qwen Uncle_Fu speed test.

Algorithm: librosa phase vocoder (`librosa.effects.time_stretch`), which
changes duration without resampling and therefore does not intentionally
change pitch. No EQ, compression, limiting, denoise, reverb, trim, or gain is
applied. All internal pauses and the original head/tail padding are retained.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

SEGMENTS = ("P01", "P03", "P16")
SPEEDS = {"P01": (1.08, 1.15, 1.22),
          "P03": (1.08, 1.15, 1.22, 1.30),
          "P16": (1.08, 1.15, 1.22)}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--r3-root", required=True, type=Path)
    ap.add_argument("--out-root", required=True, type=Path)
    ap.add_argument("--n-fft", type=int, default=2048)
    ap.add_argument("--hop-length", type=int, default=512)
    args = ap.parse_args()

    src_dir = args.r3_root / "audio" / "standardized"
    out_dir = args.out_root / "wav"
    out_dir.mkdir(parents=True, exist_ok=True)
    meta = {
        "algorithm": "librosa.effects.time_stretch (phase vocoder)",
        "pitch_preserving": True,
        "librosa_version": librosa.__version__,
        "n_fft": args.n_fft,
        "hop_length": args.hop_length,
        "output_format": "WAV / 48 kHz / PCM_24 / mono",
        "processing_note": (
            "Full signal is stretched, including head/tail silence and internal "
            "pauses. No trim, EQ, compression, limiting, denoise, reverb, gain, "
            "or sample-rate change. Original files are read-only and retained."
        ),
        "files": [],
    }
    for seg in SEGMENTS:
        src = src_dir / f"qwen3tts_unclefu_{seg}_48k24.wav"
        if not src.exists():
            raise FileNotFoundError(src)
        y, sr = sf.read(src, dtype="float32", always_2d=False)
        if y.ndim != 1:
            raise ValueError(f"expected mono: {src}")
        in_dur = len(y) / sr
        for speed in SPEEDS[seg]:
            out = out_dir / f"{seg}_{speed:.2f}x_phase_vocoder.wav"
            y2 = librosa.effects.time_stretch(
                y, rate=speed, n_fft=args.n_fft, hop_length=args.hop_length
            )
            # Keep exactly the phase-vocoder output; no gain or fades.
            sf.write(out, y2, sr, subtype="PCM_24", format="WAV")
            out_dur = len(y2) / sr
            rec = {
                "segment": seg,
                "speed": speed,
                "source": str(src),
                "output": str(out),
                "source_sha256": sha256(src),
                "output_sha256": sha256(out),
                "source_duration_s": round(in_dur, 6),
                "output_duration_s": round(out_dur, 6),
                "expected_duration_s": round(in_dur / speed, 6),
                "duration_error_vs_expected_s": round(out_dur - in_dur / speed, 6),
                "sample_rate": sr,
                "frames": len(y2),
                "subtype": "PCM_24",
                "channels": 1,
                "peak_linear": round(float(np.max(np.abs(y2))), 8),
            }
            meta["files"].append(rec)
            print(json.dumps(rec, ensure_ascii=False), flush=True)
    (args.out_root / "logs" / "time_stretch_metadata.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"files={len(meta['files'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
