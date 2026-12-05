#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06 · S04 画面级动态检查（逐帧测量，不依赖源码常量）

覆盖任务单 §八.1 全部判据：
  三级时序 / 构件高亮逐条出现且退出 / 推近与自由边位置 / 端部 2px 高亮 /
  停顿与静止 / 上弦与板顶无缝隙 / S04→S05 交接待测

用法（在工程根目录 03_批次A_S01-S10 下，需先运行 t06_render.py）：
  python -X utf8 test-evidence/t06/t06_motion.py
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t06"
FRAMES = OUT / "frames"

checks = {}


def load(i):
    return np.asarray(Image.open(FRAMES / f"element-{i:03d}.png").convert("L"), dtype=np.float32)


def rgb(i):
    return np.asarray(Image.open(FRAMES / f"element-{i:03d}.png").convert("RGB"), dtype=np.int16)


F = {i: load(i) for i in range(150)}


def bilin(g, x, y):
    x0, y0 = int(np.floor(x)), int(np.floor(y))
    fx, fy = x - x0, y - y0
    x1, y1 = min(x0 + 1, g.shape[1] - 1), min(y0 + 1, g.shape[0] - 1)
    return (g[y0, x0] * (1 - fx) * (1 - fy) + g[y0, x1] * fx * (1 - fy)
            + g[y1, x0] * (1 - fx) * fy + g[y1, x1] * fx * fy)


def line_width(g, p0, p1, n=60, half=7.0, step=0.25):
    """沿线段采样法向亮度积分 → 等效线宽（px），取中位数（抗少数交叉构件干扰）"""
    p0, p1 = np.array(p0, float), np.array(p1, float)
    d = p1 - p0
    L = np.hypot(*d)
    nv = np.array([-d[1], d[0]]) / L
    out = []
    for t in np.linspace(0.12, 0.88, n):
        p = p0 + d * t
        ss = np.arange(-half, half + step / 2, step)
        prof = np.array([bilin(g, p[0] + s * nv[0], p[1] + s * nv[1]) for s in ss])
        prof = np.clip(prof - 18, 0, None)
        out.append(prof.sum() / 255.0 * step)
    return float(np.median(out))


# ---------- 第二级三条线的取样位置（下弦位置逐帧从画面实测，避免依赖源码常量） ----------
CHORD = ((700, 400), (1200, 400))


def chord_bot(g, x=1000):
    """在 x≈1000 列（无竖杆位置）自上而下找最后一条亮线 = 桁架下弦 y"""
    col = g[400:720, x - 5:x + 5].max(axis=1)
    idx = np.where(col > 100)[0]
    return 400 + int(idx[-1]) if len(idx) else 620


def W_at(f):
    bot = chord_bot(F[f])
    comp = ((960 + (710 - 960) * 0.15, 400 + (bot - 400) * 0.15),
            (960 + (710 - 960) * 0.9, 400 + (bot - 400) * 0.9))
    tens = ((960 + (1210 - 960) * 0.15, 400 + (bot - 400) * 0.15),
            (960 + (1210 - 960) * 0.9, 400 + (bot - 400) * 0.9))
    return {"chord": line_width(F[f], *CHORD), "comp": line_width(F[f], *comp),
            "tens": line_width(F[f], *tens), "bot": bot}


W = {f: W_at(f) for f in range(36, 82)}

# 基线：每条线取自身「无强调」帧段的中位数（受拉为虚线，占空比低，不能与其他线共用基线）
BASE_RANGE = {"chord": list(range(48, 82)), "comp": list(range(40, 46)) + list(range(64, 82)),
              "tens": list(range(44, 61))}
base = {k: float(np.median([W[f][k] for f in r])) for k, r in BASE_RANGE.items()}

emph = {f: {k: W[f][k] > base[k] * 1.18 for k in base} for f in W}
max_concurrent = max(sum(v.values()) for v in emph.values())
on_frames = {k: [f for f in range(36, 82) if emph[f][k]] for k in base}

checks["M1-highlight-sequential"] = {
    "desc": "三条构件强调各自成段出现、结束即退出；任一帧同时强调的组数 ≤ 1（无累积残留）",
    "expect": "max_concurrent ≤ 1；chord 段 ⊂ 28–48、comp 段 ⊂ 44–64、tens 段 ⊂ 60–76",
    "actual": {"baseline_width": {k: round(v, 2) for k, v in base.items()},
               "on_frames": {k: (v[0], v[-1]) if v else None for k, v in on_frames.items()},
               "max_concurrent": max_concurrent,
               "w40": {k: round(W[40][k], 2) for k in base},
               "w56": {k: round(W[56][k], 2) for k in base},
               "w70": {k: round(W[70][k], 2) for k in base},
               "w78": {k: round(W[78][k], 2) for k in base}},
    "pass": (max_concurrent <= 1
             and all(on_frames["chord"]) and on_frames["chord"][0] >= 28 and on_frames["chord"][-1] <= 48
             and all(on_frames["comp"]) and on_frames["comp"][0] >= 44 and on_frames["comp"][-1] <= 64
             and all(on_frames["tens"]) and on_frames["tens"][0] >= 60 and on_frames["tens"][-1] <= 76),
}

# 强调幅度：强调帧相对基线至少增宽 20%
amp = {"chord": max(W[f]["chord"] for f in range(36, 82)) / base["chord"],
       "comp": max(W[f]["comp"] for f in range(36, 82)) / base["comp"],
       "tens": max(W[f]["tens"] for f in range(36, 82)) / base["tens"]}
checks["M2-highlight-amplitude"] = {
    "desc": "三组强调的线宽增幅均 ≥20%，且强调结束后回落到基线 ±12%",
    "expect": "amp ≥ 1.20；W(78) 与基线偏差 ≤12%",
    "actual": {"amp": {k: round(v, 2) for k, v in amp.items()},
               "w78_vs_base": {k: round(W[78][k] / base[k], 2) for k in base}},
    "pass": all(v >= 1.2 for v in amp.values()) and all(abs(W[78][k] / base[k] - 1) <= 0.12 for k in base),
}

# ---------- 三级图层时序 ----------
def bright_count(g, x0, y0, x1, y1, thr=70):
    return int((g[y0:y1, x0:x1] > thr).sum())


l1_box = [bright_count(F[f], 285, 425, 450, 535) for f in (0, 10, 40, 50, 60)]
l2_zone = [bright_count(F[f], 1000, 610, 1400, 670, thr=60) for f in (10, 40, 60, 84, 110)]
l3_zone = [bright_count(F[f], 718, 300, 722, 575) for f in (10, 40, 60, 84, 110, 149)]
checks["M3-three-levels"] = {
    "desc": "全桥（左侧桥段）只在 0–44 出现；单榀桁架（下弦 y≈620–660 段）34–90；节点板自由边 78 起淡入并保持到末帧",
    "expect": "f10 全桥在场、f50/f60 全桥消失；f60/f84 单榀在场、f110 消失；f110/f149 自由边在场、f40 不在场",
    "actual": {"L1_left_span": dict(zip(["f0", "f10", "f40", "f50", "f60"], l1_box)),
               "L2_bottom_chord": dict(zip(["f10", "f40", "f60", "f84", "f110"], l2_zone)),
               "L3_free_edge": dict(zip(["f10", "f40", "f60", "f84", "f110", "f149"], l3_zone))},
    "pass": l1_box[1] > 200 and l1_box[3] < 20 and l1_box[4] < 20
            and l2_zone[2] > 300 and l2_zone[3] > 150 and l2_zone[4] < 20
            and l3_zone[4] > 200 and l3_zone[5] > 200 and l3_zone[1] < 20,
}

# ---------- 推近与自由边 ----------
def plate_bounds(g, y=437, x0=460, x1=800, thr=70):
    row = g[y, x0:x1]
    idx = np.where(row > thr)[0]
    return (x0 + int(idx[0]), x0 + int(idx[-1])) if len(idx) else (None, None)


def free_edge_span(g, thr=70, y0=250, y1=640):
    """自由边竖线（x=719–721）在画面上的上下端点：这就是「端部」的实际位置与长度"""
    col = g[y0:y1, 719:722].max(axis=1)
    idx = np.where(col > thr)[0]
    return (y0 + int(idx[0]), y0 + int(idx[-1])) if len(idx) else (None, None)


pb = {f: plate_bounds(F[f]) for f in (96, 120, 138, 149)}
ph = {f: free_edge_span(F[f]) for f in (96, 120, 138, 149)}
heights = {f: ph[f][1] - ph[f][0] + 1 for f in ph}
checks["M4-push-in"] = {
    "desc": "节点板推近：自由边屏幕 x 全程不漂移；自由边长度 96 帧≈238 → 149 帧≈262（1.00→1.10）",
    "expect": "右缘 x 恒定 720±1；自由边长 96 → 238±6，149 → 262±6",
    "actual": {"right_edge_x": {f: pb[f][1] for f in pb}, "left_edge_x": {f: pb[f][0] for f in pb},
               "free_edge_y": {f: list(ph[f]) for f in ph}, "length": heights},
    "pass": all(abs(pb[f][1] - 720) <= 1 for f in pb)
            and abs(heights[96] - 238) <= 6 and abs(heights[149] - 262) <= 6
            and heights[96] < heights[120] < heights[138] <= heights[149],
}

# ---------- 端部高亮 ----------
def blue_bbox(i, x0=700, y0=250, x1=745, y1=620):
    a = rgb(i)[y0:y1, x0:x1]
    m = (np.abs(a[:, :, 0] - 46) < 40) & (np.abs(a[:, :, 1] - 111) < 40) & (np.abs(a[:, :, 2] - 168) < 40)
    ys, xs = np.where(m)
    if len(xs) == 0:
        return None
    return {"x": [int(xs.min()) + x0, int(xs.max()) + x0], "y": [int(ys.min()) + y0, int(ys.max()) + y0],
            "px": int(len(xs))}


bb = {f: blue_bbox(f) for f in (100, 120, 138, 149)}
checks["M5-edge-highlight"] = {
    "desc": "自由边 126–138 帧升到 2px C.blue 并保持；蓝色只落在自由边一条竖线上（不整块板变蓝）",
    "expect": "f138 / f149 蓝色 x 跨度 ≤8、y 跨度 ≥250；f120 蓝色显著弱于末帧",
    "actual": bb,
    "pass": (bb[138] is not None and bb[149] is not None
             and bb[149]["x"][1] - bb[149]["x"][0] <= 8
             and bb[149]["y"][1] - bb[149]["y"][0] >= 250
             and (bb[120] is None or bb[120]["px"] < bb[149]["px"] * 0.5)),
}

# ---------- 缝隙检查：上弦块与板顶 ----------
gap = []
for f in (110, 138, 149):
    col = F[f][245:330, 600]
    dark = np.where(col < 30)[0]
    runs, run = [], 0
    for v in dark:
        run = run + 1 if (runs and v == runs[-1][0] + runs[-1][1]) else 1
        runs.append((int(v), run))
    longest = max((r for _, r in runs), default=0)
    gap.append({"frame": f, "longest_dark_run_px": longest})
checks["M6-no-gap-chord"] = {
    "desc": "上弦块底边与板顶之间无暗缝（T04 同类视觉断裂不得复现）",
    "expect": "x=600 列 y245–330 内最长连续暗段 ≤ 4px",
    "actual": gap,
    "pass": all(g["longest_dark_run_px"] <= 4 for g in gap),
}

# ---------- 静止与停顿 ----------
# 判据用「变化像素占比」而不是平均灰度差：细线/小框的位移在均值上几乎看不出来
diffs = []
for i in range(1, 150):
    d = float((np.abs(F[i][::2, ::2] - F[i - 1][::2, ::2]) > 8).mean())
    diffs.append((i, d))
still, cur = [], []
for i, d in diffs:
    if d < 0.0005:
        cur.append(i)
    else:
        if len(cur) >= 3:
            still.append((cur[0], cur[-1]))
        cur = []
if len(cur) >= 3:
    still.append((cur[0], cur[-1]))
longest = max(((b - a + 1) for a, b in still), default=0)
checks["M7-no-long-still"] = {
    "desc": "不得存在 1 秒（30 帧）以上无变化停留；最长静止段 ≤ 12 帧（0.4s）",
    "expect": "最长静止段 ≤ 12 帧",
    "actual": {"still_segments": still, "longest_frames": longest,
               "max_changed_pixel_ratio": round(max(d for _, d in diffs), 4)},
    "pass": longest <= 12,
}

# ---------- S04 → S05 交接 ----------
s05 = np.asarray(Image.open(OUT / "_s05_f000.png").convert("L"), dtype=np.float32)
s05_b = plate_bounds(s05)
s05_e = free_edge_span(s05)
s04_b, s04_e = pb[149], ph[149]
dx = max(abs(s04_e[0] - s05_e[0]), abs(s04_e[1] - s05_e[1]))
dx_bottom = abs(s04_b[1] - s05_b[1])
dh = abs((s04_e[1] - s04_e[0]) - (s05_e[1] - s05_e[0]))
scale_dev = dh / (s05_e[1] - s05_e[0])
checks["M8-handoff-s05"] = {
    "desc": "S04 f149 与 S05 f000 的自由边端部屏幕坐标与板件尺度对比（比较实测像素坐标，不比较倍率；S05 未修改）",
    "expect": "自由边上下端点 y 偏差 ≤8px；自由边长偏差 ≤2%",
    "actual": {"s04_f149": {"free_edge_y": list(s04_e), "free_edge_x": s04_b[1]},
               "s05_f000": {"free_edge_y": list(s05_e), "free_edge_x_at_mid": s05_b[1], "plate_x": list(s05_b)},
               "dy_endpoint_px": dx, "dx_at_mid_px": dx_bottom, "length_dev_px": dh,
               "scale_dev": round(scale_dev, 4)},
    "pass": dx <= 8 and scale_dev <= 0.02,
}

out = {
    "scene": "S04 / 04-node",
    "script": "test-evidence/t06/t06_motion.py",
    "all_pass": all(c["pass"] for c in checks.values()),
    "pass_count": sum(1 for c in checks.values() if c["pass"]),
    "total": len(checks),
    "checks": checks,
}
(OUT / "t06_motion_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T06 · S04 画面级动态检查", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False)}`", ""]
(OUT / "t06_motion_output.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])
