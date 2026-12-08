#!/usr/bin/env python3
"""R5 candidate generation with the locked P01 voice identity.

Model, speaker and sampling parameters are identical to the R3 run that
produced the approved P01. The only intended change is the seed policy:
every candidate starts from a recorded seed instead of the accidental
"seed + item offset" scheme used in R3 (P01=131, P03=132, P16=133).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

R5 = Path(__file__).resolve().parents[1]
R3 = R5.parents[1]
CUES = json.loads((R3 / "config/narration_cues.json").read_text(encoding="utf-8"))
TEXTS = {s["id"]: s["text"] for s in CUES["segments"]}


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model-dir", required=True)
    parser.add_argument("--segment", required=True, choices=["P03", "P16"])
    parser.add_argument("--seeds", required=True, help="comma separated")
    parser.add_argument("--temperature", type=float, default=0.75)
    parser.add_argument("--top-p", type=float, default=0.90)
    parser.add_argument("--top-k", type=int, default=50)
    parser.add_argument("--repetition-penalty", type=float, default=1.05)
    parser.add_argument("--max-new-tokens", type=int, default=8192)
    parser.add_argument("--tag", default="base")
    args = parser.parse_args()

    seeds = [int(s) for s in args.seeds.split(",") if s.strip()]
    text = TEXTS[args.segment]
    out_dir = R5 / "wav/raw" / args.segment
    out_dir.mkdir(parents=True, exist_ok=True)
    log_path = R5 / "logs" / f"02_generate_{args.segment}_{args.tag}.jsonl"

    model = Qwen3TTSModel.from_pretrained(
        args.model_dir,
        device_map="cuda:0",
        dtype=torch.float32,
        attn_implementation="eager",
    )
    speakers = list(model.get_supported_speakers() or [])
    print(f"LOAD_OK speakers={speakers}", flush=True)

    for seed in seeds:
        torch.manual_seed(seed)
        torch.cuda.manual_seed_all(seed)
        torch.cuda.reset_peak_memory_stats()
        t0 = time.time()
        wavs, sr = model.generate_custom_voice(
            text=text,
            speaker="Uncle_Fu",
            language="Chinese",
            do_sample=True,
            top_k=args.top_k,
            top_p=args.top_p,
            temperature=args.temperature,
            repetition_penalty=args.repetition_penalty,
            max_new_tokens=args.max_new_tokens,
        )
        elapsed = round(time.time() - t0, 2)
        wav = np.asarray(wavs[0], dtype=np.float32)
        filename = f"{args.segment}_seed{seed}_t{args.temperature:.2f}_{args.tag}_raw.wav"
        path = out_dir / filename
        sf.write(path, wav, sr, subtype="PCM_16")
        rec = {
            "segment": args.segment,
            "seed": seed,
            "temperature": args.temperature,
            "top_p": args.top_p,
            "top_k": args.top_k,
            "repetition_penalty": args.repetition_penalty,
            "model": "Qwen3-TTS-12Hz-0.6B-CustomVoice",
            "speaker": "Uncle_Fu",
            "language": "Chinese",
            "dtype": "float32",
            "attn_implementation": "eager",
            "text": text,
            "text_sha256": sha256_text(text),
            "file": str(path),
            "sample_rate": sr,
            "frames": int(len(wav)),
            "duration_s": round(len(wav) / sr, 6),
            "peak_linear": round(float(np.max(np.abs(wav))), 6),
            "generation_seconds": elapsed,
            "gpu_max_allocated_mb": round(torch.cuda.max_memory_allocated() / 1024 / 1024, 1),
        }
        with log_path.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
        print(json.dumps(rec, ensure_ascii=False), flush=True)
    print(f"DONE {args.segment} tag={args.tag}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
