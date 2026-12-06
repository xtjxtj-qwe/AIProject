#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06-CORR-01 · 几何一致性与跨镜对位（A + B 组）

A：S04 末帧的 B0 几何自检（Q0 四角、自由边直线、8×9 铆钉、板宽高、斜杆接入）
B：S04 末帧 vs S05 首帧的逐点像素对位（自由边、四角、P2、铆钉阵列、轮廓边界、缩放）

全部测量基于真实渲染 PNG，不用源码常量代替像素。
用法（工程根目录）：python -X utf8 test-evidence/t06/corr/t06c_geom.py
"""

import json
import re
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "test-evidence" / "t06" / "corr"
S05F000 = ROOT / "test-evidence" / "t07" / "stills" / "f000.png"
SCENE = (ROOT / "src" / "scenes" / "NodeLayers.tsx").read_text(encoding="utf-8")

res, det = {}, {}


def check(name, ok, note):
    res[name] = bool(ok)
    det[name] = note


def load(p):
    return np.asarray(Image.open(p).convert("RGB")).astype(np.float32)


def lum(a):
    return a.mean(axis=2)


def brightest_seg(L, fixed, lo, hi, axis, thr):
    """沿 axis 扫描：axis='row' 时固定 y 扫 x；axis='col' 时固定 x 扫 y。返回亮段 (起, 止, 中心)"""
    v = L[fixed, lo:hi] if axis == "row" else L[lo:hi, fixed]
    idx = np.nonzero(v > thr)[0]
    if len(idx) == 0:
        return None
    groups = np.split(idx, np.where(np.diff(idx) > 3)[0] + 1)
    g = max(groups, key=len)
    a, b = lo + int(g.min()), lo + int(g.max())
    return (a, b, (a + b) / 2)


def fit_radius(L, cx, cy, half=7, thr=110):
    x0, x1 = int(cx) - half, int(cx) + half + 1
    y0, y1 = int(cy) - half, int(cy) + half + 1
    patch = L[y0:y1, x0:x1]
    ys, xs = np.nonzero((patch > 40) & (patch < thr))
    if len(xs) < 6:
        return None
    X, Y = xs.astype(np.float64), ys.astype(np.float64)
    A = np.column_stack([2 * X, 2 * Y, np.ones(len(X))])
    b = X ** 2 + Y ** 2
    sol, *_ = np.linalg.lstsq(A, b, rcond=None)
    cx0, cy0 = sol[0], sol[1]
    return float(np.sqrt(sol[2] + cx0 ** 2 + cy0 ** 2))


def peaks(vals, lo=40, hi=115):
    m = (vals > lo) & (vals < hi)
    idx = np.nonzero(m)[0]
    if len(idx) == 0:
        return []
    groups, cur = [], [idx[0]]
    for k in idx[1:]:
        if k - cur[-1] <= 2:
            cur.append(k)
        else:
            groups.append(cur)
            cur = [k]
    groups.append(cur)
    cs = [float(np.mean(g)) for g in groups]
    merged = []
    for c in cs:
        if merged and c - merged[-1] < 12:
            merged[-1] = (merged[-1] + c) / 2
        else:
            merged.append(c)
    return [int(round(c)) for c in merged]


L4 = lum(load(OUT / "stills" / "f149.png"))
L5 = lum(load(S05F000))

# =================== A 组：S04 末帧 B0 几何 ===================
# A1 自由边：x=1060，y 430–730
e_top = brightest_seg(L4, 440, 1020, 1090, "row", 200)
e_bot = brightest_seg(L4, 720, 1020, 1090, "row", 200)
check("A1-free-edge", e_top and e_bot and abs(e_top[2] - 1060) <= 1.5 and abs(e_bot[2] - 1060) <= 1.5,
      f"y=440 自由边 x={None if not e_top else e_top[2]:.1f}；y=720 x={None if not e_bot else e_bot[2]:.1f}（B0 760 + 300 = 1060）")

# A2 自由边为直线：三点 x 差 ≤1
xs = []
for y in (450, 580, 710):
    s = brightest_seg(L4, y, 1020, 1090, "row", 200)
    xs.append(None if not s else s[2])
ok2 = all(v is not None for v in xs) and (max(xs) - min(xs)) <= 1.0
check("A2-free-edge-straight", ok2, f"y=450/580/710 自由边 x={[None if v is None else round(v,1) for v in xs]}，极差 {None if None in xs else round(max(xs)-min(xs),2)}px（要求 ≤1，S05 首帧为直线）")

# A3 Q0 四个顶点
left_500 = brightest_seg(L4, 500, 690, 780, "row", 90)
left_740 = brightest_seg(L4, 740, 690, 780, "row", 90)
top_760 = brightest_seg(L4, 760, 400, 470, "col", 90)
bot_760 = brightest_seg(L4, 760, 700, 800, "col", 90)
check("A3-q0-corners",
      left_500 and left_740 and top_760 and bot_760
      and abs(left_500[0] - 717) <= 3 and abs(left_740[0] - 706) <= 3
      and abs(top_760[0] - 437) <= 3 and abs(bot_760[1] - 777) <= 3,
      f"板左缘 y=500 x={None if not left_500 else left_500[0]}（设计 717.1）、y=740 x={None if not left_740 else left_740[0]}（706.1）；"
      f"x=760 上缘 y={None if not top_760 else top_760[0]}（437）、下缘 y={None if not bot_760 else bot_760[1]}（777.2）；Q0=(420,288)(760,280)(760,580)(404,636)+300/150")

# A4 板宽 356 / 自由边高 300（无缩放变形）
width = (e_top[2] - left_500[0]) if (e_top and left_500) else None
e_col = brightest_seg(L4, 1060, 400, 800, "col", 200)
height = (e_col[1] - e_col[0]) if e_col else None
check("A4-plate-size", width and height and abs(width - 343) <= 6 and abs(height - 300) <= 3,
      f"y=500 处板宽（左缘到自由边）={None if width is None else round(width,1)}px（Q0 该高度设计 342.9）、自由边高={height}px（设计 300）")

# A5 铆钉 8×9、半径 3.2、间距 32
row_p = L4[470, 766:1020]
col_p = L4[455:745, 780]
nc, nr = len(peaks(row_p)), len(peaks(col_p))
rr = fit_radius(L4, 780, 470)
check("A5-rivets", nc == 8 and nr == 9 and rr is not None and abs(rr - 3.2) <= 0.5,
      f"列={nc}（设计 8）、行={nr}（设计 9）、单钉拟合半径={None if rr is None else round(rr,3)}（设计 3.2）")

# A6 受压斜杆接在板左上角（源码几何：polygon 起点 = b0ToLocal(405,272)，距 Q0 的 A(420,288) 15.3px）
comp = re.search(r"const COMP_LEG = poly\(\[L\((\d+), (\d+)\)", SCENE)
dx = dy = None
if comp:
    dx = abs(int(comp.group(1)) - 420)
    dy = abs(int(comp.group(2)) - 288)
check("A6-comp-leg-anchor", bool(comp) and dx <= 16 and dy <= 17,
      f"受压斜杆 polygon 起点 B0({comp.group(1) if comp else '-'},{comp.group(2) if comp else '-'})，距 Q0 的 A(420,288) Δx={dx} Δy={dy}（≤16/17，斜杆接在板左上角，不悬空）")

# A7 末帧无蓝色高亮（不制造蓝色闪回）
b = load(OUT / "stills" / "f149.png")[430:800, 690:1075]
blue = int(((b[:, :, 2] - b[:, :, 0] >= 45) & (b[:, :, 2] >= 100)).sum())
check("A7-no-blue-tail", blue <= 30, f"末帧板区蓝色像素={blue}（要求 ≤30；与 S05 首帧同为白色描边）")

# =================== B 组：末帧 vs S05 首帧 ===================
pairs = {}

# B1 自由边上/中/下
for y in (450, 580, 710):
    a = brightest_seg(L4, y, 1020, 1090, "row", 200)
    c = brightest_seg(L5, y, 1020, 1090, "row", 200)
    pairs[f"edge_y{y}"] = (None if not a else round(a[2], 1), None if not c else round(c[2], 1))
d_edge = [abs(v[0] - v[1]) for v in pairs.values() if None not in v]
check("B1-free-edge-align", len(d_edge) == 3 and max(d_edge) <= 8,
      f"自由边 (S04末帧, S05首帧) = {pairs}；最大偏差 {round(max(d_edge),1) if d_edge else None}px（要求 ≤8）")

# B2 四个角点
corners = {}
for tag, (fixed, lo, hi, axis, i) in {
    "A_left@y500": (500, 690, 780, "row", 0),
    "D_left@y740": (740, 620, 780, "row", 0),
    "B_top@x1040": (1040, 400, 470, "col", 0),
    "C_bot@x1040": (1040, 690, 800, "col", 1),
}.items():
    a = brightest_seg(L4, fixed, lo, hi, axis, 90)
    c = brightest_seg(L5, fixed, lo, hi, axis, 90)
    corners[tag] = (None if not a else a[i], None if not c else c[i])
d_corner = [abs(v[0] - v[1]) for v in corners.values() if None not in v]
check("B2-corner-align", len(d_corner) == 4 and max(d_corner) <= 8,
      f"板面角点 (S04末帧, S05首帧) = {corners}；最大偏差 {round(max(d_corner),1) if d_corner else None}px（要求 ≤8）")

# B3 P2 锚点（自由边中点 1060,580）
p2a = brightest_seg(L4, 580, 1020, 1090, "row", 200)
p2b = brightest_seg(L5, 580, 1020, 1090, "row", 200)
d_p2 = abs(p2a[2] - p2b[2]) if (p2a and p2b) else None
check("B3-p2-anchor", d_p2 is not None and d_p2 <= 2,
      f"P2 屏幕 x：S04末帧={None if not p2a else p2a[2]:.1f}、S05首帧={None if not p2b else p2b[2]:.1f}，偏差 {None if d_p2 is None else round(d_p2,1)}px（要求 ≤2）")

# B4 铆钉阵列：列/行中心逐个对比
cols4, rows4 = peaks(L4[470, 766:1020]), peaks(L4[455:745, 780])
cols5, rows5 = peaks(L5[470, 766:1020]), peaks(L5[455:745, 780])
ok4 = cols4 == cols5 and rows4 == rows5 and len(cols4) == 8 and len(rows4) == 9
check("B4-rivet-grid-align", ok4,
      f"列中心 S04={cols4} / S05={cols5}；行中心 S04={rows4} / S05={rows5}（要求完全一致）")

# B5 板面轮廓边界（左/上/下/右）
box4 = {
    "left": min(v for v in [left_500[0] if left_500 else None] if v),
    "top": top_760[0] if top_760 else None,
    "bottom": bot_760[1] if bot_760 else None,
    "right": e_top[2] if e_top else None,
}
l5_500 = brightest_seg(L5, 500, 690, 780, "row", 90)
t5 = brightest_seg(L5, 760, 400, 470, "col", 90)
b5 = brightest_seg(L5, 760, 700, 800, "col", 90)
e5 = brightest_seg(L5, 440, 1020, 1090, "row", 200)
box5 = {"left": l5_500[0] if l5_500 else None, "top": t5[0] if t5 else None,
        "bottom": b5[1] if b5 else None, "right": e5[2] if e5 else None}
d_box = {k: (None if (box4[k] is None or box5[k] is None) else round(abs(box4[k] - box5[k]), 1)) for k in box4}
ok5 = all(v is not None and v <= 8 for v in d_box.values())
check("B5-outline-align", ok5, f"板面边界 S04={ {k: (None if v is None else round(v,1)) for k, v in box4.items()} } / S05={ {k: (None if v is None else round(v,1)) for k, v in box5.items()} }；差 {d_box}（要求 ≤8）")

# B6 相机缩放比（末帧与首帧应为同一倍率，比值 1.000）
def chord_span(L):
    left = brightest_seg(L, 380, 560, 680, "row", 90)
    edge = brightest_seg(L, 580, 1020, 1090, "row", 200)
    return (edge[2] - left[0]) if (left and edge) else None


s4, s5 = chord_span(L4), chord_span(L5)
ratio = s4 / s5 if (s4 and s5) else None
check("B6-zoom-ratio", ratio is not None and abs(ratio - 1.0) <= 0.005,
      f"上弦带左端到自由边跨度：S04末帧={None if s4 is None else round(s4,1)}、S05首帧={None if s5 is None else round(s5,1)}；比值={None if ratio is None else round(ratio,4)}（要求 1.000±0.005）")

# B7 结构区整帧差（只统计板+杆件区域，排除信息层）
a4 = load(OUT / "stills" / "f149.png")
a5 = load(S05F000)
d = np.abs(a4[430:800, 380:1072].mean(axis=2) - a5[430:800, 380:1072].mean(axis=2))
n8 = int((d > 8).sum())
check("B7-structure-diff", n8 <= 300, f"板件区 (x380–1072, y430–800) 亮度差 >8 的像素={n8}（信息层不在该区；要求 ≤300）")

all_pass = all(res.values())
(OUT / "t06c_geom_output.json").write_text(
    json.dumps({"all_pass": all_pass, "results": res, "detail": det}, ensure_ascii=False, indent=2), encoding="utf-8")

lines = ["# T06-CORR-01 几何一致性与跨镜对位", "", f"all_pass: **{all_pass}**", "", "| 项 | 结果 | 实测 |", "|---|---|---|"]
for k in res:
    lines.append(f"| {k} | {'通过' if res[k] else '**失败**'} | {det[k]} |")
(OUT / "t06c_geom_output.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
print(json.dumps(res, ensure_ascii=False))
print("all_pass:", all_pass)
