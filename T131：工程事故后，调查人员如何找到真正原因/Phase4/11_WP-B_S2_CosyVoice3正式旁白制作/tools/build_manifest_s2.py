# -*- coding: utf-8 -*-
"""S2：合成 44Cue_voice_manifest.csv（逐 Cue 全链路台账）。

合并：权威 Cue 清单 + 生成元数据 + 标准化清单 + QC 结果（+ 可选 ASR 结果）。
每行可回溯：锁定文本哈希 -> TTS 输入 -> 原始 WAV 哈希 -> 标准化 WAV 哈希 -> 时间轴位置 -> QC。
"""
from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path


def tc(frames: int, fps: int = 30) -> str:
    f = frames % fps
    s = frames // fps
    return f"{s // 3600:02d}:{(s % 3600) // 60:02d}:{s % 60:02d}:{f:02d}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cue-manifest", required=True)
    ap.add_argument("--generation", required=True)
    ap.add_argument("--standardization", required=True)
    ap.add_argument("--qc", required=True)
    ap.add_argument("--asr", default="")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    cues = {c["cue_id"]: c for c in json.loads(Path(args.cue_manifest).read_text(encoding="utf-8"))["cues"]}
    gen = {i["cue_id"]: i for i in json.loads(Path(args.generation).read_text(encoding="utf-8"))["items"]}
    std = {i["cue_id"]: i for i in json.loads(Path(args.standardization).read_text(encoding="utf-8"))["items"]}
    qc = {r["cue_id"]: r for r in json.loads(Path(args.qc).read_text(encoding="utf-8"))["rows"]}
    asr = {}
    if args.asr and Path(args.asr).exists():
        for r in json.loads(Path(args.asr).read_text(encoding="utf-8")):
            asr[r["cue_id"]] = r

    fields = [
        "cue_id", "segment", "sentence_no", "text", "text_sha256", "tts_input_text",
        "tts_input_sha256", "tts_input_relation", "reference_audio_sha256",
        "model", "model_commit", "seed", "precision", "speed", "take",
        "generation_seconds", "raw_file", "raw_sha256", "raw_duration_s",
        "std_file", "std_sha256", "std_duration_s", "start_frame", "end_frame",
        "start_tc", "end_tc", "window_s", "slack_s", "within_window",
        "peak_dbfs", "true_peak_dbtp", "rms_dbfs", "lufs_i", "clip_samples",
        "dc_offset", "lead_silence_s", "tail_silence_s", "qc_status",
        "asr_text", "asr_similarity", "asr_flag",
    ]
    rows = []
    for cue_id in cues:
        c, g = cues[cue_id], gen[cue_id]
        s = std.get(cue_id, {})
        q = qc.get(cue_id, {})
        a = asr.get(cue_id, {})
        rows.append({
            "cue_id": cue_id,
            "segment": c["segment"],
            "sentence_no": c["sentence_no"],
            "text": c["text"],
            "text_sha256": c["text_sha256"],
            "tts_input_text": g["text"],
            "tts_input_sha256": c["text_sha256"],
            "tts_input_relation": "identical_to_locked_text",
            "reference_audio_sha256": json.loads(
                Path(args.generation).read_text(encoding="utf-8"))["prompt_wav_sha256"],
            "model": "Fun-CosyVoice3-0.5B-2512",
            "model_commit": "074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc",
            "seed": 131,
            "precision": "float32",
            "speed": g["chosen_speed"],
            "take": g["chosen_take"],
            "generation_seconds": g["take1"]["gen_seconds"] if g["chosen_take"] == 1 else g["take2"]["gen_seconds"],
            "raw_file": g["chosen_file"],
            "raw_sha256": g["chosen_sha256"],
            "raw_duration_s": g["chosen_duration_s"],
            "std_file": f"audio/standardized/{cue_id}_48k24.wav",
            "std_sha256": s.get("target_sha256", ""),
            "std_duration_s": s.get("duration_s", q.get("duration_s")),
            "start_frame": c["start_frame"],
            "end_frame": c["end_frame"],
            "start_tc": tc(c["start_frame"]),
            "end_tc": tc(c["end_frame"]),
            "window_s": c["duration_s"],
            "slack_s": q.get("slack_s"),
            "within_window": q.get("within_window"),
            "peak_dbfs": q.get("peak_dbfs"),
            "true_peak_dbtp": q.get("true_peak_dbtp"),
            "rms_dbfs": q.get("rms_dbfs"),
            "lufs_i": q.get("lufs_i"),
            "clip_samples": q.get("clip_samples"),
            "dc_offset": q.get("dc_offset"),
            "lead_silence_s": q.get("lead_silence_s"),
            "tail_silence_s": q.get("tail_silence_s"),
            "qc_status": q.get("status", ""),
            "asr_text": a.get("asr_text", ""),
            "asr_similarity": a.get("similarity", ""),
            "asr_flag": a.get("flag", ""),
        })

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", newline="", encoding="utf-8-sig") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print(json.dumps({"rows": len(rows), "out": str(out)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
