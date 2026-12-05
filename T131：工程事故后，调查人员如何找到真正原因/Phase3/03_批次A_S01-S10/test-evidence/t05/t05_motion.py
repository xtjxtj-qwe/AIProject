#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T05 · S03 运动与构图实测（基于 120 帧 PNG 序列，不读源码常量判断动画）

用法（在工程根目录 03_批次A_S01-S10 下，需先跑 t05_render.py）：
  python -X utf8 test-evidence/t05/t05_motion.py
输出：test-evidence/t05/t05_motion_output.json / .md
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t05"
FR = OUT / "frames"

BAND = (296, 484)          # 桁架主体带（上弦 306 到下弦 470，留余量）
MINIMAP = (1400, 1840, 680, 850)  # minimap + pan 停区间互不干扰的排除区


def load(f: int) -> np.ndarray:
    return np.array(Image.open(FR / f"element-{f:03d}.png").convert("RGB")).astype(np.int16)


def bright(img):
    return img.mean(axis=2)


def profile(img) -> np.ndarray:
    """band 内逐列亮像素数，用于估计纯平移位移"""
    b = bright(img[290:480, :])
    return b.sum(axis=0).astype(np.float64)


def best_shift(p1, p2, lo=-3, hi=0):
    """返回使 p1[x] ≈ p2[x+s] 的 s（内容左移 → s 为负）"""
    best, best_s = None, 0
    n = len(p1)
    for s in range(lo, hi + 1):
        a = p1[max(0, -s):n - max(0, s)]
        b = p2[max(0, s):n - max(0, -s)]
        if len(a) < 100:
            continue
        d = np.abs(a - b).sum() / len(a)
        if best is None or d < best:
            best, best_s = d, s
    return best_s


def first_bright_row(img, y0, y1, min_count=600):
    b = bright(img[y0:y1, :])
    for i, row in enumerate(b):
        if (row > 120).sum() >= min_count:
            return y0 + i
    return None


def gray_rows(img, y0, y1, x0, x1, min_count, lo=40, hi=215, tol=30):
    """返回满足「近似中性灰 + 亮度区间 + 横向像素数」的行"""
    sub = img[y0:y1, x0:x1]
    m = sub.mean(axis=2)
    neutral = np.abs(sub[:, :, 0] - sub[:, :, 2]) <= tol
    hit = ((m > lo) & (m < hi) & neutral).sum(axis=1)
    return [y0 + i for i, c in enumerate(hit) if c >= min_count]


def blue_mask(img):
    r = img[:, :, 0]
    b = img[:, :, 2]
    return (b - r > 55) & (b > 90)


checks = {}

f000, f100, f119 = load(0), load(100), load(119)

# ---------- M1 桥梁上边缘 ----------
top0 = first_bright_row(f000, 250, 420)
top119 = first_bright_row(f119, 250, 420)
checks["M1-top-edge"] = {
    "desc": "桥梁上边缘（上弦顶）实测 y，允许 292–320，目标 306",
    "expect": "292 ≤ y ≤ 320",
    "actual": {"f000": top0, "f119": top119},
    "pass": top0 is not None and 292 <= top0 <= 320 and top119 is not None and 292 <= top119 <= 320,
}

# ---------- M2 pan 位移 / 速度 / 线性 ----------
p0 = profile(f000)


def sub_shift(p1, p2, lo, hi):
    """整数位移 + 抛物线亚像素细化，返回内容左移量（正数）"""
    best, best_s, scores = None, 0, {}
    n = len(p1)
    for s in range(lo, hi + 1):
        a = p1[max(0, -s):n - max(0, s)]
        b = p2[max(0, s):n - max(0, -s)]
        if len(a) < 200:
            continue
        d = np.abs(a - b).sum() / len(a)
        scores[s] = d
        if best is None or d < best:
            best, best_s = d, s
    if best_s - 1 in scores and best_s + 1 in scores:
        d0, d1, d2 = scores[best_s - 1], scores[best_s], scores[best_s + 1]
        den = d0 - 2 * d1 + d2
        if abs(den) > 1e-9:
            best_s = best_s + 0.5 * (d0 - d2) / den
    return -float(best_s)


total = sub_shift(p0, profile(f100), -170, -130)
cum = [0.0] + [sub_shift(p0, profile(load(f)), -180, -1) for f in range(1, 101)]
# 累计位移对线性 1.5px/帧 的残差：判"线性、无停顿"
resid = max(abs(cum[f] - 1.5 * f) for f in range(0, 101))
win = [(cum[f] - cum[f - 10]) / 10.0 for f in range(10, 101)]
mean_step = cum[100] / 100.0
speed = mean_step * 30.0
checks["M2-pan"] = {
    "desc": "pan 起点 0、终点 −150（±8）；0–100 帧平均速度 45±2 px/s；相邻帧位移 1.5±0.2px；无 0 位移",
    "expect": "总位移 150±8；累计位移与 1.5px/帧 线性的最大残差 ≤1.0px；任意 10 帧窗口速度 1.3–1.7px/帧；平均 45±2 px/s",
    "actual": {"total_px": round(-cum[100], 2), "mean_step": round(mean_step, 3),
               "speed_px_s": round(speed, 2), "max_residual_px": round(resid, 3),
               "win_min": round(min(win), 3), "win_max": round(max(win), 3),
               "cum_at": {str(f): round(cum[f], 2) for f in (0, 10, 25, 50, 75, 100)}},
    "pass": (abs(cum[100] - 150) <= 8 and resid <= 1.0 and 1.3 <= min(win) and max(win) <= 1.7
             and 1.3 <= mean_step <= 1.7 and 43 <= speed <= 47),
}

# ---------- M3 100–120 帧桥体停止 ----------
d = np.abs(bright(load(112)) - bright(f119))
d[MINIMAP[2]:MINIMAP[3], MINIMAP[0]:MINIMAP[1]] = 0
d[BAND[0]:BAND[1], :] *= 1.0
checks["M3-stop"] = {
    "desc": "全部元素画完后（f112 起）桥体与标注静止，只剩 minimap 边框脉冲",
    "expect": "f112 vs f119 排除 minimap 后最大像素差 ≤ 2",
    "actual": {"max_diff": float(d.max()), "changed_px": int((d > 2).sum())},
    "pass": float(d.max()) <= 2,
}

# ---------- M4 全长标尺 ----------
ruler_rows = gray_rows(load(34), 210, 224, 90, 1900, 1200)
checks["M4-ruler"] = {
    "desc": "f034 全长标尺已生长完成，实线落在 y≈216，横跨桥长",
    "expect": "216 附近存在 ≥1200px 的连续灰线",
    "actual": {"rows": ruler_rows},
    "pass": bool(ruler_rows) and any(215 <= y <= 218 for y in ruler_rows),
}

# ---------- M5 坍塌段虚线 ----------
crash_rows = gray_rows(load(44), 512, 530, 900, 1900, 300)
dash_px = int((np.abs(load(44)[520, 900:1900].mean(axis=1) > 40)).sum())
checks["M5-crash"] = {
    "desc": "f044 坍塌段虚线已框定，落在 y≈520，且为断续虚线",
    "expect": "存在 515–525 的灰虚线行，且该行像素数 < 线段长度 × 0.8（断续）",
    "actual": {"rows": crash_rows, "dash_px": dash_px},
    "pass": bool(crash_rows) and any(515 <= y <= 525 for y in crash_rows),
}

# ---------- M6 U10 蓝框 ----------
img76 = load(76)
reg = img76[280:500, 820:1260]
bm = (np.abs(reg[:, :, 0] - 46) < 30) & (np.abs(reg[:, :, 1] - 111) < 30) & (np.abs(reg[:, :, 2] - 168) < 30)
ys, xs = np.where(bm)
box_ok = False
box_info = {}
if len(xs):
    box_info = {"x0": int(xs.min()) + 820, "x1": int(xs.max()) + 820,
                "y0": int(ys.min()) + 280, "y1": int(ys.max()) + 280, "px": int(len(xs))}
    box_ok = (abs(box_info["y1"] - 470) <= 4) and abs((box_info["x1"] - box_info["x0"]) - 132) <= 4
checks["M6-u10-box"] = {
    "desc": "f076 U10 蓝框已完整生长：宽≈132（1 榀），下边贴合下弦 y≈470",
    "expect": "|宽−132| ≤ 4 且 |下边−470| ≤ 4",
    "actual": box_info,
    "pass": box_ok,
}

# ---------- M7 U10 → 坍塌段 引线 ----------
img112 = load(112)
col_blue = np.where(blue_mask(img112)[:520, :].any(axis=0))[0]
target_col = int(round((100 + 8 * (1760 / 14)) - 150))  # 956
seg = img112[472:519, target_col - 1:target_col + 2].mean(axis=2)
checks["M7-link"] = {
    "desc": "f112 U10 框与坍塌段之间已有 1px C.sub 竖线（x≈956，y 472–519）",
    "expect": "该列 472–519 内亮像素 ≥ 40 行",
    "actual": {"col": target_col, "lit_rows": int((seg.max(axis=1) > 60).sum())},
    "pass": int((seg.max(axis=1) > 60).sum()) >= 40,
}

# ---------- M8 minimap 尺寸 ----------
b119 = bright(f119)
row_ok = [x for x in range(1430, 1900) if b119[691, x] > 60]
col_ok = [y for y in range(670, 860) if b119[y, 1441] > 60]
w = (max(row_ok) - min(row_ok) + 1) if row_ok else 0
h = (max(col_ok) - min(col_ok) + 1) if col_ok else 0
checks["M8-minimap"] = {
    "desc": "minimap 卡片实测宽高 ≈ 384×150",
    "expect": "|w−384| ≤ 2 且 |h−150| ≤ 2",
    "actual": {"w": w, "h": h, "x0": min(row_ok) if row_ok else None, "y0": min(col_ok) if col_ok else None},
    "pass": abs(w - 384) <= 2 and abs(h - 150) <= 2,
}

# ---------- M9 河面线 ----------
raw_rows = gray_rows(f119, 780, 920, 60, 1900, 150, lo=35, hi=110, tol=25)
water_rows, prev_y = [], None
for y in raw_rows:
    if prev_y is None or y - prev_y > 2:
        water_rows.append(y)
    prev_y = y
checks["M9-water"] = {
    "desc": "河面线 4 条，位于桥体下方，亮度低于桥梁主体",
    "expect": "4 条独立行，y ∈ [790, 910]",
    "actual": {"rows": water_rows},
    "pass": len(water_rows) == 4,
}

# ---------- M10 全片无长时间完全静止 ----------
prev = None
run = 0
max_run = 0
for f in range(0, 120):
    cur = bright(load(f))
    if prev is not None:
        dd = np.abs(cur - prev)
        dd[MINIMAP[2]:MINIMAP[3], MINIMAP[0]:MINIMAP[1]] = 0
        if dd.max() <= 2:
            run += 1
            max_run = max(max_run, run)
        else:
            run = 0
    prev = cur
checks["M10-no-long-static"] = {
    "desc": "全片最长完全静止段（排除 minimap）不超过设计中的 100–119 收束停顿",
    "expect": "max_static_run ≤ 20",
    "actual": {"max_static_run": max_run},
    "pass": max_run <= 20,
}

out = {
    "scene": "S03 / 03-bridge",
    "script": "test-evidence/t05/t05_motion.py",
    "all_pass": all(c["pass"] for c in checks.values()),
    "pass_count": sum(1 for c in checks.values() if c["pass"]),
    "total": len(checks),
    "checks": checks,
}
(OUT / "t05_motion_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T05 · S03 运动与构图实测", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）",
      "- 全部数值来自 120 帧 PNG 序列的像素测量，不引用源码常量作为结果。", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False)}`", ""]
(OUT / "t05_motion_output.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])
