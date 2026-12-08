# -*- coding: utf-8 -*-
"""R7 technical QC: measurement only, no audio modification.

Reports readability, sample rate, bit depth, channels, duration, peak, 4x
oversampled true peak, RMS, LUFS (pyloudnorm when available), clipping,
silence ratio, leading/trailing silence and DC offset. Verifies the locked
V1.3 text hash against generation metadata. Cue windows are compared using
24 fps SMPTE; over/under is recorded, never trimmed to fit.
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
    parser.add_argument("--metadata", required=True)
    parser.add_argument("--raw-dir", required=True)
    parser.add_argument("--std-dir", required=True)
    parser.add_argument("--out-json", required=True)
    parser.add_argument("--out-csv", required=True)
    args = parser.parse_args()

    meta = json.loads(Path(args.metadata).read_text(encoding="utf-8"))
    rows = []
    for item in meta["items"]:
        item_id = item["id"]
        expected_hash = hashlib.sha256(item["text"].encode("utf-8")).hexdigest()
        text_ok = expected_hash == item["text_sha256"]
        target_dur = round(smpte_to_seconds(item["cue_target_end"]) - smpte_to_seconds(item["cue_start"]), 3)
        hard_dur = round(smpte_to_seconds(item["cue_hard_end"]) - smpte_to_seconds(item["cue_start"]), 3)
        for stage, dir_arg in (("raw", args.raw_dir), ("standardized", args.std_dir)):
            if stage == "raw":
                name = Path(item["file"]).name
            else:
                name = Path(item["file"]).name.replace("_raw.wav", "_48k24.wav")
            p = Path(dir_arg) / name
            if not p.exists():
                raise FileNotFoundError(p)
            row = analyze(p)
            row.update({
                "id": item_id,
                "stage": stage,
                "text": item["text"],
                "text_sha256": item["text_sha256"],
                "text_hash_verified": text_ok,
                "cue_start": item["cue_start"],
                "cue_target_end": item["cue_target_end"],
                "cue_hard_end": item["cue_hard_end"],
                "cue_target_duration_s_24fps": target_dur,
                "cue_hard_duration_s_24fps": hard_dur,
                "vs_target_s": round(row["duration_s"] - target_dur, 3),
                "vs_hard_s": round(row["duration_s"] - hard_dur, 3),
                "cue_status": "over_hard" if row["duration_s"] > hard_dur else ("over_target" if row["duration_s"] > target_dur else "within_target"),
            })
            rows.append(row)

    out_json = Path(args.out_json)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    fields = list(rows[0].keys()) if rows else []
    with Path(args.out_csv).open("w", newline="", encoding="utf-8-sig") as fh:
        writer = csv.DictWriter(fh, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    for row in rows:
        print(json.dumps(row, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
