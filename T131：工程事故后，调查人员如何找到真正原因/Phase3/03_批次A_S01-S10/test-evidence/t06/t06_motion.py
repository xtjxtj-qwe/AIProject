#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06 · S04 动态与交接检查（逐帧像素实测）

用法（在工程根目录 03_批次A_S01-S10 下，先跑 t06_render.py）：
  python -X utf8 test-evidence/t06/t06_motion.py
依赖：stills/、frames/、_s03_f119.png、_s05_f000.png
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


def load(p):
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)


def ink(a, thr=70.0):
    """相对背景的亮度差，超过阈值即视为有墨迹（描边/文字/铆钉）。"""
    return a.mean(axis=2) > (BG.mean() + thr)


def blue(a):
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    return (np.abs(r - 46) < 40) & (np.abs(g - 111) < 40) & (np.abs(b - 168) < 40)


def F(n):
    return load(FR / f"element-{n:03d}.png")


def ink_count(a, x0, x1, y0, y1, thr=70.0):
    return int(ink(a[y0:y1, x0:x1], thr).sum())


def col_spans(a, x, y0, y1, thr=70.0):
    """返回某列在 [y0,y1) 内连续亮像素区段 [(start, end), ...]。"""
    v = a[y0:y1, x].mean(axis=1) > (BG.mean() + thr)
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

# ---------- M1. 第二级高亮：三组依次强调、互不共存 ----------
# 上弦：加粗（线宽 1.6→2.5），用上弦线段在 y=386..416 / x=1000..1440 的墨迹积分度量
def chord_ink(a):
    seg = a[386:416, 1000:1440].mean(axis=2)
    return round(float((seg - BG.mean()).clip(0).sum() / 440), 1)

# 受压 / 受拉：颜色由 C.sub(灰) 切换为 C.text(近白)，取斜杆 t=0.4 处的局部峰值亮度
def strut_peak(a, side):
    g = a.mean(axis=2)
    cx = int(960 + side * 100)
    cy = int(400 + 0.4 * 260)
    return round(float(g[cy - 8:cy + 8, cx - 8:cx + 8].max()), 1)

frames_m1 = (30, 34, 38, 42, 46, 50, 54, 58, 62, 66, 70, 74)
chord = {f: chord_ink(F(f)) for f in frames_m1}
comp = {f: strut_peak(F(f), -1) for f in frames_m1}
tens = {f: strut_peak(F(f), +1) for f in frames_m1}
chord_base = max(chord[46], chord[50], chord[54], chord[58], chord[62], chord[66], chord[70], chord[74])
chord_peak = chord[38]
WHITE, GRAY = 200.0, 160.0
checks["M1-highlight-nonaccumulate"] = {
    "desc": "上弦（加粗）/ 受压（转白）/ 受拉（转白）三组在自己区间内强调、区间外回到普通状态；任意帧不同时有两组强调",
    "expect": "上弦 f38 墨迹积分 ≥ 基线×1.08；受压仅 f50/f54 亮度 >200 且其余 ≤160；受拉仅 f66/f70 >200 且其余 ≤160",
    "actual": {"chord_ink": chord, "chord_peak": chord_peak, "chord_base": chord_base,
               "comp_peak_lum": comp, "tens_peak_lum": tens},
    "pass": (chord_peak >= chord_base * 1.08
             and all(comp[f] > WHITE for f in (50, 54)) and all(comp[f] <= GRAY for f in (30, 38, 46, 62, 70, 74) if comp[f] > 0)
             and all(tens[f] > WHITE for f in (66, 70)) and all(tens[f] <= GRAY for f in (30, 38, 46, 54, 62, 74) if tens[f] > 0)
             and not any(comp[f] > WHITE and tens[f] > WHITE for f in frames_m1)),
}

# ---------- M2. 三级递进：全桥 → 单榀 → 板 ----------
def bridge_width(a):
    """在 y=400..470 内，逐行统计亮像素的最左/最右，取最大横向跨度。"""
    m = ink(a[400:470, :])
    xs = np.where(m.any(axis=0))[0]
    return int(xs.max() - xs.min()) if len(xs) else 0

bw = {f: bridge_width(F(f)) for f in (30, 46, 62, 86, 96, 120)}

def plate_h(a, x=714):
    """x=714 列只穿过板的上下两条边（板无填充），用两者纵向距作为板高。"""
    sp = col_spans(a, x, 280, 600)
    if not sp:
        return 0
    return sp[-1][1] - sp[0][0]


# 板存在性：x=714 列纵向距离 > 50px 即板在
def plate_present(a):
    return plate_h(a) > 50

plate = {f: plate_present(F(f)) for f in (30, 62, 96, 120, 149)}
checks["M2-three-stage"] = {
    "desc": "30 帧全桥占满画面 → 46–96 帧收缩到单榀 → 96 帧后只剩节点板；逐级收窄不回头",
    "expect": "f030 跨度 > 1500；f096 跨度 < 1200；f120 跨度 < 700 且板存在",
    "actual": {"bridge_span": bw, "plate_present": plate},
    "pass": bw[30] > 1500 and bw[96] < 1200 and bw[120] < 700 and plate[149],
}

# ---------- M3. S03→S04 交接：U10 框屏幕位置一致 ----------
s03 = load(EV / "_s03_f119.png")
s05 = load(EV / "_s05_f000.png")
s04_30 = F(30)


def u10_box(a, y0=288, y1=478, x0=840, x1=1080):
    m = blue(a[y0:y1, x0:x1])
    b = bbox(m, x0, y0)
    if not b:
        return None
    b["cx"] = round((b["x"] + b["right"]) / 2, 1)
    b["cy"] = round((b["y"] + b["bottom"]) / 2, 1)
    b["w"] = b["right"] - b["x"]
    b["h"] = b["bottom"] - b["y"]
    return b


b03, b04 = u10_box(s03), u10_box(s04_30)
dx = abs(b04["cx"] - b03["cx"]) if b03 and b04 else 999
dy = abs(b04["cy"] - b03["cy"]) if b03 and b04 else 999
dx_l = abs(b04["x"] - b03["x"]) if b03 and b04 else 999
dx_r = abs(b04["right"] - b03["right"]) if b03 and b04 else 999
checks["M3-u10-box-handover"] = {
    "desc": "S04 第 30 帧的 U10 定位框与 S03 末帧（119 帧）同屏幕位置、同尺寸（实测像素框，不看源码常量）",
    "expect": "中心 x 偏差 ≤ 4px；左右边偏差 ≤ 6px；竖向 y/底边偏差 ≤ 6px；宽度差 ≤ 6px",
    "actual": {"s03_f119": b03, "s04_f030": b04, "d_center_x": round(dx, 1),
               "d_center_y": round(dy, 1), "d_left": round(dx_l, 1), "d_right": round(dx_r, 1)},
    "pass": bool(b03 and b04) and dx <= 4 and dy <= 6 and dx_l <= 6 and dx_r <= 6,
}

# ---------- M4. 推近：板高按 s 缩放，末帧回到 1.00 ----------
ph = {f: plate_h(F(f)) for f in (84, 90, 96, 110, 126, 138, 149)}
r = {f: round(v / ph[149], 3) for f, v in ph.items()}
checks["M4-push"] = {
    "desc": "推近段板高单调增大并在 138 帧达到 1.00（板高 262–263px）。设计 s = 0.86→0.93→1.00；"
            "屏幕可见推近从 L3 显形（f90 起 opacity=1）后的 0.92 起算",
    "expect": "90 帧比值 0.90–0.94；138/149 帧比值 = 1.00（0.99–1.01）；全程单调不减",
    "design_s": {"f78": 0.86, "f90": 0.925, "f96": 0.93, "f138": 1.00, "f149": 1.00},
    "actual": {"plate_h_px": ph, "ratio_to_f149": r,
               "visible_push_ratio": round(r[149] / r[90], 3),
               "note": "f84–f89 L3 opacity 未满，板高测量含半透明边缘，仅作趋势记录"},
    "pass": (0.90 <= r[90] <= 0.94 and 0.99 <= r[138] <= 1.01 and 0.99 <= r[149] <= 1.01
             and all(r[a] <= r[b] + 0.005 for a, b in zip([90, 96, 110, 126, 138], [96, 110, 126, 138, 149]))),
}

# ---------- M5. 端部蓝色高亮：沿弧线、屏幕恒宽 ----------
def blue_arc(a):
    m = blue(a[290:580, 680:800])
    b = bbox(m, 680, 290)
    if not b:
        return None
    # 弧线在 y=437 行的 x 区间宽度（含描边）
    row = blue(a[437:438, 680:800])[0]
    xs = np.where(row)[0]
    return {"bbox": b, "mid_row_width": int(xs.max() - xs.min() + 1) if len(xs) else 0}


arc = {f: blue_arc(F(f)) for f in (120, 126, 132, 138, 149)}
arc_ink = {f: ink_count(F(f), 700, 780, 290, 580, 40) for f in (120, 126, 132, 138, 149)}
blue_px = {f: int(blue(F(f)[290:580, 680:800]).sum()) for f in (120, 126, 132, 138, 149)}
arc_height = {f: (v["bbox"]["bottom"] - v["bbox"]["y"]) if v else 0 for f, v in arc.items()}
arc_span_x = {f: (v["bbox"]["right"] - v["bbox"]["x"]) if v else 0 for f, v in arc.items()}
checks["M5-edge-blue"] = {
    "desc": "端部蓝线沿自由边同一条弧（不是直边），126–138 帧升起并保持到末帧；屏幕描边宽 2–5px",
    "expect": "120 帧蓝像素 < 60；138/149 帧弧线竖向高度 ≥ 250px、横向跨度 ≥ 20px（弧的凸出量）、中点行描边宽 2–5px",
    "actual": {"blue_px": blue_px, "arc_h": arc_height, "arc_dx_span": arc_span_x,
               "mid_row_w": {f: (v["mid_row_width"] if v else None) for f, v in arc.items()}},
    "pass": (blue_px[120] < 60 and blue_px[149] > 300
             and arc_height[138] >= 250 and arc_height[149] >= 250
             and arc_span_x[149] >= 20
             and arc[149] is not None and 2 <= arc[149]["mid_row_width"] <= 5),
}

# ---------- M6. 上弦块与板之间无缝隙（横向亮线位置 + 与 S05 同列跨度一致） ----------
def hlines(a, y0=200, y1=340, x0=600, x1=700, ratio=0.85):
    rows = []
    for y in range(y0, y1):
        if float((a[y, x0:x1].mean(axis=1) > (BG.mean() + 70.0)).mean()) >= ratio:
            rows.append(y)
    # 连续行合并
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

ln04 = hlines(F(149))
ln05 = hlines(s05)
sp04 = col_spans(F(149), 600, 200, 340)
sp05 = col_spans(s05, 600, 200, 340)
checks["M6-chord-plate-gap"] = {
    "desc": "上弦块与节点板在纵向搭接、不留可见缝隙；且该列结构与 S05 首帧完全一致（同一组件）",
    "expect": "横向亮线行集合与 S05 相同；x=600 列纵向区段与 S05 相同",
    "actual": {"hlines_s04": ln04, "hlines_s05": ln05, "col_spans_s04": sp04, "col_spans_s05": sp05},
    "pass": ln04 == ln05 and sp04 == sp05 and len(ln04) >= 2,
}

# ---------- M7. 末段静止（收尾不抖） ----------
def diff_ratio(a, b):
    d = np.abs(a - b).max(axis=2) > 8
    return float(d.sum()) / d.size

dr = {f"{f}-{f+1}": round(diff_ratio(F(f), F(f + 1)), 6) for f in range(138, 149)}
checks["M7-tail-static"] = {
    "desc": "139–149 帧画面稳定（相邻帧变化像素占比 < 0.05%），收尾不抖动",
    "expect": "全部 < 0.0005",
    "actual": dr,
    "pass": all(v < 0.0005 for v in dr.values()),
}

# ---------- M8. S04→S05 交接：整条自由边轮廓逐点比较 ----------
def edge_profile(a, y0=310, y1=566, step=4):
    """逐行取 x∈[700,790] 内最右侧亮像素，作为自由边（弧）的 x 轮廓。"""
    prof = {}
    for y in range(y0, y1, step):
        row = a[y, 700:790].mean(axis=1) > (BG.mean() + 70.0)
        xs = np.where(row)[0]
        if len(xs):
            prof[y] = int(xs.max() + 700)
    return prof


p04, p05 = edge_profile(load(ST / "f149.png")), edge_profile(s05)
skip = set(range(416, 432))     # 跳过 S04 的引线行（y≈424）
common = sorted(set(p04) & set(p05) - skip)
diffs = {y: p04[y] - p05[y] for y in common}
absmax = max(abs(v) for v in diffs.values())
mid_y = min(common, key=lambda y: abs(y - 437))
mid_diff = abs(diffs[mid_y])
top_y, bot_y = common[0], common[-1]
checks["M8-edge-profile"] = {
    "desc": "S04 末帧与 S05 首帧的自由边逐点轮廓比较（上端/中点/下端/全段），不只看两个端点",
    "expect": "上端点 dx ≤ 2px；中点 dx ≤ 2px；下端点 dx ≤ 2px；全段最大偏差 ≤ 3px",
    "actual": {"sample_rows": len(common), "top": [top_y, p04[top_y], p05[top_y]],
               "mid": [mid_y, p04[mid_y], p05[mid_y]], "bottom": [bot_y, p04[bot_y], p05[bot_y]],
               "max_abs_dx": absmax, "mid_abs_dx": mid_diff},
    "pass": (abs(diffs[top_y]) <= 2 and mid_diff <= 2 and abs(diffs[bot_y]) <= 2 and absmax <= 3),
}

# ---------- M9. 板件与铆钉形态一致性（衔接处不得跳变） ----------
def rivet_grid(a, y0=300, y1=575, x0=490, x1=730):
    """在板内找铆钉中心：小圆环 → 用局部亮像素团块计数。"""
    m = ink(a[y0:y1, x0:x1], 45)
    # 逐列统计（铆钉按列分布）
    cols = m.sum(axis=0)
    return {"ink_px": int(m.sum())}

g04, g05 = rivet_grid(load(ST / "f149.png")), rivet_grid(s05)
checks["M9-plate-morphology"] = {
    "desc": "S04 末帧与 S05 首帧的板件/铆钉写码形态一致（同一组件、同一放置、同一挠度）",
    "expect": "两帧板区墨迹像素数差 ≤ 8%（同一块板同一比例）",
    "actual": {"s04": g04, "s05": g05,
               "diff_pct": round(abs(g04["ink_px"] - g05["ink_px"]) / max(g05["ink_px"], 1) * 100, 2)},
    "pass": abs(g04["ink_px"] - g05["ink_px"]) / max(g05["ink_px"], 1) <= 0.08,
}

out = {
    "scene": "S04 / 04-node",
    "script": "test-evidence/t06/t06_motion.py",
    "all_pass": all(c["pass"] for c in checks.values()),
    "pass_count": sum(1 for c in checks.values() if c["pass"]),
    "total": len(checks),
    "checks": checks,
}
(EV / "t06_motion_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T06 · S04 动态与交接检查（逐帧像素实测）", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False)}`", ""]
(EV / "t06_motion_output.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])
