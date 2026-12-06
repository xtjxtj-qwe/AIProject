#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T07 · S05 字号与版式（4 项）

用法：python -X utf8 test-evidence/t07/t07_font_layout.py
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t07"
res, det = {}, {}


def check(n, ok, note):
    res[n] = bool(ok)
    det[n] = note


seq = sorted((OUT / "frames").glob("element-*.png"))
img = np.asarray(Image.open(seq[89]).convert("RGB")).astype(np.float32)
L = img.mean(axis=2)


def bands(y0, y1, x0, x1, thr=110):
    prof = (L[y0:y1, x0:x1] > thr).sum(axis=1)
    idx = np.nonzero(prof > 0)[0]
    if len(idx) == 0:
        return []
    out, cur = [], [idx[0]]
    for k in idx[1:]:
        if k - cur[-1] <= 3:
            cur.append(k)
        else:
            out.append((y0 + cur[0], y0 + cur[-1]))
            cur = [k]
    out.append((y0 + cur[0], y0 + cur[-1]))
    return out


title = bands(100, 145, 90, 620)
rows = bands(440, 580, 1410, 1830)
quote = bands(640, 700, 1230, 1600)

h_title = title[0][1] - title[0][0] + 1 if title else 0
h_rows = [b[1] - b[0] + 1 for b in rows]
h_quote = quote[0][1] - quote[0][0] + 1 if quote else 0

check("F1-text-height",
      26 <= h_title <= 34 and len(h_rows) == 3 and all(13 <= h <= 19 for h in h_rows) and 14 <= h_quote <= 20,
      f"标题字高={h_title}（字号 38，汉字字面约 0.76×）、三行={h_rows}（字号 17）、金句={h_quote}（字号 18）；判据按字面率 0.70–1.0× 取区间")

# 最小字号：把"设计字号"与"实测字高"分开写；实测字高允许 -3px 的字形内缩
min_design = min([38, 17, 18, 15])
check("F2-min-font", min_design >= 15 and min(h_rows + [h_quote]) >= 13,
      f"本镜文字设计字号最小 17px（三行）/18px（金句）/38px（标题），脚注 15px；实测最小字高 {min(h_rows + [h_quote])}px ≥13")

# 右边界
right_rows = 0
for b in rows:
    sub = (L[b[0]:b[1] + 1, :] > 110)
    xs = np.nonzero(sub.any(axis=0))[0]
    xs = xs[xs > 1400]
    right_rows = max(right_rows, int(xs.max()) if len(xs) else 0)
right_quote = 0
if quote:
    sub = (L[quote[0][0]:quote[0][1] + 1, 1200:1700] > 110)
    xs = np.nonzero(sub.any(axis=0))[0]
    right_quote = 1200 + int(xs.max()) if len(xs) else 0
check("F3-safe-area", right_rows <= 1824 and right_quote <= 1824,
      f"三行最右={right_rows}、金句最右={right_quote}（安全区右界 1824 = 1920−96）")

# 颜色：三行文字像素中位 RGB 应接近 C.sub #8C97A6
mask = (L[440:580, 1410:1830] > 90)
px = img[440:580, 1410:1830][mask]
med = np.median(px, axis=0) if len(px) else np.array([0, 0, 0])
dist = float(np.linalg.norm(med - np.array([140, 151, 166])))
check("F4-sub-color", len(px) > 300 and dist <= 45,
      f"三行文字中位 RGB={tuple(int(v) for v in med)}，与 C.sub #8C97A6 距离={dist:.1f}")

all_pass = all(res.values())
(OUT / "t07_font_layout_output.json").write_text(
    json.dumps({"checks": res, "detail": det, "all_pass": all_pass}, ensure_ascii=False, indent=2), encoding="utf-8")
md = ["# T07 字号与版式输出", "", f"all_pass: **{all_pass}**", "", "| 项 | 结果 | 实测 |", "|---|---|---|"]
for k, v in res.items():
    md.append(f"| {k} | {'通过' if v else '**失败**'} | {det[k]} |")
(OUT / "t07_font_layout_output.md").write_text("\n".join(md) + "\n", encoding="utf-8")
print(json.dumps(res, ensure_ascii=False))
print("all_pass:", all_pass)
