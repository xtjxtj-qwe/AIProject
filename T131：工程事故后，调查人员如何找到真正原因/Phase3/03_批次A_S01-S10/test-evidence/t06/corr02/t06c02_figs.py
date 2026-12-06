#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06-CORR-02 · 证据图与末帧对位复核
生成 corr02 下的对比图，并给出 f149 vs S05 f000 分区差异数字。
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
EV = ROOT / "test-evidence" / "t06"
BEFORE = EV / "corr" / "frames"
AFTER = EV / "corr02" / "frames"
S05F0 = ROOT / "test-evidence" / "t07" / "stills" / "f000.png"
OUT = EV / "corr02"

FONT = None
for p in (r"C:\Windows\Fonts\msyh.ttc", r"C:\Windows\Fonts\simhei.ttf"):
    try:
        FONT = ImageFont.truetype(p, 22)
        FONT_S = ImageFont.truetype(p, 18)
        break
    except OSError:
        continue
if FONT is None:
    FONT = FONT_S = ImageFont.load_default()

BG = (14, 17, 22)
FG = (237, 239, 242)
SUB = (140, 151, 166)
RULE = (42, 49, 58)
AMBER = (216, 162, 59)
BLUE = (46, 111, 168)
GRAY = (120, 128, 140)


def load(d, i, mode="L"):
    return np.asarray(Image.open(d / f"element-{i:03d}.png").convert(mode), dtype=np.float32)


def ad_curve(d):
    prev = load(d, 0)
    out = [0.0] * 150
    for i in range(1, 150):
        cur = load(d, i)
        out[i] = float(np.abs(cur - prev).mean())
        prev = cur
    return out


def board_ink(d):
    out = []
    for i in range(150):
        a = load(d, i)[420:700, 600:1000]
        out.append(int((a > 25).sum()))
    return out


def panel_curve(d, frame, delay=250):
    return None


ad_b = ad_curve(BEFORE)
ad_a = ad_curve(AFTER)
ink_b = board_ink(BEFORE)
ink_a = board_ink(AFTER)
(OUT / "_curves.json").write_text(
    json.dumps({"ad_before": [round(v, 4) for v in ad_b], "ad_after": [round(v, 4) for v in ad_a],
                "ink_before": ink_b, "ink_after": ink_a}, ensure_ascii=False),
    encoding="utf-8")

# ---------------- fig 1: AD 曲线前后叠加 ----------------
W, H = 1760, 760
M = dict(l=90, r=40, t=70, b=90)
img = Image.new("RGB", (W, H), BG)
dr = ImageDraw.Draw(img)
pw, ph = W - M["l"] - M["r"], H - M["t"] - M["b"]
YMAX = 1.0


def X(f):
    return M["l"] + pw * f / 149


def Y(v):
    return M["t"] + ph * (1 - min(v, YMAX) / YMAX)


# 两条修复区底纹
for a, b, lab in ((34, 46, "① 34–46"), (78, 90, "② 78–90")):
    dr.rectangle([X(a), M["t"], X(b), M["t"] + ph], fill=(24, 30, 38))
    dr.text((X(a) + 6, M["t"] + 8), lab, font=FONT_S, fill=SUB)
for v in (0, 0.2, 0.4, 0.6, 0.8, 1.0):
    dr.line([M["l"], Y(v), W - M["r"], Y(v)], fill=RULE)
    dr.text((M["l"] - 46, Y(v) - 10), f"{v:.1f}", font=FONT_S, fill=SUB)
for f in (0, 30, 50, 78, 90, 118, 138, 149):
    dr.line([X(f), M["t"] + ph, X(f), M["t"] + ph + 6], fill=RULE)
    dr.text((X(f) - 14, M["t"] + ph + 12), f"f{f}", font=FONT_S, fill=SUB)
dr.text((M["l"], M["t"] - 46), "S04 相邻帧平均灰度差（AD）· 灰 = 修复前（T06-CORR-01）· 琥珀 = 修复后（T06-CORR-02）",
        font=FONT, fill=FG)


def draw(curve, color, w=2):
    pts = [(X(i), Y(v)) for i, v in enumerate(curve)]
    dr.line(pts, fill=color, width=w, joint="curve")


draw(ad_b, GRAY, 2)
draw(ad_a, AMBER, 3)
ANN = ((35, 0.90, "f035：0.679 → 0.031"), (79, 0.95, "f079：0.662 → 0.465"))
for f, ytxt, txt in ANN:
    ty = Y(ytxt)
    dr.line([X(f), Y(max(ad_b[f], ad_a[f])) - 3, X(f) + 16, ty + 26], fill=(210, 210, 210), width=1)
    dr.text((X(f) + 20, ty), txt, font=FONT_S, fill=FG)
dr.text((M["l"], H - 44), "纵轴 = 全画面平均绝对灰度差（0–255 尺度）；横轴 = 帧号", font=FONT_S, fill=SUB)
img.save(OUT / "fig1_ad_before_after.png")

# ---------------- fig 2: 透明度曲线（含板区墨迹实测） ----------------
W2, H2 = 1760, 700
img2 = Image.new("RGB", (W2, H2), BG)
d2 = ImageDraw.Draw(img2)
M2 = dict(l=90, r=40, t=80, b=90)
pw2, ph2 = W2 - M2["l"] - M2["r"], H2 - M2["t"] - M2["b"]


def X2(f):
    return M2["l"] + pw2 * (f - 28) / (95 - 28)


def Y2(v):
    return M2["t"] + ph2 * (1 - min(max(v, 0), 1.15) / 1.15)


for v in (0, 0.25, 0.5, 0.75, 1.0):
    d2.line([M2["l"], Y2(v), W2 - M2["r"], Y2(v)], fill=RULE)
    d2.text((M2["l"] - 40, Y2(v) - 10), f"{v:.2f}", font=FONT_S, fill=SUB)
for f in (30, 34, 40, 46, 50, 60, 70, 78, 84, 90, 95):
    d2.line([X2(f), M2["t"] + ph2, X2(f), M2["t"] + ph2 + 6], fill=RULE)
    d2.text((X2(f) - 14, M2["t"] + ph2 + 12), f"f{f}", font=FONT_S, fill=SUB)
d2.text((M2["l"], M2["t"] - 50),
        "图层透明度：虚线 = 修复前（EASE 0.16,1,0.3,1）　实线 = 修复后（EASE_OP 0.4,0,0.25,1）",
        font=FONT, fill=FG)

import math


def bez(x1, y1, x2, y2):
    def f_(t):
        lo, hi = 0.0, 1.0
        for _ in range(60):
            u = (lo + hi) / 2
            x = 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u * u * x2 + u ** 3
            if x < t:
                lo = u
            else:
                hi = u
        u = (lo + hi) / 2
        return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u * u * y2 + u ** 3
    return f_


EASE = bez(0.16, 1, 0.3, 1)
EASE_OP = bez(0.4, 0, 0.25, 1)


def curve(fn, a, b, rng):
    out = []
    for f in rng:
        t = (f - a) / (b - a)
        out.append((f, 0.0 if t <= 0 else 1.0 if t >= 1 else fn(t)))
    return out


def poly(pts, color, dash=False, w=3):
    if dash:
        for i in range(len(pts) - 1):
            if i % 2 == 0:
                d2.line([pts[i], pts[i + 1]], fill=color, width=w)
    else:
        d2.line(pts, fill=color, width=w)


rng1 = list(range(30, 51))
rng2 = list(range(74, 97))
poly([(X2(f), Y2(v)) for f, v in curve(EASE, 34, 46, rng1)], GRAY, True)
poly([(X2(f), Y2(v)) for f, v in curve(EASE_OP, 34, 46, rng1)], BLUE, False)
poly([(X2(f), Y2(v)) for f, v in curve(EASE, 78, 90, rng2)], GRAY, True)
poly([(X2(f), Y2(v)) for f, v in curve(EASE_OP, 78, 90, rng2)], AMBER, False)
d2.text((X2(47) + 6, Y2(0.86)), "L2 淡入（34–46）", font=FONT_S, fill=BLUE)
d2.text((X2(90) + 6, Y2(0.86)), "L3 淡入（78–90）", font=FONT_S, fill=AMBER)
d2.text((X2(36) + 4, Y2(0.52)), "首帧 0.43", font=FONT_S, fill=GRAY)
d2.text((X2(79) + 6, Y2(0.10)), "首帧 0.017", font=FONT_S, fill=AMBER)
d2.text((M2["l"], H2 - 44),
        "虚线在区间首帧即到 0.43 / 0.69（12 帧段的第 1、2 帧），实线首帧仅 0.017 / 0.080",
        font=FONT_S, fill=SUB)
img2.save(OUT / "fig2_opacity_curves.png")

# ---------------- fig 3/4: 关键帧前后对比 ----------------
def grid(frames, before_imgs, after_imgs, path, title, crop, cw=800):
    ch = int(cw * (crop[3] - crop[1]) / (crop[2] - crop[0]))
    pad, lab, rowlab, y0 = 8, 24, 26, 58
    Wg = pad + len(frames) * (cw + pad)
    Hg = y0 + 2 * (rowlab + ch + lab + pad) + pad
    im = Image.new("RGB", (Wg, Hg), BG)
    d = ImageDraw.Draw(im)
    d.text((pad + 2, 14), title, font=FONT, fill=FG)
    for r, (imgs, name, col) in enumerate(((before_imgs, "修复前", GRAY), (after_imgs, "修复后", AMBER))):
        y = y0 + r * (rowlab + ch + lab + pad)
        d.text((pad + 2, y), name, font=FONT_S, fill=col)
        for c, f in enumerate(frames):
            x = pad + c * (cw + pad)
            thumb = imgs[f].crop(crop).resize((cw, ch), Image.LANCZOS)
            im.paste(thumb, (x, y + rowlab))
            d.rectangle([x, y + rowlab, x + cw - 1, y + rowlab + ch - 1], outline=RULE)
            d.text((x + 2, y + rowlab + ch + 2), f"f{f:03d}", font=FONT_S, fill=FG)
    im.save(path)


def load_rgb(d, f):
    return Image.open(d / f"element-{f:03d}.png").convert("RGB")


Z1 = (250, 230, 1250, 720)
frames1 = [33, 35, 38, 42]
grid(frames1, {f: load_rgb(BEFORE, f) for f in frames1}, {f: load_rgb(AFTER, f) for f in frames1},
     OUT / "fig3_zone1_f033_f042.png",
     "修复区一 · L1→L2 交叉替换（f033 / f035 / f038 / f042，局部裁切 x250–1250 y230–720）", Z1, 760)
Z2 = (400, 300, 1200, 820)
frames2 = [78, 79, 82, 88]
grid(frames2, {f: load_rgb(BEFORE, f) for f in frames2}, {f: load_rgb(AFTER, f) for f in frames2},
     OUT / "fig4_zone2_f078_f088.png",
     "修复区二 · 节点板淡入（f078 / f079 / f082 / f088，局部裁切 x400–1200 y300–820）", Z2, 620)

# ---------------- 末帧对位复核 ----------------
last_a = load(AFTER, 149)
s5 = np.asarray(Image.open(S05F0).convert("L"), dtype=np.float32)
diff = np.abs(last_a - s5)
d8 = diff > 8


def region(x0, y0, x1, y1):
    sub = d8[y0:y1, x0:x1]
    dd = diff[y0:y1, x0:x1]
    return {"gt8_px": int(sub.sum()), "max": round(float(dd.max()), 1),
            "mean": round(float(dd.mean()), 3)}


res = {
    "all": region(0, 0, 1920, 1080),
    "plate_core_x400_1078_y300_800": region(400, 300, 1078, 800),
    "free_edge_band_x1055_1065_y430_730": region(1055, 430, 1065, 730),
    "left_of_plate_x0_400": region(0, 300, 400, 800),
    "panel_zone_x1080_1700": region(1080, 300, 1700, 640),
    "title_zone_y0_200": region(0, 0, 1920, 200),
}
(OUT / "t06c02_f149_vs_s05.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(res, ensure_ascii=False))
print("figs ok")
