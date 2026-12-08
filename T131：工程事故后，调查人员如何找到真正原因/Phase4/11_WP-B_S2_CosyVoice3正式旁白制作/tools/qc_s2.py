# -*- coding: utf-8 -*-
"""S2 工作包E：逐 Cue 技术检测（QC）。

对 44 条标准化 WAV（48 kHz / mono / PCM_24）逐条测：
  时长、采样率、位深、声道、Peak、True Peak(4x 过采样)、LUFS-I、RMS、
  削波样本数、DC offset、前后静音、与 Cue 窗口的关系。
只做测量，不改音频。
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

SILENCE_DB = -50.0


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def db(x: float) -> float:
    return round(20.0 * np.log10(max(x, 1e-12)), 3)


def edge_silence(x: np.ndarray, sr: int) -> tuple[float, float]:
    thr = 10 ** (SILENCE_DB / 20)
    idx = np.where(np.abs(x) > thr)[0]
    if idx.size == 0:
        return round(len(x) / sr, 3), 0.0
    return round(idx[0] / sr, 3), round((len(x) - 1 - idx[-1]) / sr, 3)


def measure(path: Path) -> dict:
    x, sr = sf.read(str(path), always_2d=False)
    info = sf.info(str(path))
    if x.ndim > 1:
        x = x.mean(axis=1)
    x = x.astype(np.float64)
    peak = float(np.abs(x).max()) if x.size else 0.0
    tp = float(np.abs(resample_poly(x, 4, 1)).max()) if x.size else 0.0
    clip = int(np.sum(np.abs(x) >= 0.999))
    dc = float(np.mean(x)) if x.size else 0.0
    rms = float(np.sqrt(np.mean(x ** 2))) if x.size else 0.0
    try:
        lufs = float(pyln.Meter(sr).integrated_loudness(x)) if x.size > sr * 0.4 else None
    except Exception:
        lufs = None
    lead, tail = edge_silence(x, sr)
    return {
        "file": path.name,
        "sha256": sha256_file(path),
        "sample_rate": sr,
        "subtype": info.subtype,
        "channels": info.channels,
        "frames": int(x.size),
        "duration_s": round(x.size / sr, 3),
        "peak_dbfs": db(peak),
        "true_peak_dbtp": db(tp),
        "rms_dbfs": db(rms),
        "lufs_i": round(lufs, 3) if lufs is not None and np.isfinite(lufs) else None,
        "clip_samples": clip,
        "dc_offset": round(dc, 8),
        "lead_silence_s": lead,
        "tail_silence_s": tail,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--metadata", required=True)
    ap.add_argument("--std-dir", required=True)
    ap.add_argument("--out-json", required=True)
    ap.add_argument("--out-csv", required=True)
    args = ap.parse_args()

    meta = json.loads(Path(args.metadata).read_text(encoding="utf-8"))
    std_dir = Path(args.std_dir)
    rows = []
    for item in meta["items"]:
        cue = item["cue_id"]
        path = std_dir / f"{cue}_48k24.wav"
        if not path.exists():
            rows.append({"cue_id": cue, "status": "MISSING_STD", "window_s": item["window_s"]})
            continue
        m = measure(path)
        m.update({
            "cue_id": cue,
            "segment": item["segment"],
            "window_s": item["window_s"],
            "slack_s": round(item["window_s"] - m["duration_s"], 3),
            "within_window": m["duration_s"] <= item["window_s"] + 1e-6,
            "chosen_speed": item["chosen_speed"],
            "chosen_take": item["chosen_take"],
            "text": item["text"],
            "status": "OK" if m["duration_s"] <= item["window_s"] + 1e-6 else "OVER_WINDOW",
        })
        rows.append(m)

    payload = {
        "task": "T131-WPB-S2-COSYVOICE-FULL-VO",
        "cue_count": len(rows),
        "checks": {
            "all_present": all(r.get("status") != "MISSING_STD" for r in rows),
            "within_window_count": sum(1 for r in rows if r.get("within_window")),
            "over_window": [r["cue_id"] for r in rows if r.get("status") == "OVER_WINDOW"],
            "any_clipping": [r["cue_id"] for r in rows if r.get("clip_samples", 0) > 0],
            "true_peak_above_minus1": [r["cue_id"] for r in rows
                                       if r.get("true_peak_dbtp", -999) > -1.0],
        },
        "rows": rows,
    }
    out = Path(args.out_json)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    fields = ["cue_id", "segment", "status", "chosen_take", "chosen_speed", "sample_rate",
              "subtype", "channels", "frames", "duration_s", "window_s", "slack_s",
              "within_window", "peak_dbfs", "true_peak_dbtp", "rms_dbfs", "lufs_i",
              "clip_samples", "dc_offset", "lead_silence_s", "tail_silence_s", "sha256"]
    with Path(args.out_csv).open("w", newline="", encoding="utf-8-sig") as fh:
        w = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)

    print(json.dumps({"cue_count": len(rows), "checks": payload["checks"]}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
