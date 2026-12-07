#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Minimal WAV inventory check for R2.

No audio is expected in the blocked state. This script never invents metrics;
if files exist it only reports header facts from the standard library.
"""
from __future__ import annotations

import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIRS = [ROOT / "audio" / "raw", ROOT / "audio" / "standardized"]


def main() -> int:
    files = sorted(p for d in DIRS if d.exists() for p in d.glob("*.wav"))
    print("T131 R2 AUDIO INVENTORY")
    print(f"WAV_COUNT={len(files)}")
    if not files:
        print("NO_AUDIO_FILES")
        print("TECHNICAL_CHECK=NOT_EXECUTED_NO_AUDIO")
        return 3
    for path in files:
        with wave.open(str(path), "rb") as wav:
            frames = wav.getnframes()
            rate = wav.getframerate()
            print(f"{path.relative_to(ROOT).as_posix()} channels={wav.getnchannels()} "
                  f"rate={rate} sampwidth={wav.getsampwidth()} frames={frames} "
                  f"duration={frames / rate:.6f}s")
    print("TECHNICAL_CHECK=HEADER_ONLY; run ffmpeg/ffprobe for peak/LUFS/True Peak")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
