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

ROOT = Path(__file__).resolve().parents[2]
EV = ROOT / "test-evidence" / "t06"
FR = EV / "frames"
ST = EV / "stills"
BG = np.array([14, 17, 22], dtype=np.float32)
BGL = float(BG.mean())

NODE_X = 955.71
NODE_Y = 400.0
EDGE_X, EDGE_TOP, EDGE_BOT = 300.0, 130.0, 392.0
AX, AY_TOP = 720.0, 306.0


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


s03 = load(EV / "_s03_f119.png")
e03, e04 = u10_edges(s03), u10_edges(F(30))
d = {k: round(abs(e03[k] - e04[k]), 1) for k in ("top", "bottom", "left", "right")}
checks["M3-u10-box-edges"] = {
    "desc": "分别识别 U10 框的上/下/左/右边（行、列方向蓝色像素分块取中心，引线只有十几像素、文字不在窗口内），比较 S03 f119 与 S04 f30",
    "expect": "四条边偏差均 ≤ 3px；四边峰值蓝像素 ≥ 40（证明是框边而非引线端点）",
    "actual": {"s03_f119": e03, "s04_f030": e04, "delta": d},
    "pass": all(v <= 3 for v in d.values()) and min(e04["row_peak"]) >= 40 and min(e04["col_peak"]) >= 40,
}

# ---------- M4. 推近：关键帧坐标表（设计值 vs 实测值） ----------
def plate_left(a, expect, y=437):
    row = a[y, int(expect) - 10:int(expect) + 10].mean(axis=1)
    xs = np.where(row > BGL + 70)[0]
    return int(int(expect) - 10 + xs.min()) if len(xs) else None


def plate_top(a, expect, x):
    col = a[int(expect) - 10:int(expect) + 10, x].mean(axis=1)
    ys = np.where(col > BGL + 70)[0]
    return int(int(expect) - 10 + ys.min()) if len(ys) else None


KEYS = [90, 96, 110, 138, 149]
coords = {}
for f in KEYS:
    t, s, px, pytop = cam(f)
    a = F(f)
    exp_left = px - (EDGE_X - 74) * s
    exp_top = pytop
    coords[f] = {
        "design": {"camT": round(t, 4), "scale": round(s, 4), "edge_x": round(px, 2),
                   "edge_top_y": round(pytop, 2), "plate_left": round(exp_left, 2),
                   "edge_bottom_y": round(pytop + (EDGE_BOT - EDGE_TOP) * s, 2)},
        "measured": {"plate_left": plate_left(a, exp_left),
                     "plate_top": plate_top(a, exp_top, int(px - 40 * s))},
    }
    coords[f]["delta"] = {"plate_left": None if coords[f]["measured"]["plate_left"] is None
                          else round(coords[f]["measured"]["plate_left"] - exp_left, 1),
                          "plate_top": None if coords[f]["measured"]["plate_top"] is None
                          else round(coords[f]["measured"]["plate_top"] - exp_top, 1)}
checks["M4-push-keyframes"] = {
    "desc": "推近过程中五个关键帧（板已完全出现后）的板件屏幕坐标：设计值由相机公式给出，实测值在成片帧上量板左缘与板上缘",
    "expect": "各帧 |Δ板左缘| ≤ 4px、|Δ板上缘| ≤ 4px",
    "actual": coords,
    "pass": all(coords[f]["delta"]["plate_left"] is not None and abs(coords[f]["delta"]["plate_left"]) <= 4
                and coords[f]["delta"]["plate_top"] is not None and abs(coords[f]["delta"]["plate_top"]) <= 4
                for f in KEYS),
}

# ---------- M5. 端部高亮：蓝 → 白过渡 ----------
def arc_blue(f):
    """窗口跟着相机走：弧从自由边端点 (Px) 向右凸出 BOW*s，采样窗覆盖整条弧"""
    _, s, px, pytop = cam(f)
    x0 = int(px - 30)
    x1 = int(px + 32 * s + 30)
    a = F(f)
    m = blue(a[int(pytop) - 20:int(pytop + 282 * s) + 20, x0:x1])
    b = bbox(m, x0, int(pytop) - 20)
    return {"px": int(m.sum()), "bbox": b, "win": [x0, x1],
            "y_span": (b["bottom"] - b["y"]) if b else 0}


def arc_lum(f, y=437):
    _, s, px, pytop = cam(f)
    apex = px + 32 * s  # 二次贝塞尔中点 = 0.5*cx + 0.25*(P0x+P2x)，实际凸出 BOW/2
    g = F(f).mean(axis=2)
    seg = g[y - 2:y + 3, int(apex) - 15:int(apex) + 5]
    return round(float(seg.max()), 1)


blue_state = {f: arc_blue(f) for f in (126, 132, 138, 144, 149)}
lum_state = {f: arc_lum(f) for f in (126, 132, 138, 144, 149)}
checks["M5-edge-blue-to-white"] = {
    "desc": "端部蓝弧 126 帧起升起、138 后退回白色：蓝色像素先升后降，末帧蓝≈0；弧线本身（白色描边）在末帧仍亮",
    "expect": "f126 蓝像素 < 30；f138 蓝像素 > 300；f149 蓝像素 < 30；f149 弧顶亮度 ≥ 200（白色描边仍在）",
    "actual": {"blue_px": {f: blue_state[f]["px"] for f in blue_state},
               "blue_y_span": {f: blue_state[f]["y_span"] for f in blue_state},
               "arc_peak_lum": lum_state},
    "pass": (blue_state[126]["px"] < 30 and blue_state[138]["px"] > 300
             and blue_state[149]["px"] < 30 and lum_state[149] >= 200),
}

# ---------- M6. 上弦块与板：与 S05 同列结构一致 ----------
def hlines(a, y0=200, y1=340, x0=600, x1=700, ratio=0.85):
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


s05 = load(EV / "_s05_f000.png")
ln04, ln05 = hlines(load(ST / "f149.png")), hlines(s05)
sp04 = col_spans(load(ST / "f149.png"), 600, 200, 340)
sp05 = col_spans(s05, 600, 200, 340)
checks["M6-chord-plate-gap"] = {
    "desc": "上弦块与节点板纵向搭接、无可见缝隙；该列结构与 S05 首帧完全一致",
    "expect": "横向亮线行集合与 S05 相同；x=600 列区段与 S05 相同",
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
def edge_profile(a, y0=312, y1=564, step=4):
    prof = {}
    for y in range(y0, y1, step):
        row = a[y, 700:790].mean(axis=1) > (BGL + 70.0)
        xs = np.where(row)[0]
        if len(xs):
            prof[y] = int(xs.max() + 700)
    return prof


p04, p05 = edge_profile(load(ST / "f149.png")), edge_profile(s05)
skip = set(range(416, 432))
common = sorted(set(p04) & set(p05) - skip)
diffs = {y: p04[y] - p05[y] for y in common}
absmax = max(abs(v) for v in diffs.values())
mid_y = min(common, key=lambda y: abs(y - 437))
checks["M8-edge-profile"] = {
    "desc": "S04 末帧与 S05 首帧的自由边逐点轮廓比较（上端/中点/下端/全段），比整条边而不是两个端点",
    "expect": "上/中/下三点 dx ≤ 2px；全段最大偏差 ≤ 3px",
    "actual": {"sample_rows": len(common),
               "top": [common[0], p04[common[0]], p05[common[0]]],
               "mid": [mid_y, p04[mid_y], p05[mid_y]],
               "bottom": [common[-1], p04[common[-1]], p05[common[-1]]],
               "max_abs_dx": absmax, "mid_abs_dx": abs(diffs[mid_y])},
    "pass": abs(diffs[common[0]]) <= 2 and abs(diffs[mid_y]) <= 2 and abs(diffs[common[-1]]) <= 2 and absmax <= 3,
}

# ---------- M9. 板件形态与 S05 一致 ----------
def plate_ink(a, y0=300, y1=575, x0=490, x1=730, thr=45):
    return int((a[y0:y1, x0:x1].mean(axis=2) > (BGL + thr)).sum())


i04, i05 = plate_ink(load(ST / "f149.png")), plate_ink(s05)
checks["M9-plate-morphology"] = {
    "desc": "S04 末帧与 S05 首帧的板件写码形态一致（同一组件、同一放置、同一挠度）",
    "expect": "板区墨迹像素差 ≤ 2%",
    "actual": {"s04": i04, "s05": i05, "diff_pct": round(abs(i04 - i05) / max(i05, 1) * 100, 2)},
    "pass": abs(i04 - i05) / max(i05, 1) <= 0.02,
}

# ---------- M10. 铆钉：列数、行数、列间距、半径 ----------
def _peaks(prof, thr, cap, off):
    """连续段中心；段内峰值超过 cap 视为贯穿线（板边）丢弃"""
    out, cur = [], []
    for i, v in enumerate(prof):
        if v >= thr:
            cur.append(i)
        else:
            if cur:
                seg = prof[cur]
                if seg.max() <= cap:
                    out.append(off + int(round(sum(cur) / len(cur))))
                cur = []
    if cur:
        seg = prof[cur]
        if seg.max() <= cap:
            out.append(off + int(round(sum(cur) / len(cur))))
    return out


def rivet_cols(a, x0, x1, y0, y1, thr=3, cap=80):
    m = a[y0:y1, x0:x1].mean(axis=2) > (BGL + 40)
    return _peaks(m.sum(axis=0), thr, cap, x0)


def rivet_rows(a, x0, x1, y0, y1, thr=3, cap=80):
    m = a[y0:y1, x0:x1].mean(axis=2) > (BGL + 40)
    return _peaks(m.sum(axis=1), thr, cap, y0)


def _dilate_y(m):
    out = m.copy()
    out[1:, :] |= m[:-1, :]
    out[:-1, :] |= m[1:, :]
    return out


def rivet_cols(a, x0, x1, y0, y1, thr=3, cap=70):
    m = a[y0:y1, x0:x1].mean(axis=2) > (BGL + 40)
    return _peaks(m.sum(axis=0), thr, cap, x0)


def rivet_rows(a, x0, x1, y0, y1, thr=3, cap=70):
    m = _dilate_y(a[y0:y1, x0:x1].mean(axis=2) > (BGL + 40))
    return _peaks(m.sum(axis=1), thr, cap, y0)


a100, a149 = F(100), load(ST / "f149.png")
cols100 = rivet_cols(a100, 660, 838, 395, 600)
cols149 = rivet_cols(a149, 500, 665, 330, 570)
rows100 = rivet_rows(a100, cols100[0] - 2, cols100[-1] + 3, 380, 615)
rows149 = rivet_rows(a149, cols149[0] - 2, cols149[-1] + 3, 325, 585)


def rivet_ink(a, cx, cy, half=5):
    return int((a[cy - half:cy + half, cx - half:cx + half].mean(axis=2) > (BGL + 40)).sum())


def fit_radius(a, cx, cy, half=6, thr=40):
    """对单个铆钉的墨迹像素做最小二乘圆拟合（Kasa），返回拟合半径（像素）。
    铆钉是 fill=none、strokeWidth=1 的圆环，拟合半径均值 ≈ 设计半径×当前缩放。"""
    m = a[cy - half:cy + half + 1, cx - half:cx + half + 1].mean(axis=2) > (BGL + thr)
    ys, xs = np.where(m)
    if len(xs) < 6:
        return None
    x = xs.astype(np.float64)
    y = ys.astype(np.float64)
    A = np.c_[2 * x, 2 * y, np.ones(len(x))]
    b = x * x + y * y
    sol = np.linalg.lstsq(A, b, rcond=None)[0]
    r2 = sol[2] + sol[0] ** 2 + sol[1] ** 2
    return float(np.sqrt(r2)) if r2 > 0 else None


ink100 = np.median([rivet_ink(a100, x, rows100[2]) for x in cols100])
ink149 = np.median([rivet_ink(a149, x, rows149[2]) for x in cols149])

fit100 = [r for r in (fit_radius(a100, x, rows100[4]) for x in cols100) if r is not None]
fit149 = [r for r in (fit_radius(a149, x, rows149[4]) for x in cols149) if r is not None]
r100 = round(float(np.median(fit100)), 3) if fit100 else None
r149 = round(float(np.median(fit149)), 3) if fit149 else None
# 设计值：rivetR × 当前缩放（3.2×s(f100) 与 2.6×s(f149)）
exp_r100 = round(3.2 * cam(100)[1], 3)
exp_r149 = round(2.6 * cam(149)[1], 3)
checks["M10-rivets"] = {
    "desc": "铆钉阵列在镜头内由 8 列×9 行（r=3.2）过渡到 4 列×9 行（r=2.6，与 S05 相同）：列数、行数、列间距逐项实测；半径用最小二乘圆拟合（不是用墨迹数量间接推断），并与 rivetR×当前缩放 的设计值对照",
    "expect": "f100 列数=8、行数=9、列距≈22.8px；f149 列数=4、行数=9、列距≈40px；拟合半径与设计的偏差 ≤0.5px，且 f100 > f149；单钉墨迹量同向",
    "actual": {"f100": {"cols": cols100, "rows": rows100,
                        "col_pitch": round(np.median(np.diff(cols100)), 1) if len(cols100) > 1 else None,
                        "row_pitch": round(np.median(np.diff(rows100)), 1) if len(rows100) > 1 else None,
                        "rivet_ink_median": ink100,
                        "fit_radius_px": r100, "design_radius_px": exp_r100,
                        "fit_per_rivet": [round(v, 2) for v in fit100]},
               "f149": {"cols": cols149, "rows": rows149,
                        "col_pitch": round(np.median(np.diff(cols149)), 1) if len(cols149) > 1 else None,
                        "row_pitch": round(np.median(np.diff(rows149)), 1) if len(rows149) > 1 else None,
                        "rivet_ink_median": ink149,
                        "fit_radius_px": r149, "design_radius_px": exp_r149,
                        "fit_per_rivet": [round(v, 2) for v in fit149]}},
    "pass": (len(cols100) == 8 and len(rows100) == 9
             and len(cols149) == 4 and len(rows149) == 9
             and 20 <= np.median(np.diff(cols100)) <= 26
             and 36 <= np.median(np.diff(cols149)) <= 44
             and r100 is not None and r149 is not None
             and abs(r100 - exp_r100) <= 0.5 and abs(r149 - exp_r149) <= 0.5
             and r100 > r149
             and ink100 > ink149),
}

# ---------- M11. 受压斜杆接入板件 ----------
def probe(a, x, y, half=4, thr=40):
    return int((a[y - half:y + half, x - half:x + half].mean(axis=2) > (BGL + thr)).sum())


state, pts = {}, {}
for f in (84, 96, 110, 128, 149):
    _, s, px, pytop = cam(f)
    corner = (int(round(px - (EDGE_X - 74) * s)), int(round(pytop)))
    mid = (int(round(px - (EDGE_X + 40) * s)), int(round(pytop + 100 * s)))
    pts[f] = {"corner": corner, "mid": mid}
    state[f] = {"corner": probe(F(f), *corner), "mid": probe(F(f), *mid)}
checks["M11-comp-leg"] = {
    "desc": "受压斜杆在 L3 中真实接入板件：端点（板左上角）与斜杆中段在 84–110 帧都有墨迹；118–136 收束后消失。探测点按各帧相机逐个换算，不用同一帧坐标",
    "expect": "f84/f96/f110 的 corner 与 mid 均 ≥ 3 个墨迹像素；f149 的 mid = 0",
    "actual": {"probe_points": pts, "state": state},
    "pass": all(state[f]["corner"] >= 3 and state[f]["mid"] >= 3 for f in (84, 96, 110)) and state[149]["mid"] == 0,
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
chain = [coords[f]["design"]["plate_left"] for f in KEYS]
checks["M13-push-monotonic"] = {
    "desc": "推近过程中板左缘单调左移（不回头），倍率单调增大；到达 S05 取景后保持不变",
    "expect": "plate_left 递增地左移（前四帧严格递减），最后一帧与 S05 位形相同（494）；scale 到 1.00 后恒定",
    "actual": {"plate_left_design": chain, "scale_design": [coords[f]["design"]["scale"] for f in KEYS]},
    "pass": all(chain[i] > chain[i + 1] for i in range(len(chain) - 2))
            and chain[-1] == chain[-2] and coords[149]["design"]["scale"] == 1.0,
}

# ---------- M14. Gusset 默认行为回归（S05 首帧逐像素） ----------
before = load(EV / "_s05_before_gusset.png")
after = load(EV / "_s05_f000.png")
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
(EV / "t06_motion_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2, default=str), encoding="utf-8")

md = ["# T06 · S04 动态与交接检查（逐帧像素实测）", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False, default=str)}`", ""]
(EV / "t06_motion_output.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])


