#!/usr/bin/env python3
"""Generate P01/P03/P16 with Qwen3-TTS 0.6B CustomVoice.

The 0.6B checkpoint does not support `instruct` in qwen-tts 0.1.1
(`tts_model_size == "0b6"` disables it). We therefore use the built-in
Uncle_Fu voice and record `instruct_supported=false` rather than pretending
that emotion instructions were applied.

On the GTX 1060 6GB, float16 sampling triggers a CUDA device-side assert in
torch.multinomial; float32 + eager attention is used instead. This is slower
but reproducible and fits within 6 GB.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import time
from pathlib import Path

import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

REPO_ROOT = Path(__file__).resolve().parents[1]


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model-dir", required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--config", default=str(REPO_ROOT / "config" / "narration_cues.json"))
    parser.add_argument("--speaker", default="Uncle_Fu")
    parser.add_argument("--seed", type=int, default=131)
    parser.add_argument("--temperature", type=float, default=0.75)
    parser.add_argument("--top-p", type=float, default=0.90)
    parser.add_argument("--top-k", type=int, default=50)
    parser.add_argument("--repetition-penalty", type=float, default=1.05)
    parser.add_argument("--max-new-tokens", type=int, default=8192)
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    config = json.loads(Path(args.config).read_text(encoding="utf-8"))
    torch.manual_seed(args.seed)

    started = time.time()
    model = Qwen3TTSModel.from_pretrained(
        args.model_dir,
        device_map="cuda:0",
        dtype=torch.float32,
        attn_implementation="eager",
    )
    load_seconds = round(time.time() - started, 2)
    speakers = list(model.get_supported_speakers() or [])
    languages = list(model.get_supported_languages() or [])
    print(f"LOAD_OK seconds={load_seconds} speakers={speakers} languages={languages}", flush=True)

    items = list(config["segments"]) + [config["reference"]]
    metadata = {
        "model": "Qwen3-TTS-12Hz-0.6B-CustomVoice",
        "model_dir": args.model_dir,
        "package": "qwen-tts 0.1.1",
        "torch": torch.__version__,
        "cuda": torch.version.cuda,
        "device": torch.cuda.get_device_name(0) if torch.cuda.is_available() else "cpu",
        "precision": "float32",
        "attn_implementation": "eager",
        "speaker": args.speaker,
        "language": "Chinese",
        "instruct_supported": False,
        "instruct_note": "qwen-tts 0.1.1 disables instruct for tts_model_size=0b6; no style instruction was passed.",
        "seed": args.seed,
        "do_sample": True,
        "temperature": args.temperature,
        "top_p": args.top_p,
        "top_k": args.top_k,
        "repetition_penalty": args.repetition_penalty,
        "max_new_tokens": args.max_new_tokens,
        "load_seconds": load_seconds,
        "items": [],
    }

    for item in items:
        item_id = item["id"]
        text = item["text"]
        torch.manual_seed(args.seed + (0 if item_id == "P01" else 1 if item_id == "P03" else 2 if item_id == "P16" else 3))
        torch.cuda.reset_peak_memory_stats()
        t0 = time.time()
        wavs, sr = model.generate_custom_voice(
            text=text,
            speaker=args.speaker,
            language="Chinese",
            do_sample=True,
            top_k=args.top_k,
            top_p=args.top_p,
            temperature=args.temperature,
            repetition_penalty=args.repetition_penalty,
            max_new_tokens=args.max_new_tokens,
        )
        elapsed = round(time.time() - t0, 2)
        wav = wavs[0]
        filename = f"qwen3tts_unclefu_{item_id}_raw.wav"
        path = out_dir / filename
        sf.write(path, wav, sr, subtype="PCM_16")
        duration = round(len(wav) / sr, 3)
        peak = float(abs(wav).max()) if len(wav) else 0.0
        record = {
            "id": item_id,
            "file": str(path),
            "text": text,
            "text_sha256": sha256_text(text),
            "char_count_no_spaces": item.get("char_count_no_spaces"),
            "cue_start": item.get("cue_start"),
            "cue_target_end": item.get("cue_target_end"),
            "cue_hard_end": item.get("cue_hard_end"),
            "sample_rate": sr,
            "duration_s": duration,
            "peak_linear": round(peak, 6),
            "generation_seconds": elapsed,
            "gpu_max_allocated_mb": round(torch.cuda.max_memory_allocated() / 1024 / 1024, 1),
            "gpu_max_reserved_mb": round(torch.cuda.max_memory_reserved() / 1024 / 1024, 1),
        }
        metadata["items"].append(record)
        print(json.dumps(record, ensure_ascii=False), flush=True)

    metadata_path = out_dir / "qwen3tts_unclefu_generation_metadata.json"
    metadata_path.write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"METADATA {metadata_path}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
