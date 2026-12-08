# -*- coding: utf-8 -*-
"""R8: verify that every protected baseline is byte-identical to the R7 state.

Checks the five P01 candidates, the used P01 reference, the V1.3 script,
the 288 s silent video and the R7 raw/preview assets against known SHA256.
Any mismatch is reported, never silently fixed.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
from pathlib import Path


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--t131-root", required=True)
    parser.add_argument("--repo-root", required=True)
    parser.add_argument("--git", default=r"D:\Program Files\Git\cmd\git.exe")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    t131 = Path(args.t131_root)
    r3 = t131 / "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估"
    checks = [
        ("p01_raw", r3 / "audio/raw/qwen3tts_unclefu_P01_raw.wav",
         "bcffe3a7d18ca632c2a9ecaad8d7c58d1182fd082a0e6e0c742c3615a283ab4f"),
        ("p01_standardized_used_as_reference", r3 / "audio/standardized/qwen3tts_unclefu_P01_48k24.wav",
         "7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f"),
        ("p01_1.08x", r3 / "audio/speed_test/wav/P01_1.08x_phase_vocoder.wav",
         "d9391d0e1ef303eda026836301a2e283ac29b6dc943063af38a8943876708961"),
        ("p01_1.15x", r3 / "audio/speed_test/wav/P01_1.15x_phase_vocoder.wav",
         "5cbd6d22fb78c65c3e825a60d6beabfd1ddf8609e7e123ef46590e6da6f4ad82"),
        ("p01_1.22x", r3 / "audio/speed_test/wav/P01_1.22x_phase_vocoder.wav",
         "a5359958676c2101ae98e156a1580aac073d430e5da28558008c7c115257ca56"),
        ("v13_script_file", t131 / "Phase4/06_WP-B_声音制作准备/script/正式版旁白稿_V1.3_建议稿.md",
         "d25902a04b0e0b8217237044eeebd10ba147c222078c5f518d463d9dc8b79beb"),
        ("288s_silent_video", t131 / "Phase4/05_WP-A_第三幕与结尾P11-P16/preview/full_288s_silent.mp4",
         "db1b0ac1e29bcf7b182daf68bc374dd4df104bd861d15272ea3cf4e744a61e09"),
        ("r7_p03_raw", r3 / "audio/cosyvoice_reference_r7/audio/raw/P03_CosyVoice3_P01ref_raw.wav",
         "fb2486783761054647aaf7681322058a7f0a049a9c6a89ee125b75a47627d50b"),
        ("r7_p16_raw", r3 / "audio/cosyvoice_reference_r7/audio/raw/P16_CosyVoice3_P01ref_raw.wav",
         "bd0e70455bcca835ea0dada36da782270cbea728b5c61bfc2b4c9b93052cbf15"),
        ("r7_p03_std", r3 / "audio/cosyvoice_reference_r7/audio/standardized/P03_CosyVoice3_P01ref_48k24.wav",
         "0a4f640c3065b8924d22a834be8d92299e43a3ea6351063b50dbde9e37e0f8e2"),
        ("r7_p16_std", r3 / "audio/cosyvoice_reference_r7/audio/standardized/P16_CosyVoice3_P01ref_48k24.wav",
         "675604b3ffb65311a9ff6a7a04af4cc16c669714fdd0052416aef4962bfd8343"),
        ("r7_preview", r3 / "audio/cosyvoice_reference_r7/audio/preview/R7_连续试听_P01-P03-P16.wav",
         "20120321e51079d9c97200e9a2150e6390363aed9bff4fe260d7a293a9faf67b"),
    ]

    rows = []
    ok_all = True
    for tag, path, expected in checks:
        if not path.exists():
            rows.append({"tag": tag, "path": str(path), "status": "missing", "expected": expected, "actual": None})
            ok_all = False
            continue
        actual = sha256_file(path)
        ok = actual == expected
        ok_all = ok_all and ok
        rows.append({"tag": tag, "path": str(path), "status": "match" if ok else "MISMATCH",
                     "expected": expected, "actual": actual})

    # V1.3 git blob hash (worktree state must match the committed blob)
    v13_rel = "T131：工程事故后，调查人员如何找到真正原因/Phase4/06_WP-B_声音制作准备/script/正式版旁白稿_V1.3_建议稿.md"
    blob = subprocess.run([args.git, "-C", str(args.repo_root), "hash-object", "--", v13_rel],
                          capture_output=True, text=True, encoding="utf-8")
    blob_hash = blob.stdout.strip()
    blob_ok = blob_hash == "eadbfd5998060aa012b93e4ad6aa475b14bc2e95"
    ok_all = ok_all and blob_ok

    # tracked-file cleanliness limited to protected areas
    status = subprocess.run([args.git, "-C", str(args.repo_root), "status", "--porcelain"],
                            capture_output=True, text=True, encoding="utf-8")
    dirty = [ln for ln in status.stdout.splitlines() if ln.strip()]

    payload = {
        "task": "T131-WPB-S1-R8-COSYVOICE-CUE-FIT",
        "checks": rows,
        "v13_git_blob": {"expected": "eadbfd5998060aa012b93e4ad6aa475b14bc2e95", "actual": blob_hash,
                         "status": "match" if blob_ok else "MISMATCH"},
        "all_baselines_match": ok_all,
        "git_status_porcelain_lines": dirty,
        "git_note": "R8 directory being written at audit time appears as untracked; that is expected",
    }
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(payload, ensure_ascii=False, indent=2), flush=True)
    return 0 if ok_all else 1


if __name__ == "__main__":
    raise SystemExit(main())
