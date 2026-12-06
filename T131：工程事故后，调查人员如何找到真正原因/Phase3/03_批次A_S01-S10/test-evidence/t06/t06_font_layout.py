#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06 · S04 字号与版面检查（在成片帧上量每一处文字的实测字高与所在区域）

用法（在工程根目录 03_批次A_S01-S10 下，先跑 t06_render.py）：
  python -X utf8 test-evidence/t06/t06_font_layout.py
输出：test-evidence/t06/t06_font_layout_output.json / .md
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
EV = ROOT / "test-evidence" / "t06"
ST = EV / "stills"
BG = np.array([14, 17, 22], dtype=np.float32)
BGL = float(BG.mean())
PAD = 96


def load(p):
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)


def frame_img(f):
    """优先用静帧；没有对应静帧的帧用同一渲染的序列帧（像素同源）"""
    p = ST / f"f{f:03d}.png"
    if p.exists():
        return load(p)
    return load(EV / "frames" / f"element-{f:03d}.png")


def text_box(a, x0, y0, x1, y1, thr=55.0):
    """窗口内墨迹的行跨度（字高近似）、墨迹量与左右边界"""
    m = a[y0:y1, x0:x1].mean(axis=2) > (BGL + thr)
    rs = np.where(m.sum(axis=1) >= 1)[0]
    cs = np.where(m.sum(axis=0) >= 1)[0]
    if len(rs) == 0:
        return {"height": 0, "ink": int(m.sum()), "left": None, "right": None,
                "top": None, "bottom": None}
    return {"height": int(rs.max() - rs.min() + 1), "ink": int(m.sum()),
            "left": int(cs.min() + x0), "right": int(cs.max() + x0),
            "top": int(rs.min() + y0), "bottom": int(rs.max() + y0)}


def find_block(a, x0, x1, y0, y1, hmin, hmax, thr=55.0, gap=2, idx=0):
    """在纵向窗口里找出所有"文字块"（行连续、允许 gap 行空隙、高度落在 [hmin,hmax]），
    按从上到下排序后取第 idx 个。这样杆件线、相邻行不会污染字高。"""
    m = a[y0:y1, x0:x1].mean(axis=2) > (BGL + thr)
    prof = m.sum(axis=1)
    runs, cur, last = [], None, None
    for i, v in enumerate(prof):
        if v >= 1:
            if cur is None:
                cur = i
            last = i
        elif cur is not None and i - last > gap:
            runs.append((cur, last))
            cur = None
    if cur is not None:
        runs.append((cur, last))
    blocks = []
    for s, e in runs:
        h = e - s + 1
        if hmin <= h <= hmax:
            sub = m[s:e + 1]
            blocks.append({"height": h, "ink": int(sub.sum()),
                           "top": int(y0 + s), "bottom": int(y0 + e),
                           "left": int(np.where(sub.any(axis=0))[0].min() + x0),
                           "right": int(np.where(sub.any(axis=0))[0].max() + x0)})
    if not blocks:
        return {"height": 0, "ink": 0, "top": None, "bottom": None, "left": None, "right": None,
                "blocks": 0}
    b = blocks[min(idx, len(blocks) - 1)]
    b["blocks"] = len(blocks)
    return b


# (帧, 名称, 源码字号, 基线 y, 窗口 x0, 窗口 x1, 高度容差系数)
# 窗口纵向按 baseline-size-4 … baseline+4 自动取，确保只框住这一行文字、不混入杆件线
SPECS = [
    (10, "标题：从这个节点往里看，是一块板", 38, 124, 96, 900, 0.72),
    (10, "kicker：结构定位 ｜ STRUCTURE", 14, 74, 96, 560, 0.72),
    (30, "全桥（L1 标注）", 15, 286, 90, 220, 0.72),
    (38, "上弦杆（L2 标注）", 15, 372, 450, 620, 0.72),
    (50, "受压斜杆（L2 标注）", 15, 661, 620, 800, 0.72),
    (50, "实线加粗 = 受压侧", 15, 689, 620, 860, 0.72, 1),
    (70, "受拉斜杆（L2 标注）", 15, 677, 1040, 1160, 0.72),
    (70, "虚线 = 受拉侧", 15, 705, 1040, 1200, 0.72, 1),
    (149, "U10（面板 mono）", 15, 338, 808, 890, 0.62),
    (149, "U10 East · 内侧（即西侧板）", 20, 372, 808, 1240, 0.72),
    (149, "端部 = 这页要测量的那条边", 15, 430, 808, 1260, 0.72),
    (149, "东西分区标识", 15, 486, 808, 1000, 0.72),
    (149, "East 圆角 / West 切角：视觉分区标识，不代表结构差异", 15, 516, 808, 1420, 0.72, 1),
    (149, "上弦（板侧标注）", 15, 222, 350, 400, 0.72),
]

checks = {}
rows = []
for _s in SPECS:
    f, name, size, by, x0, x1 = _s[:6]
    k = _s[6]
    bi = _s[7] if len(_s) > 7 else 0
    y0, y1 = by - 55, by + 45
    a = frame_img(f)
    h = find_block(a, x0, x1, y0, y1, max(8, int(size * 0.55)), int(size * 1.45), idx=bi)
    ok = h["ink"] >= 12 and h["height"] >= size * k
    rows.append({"frame": f, "text": name, "src_px": size,
                 "win": [x0, y0, x1, y1], "measured_height": h["height"],
                 "ratio": round(h["height"] / size, 2), "ink": h["ink"],
                 "y_band": [h["top"], h["bottom"]],
                 "x_range": [h["left"], h["right"]], "pass": bool(ok)})
checks["F1-text-height"] = {
    "desc": "14 处文字在成片帧上逐一测量字高：实测字高 ≥ 源码字号×0.72（纯拉丁大写的 U10 用 0.62，因 cap height 低于中文字面），并核该窗口确有墨迹。逐处对照，不看单一最小值",
    "expect": "14 处全部命中",
    "actual": rows,
    "pass": all(r["pass"] for r in rows),
}

# ---------- F2. 最小字号 ----------
sizes = sorted({s[2] for s in SPECS})
checks["F2-min-font"] = {
    "desc": "本镜所有文字的字号清单；最小字号不低于 13px（任务单底线），事实性说明统一 15px、强调名 20px、标题 38px、版面 kicker 14px（来自 Sheet 公共组件，不由本镜改动）",
    "expect": "min(sizes) ≥ 13 且 事实类文字无 13px",
    "actual": {"sizes": sizes, "min": min(sizes)},
    "pass": min(sizes) >= 13 and 13 not in [r["src_px"] for r in rows if "kicker" not in r["text"]],
}

# ---------- F3. 文字安全区 + 图形出血单列 ----------
bad = [r for r in rows if r["x_range"][0] is None or r["x_range"][0] < 94 or r["x_range"][1] > 1826]
bleed = {}
for f in (0, 30, 62, 96, 138, 149):
    a = frame_img(f)
    m = a.mean(axis=2) > (BGL + 55)
    cols = np.where(m.any(axis=0))[0]
    bleed[f] = {"left": int(cols.min()), "right": int(cols.max())}
checks["F3-safe-area"] = {
    "desc": "所有文字的墨迹落在 PAD=96 安全区内（left ≥ 94、right ≤ 1826）；图形元素（全桥）按设计出血到画布外，单独记录、不混入文字判据",
    "expect": "14 处文字全部在安全区；图形出血如实记录",
    "actual": {"text_out_of_safe_area": [r["text"] for r in bad],
               "graphic_extent_per_frame": bleed},
    "pass": not bad,
}

# ---------- F4. 蓝弧不与说明面板重叠 ----------
a138 = frame_img(138)
r, g, b = a138[:, :, 0], a138[:, :, 1], a138[:, :, 2]
bl = (np.abs(r - 46) < 40) & (np.abs(g - 111) < 40) & (np.abs(b - 168) < 40)
ys, xs = np.where(bl[290:590, 690:790])
arc_right = int(xs.max() + 690) if len(xs) else None
panel_ink = int((a138[300:574, 780:1400].mean(axis=2) > BGL + 55).sum())
checks["F4-arc-vs-panel"] = {
    "desc": "端部蓝弧的最右点不与右侧说明面板（x≥780）重叠；面板在 f138 已有内容",
    "expect": "蓝弧最右 < 780；面板区墨迹 > 2000",
    "actual": {"arc_right": arc_right, "panel_ink": panel_ink},
    "pass": arc_right is not None and arc_right < 780 and panel_ink > 2000,
}

for _c in checks.values():
    _c["pass"] = bool(_c["pass"])
out = {"scene": "S04 / 04-node", "script": "test-evidence/t06/t06_font_layout.py",
       "all_pass": all(c["pass"] for c in checks.values()),
       "pass_count": sum(1 for c in checks.values() if c["pass"]), "total": len(checks),
       "checks": checks}
(EV / "t06_font_layout_output.json").write_text(
    json.dumps(out, ensure_ascii=False, indent=2, default=str), encoding="utf-8")

md = ["# T06 · S04 字号与版面检查", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False, default=str)}`", ""]
(EV / "t06_font_layout_output.md").write_text("\n".join(md), encoding="utf-8")
print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])





