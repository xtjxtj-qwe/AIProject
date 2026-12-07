#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""S1 真人试音 WAV 技术检查。

只做客观检查：容器/采样率/位深/声道/时长/峰值/满幅样本。
不做事实、读音或听感判定；技术通过也不等于试音通过。

用法：
    python tools/check_audition_audio.py
    python tools/check_audition_audio.py --root audio/raw
    python tools/check_audition_audio.py --json
"""

from __future__ import annotations

import argparse
import json
import math
import struct
import sys
import wave
from pathlib import Path

EXPECTED = [
    "VO_P01_take1.wav",
    "VO_P01_take2.wav",
    "VO_P03_take1.wav",
    "VO_P03_take2.wav",
    "VO_P03_take3_alt.wav",
    "VO_P16_take1.wav",
    "VO_P16_take2.wav",
    "VO_P16_take3_alt.wav",
    "room_tone.wav",
]

# 仅作为提示，不做硬失败：真实语速会有波动。
DURATION_HINT = {
    "VO_P01": (7.2, 8.2),
    "VO_P03": (8.3, 9.7),
    "VO_P16": (19.5, 21.5),
    "room_tone": (8.0, 12.0),
}


def decode_peak_and_rms(raw: bytes, sampwidth: int) -> tuple[float, float, int, int]:
    """返回 (峰值线性值, RMS 线性值, 满幅样本数, 样本数)。"""
    if sampwidth == 1:
        values = [b - 128 for b in raw]
        full = 128.0
    elif sampwidth == 2:
        n = len(raw) // 2
        values = struct.unpack("<%dh" % n, raw[: n * 2])
        full = 32768.0
    elif sampwidth == 3:
        n = len(raw) // 3
        values = [
            int.from_bytes(raw[i : i + 3], "little", signed=True)
            for i in range(0, n * 3, 3)
        ]
        full = 8388608.0
    elif sampwidth == 4:
        n = len(raw) // 4
        values = struct.unpack("<%di" % n, raw[: n * 4])
        full = 2147483648.0
    else:
        raise ValueError(f"unsupported sample width: {sampwidth}")

    if not values:
        return 0.0, 0.0, 0, 0

    peak = max(abs(v) for v in values) / full
    rms = math.sqrt(sum((v / full) ** 2 for v in values) / len(values))
    clipped = sum(1 for v in values if abs(v) >= full - 1)
    return peak, rms, clipped, len(values)


def dbfs(linear: float) -> str:
    if linear <= 0:
        return "-inf"
    return f"{20.0 * math.log10(linear):.2f}"


def inspect(path: Path) -> dict:
    result = {
        "file": path.name,
        "exists": True,
        "error": None,
        "channels": None,
        "sample_rate": None,
        "sample_width_bytes": None,
        "bit_depth": None,
        "frames": None,
        "duration_s": None,
        "peak_dbfs": None,
        "rms_dbfs": None,
        "clipped_samples": None,
        "spec_ok": False,
        "peak_ok": False,
        "clip_ok": False,
        "status": "ERROR",
    }
    try:
        with wave.open(str(path), "rb") as wf:
            channels = wf.getnchannels()
            rate = wf.getframerate()
            width = wf.getsampwidth()
            frames = wf.getnframes()
            raw = wf.readframes(frames)

        peak, rms, clipped, _ = decode_peak_and_rms(raw, width)
        duration = frames / rate if rate else 0.0
        result.update(
            {
                "channels": channels,
                "sample_rate": rate,
                "sample_width_bytes": width,
                "bit_depth": width * 8,
                "frames": frames,
                "duration_s": round(duration, 3),
                "peak_dbfs": dbfs(peak),
                "rms_dbfs": dbfs(rms),
                "clipped_samples": clipped,
                "spec_ok": (rate == 48000 and width == 3 and channels == 1),
                "peak_ok": peak <= 10 ** (-6.0 / 20.0),
                "clip_ok": clipped == 0,
            }
        )
        issues = []
        if not result["spec_ok"]:
            issues.append("SPEC_FAIL")
        if not result["peak_ok"]:
            issues.append("PEAK_WARN")
        if not result["clip_ok"]:
            issues.append("CLIP_FAIL")
        result["status"] = "+".join(issues) if issues else "OK"
    except Exception as exc:  # noqa: BLE001 - report, do not crash
        result["error"] = f"{type(exc).__name__}: {exc}"
        result["status"] = "ERROR"
    return result


def target_hint(name: str) -> str:
    stem = name[:-4] if name.lower().endswith(".wav") else name
    for prefix, (lo, hi) in DURATION_HINT.items():
        if stem.startswith(prefix):
            return f"{lo:.1f}-{hi:.1f}s"
    return "-"


def main() -> int:
    parser = argparse.ArgumentParser(description="S1 真人试音 WAV 技术检查")
    default_root = Path(__file__).resolve().parents[1] / "audio" / "raw"
    parser.add_argument("--root", type=Path, default=default_root, help="audio/raw 目录")
    parser.add_argument("--json", action="store_true", help="只输出 JSON")
    args = parser.parse_args()

    root: Path = args.root
    found = sorted(p for p in root.glob("*.wav") if p.is_file()) if root.is_dir() else []
    missing = [name for name in EXPECTED if not (root / name).is_file()]

    results = []
    for path in found:
        item = inspect(path)
        item["duration_hint"] = target_hint(path.name)
        results.append(item)

    summary = {
        "root": str(root),
        "expected_count": len(EXPECTED),
        "found_count": len(found),
        "missing": missing,
        "results": results,
        "status": "",
    }

    if not found:
        summary["status"] = "WAITING_FOR_HUMAN_AUDIO"
        exit_code = 0
    else:
        errors = [r for r in results if r["status"] in ("ERROR", "CLIP_FAIL") or "CLIP_FAIL" in r["status"]]
        spec_fails = [r for r in results if "SPEC_FAIL" in r["status"]]
        if missing:
            summary["status"] = "INCOMPLETE_TAKE_SET"
            exit_code = 1
        elif errors:
            summary["status"] = "TECHNICAL_REVIEW_REQUIRED"
            exit_code = 1
        elif spec_fails:
            summary["status"] = "SPEC_REVIEW_REQUIRED"
            exit_code = 1
        else:
            summary["status"] = "TECHNICAL_CHECK_COMPLETE_PENDING_LISTENING"
            exit_code = 0

    if args.json:
        print(json.dumps(summary, ensure_ascii=False, indent=2))
        return exit_code

    print("T131 S1 真人试音技术检查")
    print(f"ROOT={root}")
    print(f"STATUS={summary['status']}")
    print(f"FOUND={len(found)} EXPECTED={len(EXPECTED)}")
    if missing:
        print("MISSING=" + ",".join(missing))
    print("")
    print("file\tsample_rate\tbit_depth\tchannels\tduration_s\tpeak_dbfs\trms_dbfs\tclipped\tstatus\thint")
    for r in results:
        if r["error"]:
            print(f"{r['file']}\t-\t-\t-\t-\t-\t-\t-\tERROR\t{r['error']}")
        else:
            print(
                f"{r['file']}\t{r['sample_rate']}\t{r['bit_depth']}\t{r['channels']}\t"
                f"{r['duration_s']}\t{r['peak_dbfs']}\t{r['rms_dbfs']}\t{r['clipped_samples']}\t"
                f"{r['status']}\t{r['duration_hint']}"
            )
    print("")
    if not found:
        print("NOTE=没有发现任何 WAV；不生成占位音频，不伪造技术数据。")
    else:
        print("NOTE=技术检查只覆盖格式/峰值/削波；读音、事实、听感必须另行人工听审。")
    return exit_code


if __name__ == "__main__":
    sys.exit(main())
