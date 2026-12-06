#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06 · S04 动态与交接检查（逐帧像素实测）

用法（在工程根目录 03_批次A_S01-S10 下，先跑 t06_render.py）：
  python -X utf8 test-evidence/t06/t06_motion.py
依赖：stills/、frames/、_s03_f119.png、_s05_f000.png、_s05_before_gusset.png
输出：test-evidence/t06/t06_motion_output.json / .md
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

import os
ROOT = Path(__file__).resolve().parents[2]
EV = ROOT / os.environ.get("T06_EV", "test-evidence/t06")
FR = EV / "frames"
ST = EV / "stills"
# 跨镜参照图（S03 末帧 / S05 首帧）在 T06 原目录；T06-CORR-01 复查时可只换 EV，参照图自动回退
AUX = ROOT / "test-evidence" / "t06"


def aux(name):
    p = EV / name
    return p if p.exists() else (AUX / name)
BG = np.array([14, 17, 22], dtype=np.float32)
BGL = float(BG.mean())

NODE_X = 955.71
NODE_Y = 400.0
EDGE_X, EDGE_TOP, EDGE_BOT = 300.0, 130.0, 392.0
# 变更说明（T06-CORR-01）：L3 相机终点由旧 GussetEnd 的 (720,306) 改为 B0 的 P2@(1060,580)
# 对应的自由边上端 B(760,280) 屏幕位置 (1060,430)
AX, AY_TOP = 1060.0, 430.0


def load(p):
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)


def ink(a, thr=70.0):
    return a.mean(axis=2) > (BGL + thr)


def bright(a, level=200.0):
    return a.mean(axis=2) > level


def blue(a):
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    return (np.abs(r - 46) < 40) & (np.abs(g - 111) < 40) & (np.abs(b - 168) < 40)


def F(n):
    return load(FR / f"element-{n:03d}.png")


def cam(f):
    t = min(max((f - 78) / 60.0, 0.0), 1.0)
    s = 0.86 + 0.14 * t
    return t, s, NODE_X + (AX - NODE_X) * t, NODE_Y + (AY_TOP - NODE_Y) * t


def col_spans(a, x, y0, y1, thr=70.0):
    v = a[y0:y1, x].mean(axis=1) > (BGL + thr)
    spans, s = [], None
    for i, on in enumerate(v):
        if on and s is None:
            s = i
        elif not on and s is not None:
            spans.append((y0 + s, y0 + i - 1))
            s = None
    if s is not None:
        spans.append((y0 + s, y1 - 1))
    return spans


def bbox(mask, x0=0, y0=0):
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return None
    return {"x": int(xs.min() + x0), "y": int(ys.min() + y0),
            "right": int(xs.max() + x0), "bottom": int(ys.max() + y0)}


checks = {}

# ---------- M1. 第二级高亮：三组依次、互不共存 ----------
def chord_ink(a):
    seg = a[386:416, 1000:1440].mean(axis=2)
    return round(float((seg - BGL).clip(0).sum() / 440), 1)


def strut_peak(a, side):
    g = a.mean(axis=2)
    cx, cy = int(960 + side * 100), int(400 + 0.4 * 260)
    return round(float(g[cy - 8:cy + 8, cx - 8:cx + 8].max()), 1)


fm = (30, 34, 38, 42, 46, 50, 54, 58, 62, 66, 70, 74)
chord = {f: chord_ink(F(f)) for f in fm}
comp = {f: strut_peak(F(f), -1) for f in fm}
tens = {f: strut_peak(F(f), +1) for f in fm}
chord_base = max(chord[f] for f in (46, 50, 54, 58, 62, 66, 70, 74))
WHITE, GRAY = 200.0, 160.0
checks["M1-highlight-nonaccumulate"] = {
    "desc": "上弦（加粗）/ 受压（转白）/ 受拉（转白）依次强调，区间外回普通；任意帧不同时两组强调",
    "expect": "上弦 f38 墨迹 ≥ 基线×1.08；受压仅 f50/f54 >200；受拉仅 f66/f70 >200；无同时 >200",
    "actual": {"chord_ink": chord, "chord_peak": chord[38], "chord_base": chord_base,
               "comp_peak_lum": comp, "tens_peak_lum": tens},
    "pass": (chord[38] >= chord_base * 1.08
             and all(comp[f] > WHITE for f in (50, 54))
             and all(comp[f] <= GRAY for f in fm if comp[f] > 0 and f not in (50, 54))
             and all(tens[f] > WHITE for f in (66, 70))
             and all(tens[f] <= GRAY for f in fm if tens[f] > 0 and f not in (66, 70))
             and not any(comp[f] > WHITE and tens[f] > WHITE for f in fm)),
}

# ---------- M2. 三级递进 ----------
def span_x(a, y0, y1):
    m = ink(a[y0:y1, :])
    xs = np.where(m.any(axis=0))[0]
    return int(xs.max() - xs.min()) if len(xs) else 0


spans = {f: span_x(F(f), 400, 470) for f in (30, 46, 62, 96, 138)}
checks["M2-three-stage"] = {
    "desc": "全桥（f030 占满）→ 单榀（f062 收窄）→ 节点板（f138 只剩板与面板）；逐级收窄不回头",
    "expect": "f030 > 1500；f062 < 1300；f138 < 700",
    "actual": {"span_px": spans},
    "pass": spans[30] > 1500 and spans[62] < 1300 and spans[138] < 700,
}

# ---------- M3. U10 框独立边界（排除引线） ----------
def _bands(prof, thr, off, max_len=8):
    """把满足阈值的连续下标聚成段，返回 (中心, 峰值)；长段（文字/引线）丢弃"""
    out, cur = [], []
    for i, v in enumerate(prof):
        if v >= thr:
            cur.append(i)
        else:
            if cur:
                if len(cur) <= max_len:
                    out.append((off + sum(cur) / len(cur), int(prof[cur].max())))
                cur = []
    if cur and len(cur) <= max_len:
        out.append((off + sum(cur) / len(cur), int(prof[cur].max())))
    return out


def u10_edges(a, y0=270, y1=490, x0=840, x1=1090):
    m = blue(a[y0:y1, x0:x1])
    rows = _bands(m.sum(axis=1), 15, y0)
    cols = _bands(m.sum(axis=0), 15, x0)
    rows.sort(key=lambda t: -t[1])
    cols.sort(key=lambda t: -t[1])
    if len(rows) < 2 or len(cols) < 2:
        return None
    (t, tp), (b, bp) = sorted(rows[:2])
    (l, lp), (r, rp) = sorted(cols[:2])
    return {"top": round(t, 1), "bottom": round(b, 1), "left": round(l, 1), "right": round(r, 1),
            "row_peak": [tp, bp], "col_peak": [lp, rp]}


s03 = load(aux("_s03_f119.png"))
e03, e04 = u10_edges(s03), u10_edges(F(30))
d = {k: round(abs(e03[k] - e04[k]), 1) for k in ("top", "bottom", "left", "right")}
checks["M3-u10-box-edges"] = {
    "desc": "分别识别 U10 框的上/下/左/右边（行、列方向蓝色像素分块取中心，引线只有十几像素、文字不在窗口内），比较 S03 f119 与 S04 f30",
    "expect": "四条边偏差均 ≤ 3px；四边峰值蓝像素 ≥ 40（证明是框边而非引线端点）",
    "actual": {"s03_f119": e03, "s04_f030": e04, "delta": d},
    "pass": all(v <= 3 for v in d.values()) and min(e04["row_peak"]) >= 40 and min(e04["col_peak"]) >= 40,
}

# ---------- M4. 推近：关键帧坐标表（设计值 vs 实测值） ----------
# 变更说明（T06-CORR-01）：旧版按 GussetEnd 局部坐标（板左缘 = Px−(EDGE_X−74)·s）取点；
# 新版板是 B0 的 Q0，A(420,288)–D(404,636) 为左缘斜边，A(420,288)–B(760,280) 为顶边。
# 设计值改由 B0 顶点经相机投影给出，实测仍在成片帧上量板左缘与板上缘，判据不变（≤4px）。
def plate_left(a, expect, y):
    row = a[int(y), int(expect) - 12:int(expect) + 12].mean(axis=1)
    xs = np.where(row > BGL + 70)[0]
    return int(int(expect) - 12 + xs.min()) if len(xs) else None


def plate_top(a, expect, x):
    col = a[int(expect) - 12:int(expect) + 12, x].mean(axis=1)
    ys = np.where(col > BGL + 70)[0]
    return int(int(expect) - 12 + ys.min()) if len(ys) else None


KEYS = [90, 96, 110, 138, 149]
coords = {}
for f in KEYS:
    t, s, px, pytop = cam(f)
    a = F(f)
    # 板左缘：取 B0 y=460 处 A→D 斜边上的点（x≈412.1）
    left_b0 = 420 + (460 - 288) / (636 - 288) * (404 - 420)
    exp_left = px + (left_b0 - 760) * s
    sy_left = pytop + (460 - 280) * s
    # 板上缘：取 B0 x=590 处 A→B 边上的点（y≈284）
    top_b0 = 288 + (590 - 420) / (760 - 420) * (280 - 288)
    exp_top = pytop + (top_b0 - 280) * s
    sx_top = px + (590 - 760) * s
    coords[f] = {
        "design": {"camT": round(t, 4), "scale": round(s, 4), "edge_x": round(px, 2),
                   "edge_top_y": round(pytop, 2), "plate_left": round(exp_left, 2),
                   "edge_bottom_y": round(pytop + (580 - 280) * s, 2)},
        "measured": {"plate_left": plate_left(a, exp_left, sy_left),
                     "plate_top": plate_top(a, exp_top, int(round(sx_top)))},
    }
    coords[f]["delta"] = {"plate_left": None if coords[f]["measured"]["plate_left"] is None
                          else round(coords[f]["measured"]["plate_left"] - exp_left, 1),
                          "plate_top": None if coords[f]["measured"]["plate_top"] is None
                          else round(coords[f]["measured"]["plate_top"] - exp_top, 1)}
checks["M4-push-keyframes"] = {
    "desc": "推近过程中五个关键帧（板已完全出现后）的板件屏幕坐标：设计值由 B0 顶点经相机投影给出，实测值在成片帧上量板左缘与板上缘",
    "expect": "各帧 |Δ板左缘| ≤ 4px、|Δ板上缘| ≤ 4px",
    "actual": coords,
    "pass": all(coords[f]["delta"]["plate_left"] is not None and abs(coords[f]["delta"]["plate_left"]) <= 4
                and coords[f]["delta"]["plate_top"] is not None and abs(coords[f]["delta"]["plate_top"]) <= 4
                for f in KEYS),
}

# ---------- M5. 端部高亮：蓝 → 白过渡 ----------
# 变更说明（T06-CORR-01）：末帧自由边改为 B0 的直线段（x=1060、y=430–730），挠度 bow→0；
# 蓝边时间表由 126–136 起 / 138–149 退，改为 122–132 起 / 132–138 退，保证末 12 帧完全静止。
# 变更说明（第三轮补正）：原判据给 f126 设绝对像素区间「50–400」（expect 文字）而代码写 460，
# 两处数字都没有任务单依据，且隐含「f126 应明显少于满值」的假设——与源码 fade 使用
# Easing.bezier(0.16,1,0.3,1) 冲突：该曲线在 t=0.4 时已到 0.90，f126 本就接近满蓝。
# 现改为：用同一条 bezier 复算 edgeHi 理论值，并对像素数改用「相对 f132 满值的容差区间」，
# 另加 y 跨度覆盖判据。下限由 50 提到 0.75×满值（收紧），上限为容差而非设计目标。
EASE_P = (0.16, 1.0, 0.3, 1.0)  # = Easing.bezier(0.16, 1, 0.3, 1)


def _bez(t, p=EASE_P):
    x1, y1, x2, y2 = p
    def bx(s): return 3 * (1 - s) ** 2 * s * x1 + 3 * (1 - s) * s * s * x2 + s ** 3
    def by(s): return 3 * (1 - s) ** 2 * s * y1 + 3 * (1 - s) * s * s * y2 + s ** 3
    lo, hi = 0.0, 1.0
    for _ in range(64):
        mid = (lo + hi) / 2
        if bx(mid) < t:
            lo = mid
        else:
            hi = mid
    return by((lo + hi) / 2)


def edge_alpha(f):
    def fade(a, b):
        return _bez(min(max((f - a) / (b - a), 0.0), 1.0))
    return fade(122, 132) * (1 - fade(132, 138))


def arc_blue(f):
    _, s, px, pytop = cam(f)
    x0, x1 = int(px) - 14, int(px) + 14
    y0, y1 = int(pytop) - 8, int(pytop + 300 * s) + 8
    a = F(f)
    m = blue(a[y0:y1, x0:x1])
    b = bbox(m, x0, y0)
    return {"px": int(m.sum()), "bbox": b, "win": [x0, x1],
            "y_span": (b["bottom"] - b["y"]) if b else 0}


def arc_lum(f):
    _, s, px, pytop = cam(f)
    y = int(round(pytop + 150 * s))
    g = F(f).mean(axis=2)
    seg = g[y - 2:y + 3, int(px) - 3:int(px) + 4]
    return round(float(seg.max()), 1)


FRAMES5 = (120, 126, 132, 138, 144, 149)
blue_state = {f: arc_blue(f) for f in FRAMES5}
lum_state = {f: arc_lum(f) for f in FRAMES5}
FULL5 = blue_state[132]["px"] or 1
checks["M5-edge-blue-to-white"] = {
    "desc": "端部蓝边 122–132 沿 B0 自由边升起、132–138 退回白色描边；判据用同一条 EASE 复算的 edgeHi 理论值作参照，像素数按相对满值容差判定",
    "expect": "edgeHi(120)=0 → 蓝=0；edgeHi(126)=0.94（EASE 复算）→ f126 蓝 ∈ [0.75, 1.25]×f132；f132 蓝 ≥ 250 且 y 跨度 ≥ 0.9×300×缩放；f138/144/149 蓝=0；f149 中点亮度 ≥ 200",
    "actual": {"blue_px": {f: blue_state[f]["px"] for f in blue_state},
               "blue_y_span": {f: blue_state[f]["y_span"] for f in blue_state},
               "edge_mid_lum": lum_state,
               "edge_alpha_theory": {f: round(edge_alpha(f), 3) for f in FRAMES5},
               "full_blue_ref": FULL5,
               "xt132_span_need": round(0.9 * 300 * cam(132)[1], 1)},
    "pass": (blue_state[120]["px"] < 20
             and 0.75 * FULL5 <= blue_state[126]["px"] <= 1.25 * FULL5
             and blue_state[132]["px"] >= 250
             and blue_state[132]["y_span"] >= 0.9 * 300 * cam(132)[1]
             and blue_state[138]["px"] <= 20 and blue_state[144]["px"] <= 20
             and blue_state[149]["px"] <= 20 and lum_state[149] >= 200),
}

# ---------- M6. 上弦带与板：与 S05 同列结构一致 ----------
# 变更说明（T06-CORR-01）：上弦带由旧局部块改为 B0 的 CHORD_TOP（600–1060 / 332–438），
# 采样列由 x=600（旧块左缘）改为 x=700（带内、板左缘 704 之外）。
def hlines(a, y0=320, y1=460, x0=720, x1=745, ratio=0.60):
    rows = [y for y in range(y0, y1)
            if float((a[y, x0:x1].mean(axis=1) > (BGL + 70.0)).mean()) >= ratio]
    out, cur = [], []
    for y in rows:
        if cur and y - cur[-1] <= 1:
            cur.append(y)
        else:
            if cur:
                out.append(round(sum(cur) / len(cur), 1))
            cur = [y]
    if cur:
        out.append(round(sum(cur) / len(cur), 1))
    return out


s05 = load(ROOT / "test-evidence" / "t07" / "stills" / "f000.png")  # T07 已交付的 S05 首帧（对位基准）
ln04, ln05 = hlines(load(ST / "f149.png")), hlines(s05)
sp04 = col_spans(load(ST / "f149.png"), 700, 320, 460)
sp05 = col_spans(s05, 700, 320, 460)
checks["M6-chord-plate-gap"] = {
    "desc": "上弦带与节点板纵向搭接、无可见缝隙；该列结构与 S05 首帧完全一致",
    "expect": "横向亮线行集合与 S05 相同；x=700 列区段与 S05 相同",
    "actual": {"hlines_s04": ln04, "hlines_s05": ln05, "col_spans_s04": sp04, "col_spans_s05": sp05},
    "pass": ln04 == ln05 and sp04 == sp05 and len(ln04) >= 2,
}

# ---------- M7. 末段静止 ----------
def diff_ratio(a, b):
    dd = np.abs(a - b).max(axis=2) > 8
    return float(dd.sum()) / dd.size


dr = {f"{f}-{f+1}": round(diff_ratio(F(f), F(f + 1)), 6) for f in range(140, 149)}
checks["M7-tail-static"] = {
    "desc": "收尾静止：147→148、148→149 两帧完全无变化（面板淡入在 147 帧完成、蓝弧已退回白边）；146→147 为面板淡入的最后一步（0.93→1.00），如实记录、不计为抖动",
    "expect": "147-148 与 148-149 均为 0；142–145 各对为 0",
    "actual": {"diffs": dr, "panel_fade_last_step": dr["146-147"]},
    "pass": dr["147-148"] == 0 and dr["148-149"] == 0
            and all(dr[k] == 0 for k in ("142-143", "143-144", "144-145", "145-146")),
}

# ---------- M8. S04→S05 自由边逐点轮廓 ----------
# 变更说明（T06-CORR-01）：自由边改为 B0 直线段 y=430–730、x=1060，采样窗从旧板右缘
# （x 700–790）移到 1030–1075，纵段从 312–564 移到 440–726（避开板上缘 430）。
def edge_profile(a, y0=440, y1=726, step=4):
    prof = {}
    for y in range(y0, y1, step):
        row = a[y, 1030:1075].mean(axis=1) > (BGL + 70.0)
        xs = np.where(row)[0]
        if len(xs):
            prof[y] = int(xs.max() + 1030)
    return prof


p04, p05 = edge_profile(load(ST / "f149.png")), edge_profile(s05)
common = sorted(set(p04) & set(p05))
diffs = {y: p04[y] - p05[y] for y in common}
absmax = max(abs(v) for v in diffs.values())
mid_y = min(common, key=lambda y: abs(y - 580))
checks["M8-edge-profile"] = {
    "desc": "S04 末帧与 S05 首帧的自由边逐点轮廓比较（上端/中点/下端/全段），比整条边而不是两个端点",
    "expect": "上/中/下三点 dx ≤ 2px；全段最大偏差 ≤ 3px",
    "actual": {"sample_rows": len(common),
               "top": [common[0], p04[common[0]], p05[common[0]]],
               "mid": [mid_y, p04[mid_y], p05[mid_y]],
               "bottom": [common[-1], p04[common[-1]], p05[common[-1]]],
               "max_abs_dx": absmax, "mid_abs_dx": abs(diffs[mid_y])},
    "pass": (abs(diffs[common[0]]) <= 2 and abs(diffs[mid_y]) <= 2 and abs(diffs[common[-1]]) <= 2
             and absmax <= 3),
}

# ---------- M9. 板件形态与 S05 一致 ----------
# 变更说明（T06-CORR-01）：旧版按「墨迹 > BGL+45」计数，那是 GussetEnd 的亮描边填充；
# B0 板面是 C.panel（亮度 21.67），故改为统计「板填充像素」（|L−21.67| < 1.5），窗口取 B0 板内。
def plate_ink(a, y0=440, y1=780, x0=712, x1=1052):
    L = a[y0:y1, x0:x1].mean(axis=2)
    return int((np.abs(L - 21.67) < 1.5).sum())


i04, i05 = plate_ink(load(ST / "f149.png")), plate_ink(s05)
checks["M9-plate-morphology"] = {
    "desc": "S04 末帧与 S05 首帧的板件形态一致（同一组件、同一放置、同一挠度）",
    "expect": "板填充像素差 ≤ 2%",
    "actual": {"s04": i04, "s05": i05, "diff_pct": round(abs(i04 - i05) / max(i05, 1) * 100, 2)},
    "pass": abs(i04 - i05) / max(i05, 1) <= 0.02,
}

# ---------- M10. 铆钉：8 列 × 9 行、间距、半径（T06-CORR-01 重写） ----------
# 变更说明：旧版假设 S04 末帧是 GussetEnd 局部板（4 列×9 行、r=2.6），并用「列/行峰值」定位；
# 方案 C 之后末帧是 B0 整板，铆钉与 S05 同源（RV_COLS 480…704 × 32、RV_ROWS 320…576 × 32、r=3.2）。
# 新判据不再依赖峰值扫描，改为「按 B0 常量投影出 72 个期望钉位 → 在每个钉位邻域拟合圆环」，
# 同时得到实测中心与实测半径，可直接检验阵列是否增减、间距是否随缩放、半径是否随缩放。
def ring_fit(a, cx, cy, half=7):
    """在 (cx,cy) 邻域取圆环像素（比板面亮、比描边暗），返回实测中心、半径、像素数。"""
    y0, x0 = int(round(cy)) - half, int(round(cx)) - half
    p = a[y0:y0 + 2 * half + 1, x0:x0 + 2 * half + 1].mean(axis=2)
    m = (p > (BGL + 12)) & (p < (BGL + 62))
    ys, xs = np.where(m)
    if len(xs) < 10:
        return None
    mx, my = xs.mean(), ys.mean()
    r = float(np.sqrt((xs - mx) ** 2 + (ys - my) ** 2).mean())
    return (x0 + mx, y0 + my, r, int(len(xs)))


def grid_check(a, s, ax, ay):
    cols = [(480 + 32 * k, ax + (480 + 32 * k - 760) * s) for k in range(8)]
    rows = [(320 + 32 * k, ay + (320 + 32 * k - 280) * s) for k in range(9)]
    hits, dx, dy, rad = 0, [], [], []
    for _, ex in cols:
        for _, ey in rows:
            r = ring_fit(a, ex, ey)
            if r is None:
                continue
            hits += 1
            dx.append(abs(r[0] - ex))
            dy.append(abs(r[1] - ey))
            rad.append(r[2])
    return {
        "n_expected": 72, "n_found": hits,
        "max_dx": round(max(dx), 2) if dx else None,
        "max_dy": round(max(dy), 2) if dy else None,
        "radius_median": round(float(np.median(rad)), 3) if rad else None,
    }


_, s100, ax100, ay100 = cam(100)
_, s149, ax149, ay149 = cam(149)
g100 = grid_check(F(100), s100, ax100, ay100)
g149 = grid_check(load(ST / "f149.png"), s149, ax149, ay149)
exp_r100, exp_r149 = round(3.2 * s100, 3), round(3.2 * s149, 3)
checks["M10-rivets"] = {
    "desc": "铆钉阵列全片恒定 8 列×9 行（与 S05 同一组 B0 常量），钉位与半径只随相机缩放变化；按 72 个期望钉位逐个拟合圆环，同时给出实测圆心偏差与半径",
    "expect": "两帧 72/72 全检出；圆心偏差 ≤1.5px；半径中位数与 3.2×当前缩放 的偏差 ≤0.5px；f149 半径 > f100（缩放变大）",
    "actual": {"f100": {**g100, "design_radius_px": exp_r100},
               "f149": {**g149, "design_radius_px": exp_r149}},
    "pass": (g100["n_found"] == 72 and g149["n_found"] == 72
             and g100["max_dx"] is not None and g100["max_dx"] <= 1.5
             and g100["max_dy"] is not None and g100["max_dy"] <= 1.5
             and g149["max_dx"] is not None and g149["max_dx"] <= 1.5
             and g149["max_dy"] is not None and g149["max_dy"] <= 1.5
             and g100["radius_median"] is not None and abs(g100["radius_median"] - exp_r100) <= 0.5
             and g149["radius_median"] is not None and abs(g149["radius_median"] - exp_r149) <= 0.5
             and g149["radius_median"] > g100["radius_median"]),
}

# ---------- M11. 受压斜杆接入板件 ----------
# 变更说明（T06-CORR-01）：受压斜杆改为 B0 的 COMP_LEG 多边形（405,272)–(435,304)–(165,556)–(135,524)，
# 全程与板同源显示、不再「先出现再退出」；探针改到 B0 顶点：corner=A(420,292) 板内贴边、
# mid=(250,417) 落在斜杆上边界描边上。
def probe(a, x, y, half=7, thr=28):
    return int((a[y - half:y + half, x - half:x + half].mean(axis=2) > (BGL + thr)).sum())


state, pts = {}, {}
for f in (84, 96, 110, 128, 149):
    _, s, px, pytop = cam(f)
    corner = (int(round(px + (420 - 760) * s)), int(round(pytop + (292 - 280) * s)))
    mid = (int(round(px + (250 - 760) * s)), int(round(pytop + (417 - 280) * s)))
    pts[f] = {"corner": corner, "mid": mid}
    state[f] = {"corner": probe(F(f), *corner), "mid": probe(F(f), *mid)}
checks["M11-comp-leg"] = {
    "desc": "受压斜杆全程接入板件：板内贴边点与斜杆中段在 84–149 帧都有墨迹，任何一帧都不出现「悬空/断开/退出」",
    "expect": "f84/f96/f110/f128/f149 的 corner 与 mid 均 ≥ 3 个墨迹像素",
    "actual": {"probe_points": pts, "state": state},
    "pass": all(state[f]["corner"] >= 3 and state[f]["mid"] >= 3 for f in (84, 96, 110, 128, 149)),
}

# ---------- M12. L2→L3 锚点连续（纵向 + 横向） ----------
def l2_chord_y(a, x, expect):
    col = a[int(expect) - 8:int(expect) + 8, x].mean(axis=1)
    ys = np.where(col > BGL + 70)[0]
    return int(int(expect) - 8 + ys.min()) if len(ys) else None


def l2_chord_left_x(a, f):
    """L2 上弦杆左端点的屏幕 x：该点在源码中为 x0-8，位移后 = Px-508，
    是 L2 自身横向位置的独立像素证据（Truss 组件不画竖杆，故不用竖杆测）"""
    _, s, px, pytop = cam(f)
    expect = px - 508
    band = a[int(pytop) - 1:int(pytop) + 2, int(expect) - 14:int(expect) + 14].mean(axis=2)
    cols = band.mean(axis=0)
    xs = np.where(cols > BGL + 55)[0]
    return int(int(expect) - 14 + xs.min()) if len(xs) else None


def free_edge_top_x(a, f):
    """自由边上端点（板右上角）的屏幕 x：在该点行内找最右的连续亮像素（弧从这里起）"""
    _, s, px, pytop = cam(f)
    row = a[int(pytop) + 2, int(px) - 10:int(px) + 24].mean(axis=1) > (BGL + 70)
    xs = np.where(row)[0]
    return int(int(px) - 10 + xs.min()) if len(xs) else None


anch = {}
for f in (96, 110, 114):  # L2 从 118 帧起淡出，横向锚点测到 114 帧为止
    _, s, px, pytop = cam(f)
    left = px - (EDGE_X - 74) * s
    a = F(f)
    meas_plate = plate_top(a, pytop, int(px - 40 * s))
    meas_l2 = l2_chord_y(a, int(left) - 40, pytop)
    vx = l2_chord_left_x(a, f)
    ex = free_edge_top_x(a, f)
    anch[f] = {"design_anchor": [round(px, 1), round(pytop, 1)],
               "plate_top": meas_plate, "l2_chord_top": meas_l2,
               "l2_chord_left_x": vx, "l2_chord_left_design": round(px - 508, 1),
               "edge_top_x": ex,
               "d_plate": None if meas_plate is None else meas_plate - round(pytop),
               "d_l2": None if meas_l2 is None else meas_l2 - round(pytop),
               "plate_minus_l2": None if (meas_plate is None or meas_l2 is None) else meas_plate - meas_l2,
               "d_chord_left_x": None if vx is None else round(vx - (px - 508), 1),
               "d_edge_x": None if ex is None else round(ex - px, 1)}
checks["M12-anchor-continuity"] = {
    "desc": "推进过程中 L2 桁架与 L3 板件的锚点连续，纵向与横向各测一遍。纵向：板上缘跟随相机锚点 y，且板左侧 40px 处的 L2 上弦可见边与板上缘保持恒定相对位置（L2 上弦杆有杆件厚度，比较相对关系是否恒定而非绝对相等）。横向：在板上端点行测自由边起点的像素 x（应 = Px），在 L2 上弦行测上弦杆左端点的像素 x（应 = Px−508），两者分别独立验证 L2 与 L3 的横向位置",
    "expect": "各帧 |板上缘 − 锚点 y| ≤ 4、|板上缘 − L2 上弦| 三帧极差 ≤ 1px；|自由边端点 x − Px| ≤ 3px、|L2 上弦左端 x − (Px−508)| ≤ 3px",
    "actual": anch,
    "pass": all(v["d_plate"] is not None and abs(v["d_plate"]) <= 4 for v in anch.values())
            and (max(v["plate_minus_l2"] for v in anch.values())
                 - min(v["plate_minus_l2"] for v in anch.values())) <= 1
            and all(v["d_chord_left_x"] is not None and abs(v["d_chord_left_x"]) <= 3 for v in anch.values())
            and all(v["d_edge_x"] is not None and abs(v["d_edge_x"]) <= 3 for v in anch.values()),
}

# ---------- M13. 推近方向单调 ----------
# 变更说明（T06-CORR-01）：相机终点由 (720,306) 改为 (1060,430)，板随节点整体向右推进，
# 板左缘因此单调右移（旧版是左移）；判据方向随之取反，强度不变。
chain = [coords[f]["design"]["plate_left"] for f in KEYS]
checks["M13-push-monotonic"] = {
    "desc": "推近过程中板左缘单调右移（跟随锚点、不回头），倍率单调增大；到达 S05 取景后保持不变",
    "expect": "前四帧严格递增，最后两帧相等；scale 到 1.00 后恒定",
    "actual": {"plate_left_design": chain, "scale_design": [coords[f]["design"]["scale"] for f in KEYS]},
    "pass": all(chain[i] < chain[i + 1] for i in range(len(chain) - 2))
            and chain[-1] == chain[-2] and coords[149]["design"]["scale"] == 1.0,
}

# ---------- M14. Gusset 默认行为回归（S05 首帧逐像素） ----------
before = load(aux("_s05_before_gusset.png"))
after = load(aux("_s05_f000.png"))
dd = np.abs(before - after)
checks["M14-gusset-default-regression"] = {
    "desc": "GussetEnd 新增可选铆钉参数后，S05 首帧（不传任何新参数）与改动前渲染逐像素一致 → 默认行为未变",
    "expect": "maxdiff = 0 且 差异像素数 = 0",
    "actual": {"maxdiff": int(dd.max()), "diff_pixels": int((dd.max(axis=2) > 0).sum()),
               "total_pixels": int(dd.shape[0] * dd.shape[1])},
    "pass": int(dd.max()) == 0,
}

out = {
    "scene": "S04 / 04-node",
    "script": "test-evidence/t06/t06_motion.py",
    "checks": checks,
}
for _c in checks.values():
    _c["pass"] = bool(_c["pass"])
out["all_pass"] = all(c["pass"] for c in checks.values())
out["pass_count"] = sum(1 for c in checks.values() if c["pass"])
out["total"] = len(checks)
OUTNAME = "t06_motion_output_corr"  # 恒定加后缀：不覆盖 T06 V1.x 的历史输出
(EV / f"{OUTNAME}.json").write_text(json.dumps(out, ensure_ascii=False, indent=2, default=str), encoding="utf-8")

md = ["# T06 · S04 动态与交接检查（逐帧像素实测）", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False, default=str)}`", ""]
(EV / f"{OUTNAME}.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])


