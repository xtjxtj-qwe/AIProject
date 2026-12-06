#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T15 · 日期戳人工复核图：把每张候选的右下角裁出来拼成一条，逐格标 ID。
自动检测只做初筛（误报率高：橙色钢梁、黄色箭头都会被误判），最终以这张图人工判定为准。
"""

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
SRC = ROOT / "资产" / "Phase3" / "源照片"
EV = ROOT / "Phase3" / "03_批次A_S01-S10" / "test-evidence" / "t15"

rows = json.loads((SRC / "_candidates_t15.json").read_text(encoding="utf-8"))["rows"]
CW, CH, COLS = 300, 120, 6
n = len(rows)
r = (n + COLS - 1) // COLS
sheet = Image.new("RGB", (CW * COLS, (CH + 24) * r + 30), (12, 13, 16))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype(r"C:\Windows\Fonts\msyh.ttc", 13)
except Exception:
    font = ImageFont.load_default()
d.text((8, 6), "T15 · 每张候选的右下角原始像素（判 JUN DD 2003 日期戳用）", fill=(230, 220, 190), font=font)

for i, row in enumerate(rows):
    p = Path(row["f"]) if row.get("f") else None
    if p is None or not Path(str(p)).exists():
        continue
    im = Image.open(str(p)).convert("RGB")
    w, h = im.size
    crop = im.crop((int(w * 0.55), int(h * 0.75), w, h)).resize((CW - 6, CH - 6), Image.LANCZOS)
    cx, cy = (i % COLS) * CW, (i // COLS) * (CH + 24) + 30
    sheet.paste(crop, (cx + 3, cy + 3))
    d.text((cx + 4, cy + CH + 3), f"{row['id']}  {row['orig'][:26]}", fill=(235, 235, 235), font=font)

sheet.save(EV / "t15_stampcheck.png")
print("written", EV / "t15_stampcheck.png", sheet.size)
