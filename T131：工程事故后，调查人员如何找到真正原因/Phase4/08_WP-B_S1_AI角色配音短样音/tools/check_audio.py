#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Measure S1 AI voice files without changing them."""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf

PROJECT_ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((PROJECT_ROOT / "config" / "voice_config.json").read_text(encoding="utf-8"))
TEXTS = json.loads((PROJECT_ROOT / "script" / "voice_texts.json").read_text(encoding="utf-8"))
FFMPEG = CONFIG["runtime"]["ffmpeg"]
FFPROBE = CONFIG["runtime"]["ffprobe"]
OUT_JSON = PROJECT_ROOT / "logs" / "technical_check.json"
OUT_TXT = PROJECT_ROOT / "logs" / "technical_check.txt"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def find_last_float(text: str, label: str) -> float | None:
    matches = re.findall(rf"{re.escape(label)}\s*:\s*(-?\d+(?:\.\d+)?)", text)
    return float(matches[-1]) if matches else None


def ffmpeg_ebur128(path: Path) -> dict:
    cmd = [FFMPEG, "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    text = (proc.stdout or "") + "\n" + (proc.stderr or "")
    summary = text.split("Summary:", 1)[-1] if "Summary:" in text else text
    return {
        "command": " ".join(f'"{x}"' if " " in x else x for x in cmd),
        "exit_code": proc.returncode,
        "integrated_lufs": find_last_float(summary, "I"),
        "lra_lu": find_last_float(summary, "LRA"),
        "true_peak_label_dbfs": find_last_float(summary, "Peak"),
        "summary_tail": summary.strip().splitlines()[-12:],
    }


def ffprobe_json(path: Path) -> dict:
    cmd = [FFPROBE, "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    try:
        return json.loads(proc.stdout) if proc.returncode == 0 else {"error": proc.stderr.strip(), "exit_code": proc.returncode}
    except json.JSONDecodeError:
        return {"error": "invalid ffprobe json", "raw": proc.stdout[:1000]}


def measure(path: Path) -> dict:
    info = sf.info(str(path))
    data, sr = sf.read(str(path), dtype="float64", always_2d=True)
    mono = data.mean(axis=1)
    peak = float(np.max(np.abs(mono))) if mono.size else 0.0
    rms = float(np.sqrt(np.mean(np.square(mono)))) if mono.size else 0.0
    dc = float(np.mean(mono)) if mono.size else 0.0
    clipping = int(np.sum(np.abs(mono) >= 0.999))
    abs_mono = np.abs(mono)
    threshold = 10 ** (-60 / 20)
    active = np.flatnonzero(abs_mono >= threshold)
    lead = (active[0] / sr) if active.size else None
    tail = ((mono.size - 1 - active[-1]) / sr) if active.size else None
    return {
        "file": str(path.relative_to(PROJECT_ROOT)).replace("\\", "/"),
        "sample_rate": info.samplerate,
        "channels": info.channels,
        "subtype": info.subtype,
        "frames": info.frames,
        "duration_s": round(info.frames / info.samplerate, 6),
        "peak_dbfs": round(20 * np.log10(max(peak, 1e-12)), 3),
        "rms_dbfs": round(20 * np.log10(max(rms, 1e-12)), 3),
        "crest_db": round(20 * np.log10(max(peak, 1e-12) / max(rms, 1e-12)), 3),
        "dc_offset": round(dc, 8),
        "clipping_samples_ge_0_999": clipping,
        "leading_silence_s_below_minus60": round(lead, 4) if lead is not None else None,
        "trailing_silence_s_below_minus60": round(tail, 4) if tail is not None else None,
        "sha256": sha256(path),
        "ebur128": ffmpeg_ebur128(path),
        "ffprobe": ffprobe_json(path),
    }


def main() -> int:
    records = []
    for cue in TEXTS["cues"]:
        print(f"=== {cue['cue_id']} ===")
        for key in ("raw_file", "standardized_file"):
            path = PROJECT_ROOT / cue[key]
            if not path.exists():
                raise SystemExit(f"missing {path}")
            rec = measure(path)
            rec["cue_id"] = cue["cue_id"]
            rec["kind"] = "raw" if key == "raw_file" else "standardized"
            records.append(rec)
            print(json.dumps({k: rec[k] for k in ["cue_id", "kind", "sample_rate", "channels", "subtype", "duration_s", "peak_dbfs", "rms_dbfs", "clipping_samples_ge_0_999"]}, ensure_ascii=False))
            print(f"  true_peak={rec['ebur128']['true_peak_label_dbfs']} dBFS(label) integrated={rec['ebur128']['integrated_lufs']} LUFS LRA={rec['ebur128']['lra_lu']} LU")
    payload = {"task_id": CONFIG["task_id"], "records": records}
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    lines = [json.dumps(payload, ensure_ascii=False, indent=2)]
    OUT_TXT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"WROTE {OUT_JSON}")
    print(f"WROTE {OUT_TXT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
