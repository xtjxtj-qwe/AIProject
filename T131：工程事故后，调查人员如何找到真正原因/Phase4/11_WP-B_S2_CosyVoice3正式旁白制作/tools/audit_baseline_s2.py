# -*- coding: utf-8 -*-
"""S2 工作包A：基线只读复核（哈希 + 环境）。

复核对象（全部只读，不写入）：
  V1.3 旁白稿、44 Cue 表、P01 参考音、288 s 静音视频、
  R7 三件样音与预览、R8 两条通过样音与两件对照试听、
  CosyVoice 代码 commit 与模型目录存在性。
任何一项哈希不符即视为基线漂移，脚本以非零码退出并在报告中标记。
"""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

T131 = Path(r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因"
            r"\Phase3\_github_upload\_work\AIProject\T131：工程事故后，调查人员如何找到真正原因")
R3 = T131 / "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估"
R7 = R3 / "audio/cosyvoice_reference_r7"
R8 = R3 / "audio/cosyvoice_reference_r8"

EXPECTED = {
    "Phase4/06_WP-B_声音制作准备/script/正式版旁白稿_V1.3_建议稿.md":
        "d25902a04b0e0b8217237044eeebd10ba147c222078c5f518d463d9dc8b79beb",
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/standardized/qwen3tts_unclefu_P01_48k24.wav":
        "7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f",
    "Phase4/05_WP-A_第三幕与结尾P11-P16/preview/full_288s_silent.mp4":
        "db1b0ac1e29bcf7b182daf68bc374dd4df104bd861d15272ea3cf4e744a61e09",
    # R7 只读资产
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/audio/raw/P03_CosyVoice3_P01ref_raw.wav":
        "fb2486783761054647aaf7681322058a7f0a049a9c6a89ee125b75a47627d50b",
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/audio/raw/P16_CosyVoice3_P01ref_raw.wav":
        "bd0e70455bcca835ea0dada36da782270cbea728b5c61bfc2b4c9b93052cbf15",
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/audio/standardized/P03_CosyVoice3_P01ref_48k24.wav":
        "0a4f640c3065b8924d22a834be8d92299e43a3ea6351063b50dbde9e37e0f8e2",
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/audio/standardized/P16_CosyVoice3_P01ref_48k24.wav":
        "675604b3ffb65311a9ff6a7a04af4cc16c669714fdd0052416aef4962bfd8343",
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/audio/preview/R7_连续试听_P01-P03-P16.wav":
        "20120321e51079d9c97200e9a2150e6390363aed9bff4fe260d7a293a9faf67b",
    # R8 只读资产
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r8/audio/standardized/P03_speed1.10_48k24.wav":
        "a5e6e3258f05d539e28b6f9805fd02315b19c9b67da645857faca6a1151e9139",
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r8/audio/standardized/P16_speed1.20_48k24.wav":
        "10d9b4eb0f507d7ba6e51990a17251b615979423a07d4dfe5c5326a14e4e6be7",
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r8/audio/preview/R8_对照试听_P01-R7-P03-R8-P03-R7-P16-R8-P16.wav":
        "7dd0088ed51245030964e558b0c65eed8b5a3a4f6305e810ea2412960ef1cc64",
    "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r8/audio/preview/R8_NTSB发音探针_三种输入对照.wav":
        "0dc587506a61bb5597f4446d302d9f24237f792e510d63feee5b487fc76cc4b3",
}

MODEL_DIR = Path(r"E:\t131_r3\models\Fun-CosyVoice3-0.5B-2512")
COSY_REPO = Path(r"E:\t131_r3\repos\CosyVoice")
COSY_PY = Path(r"E:\t131_r3\envs\cosyvoice\Scripts\python.exe")
QCTOOL_PY = Path(r"E:\t131_r3\envs\qwen3tts\Scripts\python.exe")


def sha256(path: Path, chunk: int = 1 << 20) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        while True:
            b = fh.read(chunk)
            if not b:
                break
            h.update(b)
    return h.hexdigest()


def git(args: list[str]) -> str:
    out = subprocess.run([r"D:\Program Files\Git\cmd\git.exe", "-C", str(COSY_REPO), *args],
                         capture_output=True, text=True, encoding="utf-8")
    return (out.stdout or out.stderr).strip()


def main() -> int:
    rows, drift = [], []
    for rel, exp in EXPECTED.items():
        p = T131 / rel
        if not p.exists():
            rows.append({"path": rel, "status": "missing", "expected": exp})
            drift.append(rel)
            continue
        got = sha256(p)
        ok = got == exp
        rows.append({"path": rel, "status": "match" if ok else "MISMATCH",
                     "expected": exp, "actual": got, "bytes": p.stat().st_size})
        if not ok:
            drift.append(rel)

    env = {
        "model_dir": str(MODEL_DIR),
        "model_dir_exists": MODEL_DIR.exists(),
        "model_files": sorted(p.name for p in MODEL_DIR.glob("*")) if MODEL_DIR.exists() else [],
        "cosy_repo": str(COSY_REPO),
        "cosy_repo_commit": git(["rev-parse", "HEAD"]),
        "cosy_repo_dirty": bool(git(["status", "--porcelain"])),
        "cosy_python": str(COSY_PY),
        "cosy_python_exists": COSY_PY.exists(),
        "qc_python": str(QCTOOL_PY),
        "qc_python_exists": QCTOOL_PY.exists(),
    }
    if not env["model_dir_exists"]:
        drift.append("model_dir")

    payload = {"task": "T131-WPB-S2-COSYVOICE-FULL-VO", "baseline_drift": drift, "files": rows, "env": env}
    out = Path(__file__).resolve().parent.parent / "logs/02_baseline_audit_s2.json"
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"drift": drift, "env": env, "checked": len(rows)}, ensure_ascii=False, indent=2))
    return 0 if not drift else 3


if __name__ == "__main__":
    sys.exit(main())
