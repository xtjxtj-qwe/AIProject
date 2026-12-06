#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""T06-CORR-02 证据清单：corr02/ 全部文件 + 本轮修改的源码，按相对路径排序。"""

import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "test-evidence" / "t06" / "corr02"
LIST = ROOT / "test-evidence" / "t06" / "SHA256_T06_CORR02.txt"
SRC = [ROOT / "src" / "scenes" / "NodeLayers.tsx"]

files = sorted([p for p in OUT.rglob("*") if p.is_file() and p.name != LIST.name]) + SRC
lines = []
for p in files:
    h = hashlib.sha256(p.read_bytes()).hexdigest().upper()
    rel = p.relative_to(ROOT).as_posix()
    lines.append(f"{h}  {rel}")
LIST.write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"items={len(lines)}")
print(f"list_sha={hashlib.sha256(LIST.read_bytes()).hexdigest().upper()}")
