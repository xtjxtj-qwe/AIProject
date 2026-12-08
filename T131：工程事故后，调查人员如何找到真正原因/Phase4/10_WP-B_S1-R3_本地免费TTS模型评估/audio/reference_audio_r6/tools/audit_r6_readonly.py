# -*- coding: utf-8 -*-
"""
T131-WPB-S1-R6 只读环境审计脚本。

边界：
- 不加载任何 TTS 模型，不做推理，不联网下载，不产生费用；
- 不写入/覆盖/删除 P01、V1.3、视觉工程与已验收音频；
- 仅核查本地缓存、包版本、权重键与 P01 哈希/格式，并输出审计 JSON。
"""
from __future__ import annotations

import hashlib
import json
import os
import platform
from pathlib import Path

import soundfile as sf

# ---- 路径锚点 ----
THIS = Path(__file__).resolve()
R6_ROOT = THIS.parents[1]                       # reference_audio_r6
AUDIO_DIR = R6_ROOT.parent                      # audio
R3_EVAL_DIR = AUDIO_DIR.parent                  # 10_WP-B_S1-R3_本地免费TTS模型评估
REPO_ROOT = R3_EVAL_DIR.parent.parent           # AIProject 仓库根

P01_MANIFEST = [
    {
        "label": "R3 原始生成",
        "rel": "audio/raw/qwen3tts_unclefu_P01_raw.wav",
        "sha256": "bcffe3a7d18ca632c2a9ecaad8d7c58d1182fd082a0e6e0c742c3615a283ab4f",
    },
    {
        "label": "R3 标准化",
        "rel": "audio/standardized/qwen3tts_unclefu_P01_48k24.wav",
        "sha256": "7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f",
    },
    {
        "label": "R4 1.08x",
        "rel": "audio/speed_test/wav/P01_1.08x_phase_vocoder.wav",
        "sha256": "d9391d0e1ef303eda026836301a2e283ac29b6dc943063af38a8943876708961",
    },
    {
        "label": "R4 1.15x",
        "rel": "audio/speed_test/wav/P01_1.15x_phase_vocoder.wav",
        "sha256": "5cbd6d22fb78c65c3e825a60d6beabfd1ddf8609e7e123ef46590e6da6f4ad82",
    },
    {
        "label": "R4 1.22x",
        "rel": "audio/speed_test/wav/P01_1.22x_phase_vocoder.wav",
        "sha256": "a5359958676c2101ae98e156a1580aac073d430e5da28558008c7c115257ca56",
    },
]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def audit_p01() -> list[dict]:
    out = []
    for item in P01_MANIFEST:
        p = R3_EVAL_DIR / item["rel"]
        entry = {"label": item["label"], "rel": item["rel"], "exists": p.exists()}
        if p.exists():
            entry["sha256"] = sha256_file(p)
            entry["sha_match"] = entry["sha256"] == item["sha256"]
            info = sf.info(str(p))
            entry["samplerate"] = info.samplerate
            entry["channels"] = info.channels
            entry["frames"] = info.frames
            entry["duration_s"] = round(info.frames / info.samplerate, 3)
            entry["subtype"] = info.subtype
        else:
            entry["sha_match"] = False
        out.append(entry)
    return out


def inventory_model_caches() -> dict:
    roots = {
        "F_models": Path(r"F:\t131_r3_models"),
        "E_models": Path(r"E:\t131_r3\models"),
        "hf_hub": Path.home() / ".cache" / "huggingface" / "hub",
    }
    result = {}
    for key, root in roots.items():
        info = {"root": str(root), "exists": root.exists(), "children": [], "base_weight_hits": []}
        if root.exists():
            for child in sorted(root.iterdir()):
                info["children"].append(child.name)
                if "base" in child.name.lower():
                    info["base_weight_hits"].append(child.name)
        result[key] = info
    return result


def main() -> None:
    report = {
        "task": "T131-WPB-S1-R6-REFERENCE-AUDIO-EVALUATION",
        "mode": "read_only_feasibility_audit",
        "inference_run": False,
        "download_performed": False,
        "paid_call": False,
        "platform": {
            "system": platform.system(),
            "release": platform.release(),
            "machine": platform.machine(),
        },
        "repo_root": str(REPO_ROOT),
        "r3_eval_dir": str(R3_EVAL_DIR),
        "p01": audit_p01(),
        "model_caches": inventory_model_caches(),
    }

    # qwen-tts 包版本（不加载模型权重）
    try:
        from importlib import metadata

        report["qwen_tts_version"] = metadata.version("qwen-tts")
    except Exception as exc:  # noqa: BLE001
        report["qwen_tts_version_error"] = repr(exc)

    out_json = R6_ROOT / "logs" / "r6_environment_audit.json"
    out_json.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[R6] audit written: {out_json}")
    p01_bad = [x["rel"] for x in report["p01"] if not x.get("sha_match")]
    print(f"[R6] P01 hash mismatches: {p01_bad}")


if __name__ == "__main__":
    main()
