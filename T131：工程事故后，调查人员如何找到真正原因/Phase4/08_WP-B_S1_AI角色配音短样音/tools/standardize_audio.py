#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Convert native 24 kHz / PCM_16 mono Kokoro output to the project working
format 48 kHz / PCM_24 / mono. No gain, EQ, compression, denoise, reverb,
normalization, time-stretch, or pitch change is applied."""
from __future__ import annotations

import hashlib
import json
import subprocess
from pathlib import Path

import soundfile as sf

PROJECT_ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((PROJECT_ROOT / "config" / "voice_config.json").read_text(encoding="utf-8"))
TEXTS = json.loads((PROJECT_ROOT / "script" / "voice_texts.json").read_text(encoding="utf-8"))
FFMPEG = CONFIG["runtime"]["ffmpeg"]
LOG = PROJECT_ROOT / "logs" / "standardize.log"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    lines = []
    records = []
    for cue in TEXTS["cues"]:
        raw = PROJECT_ROOT / cue["raw_file"]
        out = PROJECT_ROOT / cue["standardized_file"]
        if not raw.exists():
            raise SystemExit(f"missing raw: {raw}")
        out.parent.mkdir(parents=True, exist_ok=True)
        cmd = [
            FFMPEG, "-y", "-hide_banner", "-loglevel", "warning",
            "-i", str(raw),
            "-map_metadata", "-1",
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s24le",
            str(out),
        ]
        lines.append("$ " + " ".join(f'"{x}"' if " " in x else x for x in cmd))
        proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        lines.append(f"EXIT={proc.returncode}")
        if proc.stdout.strip():
            lines.append("STDOUT=" + proc.stdout.strip())
        if proc.stderr.strip():
            lines.append("STDERR=" + proc.stderr.strip())
        if proc.returncode != 0:
            LOG.write_text("\n".join(lines) + "\n", encoding="utf-8")
            raise SystemExit(f"ffmpeg failed for {cue['cue_id']}")
        info = sf.info(str(out))
        rec = {
            "cue_id": cue["cue_id"],
            "file": cue["standardized_file"],
            "sample_rate": info.samplerate,
            "channels": info.channels,
            "subtype": info.subtype,
            "frames": info.frames,
            "duration_s": round(info.frames / info.samplerate, 6),
            "bytes": out.stat().st_size,
            "sha256": sha256(out),
            "source_raw": cue["raw_file"],
            "source_raw_sha256": sha256(raw),
        }
        records.append(rec)
        lines.append(json.dumps(rec, ensure_ascii=False))
    LOG.write_text("\n".join(lines) + "\n", encoding="utf-8")
    (PROJECT_ROOT / "logs" / "standardize_manifest.json").write_text(
        json.dumps({"records": records}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    for rec in records:
        print(json.dumps(rec, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
