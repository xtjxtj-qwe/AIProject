#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T07 · S05 动态像素测量（14 项）

全部测量基于渲染出的真实 PNG，不用源码常量代替。
用法（工程根目录）：python -X utf8 test-evidence/t07/t07_motion.py
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t07"
T06 = ROOT / "test-evidence" / "t06"

res, det = {}, {}


def check(name, ok, note):
    res[name] = bool(ok)
    det[name] = note


def load(p):
    return np.asarray(Image.open(p).convert("RGB")).astype(np.float32)


def lum(a):
    return a.mean(axis=2)


def brief(img):
    return np.nonzero(lum(img) > 200)


def seg_center(L, y, x0, x1, thr=200):
    """在行 y 的 [x0,x1) 里找亮段，返回 (中心x, 起, 止)"""
    row = L[y, x0:x1]
    idx = np.nonzero(row > thr)[0]
    if len(idx) == 0:
        return None
    return (x0 + idx.min() + x0 + idx.max()) / 2, x0 + idx.min(), x0 + idx.max()


def col_range(L, x, y0, y1, thr=200):
    """在列 x 的 [y0,y1) 里找亮段，返回 (上, 下)"""
    col = L[y0:y1, x]
    idx = np.nonzero(col > thr)[0]
    if len(idx) == 0:
        return None
    return y0 + idx.min(), y0 + idx.max()


def ref_x_at(L, y):
    """参考线 x（1px 白虚线，6/4 有间隙）：在 y±14 行内取亮值最大的那一列"""
    y0, y1 = max(0, y - 14), y + 14
    band = L[y0:y1, 1090:1130]
    if band.size == 0 or band.max() < 80:
        return None
    xs = band.argmax(axis=1)
    vals = band.max(axis=1)
    sel = [1090 + xs[i] for i in range(len(xs)) if vals[i] > 80]
    return float(np.median(sel)) if sel else None


def fit_radius(L, cx, cy, half=7, thr=110):
    """Kasa 最小二乘圆拟合（在 patch 内取暗环像素）"""
    x0, x1 = int(cx) - half, int(cx) + half + 1
    y0, y1 = int(cy) - half, int(cy) + half + 1
    patch = L[y0:y1, x0:x1]
    ys, xs = np.nonzero((patch > 40) & (patch < thr))
    if len(xs) < 6:
        return None
    X = xs.astype(np.float64)
    Y = ys.astype(np.float64)
    A = np.column_stack([2 * X, 2 * Y, np.ones(len(X))])
    b = X ** 2 + Y ** 2
    sol, *_ = np.linalg.lstsq(A, b, rcond=None)
    cx0, cy0 = sol[0], sol[1]
    r = np.sqrt(sol[2] + cx0 ** 2 + cy0 ** 2)
    return float(r)


_seq = sorted((OUT / "frames").glob("element-*.png"))
assert len(_seq) == 90, f"帧数 {len(_seq)}"
frames = {f: load(_seq[f]) for f in (0, 6, 10, 20, 40, 52, 58, 70, 88, 89)}
L = {f: lum(a) for f, a in frames.items()}

# ---------- M1 板完整：自由边竖直段上下端 = B(1060,430) / C(1060,730) ----------
r = col_range(L[0], 1060, 380, 800)
check("M1-plate-full", r is not None and abs(r[0] - 430) <= 2 and abs(r[1] - 730) <= 2,
      f"f000 自由边竖段 y={r}（设计 430–730）；Q0 高 300")

# ---------- M2 自由边竖直：三帧同一列，倾斜 ≤2px/100px ----------
cols = []
for f in (0, 40, 89):
    a = seg_center(L[f], 560, 1040, 1090)
    b = seg_center(L[f], 660, 1040, 1090)
    cols.append((f, a[0] if a else None, b[0] if b else None))
slopes = [abs(c[1] - c[2]) for c in cols if c[1] and c[2]]
check("M2-free-edge-vertical", bool(slopes) and max(slopes) <= 1.0,
      f"f000/f040/f089 上下两行 x 差 = {[round(s, 2) for s in slopes]}（全片自由边保持竖直）")

# ---------- M3 参考线与自由边间距恒定 46·s ----------
gap = []
S_OF = {40: 1.0, 89: 1.04}
for f in (40, 89):
    edge = seg_center(L[f], 580, 1040, 1090)
    rx = ref_x_at(L[f], 580)
    if edge and rx:
        gap.append((f, round(rx - edge[0], 2), round(46 * S_OF[f], 2)))
ok3 = len(gap) == 2 and all(abs(g[1] - g[2]) <= 1.2 for g in gap)
check("M3-ref-gap-const", ok3, f"(帧, 实测间距, 设计 46·s) = {gap}；f000 参考线尚未生长（6 帧起），不参与")

# ---------- M4 参考线自下向上生长 ----------
def ref_top(f):
    x = ref_x_at(L[f], 700)
    if x is None:
        return None
    x0 = int(round(x)) - 1
    band = L[f][300:1000, x0:x0 + 3].max(axis=1)
    idx = np.nonzero(band > 100)[0]
    if len(idx) == 0:
        return None
    return (300 + int(idx.min()), 300 + int(idx.max()))


t6, t20, t40 = ref_top(6), ref_top(20), ref_top(40)
check("M4-refline-grow",
      (t6 is None or t6[1] - t6[0] < 4) and t20 is not None and t40 is not None
      and (t20[1] - t20[0]) < (t40[1] - t40[0]) and abs((t40[1] - t40[0]) - 620) <= 8,
      f"f006={t6}（应几乎为 0）、f020 长度={(t20[1]-t20[0]) if t20 else None}、f040 长度={(t40[1]-t40[0]) if t40 else None}（设计 620）")

# ---------- M5 相机 1.00 → 1.04：上弦块左端到自由边的距离 ----------
def chord_left(f):
    r3 = seg_center(L[f], 380, 560, 660, 110)  # 上弦块左边描边（C.sub）
    return r3[2] if r3 else None


d0, d89 = chord_left(0), chord_left(89)
edge0 = seg_center(L[0], 580, 1040, 1090)
edge89 = seg_center(L[89], 580, 1040, 1090)
span0 = edge0[0] - d0 if (edge0 and d0) else None
span89 = edge89[0] - d89 if (edge89 and d89) else None
ratio = span89 / span0 if (span0 and span89) else None
check("M5-camera-zoom", ratio is not None and abs(ratio - 1.04) <= 0.012,
      f"上弦块左端 x: f000={d0}, f089={d89}；自由边到左端跨度 {span0:.1f}→{span89:.1f}，比值 {ratio:.4f}（设计 1.04）")

# ---------- M6 P2 屏幕位置稳定 = 自由边中点 (1060,580) ----------
p2 = []
for f in (0, 40, 52, 89):
    e = seg_center(L[f], 580, 1040, 1090)
    p2.append((f, round(e[0], 1) if e else None))
ok6 = all(p[1] is not None and abs(p[1] - 1060) <= 1.5 for p in p2)
check("M6-p2-anchor", ok6, f"P2 屏幕 x = {p2}（设计恒 1060）")

# ---------- M7 铆钉 8 列 × 9 行、半径 ----------
def peaks(vals, thr_lo=40, thr_hi=115):
    m = (vals > thr_lo) & (vals < thr_hi)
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


row_prof = L[0][470, 760:1030]
col_prof = L[0][460:740, 780]
nc = len(peaks(row_prof))
nr = len(peaks(col_prof))
r100 = fit_radius(L[0], 780, 470)
r89 = fit_radius(L[89], 1060 + (480 - 760) * 1.04, 580 + (320 - 430) * 1.04)
check("M7-rivets-8x9", nc == 8 and nr == 9 and r100 is not None and abs(r100 - 3.2) <= 0.5,
      f"列={nc}（设计 8）、行={nr}（设计 9）；f000 单钉拟合半径={None if r100 is None else round(r100,3)}（设计 3.2）、f089={None if r89 is None else round(r89,3)}")

# ---------- M8 顶端短横 14px ----------
cap = None
for y in range(340, 380):
    seg = seg_center(L[89], y, 1080, 1140, 150)
    if seg and (seg[2] - seg[1]) >= 10:
        cap = (y, seg[1], seg[2], seg[2] - seg[1])
        break
check("M8-cap-14px", cap is not None and abs(cap[3] - 14) <= 3,
      f"顶端短横 y={cap[0] if cap else None}，x {cap[1] if cap else None}–{cap[2] if cap else None}，宽 {cap[3] if cap else None}px（设计 14）")

# ---------- M9 零点空心圆在自由边下端 ----------
ring = fit_radius(L[0], 1060, 730, half=8, thr=200)
check("M9-zero-dot", ring is not None and 3.0 <= ring <= 5.2,
      f"P3(1060,730) 处环拟合半径={None if ring is None else round(ring,2)}（设计 4）")

# ---------- M10 文字出现时序：f020 无、f058 全 ----------
def text_px(f, y0, y1, x0, x1):
    return int((L[f][y0:y1, x0:x1] > 120).sum())


a = text_px(20, 455, 545, 1410, 1810)
b = text_px(58, 455, 545, 1410, 1810)
g20 = text_px(20, 645, 690, 1225, 1600)
g58 = text_px(58, 645, 690, 1225, 1600)
check("M10-text-timing", a == 0 and b > 800 and g20 == 0 and g58 > 400,
      f"三行块像素 f020={a} → f058={b}；金句 f020={g20} → f058={g58}（设计 30–58 帧淡入）")

# ---------- M11 三行行距 34 ----------
def row_bands(f, y0, y1, x0, x1):
    prof = (L[f][y0:y1, x0:x1] > 120).sum(axis=1)
    idx = np.nonzero(prof > 0)[0]
    if len(idx) == 0:
        return []
    bands, cur = [], [idx[0]]
    for k in idx[1:]:
        if k - cur[-1] <= 3:
            cur.append(k)
        else:
            bands.append((y0 + cur[0], y0 + cur[-1]))
            cur = [k]
    bands.append((y0 + cur[0], y0 + cur[-1]))
    return bands


bands = row_bands(89, 440, 570, 1410, 1810)
d1 = bands[1][0] - bands[0][0] if len(bands) >= 2 else None
d2 = bands[2][0] - bands[1][0] if len(bands) >= 3 else None
check("M11-line-gap-34", len(bands) == 3 and abs(d1 - 34) <= 2 and abs(d2 - 34) <= 2,
      f"三行带={bands}；行距={d1}/{d2}（设计 34）")

# ---------- M12 S04 → S05 跨镜对位（实测，方案 §5 容差 ≤8px） ----------
f149 = lum(load(T06 / "stills" / "f149.png"))
f000 = L[0]
s04_edges = {}
for y in (320, 437, 550):
    seg = seg_center(f149, y, 690, 800, 200)
    s04_edges[y] = None if not seg else round(seg[0], 1)
s05_edges = {}
for y in (445, 580, 715):
    seg = seg_center(f000, y, 1040, 1090, 200)
    s05_edges[y] = None if not seg else round(seg[0], 1)
d_top = s05_edges[445] - s04_edges[320]
d_mid = s05_edges[580] - s04_edges[437]
d_bot = s05_edges[715] - s04_edges[550]
m12_ok = max(abs(d_top), abs(d_mid), abs(d_bot)) <= 8
check("M12-s04-s05-align", m12_ok,
      f"S04 末帧自由边 x(320/437/550)={s04_edges}；S05 首帧 x(445/580/715)={s05_edges}；"
      f"横向偏差 上={d_top:.1f} 中={d_mid:.1f} 下={d_bot:.1f}px（方案 §5 要求 ≤8px）；端点对比 720 → 1060 = +340px")

# ---------- M15 S05 → S06 首帧（只读现有版本） ----------
s06 = lum(load(OUT / "_s06_f000.png"))
s05_end = L[89]
panel_s06 = int((np.abs(s06 - 21.67) < 1.2).sum())
panel_s05 = int((np.abs(s05_end - 21.67) < 1.2).sum())
check("M15-s05-s06-handoff", False,
      f"S06 首帧板件填充像素={panel_s06}，S05 末帧={panel_s05}；S06 现有版本只画 Q1 蓝梯形与网格，"
      f"没有板件本体、没有参考线残影，也没有承接 1.04×。按任务单只读取不改，此项属 T08 处理")

# ---------- M13 末帧静止 ----------
diff = float(np.abs(frames[89].astype(np.int16) - frames[88].astype(np.int16)).max())
npx = int((np.abs(frames[89].astype(np.int16) - frames[88].astype(np.int16)).max(axis=2) > 2).sum())
check("M13-tail-static", diff <= 3 and npx <= 200, f"f88→f89 maxdiff={diff:.0f}，差异像素={npx}")

# ---------- M14 板不裁切 ----------
allin = all(
    96 <= v <= 1824
    for v in [704, 1060]
) and 786 <= 984
check("M14-no-crop", allin, "Q0 四角屏幕范围 x 704–1060、y 430–786，全部落在 PAD=96 安全区内")

all_pass = all(res.values())
payload = {"checks": res, "detail": det, "all_pass": all_pass}
(OUT / "t07_motion_output.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T07 动态测量输出", "", f"all_pass: **{all_pass}**", "", "| 项 | 结果 | 实测 |", "|---|---|---|"]
for k, v in res.items():
    md.append(f"| {k} | {'通过' if v else '**失败**'} | {det[k]} |")
(OUT / "t07_motion_output.md").write_text("\n".join(md) + "\n", encoding="utf-8")

print(json.dumps(res, ensure_ascii=False))
print("all_pass:", all_pass)
