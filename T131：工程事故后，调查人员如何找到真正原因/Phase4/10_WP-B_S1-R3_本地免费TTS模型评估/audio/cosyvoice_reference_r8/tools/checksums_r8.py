# -*- coding: utf-8 -*-
"""R8: SHA256 manifest for new audio plus protected read-only baselines."""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True)
    parser.add_argument("--t131-root", required=True)
    parser.add_argument("--repo-root", required=True)
    args = parser.parse_args()

    root = Path(args.root)
    t131 = Path(args.t131_root)
    repo = Path(args.repo_root)

    new_audio = []
    for p in sorted(root.rglob("*.wav")):
        new_audio.append({"group": "r8_audio", "path": str(p), "sha256": sha256_file(p), "bytes": p.stat().st_size})

    baselines = [
        ("protected_p01_reference", t131 / "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/standardized/qwen3tts_unclefu_P01_48k24.wav"),
        ("protected_v13_script", t131 / "Phase4/06_WP-B_声音制作准备/script/正式版旁白稿_V1.3_建议稿.md"),
        ("protected_288s_video", t131 / "Phase4/05_WP-A_第三幕与结尾P11-P16/preview/full_288s_silent.mp4"),
        ("r7_p03_raw", t131 / "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/audio/raw/P03_CosyVoice3_P01ref_raw.wav"),
        ("r7_p16_raw", t131 / "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/audio/raw/P16_CosyVoice3_P01ref_raw.wav"),
        ("r7_preview", t131 / "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/audio/preview/R7_连续试听_P01-P03-P16.wav"),
    ]
    baseline_rows = []
    for tag, p in baselines:
        if not p.exists():
            raise FileNotFoundError(p)
        baseline_rows.append({"group": tag, "path": str(p), "sha256": sha256_file(p), "bytes": p.stat().st_size})

    payload = {"new_audio": new_audio, "baselines": baseline_rows}
    out_json = root / "checksums" / "audio_sha256_r8.json"
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    with (root / "checksums" / "audio_sha256_r8.csv").open("w", newline="", encoding="utf-8-sig") as fh:
        w = csv.writer(fh)
        w.writerow(["group", "path", "sha256", "bytes"])
        for r in new_audio + baseline_rows:
            w.writerow([r["group"], r["path"], r["sha256"], r["bytes"]])

    for r in new_audio + baseline_rows:
        print(f"{r['sha256']}  {r['path']}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
