#!/usr/bin/env python3
"""生成 WP-B 交付与关键输入的 SHA256 清单。

只读文件，不修改视频/音频；输出 checksums/SHA256SUMS.txt。
"""
from __future__ import annotations

import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
PROJECT = ROOT / "T131：工程事故后，调查人员如何找到真正原因"
WPB = PROJECT / "Phase4" / "06_WP-B_声音制作准备"
OUT = WPB / "checksums" / "SHA256SUMS.txt"

EXTRA = [
    "tasks/reports/T131-WPB-SOUND-PREP-01.md",
    "tasks/claimed/T131-WPB-SOUND-PREP-01.md",
    "tasks/claimed/T131-WPB-SOUND-PREP-FIX01.md",
    "tasks/STATUS.md",
    "tasks/inbox/T131_WP-B_声音制作准备任务书.md",
    "tasks/inbox/T131_WP-B_声音准备包审核补正_FIX01.md",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/script/正式版旁白稿_V1.2.md",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/audio/正式版声音设计方案_V1.1.md",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/storyboard/正式版3-5分钟分镜时间线_V1.2.md",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/report/Phase4_事实与叙事核对矩阵_V1.2.md",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/report/Phase4_素材版权登记表_V1.1.md",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/05_WP-A_第三幕与结尾P11-P16/preview/full_288s_silent.mp4",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/05_WP-A_第三幕与结尾P11-P16/preview/A3_act3_02-58_04-24.mp4",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/05_WP-A_第三幕与结尾P11-P16/preview/A4_end_04-24_04-48.mp4",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/04_WP-A_第二幕P06-P10/preview/A2_act2_01-26_02-58.mp4",
    "T131：工程事故后，调查人员如何找到真正原因/Phase4/02_WP-A_第一幕P01-P05/preview/A1_act1_00-00_01-26.mp4",
    "tasks/reviews/T131_WPA_第三幕与结尾P11-P16_GPT审核通过.md",
    "tasks/reviews/T131_WPA_第二幕P06-P10_FIX01复审通过.md",
    "tasks/reviews/T131_WP-A_第一幕P01-P05_GPT审核通过.md",
]


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest().upper()


def main() -> int:
    files = [
        p for p in WPB.rglob("*")
        if p.is_file() and "checksums" not in p.relative_to(WPB).parts
    ]
    for rel in EXTRA:
        p = ROOT / rel
        if not p.exists():
            raise FileNotFoundError(rel)
        files.append(p)
    unique = sorted({p.resolve() for p in files})
    lines = []
    for p in unique:
        rel = p.relative_to(ROOT).as_posix()
        lines.append(f"{sha256(p)}  {rel}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"files={len(lines)}")
    print(f"out={OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
