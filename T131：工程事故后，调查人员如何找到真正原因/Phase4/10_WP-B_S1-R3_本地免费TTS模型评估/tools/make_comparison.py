#!/usr/bin/env python3
"""Build the R3 objective comparison table from measured files only.

No listening score is invented. The CSV contains timing, level, generation
cost and whether the measured duration fits the V1.3 Cue window.
"""
from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FPS = 25


def tc(seconds: float) -> float:
    return float(seconds)


def cue_window(start: str, end: str) -> tuple[float, float]:
    h, m, s, f = [int(x) for x in start.split(":")]
    start_s = h * 3600 + m * 60 + s + f / FPS
    h, m, s, f = [int(x) for x in end.split(":")]
    end_s = h * 3600 + m * 60 + s + f / FPS
    return start_s, end_s


def main() -> int:
    cues = {x["id"]: x for x in json.loads((ROOT / "config" / "narration_cues.json").read_text(encoding="utf-8"))["segments"]}
    qc = {Path(x["file"]).name: x for x in json.loads((ROOT / "report" / "qc_all_standardized.json").read_text(encoding="utf-8"))}
    qwen = json.loads((ROOT / "audio" / "raw" / "qwen3tts_unclefu_generation_metadata.json").read_text(encoding="utf-8"))
    cosy = json.loads((ROOT / "audio" / "raw" / "cosyvoice3_synthprompt_generation_metadata.json").read_text(encoding="utf-8"))
    rows = []
    for model, meta, prefix in (
        ("Qwen3-TTS-12Hz-0.6B-CustomVoice", qwen, "qwen3tts_unclefu"),
        ("Fun-CosyVoice3-0.5B-2512", cosy, "cosyvoice3_synthprompt"),
    ):
        for item in meta["items"]:
            sid = item["id"]
            if sid not in cues:
                continue
            name = f"{prefix}_{sid}_48k24.wav"
            m = qc[name]
            start_s, target_end_s = cue_window(cues[sid]["cue_start"], cues[sid]["cue_target_end"])
            _, hard_end_s = cue_window(cues[sid]["cue_start"], cues[sid]["cue_hard_end"])
            target_window = round(target_end_s - start_s, 3)
            hard_window = round(hard_end_s - start_s, 3)
            duration = round(m["duration_s"], 3)
            rows.append({
                "model": model,
                "model_version": meta["model"],
                "speaker_or_voice": meta.get("speaker") or "Qwen3-TTS Uncle_Fu synthetic reference",
                "segment": sid,
                "cue_start": cues[sid]["cue_start"],
                "cue_target_end": cues[sid]["cue_target_end"],
                "cue_hard_end": cues[sid]["cue_hard_end"],
                "target_window_s": target_window,
                "hard_window_s": hard_window,
                "duration_s": duration,
                "delta_vs_target_s": round(duration - target_window, 3),
                "delta_vs_hard_s": round(duration - hard_window, 3),
                "fits_target": duration <= target_window + 1e-6,
                "fits_hard": duration <= hard_window + 1e-6,
                "peak_dbfs": m["peak_dbfs"],
                "true_peak_dbtp_4x": m["true_peak_dbtp_4x"],
                "lufs_integrated": m["lufs_integrated"],
                "rms_dbfs": m["rms_dbfs"],
                "leading_silence_s": m["leading_silence_s_at_minus_50dbfs"],
                "trailing_silence_s": m["trailing_silence_s_at_minus_50dbfs"],
                "clipping_samples": m["clipping_samples_ge_minus_0_001db"],
                "generation_seconds": item.get("generation_seconds"),
                "gpu_max_allocated_mb": item.get("gpu_max_allocated_mb"),
                "gpu_max_reserved_mb": item.get("gpu_max_reserved_mb"),
                "instruct": item.get("instruct_text") or ("disabled for 0.6B" if "qwen" in model.lower() else ""),
            })
    fields = list(rows[0].keys())
    out = ROOT / "report" / "model_comparison.csv"
    with out.open("w", newline="", encoding="utf-8-sig") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print(out)
    print(json.dumps(rows, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
