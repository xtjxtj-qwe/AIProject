#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T13-CORR-01 · 两变体条图：A_literal（下层也 1→0）vs B_mix（上层 0→1 覆盖）

每行 10 帧 = 全局帧 238..247，帧下标注帧号与两层权重。
输出 corr01_compare.png。
"""

import glob
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t13" / "corr01"
CW, CH, LABEL, HEAD = 288, 162, 22, 24

FONT = None
for cand in (r"C:\Windows\Fonts\msyh.ttc", r"C:\Windows\Fonts\simhei.ttf", r"C:\Windows\Fonts\arial.ttf"):
    try:
        FONT = ImageFont.truetype(cand, 15)
        break
    except Exception:
        continue
if FONT is None:
    FONT = ImageFont.load_default()

rows = [
    ("A_literal", "A：下层 S02 也写 1→0（中点整帧 alpha 192，成片合成到黑场，240–245 亮度下陷 −4.75）"),
    ("B_mix", "B：S02 不透明 + S03 局部 0→1 覆盖（alpha 恒 255，等价 (1−t)·S02 + t·S03，实测差 0.04–0.09/255）"),
]

sheet = Image.new("RGB", (CW * 10, (CH + LABEL + HEAD) * len(rows)), (12, 13, 16))
d = ImageDraw.Draw(sheet)

for r, (name, title) in enumerate(rows):
    files = sorted(glob.glob(str(OUT / name / "*.png")),
                   key=lambda p: int("".join(ch for ch in Path(p).stem if ch.isdigit())))
    y0 = r * (CH + LABEL + HEAD)
    d.text((6, y0 + 4), title, fill=(226, 206, 150), font=FONT)
    for i, p in enumerate(files):
        im = Image.open(p).convert("RGB").resize((CW, CH), Image.LANCZOS)
        sheet.paste(im, (CW * i, y0 + HEAD))
        f = 238 + i
        k = f - 240
        w = f"  t={k}/6" if 0 <= k <= 5 else ""
        d.text((CW * i + 4, y0 + HEAD + CH + 3), f"f{f}{w}", fill=(235, 235, 235), font=FONT)

sheet.save(OUT / "corr01_compare.png")
print("written:", OUT / "corr01_compare.png", sheet.size)
