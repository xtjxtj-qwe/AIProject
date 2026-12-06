#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T14 · 全片亮度曲线（0.25 倍缩略序列，只看聚合指标，不做逐帧像素审计）

用途：给"没有明显黑场、白闪"一个可核对的依据。
方法：读 test-evidence/t14/lowsrc/ 的 480×270 缩略帧，逐帧算平均亮度和高光占比
      （>=250 的像素比），只输出：最低/最高亮度帧、亮度突变帧清单（相邻帧差 > 6/255）、
      纯黑帧（平均亮度 < 2）、纯白帧（高光占比 > 60%）。
产出：test-evidence/t14/t14_luma_curve.png（曲线 + 九处切点竖线）、14_luma.json。
"""

import glob
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t14"
SRC = OUT / "lowsrc"

CUTS = [(90, "S01→S02"), (240, "S02→S03 叠化"), (360, "S03→S04"), (510, "S04→S05"),
        (600, "S05→S06"), (690, "S06→S07"), (780, "S07→S08"), (870, "S08→S09"),
        (1020, "S09→S10")]

files = sorted(glob.glob(str(SRC / "*.png")),
               key=lambda p: int("".join(c for c in Path(p).stem if c.isdigit())))
if not files:
    raise SystemExit("lowsrc 为空")

lum, hi = [], []
for p in files:
    a = np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)
    g = a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    lum.append(float(g.mean()))
    hi.append(float((g >= 250).mean()))
lum = np.array(lum)
hi = np.array(hi)

jumps = []
for i in range(1, len(lum)):
    d = lum[i] - lum[i - 1]
    if abs(d) > 6:
        jumps.append({"frame": i, "delta": round(float(d), 2)})

black = [int(i) for i in np.where(lum < 2.0)[0]]
white = [int(i) for i in np.where(hi > 0.6)[0]]

res = {"frames": len(files), "size": "480x270 (scale 0.25)",
       "luma_min": {"frame": int(lum.argmin()), "value": round(float(lum.min()), 3)},
       "luma_max": {"frame": int(lum.argmax()), "value": round(float(lum.max()), 3)},
       "luma_mean": round(float(lum.mean()), 3),
       "black_frames": black, "white_frames": white,
       "jumps_over_6": jumps,
       "checks": {"no_black_frame": len(black) == 0,
                  "no_white_flash": len(white) == 0,
                  "no_luma_jump_over_6": len(jumps) == 0}}
res["all_pass"] = all(res["checks"].values())

# 曲线图
W, H, PAD = 1440, 320, 34
img = Image.new("RGB", (W, H + 46), (14, 15, 19))
d = ImageDraw.Draw(img)
try:
    font = ImageFont.truetype(r"C:\Windows\Fonts\msyh.ttc", 13)
except Exception:
    font = ImageFont.load_default()
lo, up = float(lum.min()), float(lum.max())
rng = max(up - lo, 1e-6)
for x in range(W):
    i = int(x / W * (len(lum) - 1))
    d.line([(x, PAD), (x, PAD + H)], fill=(26, 27, 32))
pts = [(int(i / (len(lum) - 1) * (W - 1)), int(PAD + H - (lum[i] - lo) / rng * H)) for i in range(len(lum))]
d.line(pts, fill=(150, 200, 220), width=2)
for f, name in CUTS:
    x = int(f / (len(lum) - 1) * (W - 1))
    d.line([(x, PAD), (x, PAD + H)], fill=(200, 160, 70))
    d.text((x + 2, PAD - 14), name, fill=(210, 180, 110), font=font)
d.text((6, 6), f"全片亮度曲线（0.25×缩略，min {lo:.2f} @f{int(lum.argmin())} / max {up:.2f} @f{int(lum.argmax())}）",
       fill=(230, 220, 190), font=font)
img.save(OUT / "t14_luma_curve.png")

(OUT / "14_luma.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(res, ensure_ascii=False, indent=1))
