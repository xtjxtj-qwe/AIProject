# -*- coding: utf-8 -*-
"""R7 read-only environment and baseline audit.

Records model path/version, dependency versions, GPU/memory, model file sizes
and small-file hashes, and verifies protected baselines (P01 candidates, V1.3
blob, 288 s silent video) against their recorded SHA256 / blob hashes.
"""
from __future__ import annotations

import hashlib
import json
import platform
import subprocess
import sys
from pathlib import Path

import torch

try:
    import soundfile as sf
except Exception:
    sf = None

GIT = r"D:\Program Files\Git\cmd\git.exe"

REPO_ROOT = Path(__file__).resolve().parents[6]
EVAL_DIR = Path(__file__).resolve().parents[3]
R7_ROOT = Path(__file__).resolve().parents[1]
COSY_REPO = Path(r"E:\t131_r3\repos\CosyVoice")
MODEL_DIR = Path(r"E:\t131_r3\models\Fun-CosyVoice3-0.5B-2512")
V13_REL = Path(r"T131：工程事故后，调查人员如何找到真正原因\Phase4\06_WP-B_声音制作准备\script\正式版旁白稿_V1.3_建议稿.md")
VIDEO_REL = Path(r"T131：工程事故后，调查人员如何找到真正原因\Phase4\05_WP-A_第三幕与结尾P11-P16\preview\full_288s_silent.mp4")

EXPECTED_P01 = [
    {"label": "R3 原始生成", "rel": "audio/raw/qwen3tts_unclefu_P01_raw.wav", "sha256": "bcffe3a7d18ca632c2a9ecaad8d7c58d1182fd082a0e6e0c742c3615a283ab4f"},
    {"label": "R3 标准化", "rel": "audio/standardized/qwen3tts_unclefu_P01_48k24.wav", "sha256": "7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f"},
    {"label": "R4 1.08x", "rel": "audio/speed_test/wav/P01_1.08x_phase_vocoder.wav", "sha256": "d9391d0e1ef303eda026836301a2e283ac29b6dc943063af38a8943876708961"},
    {"label": "R4 1.15x", "rel": "audio/speed_test/wav/P01_1.15x_phase_vocoder.wav", "sha256": "5cbd6d22fb78c65c3e825a60d6beabfd1ddf8609e7e123ef46590e6da6f4ad82"},
    {"label": "R4 1.22x", "rel": "audio/speed_test/wav/P01_1.22x_phase_vocoder.wav", "sha256": "a5359958676c2101ae98e156a1580aac073d430e5da28558008c7c115257ca56"},
]
EXPECTED_V13_BLOB = "eadbfd5998060aa012b93e4ad6aa475b14bc2e95"
EXPECTED_VIDEO_SHA = "db1b0ac1e29bcf7b182daf68bc374dd4df104bd861d15272ea3cf4e744a61e09"


def sha256_file(path: Path, cap_bytes: int = 60 * 1024 * 1024) -> str | None:
    if not path.exists() or path.stat().st_size > cap_bytes:
        return None
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def git(*args: str) -> str:
    return subprocess.run([GIT, "-C", str(REPO_ROOT), *args], capture_output=True, text=True, check=True).stdout.strip()


def main() -> int:
    p01_records = []
    for item in EXPECTED_P01:
        p = EVAL_DIR / item["rel"]
        rec = {**item, "exists": p.exists()}
        if p.exists():
            rec["sha256_current"] = sha256_file(p)
            rec["sha_match"] = rec["sha256_current"] == item["sha256"]
            if sf is not None:
                info = sf.info(p)
                rec.update({"sample_rate": info.samplerate, "channels": info.channels, "subtype": info.subtype,
                            "frames": info.frames, "duration_s": round(info.frames / info.samplerate, 6)})
        p01_records.append(rec)

    v13_path = REPO_ROOT / V13_REL
    v13_blob = git("hash-object", str(V13_REL)) if v13_path.exists() else None
    video_path = REPO_ROOT / VIDEO_REL
    video_sha = sha256_file(video_path, cap_bytes=1 << 40) if video_path.exists() else None

    model_files = []
    if MODEL_DIR.exists():
        for f in sorted(MODEL_DIR.rglob("*")):
            if f.is_file():
                model_files.append({
                    "rel": str(f.relative_to(MODEL_DIR)),
                    "size_bytes": f.stat().st_size,
                    "sha256": sha256_file(f),
                })

    repo_commit = git("rev-parse", "HEAD")
    cosy_commit = subprocess.run([GIT, "-C", str(COSY_REPO), "rev-parse", "HEAD"],
                                 capture_output=True, text=True).stdout.strip() if (COSY_REPO / ".git").exists() else None

    audit = {
        "task": "T131-WPB-S1-R7-COSYVOICE-REFERENCE-AUDIO",
        "download_performed": False,
        "paid_call": False,
        "cloud_upload": False,
        "platform": {
            "system": platform.system(),
            "release": platform.release(),
            "machine": platform.machine(),
            "python": sys.version.split()[0],
        },
        "torch": {
            "version": torch.__version__,
            "cuda_available": torch.cuda.is_available(),
            "cuda_version": torch.version.cuda,
            "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
        },
        "cosyvoice": {
            "repo": str(COSY_REPO),
            "repo_commit": cosy_commit,
            "license": "Apache-2.0 (repository LICENSE; R3-verified)",
            "model_dir": str(MODEL_DIR),
            "model_card_url": "https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512",
            "model_license_note": "R3 recorded model card license Apache-2.0; this run reused the existing local weights, no remote fetch.",
            "files": model_files,
        },
        "protected_baselines": {
            "p01_candidates": p01_records,
            "v13": {"path": str(V13_REL), "exists": v13_path.exists(), "blob_sha1": v13_blob,
                    "expected_blob_sha1": EXPECTED_V13_BLOB, "match": v13_blob == EXPECTED_V13_BLOB},
            "video_288s": {"path": str(VIDEO_REL), "exists": video_path.exists(), "sha256": video_sha,
                           "expected_sha256": EXPECTED_VIDEO_SHA, "match": video_sha == EXPECTED_VIDEO_SHA},
        },
        "git": {"repo_head": repo_commit},
    }

    out = R7_ROOT / "logs" / "04_environment_audit.json"
    out.write_text(json.dumps(audit, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"out": str(out), "v13_match": audit["protected_baselines"]["v13"]["match"],
                      "video_match": audit["protected_baselines"]["video_288s"]["match"],
                      "p01_all_match": all(x.get("sha_match") for x in p01_records)}, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
