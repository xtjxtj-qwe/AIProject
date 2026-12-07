#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Generate T131 S1 AI voice samples with local Kokoro v1.1-zh.

No network API, no paid service, no voice cloning. The only text sent to the
local model is the V1.3 source paragraph with layout whitespace removed.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import platform
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline

PROJECT_ROOT = Path(__file__).resolve().parents[1]
CONFIG_PATH = PROJECT_ROOT / "config" / "voice_config.json"
TEXTS_PATH = PROJECT_ROOT / "script" / "voice_texts.json"
RAW_DIR = PROJECT_ROOT / "audio" / "raw"
LOG_DIR = PROJECT_ROOT / "logs"
PHONEME_LOG = LOG_DIR / "phonemes.jsonl"


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def tc_from_frames(total_frames: int, fps: int = 30) -> str:
    frames = int(round(total_frames))
    hh, rem = divmod(frames, fps * 3600)
    mm, rem = divmod(rem, fps * 60)
    ss, ff = divmod(rem, fps)
    return f"{hh:02d}:{mm:02d}:{ss:02d}:{ff:02d}"


def en_callable(text: str) -> str:
    """Read Latin letters as letter names, never as an English word."""
    letters = [ch.upper() for ch in text if ch.isalpha()]
    return " ".join(letters)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", default="", help="optional comma-separated cue ids")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    config = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    texts = json.loads(TEXTS_PATH.read_text(encoding="utf-8"))
    only = {x.strip() for x in args.only.split(",") if x.strip()}
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    LOG_DIR.mkdir(parents=True, exist_ok=True)

    selected = [c for c in texts["cues"] if not only or c["cue_id"] in only]
    if not selected:
        raise SystemExit("no cue selected")

    os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
    os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
    started = time.strftime("%Y-%m-%dT%H:%M:%S%z")
    print(f"START {started}")
    print(f"MODEL_REPO {config['voice_design']['model_repo']}")
    print(f"MODEL_REVISION {config['voice_design']['model_revision']}")
    print(f"VOICE {config['voice_design']['voice_id']}")
    print(f"PYTHON {sys.version.split()[0]} PLATFORM {platform.platform()}")

    pipe = KPipeline(
        lang_code=config["voice_design"]["lang_code"],
        repo_id=config["voice_design"]["model_repo"],
        en_callable=en_callable,
    )

    records = []
    with PHONEME_LOG.open("w", encoding="utf-8") as ph_log:
        for cue in selected:
            cue_id = cue["cue_id"]
            tts_text = cue["tts_text"]
            raw_path = PROJECT_ROOT / cue["raw_file"]
            t0 = time.perf_counter()
            parts = []
            segment_records = []
            for idx, (gs, ps, audio) in enumerate(pipe(tts_text, voice=config["voice_design"]["voice_id"], speed=float(cue["speed"]))):
                arr = np.asarray(audio, dtype=np.float32)
                parts.append(arr)
                segment_records.append({"segment": idx, "graphemes": gs, "phonemes": ps, "samples": int(arr.size)})
                ph_log.write(json.dumps({"cue_id": cue_id, **segment_records[-1]}, ensure_ascii=False) + "\n")
            if not parts:
                raise RuntimeError(f"{cue_id}: no audio segments returned")
            waveform = np.concatenate(parts).astype(np.float32, copy=False)
            duration = waveform.size / float(config["voice_design"]["native_sample_rate"])
            peak = float(np.max(np.abs(waveform))) if waveform.size else 0.0
            if peak <= 0:
                raise RuntimeError(f"{cue_id}: silent output")
            if not args.dry_run:
                sf.write(str(raw_path), waveform, int(config["voice_design"]["native_sample_rate"]), subtype="PCM_16")
            raw_sha = hashlib.sha256(raw_path.read_bytes()).hexdigest() if raw_path.exists() else ""
            start_frame = round(_tc_seconds(cue["start_tc"]) * 30)
            end_frame = start_frame + round(duration * 30)
            record = {
                "cue_id": cue_id,
                "source_text_sha256": sha256_text(cue["source_text"]),
                "tts_text_sha256": sha256_text(tts_text),
                "start_tc": cue["start_tc"],
                "target_end_tc": cue["target_end_tc"],
                "hard_end_tc": cue["hard_end_tc"],
                "speed": cue["speed"],
                "native_sample_rate": config["voice_design"]["native_sample_rate"],
                "native_subtype": "PCM_16",
                "channels": 1,
                "duration_s": round(duration, 6),
                "start_frame": start_frame,
                "end_frame": end_frame,
                "end_tc_measured": tc_from_frames(end_frame),
                "peak_dbfs": round(20 * np.log10(max(peak, 1e-12)), 3),
                "raw_file": cue["raw_file"],
                "raw_bytes": raw_path.stat().st_size if raw_path.exists() else 0,
                "raw_sha256": raw_sha,
                "segments": len(segment_records),
                "elapsed_s": round(time.perf_counter() - t0, 3),
            }
            records.append(record)
            print(json.dumps(record, ensure_ascii=False))

    manifest = {
        "task_id": config["task_id"],
        "model_repo": config["voice_design"]["model_repo"],
        "model_revision": config["voice_design"]["model_revision"],
        "voice_id": config["voice_design"]["voice_id"],
        "started": started,
        "finished": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "records": records,
    }
    (LOG_DIR / "generation_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"DONE {len(records)} cue(s)")
    return 0


def _tc_seconds(tc: str) -> float:
    hh, mm, ss, ff = [int(x) for x in tc.split(":")]
    return hh * 3600 + mm * 60 + ss + ff / 30.0


if __name__ == "__main__":
    raise SystemExit(main())
