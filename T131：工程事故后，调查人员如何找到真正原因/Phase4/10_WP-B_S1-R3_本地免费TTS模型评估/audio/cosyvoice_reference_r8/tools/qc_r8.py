# -*- coding: utf-8 -*-
"""R8 technical QC: measurement only, no audio modification.

For every R8 raw and standardized file: readability, sample rate, bit depth,
channels, frames, duration, peak, 4x-oversampled true peak, RMS, LUFS,
clipping, DC offset, leading/trailing silence, silence ratio.

Cue comparison uses 24 fps SMPTE from config/narration_cues.json. Also computes
the theoretical minimum speed (R7 measured duration / cue hard window) and the
achieved compression versus the R7 baseline. Over/under is recorded, never
trimmed to fit.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

try:
    import pyloudnorm as pyln
except Exception:
    pyln = None


def dbfs(x: float) -> float | None:
    if x <= 0:
        return None
    return round(20.0 * np.log10(x), 3)


def smpte_to_seconds(s: str) -> float:
    hh, mm, ss, ff = [int(p) for p in s.split(":")]
    return hh * 3600 + mm * 60 + ss + ff / 24.0


def analyze(path: Path) -> dict:
    audio, sr = sf.read(path, dtype="float64", always_2d=True)
    mono = audio.mean(axis=1) if audio.shape[1] > 1 else audio[:, 0]
    info = sf.info(path)
    n = len(mono)
    peak = float(np.max(np.abs(mono))) if n else 0.0
    rms = float(np.sqrt(np.mean(mono ** 2))) if n else 0.0
    true_peak = float(np.max(np.abs(resample_poly(mono, 4, 1)))) if n else 0.0
    clip_count = int(np.sum(np.abs(mono) >= 0.999)) if n else 0
    silence_count = int(np.sum(np.abs(mono) < 10 ** (-60 / 20))) if n else 0
    threshold = 10 ** (-50 / 20)
    above = np.flatnonzero(np.abs(mono) >= threshold)
    if above.size:
        lead = above[0] / sr
        tail = (n - 1 - above[-1]) / sr
    else:
        lead = n / sr
        tail = n / sr
    lufs = None
    if pyln is not None and n and sr:
        try:
            lufs = round(float(pyln.Meter(sr).integrated_loudness(mono)), 3)
        except Exception:
            lufs = None
    return {
        "file": str(path),
        "duration_s": round(n / sr, 6),
        "sample_rate": sr,
        "channels": info.channels,
        "subtype": info.subtype,
        "frames": n,
        "peak_linear": round(peak, 8),
        "peak_dbfs": dbfs(peak),
        "true_peak_linear_4x": round(true_peak, 8),
        "true_peak_dbtp_4x": dbfs(true_peak),
        "rms_dbfs": dbfs(rms),
        "lufs_integrated": lufs,
        "clipping_samples_ge_minus_0_001db": clip_count,
        "silence_ratio_below_minus_60dbfs": round(silence_count / n, 6) if n else None,
        "leading_silence_s_at_minus_50dbfs": round(float(lead), 4),
        "trailing_silence_s_at_minus_50dbfs": round(float(tail), 4),
        "dc_offset": round(float(np.mean(mono)), 10) if n else None,
        "lufs_tool": "pyloudnorm" if pyln is not None else "unavailable",
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True)
    parser.add_argument("--r7-metadata", required=True)
    args = parser.parse_args()

    root = Path(args.root)
    meta = json.loads((root / "logs" / "r8_generation_metadata.json").read_text(encoding="utf-8"))
    r7_meta = json.loads(Path(args.r7_metadata).read_text(encoding="utf-8"))
    r7_dur = {it["id"]: it["duration_s"] for it in r7_meta["items"]}

    rows = []
    for item in meta["items"]:
        text_ok = hashlib.sha256(item["text"].encode("utf-8")).hexdigest() == item["text_sha256"]
        stage_dirs = {
            "raw": root / ("audio/probes/raw" if item["kind"] == "pronunciation_probe" else "audio/raw"),
            "standardized": root / ("audio/probes/standardized" if item["kind"] == "pronunciation_probe" else "audio/standardized"),
        }
        raw_name = Path(item["file"]).name
        std_name = raw_name.replace("_raw.wav", "_48k24.wav")

        cue = {}
        if item.get("cue_start"):
            start = smpte_to_seconds(item["cue_start"])
            target = round(smpte_to_seconds(item["cue_target_end"]) - start, 3)
            hard = round(smpte_to_seconds(item["cue_hard_end"]) - start, 3)
            cue = {
                "cue_start": item["cue_start"],
                "cue_target_end": item["cue_target_end"],
                "cue_hard_end": item["cue_hard_end"],
                "cue_target_duration_s_24fps": target,
                "cue_hard_duration_s_24fps": hard,
            }

        for stage, d in stage_dirs.items():
            p = d / (raw_name if stage == "raw" else std_name)
            if not p.exists():
                raise FileNotFoundError(p)
            row = analyze(p)
            row.update({
                "job": item["job"],
                "id": item["id"],
                "kind": item["kind"],
                "stage": stage,
                "speed": item["speed"],
                "text": item["text"],
                "text_sha256": item["text_sha256"],
                "text_hash_verified": text_ok,
            })
            if cue:
                row.update(cue)
                row["vs_target_s"] = round(row["duration_s"] - cue["cue_target_duration_s_24fps"], 3)
                row["vs_hard_s"] = round(row["duration_s"] - cue["cue_hard_duration_s_24fps"], 3)
                row["cue_status"] = (
                    "over_hard" if row["duration_s"] > cue["cue_hard_duration_s_24fps"]
                    else ("over_target" if row["duration_s"] > cue["cue_target_duration_s_24fps"] else "within_target")
                )
                r7 = r7_dur.get(item["id"])
                if r7:
                    row["r7_baseline_duration_s"] = r7
                    row["achieved_compression_vs_r7"] = round(r7 / row["duration_s"], 4)
                    row["min_speed_needed_for_hard"] = round(r7 / cue["cue_hard_duration_s_24fps"], 4)
                    row["hard_margin_s"] = round(cue["cue_hard_duration_s_24fps"] - row["duration_s"], 3)
            rows.append(row)

    out_dir = root / "logs"
    out_json = out_dir / "02_qc_metrics_r8.json"
    out_csv = out_dir / "02_qc_metrics_r8.csv"
    out_json.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    fields = list(rows[0].keys()) if rows else []
    with out_csv.open("w", newline="", encoding="utf-8-sig") as fh:
        writer = csv.DictWriter(fh, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    for row in rows:
        print(json.dumps(row, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
