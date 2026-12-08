#!/usr/bin/env python3
"""Auxiliary ASR spot-check for R3 samples.

This is a text-presence check, not a substitute for human listening. It uses
OpenAI Whisper 'small' in a separate model cache; no audio is modified.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
import whisper


def normalize(text: str) -> str:
    text = text.strip().lower()
    text = re.sub(r"[\s，。！？、；：,.!?;:\"'“”‘’（）()《》<>-]", "", text)
    return text


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input-dir", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--model", default="small")
    parser.add_argument("--download-root", default=str(Path.home() / ".cache" / "whisper"))
    args = parser.parse_args()

    in_dir = Path(args.input_dir)
    model = whisper.load_model(args.model, download_root=args.download_root, device="cuda")
    files = sorted(in_dir.glob("*.wav"))
    rows = []
    for p in files:
        audio, sr = sf.read(str(p), dtype="float32", always_2d=True)
        mono = audio.mean(axis=1)
        if sr != 16000:
            g = np.gcd(int(sr), 16000)
            mono = resample_poly(mono, 16000 // g, int(sr) // g).astype("float32")
        result = model.transcribe(mono, language="zh", fp16=False, verbose=False)
        rows.append({
            "file": str(p),
            "model": args.model,
            "language": result.get("language"),
            "text": result.get("text", "").strip(),
            "segments": [
                {"start": round(s["start"], 3), "end": round(s["end"], 3), "text": s["text"].strip()}
                for s in result.get("segments", [])
            ],
            "normalized_text": normalize(result.get("text", "")),
        })
        print(json.dumps(rows[-1], ensure_ascii=False), flush=True)
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
