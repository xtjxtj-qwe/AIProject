#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06-CORR-01 · 末 30 帧连续性（C 组）

对 120–149 每一帧做像素测量：相机位置、缩放、自由边、板高、铆钉阵列、斜杆连接。
任何单帧跳变都必须让断言失败，不允许只输出 warning。

用法（工程根目录）：python -X utf8 test-evidence/t06/corr/t06c_motion.py
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "test-evidence" / "t06" / "corr"
TAIL = OUT / "tail30"

res, det = {}, {}


def check(name, ok, note):
    res[name] = bool(ok)
    det[name] = note


def lum(p):
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.float32).mean(axis=2)


files = sorted(TAIL.glob("element-*.png"))
assert len(files) == 30, f"末 30 帧数量 {len(files)}"
L = {120 + i: lum(f) for i, f in enumerate(files)}


def seg(Lf, fixed, lo, hi, axis, thr, pick="longest"):
    v = Lf[fixed, lo:hi] if axis == "row" else Lf[lo:hi, fixed]
    idx = np.nonzero(v > thr)[0]
    if len(idx) == 0:
        return None
    groups = np.split(idx, np.where(np.diff(idx) > 3)[0] + 1)
    g = groups[-1] if pick == "last" else max(groups, key=len)
    return lo + int(g.min()), lo + int(g.max())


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


# ---------- 逐帧量：自由边 x、自由边上下端、板顶边 y、铆钉列数 ----------
edge_x, edge_span, top_edge, ncol, s_est = {}, {}, {}, {}, {}
for f, Lf in L.items():
    e = seg(Lf, 580, 1000, 1095, "row", 80, "last")
    edge_x[f] = None if not e else (e[0] + e[1]) / 2
    xc = int(round((e[0] + e[1]) / 2)) - 20 if e else 1040
    t = seg(Lf, xc, 400, 470, "col", 70)
    bmt = seg(Lf, 1040 if not e else int(round((e[0] + e[1]) / 2)) - 20, 675, 800, "col", 70)
    top_edge[f] = None if not t else t[0]
    if t and bmt:
        edge_span[f] = (t[0], bmt[1])
        s_est[f] = (bmt[1] - t[0]) / 303.0
        yrow = int(round(t[0] + 40 * s_est[f]))
        ncol[f] = max(len(peaks(Lf[yrow + d, 740:1015])) for d in (-3, 0, 3, 29, 32, 35))

frames = sorted(L)
ok_x = all(v is not None for v in edge_x.values())
steps = [edge_x[frames[i + 1]] - edge_x[frames[i]] for i in range(len(frames) - 1)] if ok_x else []
check("C1-edge-no-jump", ok_x and max(abs(v) for v in steps) <= 4.0,
      f"自由边 x 单帧步长最大 {None if not steps else round(max(abs(v) for v in steps),2)}px（要求 ≤4；无跳变）")

check("C2-edge-monotonic", ok_x and all(v >= -0.5 for v in steps),
      f"自由边 x 单调不减（推进方向一致），步长区间 {None if not steps else (round(min(steps),2), round(max(steps),2))}")

check("C3-rivets-constant", all(ncol.get(f) == 8 for f in frames),
      f"逐帧铆钉列数 = {sorted(set(ncol.values()))}（要求恒为 8，不增减）")

ok_span = all(edge_span.get(f) is not None for f in frames)
heights = [edge_span[f][1] - edge_span[f][0] for f in frames] if ok_span else []
check("C4-plate-height-scale", ok_span and max(heights) - min(heights) <= 40 and abs(heights[-1] - 300) <= 3,
      f"板高（自由边内侧 20px 处上下板缘间距）{min(heights) if heights else None}–{max(heights) if heights else None}px，随缩放增长；末帧 {heights[-1] if heights else None}px = 设计 300 + 斜边 C→D 修正 3px")

ds = [abs(s_est[frames[i + 1]] - s_est[frames[i]]) for i in range(len(frames) - 1)] if ok_span else []
check("C5-zoom-no-jump", ok_span and bool(ds) and max(ds) <= 0.01,
      f"逐帧缩放增量最大 {None if not ds else round(max(ds),4)}（要求 ≤0.01）；末帧 s={round(s_est[frames[-1]],4) if ok_span else None}")

# ---------- 末 12 帧静止（138–149）：整帧差 ----------
a148 = np.asarray(Image.open(TAIL / "element-148.png").convert("RGB"), dtype=np.int16)
a149 = np.asarray(Image.open(TAIL / "element-149.png").convert("RGB"), dtype=np.int16)
d149 = np.abs(a148 - a149)
check("C6-tail-static", d149.max() <= 3 and int((d149.max(axis=2) > 2).sum()) <= 200,
      f"f148→f149 maxdiff={int(d149.max())}，差异像素={int((d149.max(axis=2) > 2).sum())}（要求 ≤3 / ≤200）")

a138 = np.asarray(Image.open(TAIL / "element-138.png").convert("RGB"), dtype=np.int16)
d138 = np.abs(a138 - a149)
check("C7-settle-by-138", d138.max() <= 200 and int((d138.max(axis=2) > 8).sum()) <= 2500,
      f"f138→f149 maxdiff={int(d138.max())}，差异像素={int((d138.max(axis=2) > 8).sum())}（要求 ≤2500：只剩蓝边 2px×300 退回白的差异）")

# ---------- 斜杆连接：每帧在板左上角 26px 内有斜杆带的描边像素 ----------
def comp_attached(f):
    t = top_edge[f]
    e = edge_x[f]
    if t is None or e is None:
        return False
    ax = e - 340 * s_est[f]  # A 点屏幕 x（B0 A 420 与 B 760 差 340，按当前缩放）
    patch = L[f][int(t) - 30:int(t) + 34, int(ax) - 46:int(ax) + 24]
    return int((patch > 80).sum()) >= 8


bad = [f for f in frames if not comp_attached(f)]
check("C8-comp-leg-attached", not bad, f"受压斜杆与板左上角的连接：逐帧检测未通过帧 = {bad}（要求为空）")

all_pass = all(res.values())
(OUT / "t06c_motion_output.json").write_text(
    json.dumps({"all_pass": all_pass, "results": res, "detail": det,
                "series": {"edge_x": {k: (None if v is None else round(v, 1)) for k, v in edge_x.items()},
                           "scale": {k: round(v, 4) for k, v in s_est.items()}}},
               ensure_ascii=False, indent=2), encoding="utf-8")

lines = ["# T06-CORR-01 末 30 帧连续性", "", f"all_pass: **{all_pass}**", "", "| 项 | 结果 | 实测 |", "|---|---|---|"]
for k in res:
    lines.append(f"| {k} | {'通过' if res[k] else '**失败**'} | {det[k]} |")
(OUT / "t06c_motion_output.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
print(json.dumps(res, ensure_ascii=False))
print("all_pass:", all_pass)
