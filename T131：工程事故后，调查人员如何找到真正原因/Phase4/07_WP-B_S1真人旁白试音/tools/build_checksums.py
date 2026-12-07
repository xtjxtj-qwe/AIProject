#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 S1 交付与关键输入的 SHA256 清单。"""

from __future__ import annotations

import hashlib
import sys
from pathlib import Path

S1 = Path(__file__).resolve().parents[1]
PROJECT = S1.parents[1]  # .../T131：工程事故后...
ROOT = PROJECT.parent if (PROJECT.parent / ".git").is_dir() else PROJECT
OUT = S1 / "checksums" / "SHA256SUMS.txt"
TEXT_SUFFIXES = {".md", ".txt", ".csv", ".py", ".json"}

EXTRA = [
    "tasks/inbox/T131_WP-B_S1_真人旁白短样音试音任务书.md",
    "tasks/reports/T131-WPB-S1-VOICE-AUDITION.md",
    "tasks/STATUS.md",
    "tasks/reviews/T131_WPB_声音准备包_FIX01_GPT复审通过.md",
    "Phase4/06_WP-B_声音制作准备/report/用户声音制作决策确认.md",
    "Phase4/06_WP-B_声音制作准备/script/正式版旁白稿_V1.3_建议稿.md",
    "Phase4/06_WP-B_声音制作准备/script/VO_CueSheet_P01-P16.md",
    "Phase4/05_WP-A_第三幕与结尾P11-P16/preview/full_288s_silent.mp4",
]


def resolve(rel: str) -> Path | None:
    """兼容两种根：仓库根（tasks/）与中文项目根（Phase4/）。"""
    for base in (PROJECT, ROOT):
        p = base / rel
        if p.is_file():
            return p
    return None


def digest(path: Path) -> str:
    h = hashlib.sha256()
    if path.suffix.lower() in TEXT_SUFFIXES:
        # Git/GitHub 以 LF 存储文本；本地 Windows 可能是 CRLF。
        # 按 LF 归一化后计算，保证本地清单与远程原文一致。
        h.update(path.read_bytes().replace(b"\r\n", b"\n"))
        return h.hexdigest()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    files: list[Path] = []
    for p in sorted(S1.rglob("*")):
        if not p.is_file():
            continue
        if "checksums" in p.parts or "__pycache__" in p.parts:
            continue
        files.append(p)
    for rel in EXTRA:
        p = resolve(rel)
        if p is not None:
            files.append(p)

    unique: list[Path] = []
    seen = set()
    for p in files:
        key = str(p.resolve()).lower()
        if key in seen:
            continue
        seen.add(key)
        unique.append(p)

    lines = [
        "# T131-WPB-S1-VOICE-AUDITION SHA256",
        "# 生成脚本: Phase4/07_WP-B_S1真人旁白试音/tools/build_checksums.py",
        f"# 文件数: {len(unique)}",
    ]
    for p in unique:
        rel = p.relative_to(ROOT).as_posix()
        lines.append(f"{digest(p)}  {rel}")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"WROTE={OUT}")
    print(f"FILES={len(unique)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
