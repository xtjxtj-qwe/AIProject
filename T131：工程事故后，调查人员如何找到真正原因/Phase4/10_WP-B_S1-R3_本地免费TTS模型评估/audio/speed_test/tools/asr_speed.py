#!/usr/bin/env python3
"""Auxiliary ASR spot-check for R4 speed variants (not a listening test)."""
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
    return re.sub(r"[\s，。！？、；：,.!?;:\"'“”‘’（）()《》<>-]", "", text)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--input-dir", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--model", default="small")
    ap.add_argument("--download-root", default=str(Path.home() / ".cache" / "whisper"))
    args = ap.parse_args()
    model = whisper.load_model(args.model, download_root=args.download_root, device="cuda")
    rows = []
    for p in sorted(Path(args.input_dir).glob("*.wav")):
        audio, sr = sf.read(str(p), dtype="float32", always_2d=True)
        mono = audio.mean(axis=1)
        if sr != 16000:
            g = np.gcd(int(sr), 16000)
            mono = resample_poly(mono, 16000 // g, int(sr) // g).astype("float32")
        result = model.transcribe(mono, language="zh", fp16=False, verbose=False)
        rows.append({
            "file": str(p),
            "model": args.model,
            "text": result.get("text", "").strip(),
            "normalized_text": normalize(result.get("text", "")),
            "segments": [
                {"start": round(s["start"], 3), "end": round(s["end"], 3),
                 "text": s["text"].strip()}
                for s in result.get("segments", [])
            ],
        })
        print(json.dumps(rows[-1], ensure_ascii=False), flush=True)
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
