#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T04 · S02 像素级测量（素材槽几何 / 空槽证明 / 板端可见与安全区 / 自由边强调 / 三类来源 / 运动节奏）

输出 t04_verify_output.json / .md
输入：test-evidence/t04/frames/element-000.png … element-149.png（由 t04_render.py 生成）

用法（在工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t04/t04_verify.py
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
T04 = ROOT / "test-evidence" / "t04"
FRAMES = T04 / "frames"

W, H = 1920, 1080
C = {
    "bg": "#0E1116", "panel": "#11151B", "rule": "#2A313A",
    "text": "#EDEFF2", "sub": "#8C97A6", "dim": "#454F5C",
    "amber": "#D8A23B", "blue": "#2E6FA8",
}
RGB = {k: np.array([int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16)], np.int16) for k, v in C.items()}

SLOT_END = {"x": 140, "y": 700, "w": 320, "h": 240}
SLOT_START = {"x": 296, "y": 240, "w": 640, "h": 480}
FREE_EDGE_X = 1150
ROW_Y = [340, 372, 404]


def load(n: int) -> np.ndarray:
    return np.asarray(Image.open(FRAMES / f"element-{n:03d}.png").convert("RGB")).astype(np.int16)


def near(img, color, tol):
    return np.abs(img - color).max(axis=2) <= tol


def bbox(mask):
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return None
    return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]


def longest_run(row_mask):
    """返回该布尔行中最长连续 True 段的 [start, end]"""
    idx = np.where(row_mask)[0]
    if len(idx) == 0:
        return None
    best = cur = (idx[0], idx[0])
    for x in idx[1:]:
        if x == cur[1] + 1:
            cur = (cur[0], x)
            if cur[1] - cur[0] > best[1] - best[0]:
                best = cur
        else:
            cur = (x, x)
    return [int(best[0]), int(best[1])]


def slot_geom(img, y_lo=180, y_hi=990, x_lo=100, x_hi=1200):
    """素材槽 = panel 色矩形。槽的实心水平段在最多行上出现（按宽度聚类），
    板件内部（上弦块）虽也实心，但只占少量行、且宽度不同，不会成为主簇。"""
    band = img[y_lo:y_hi, x_lo:x_hi]
    m = near(band, RGB["panel"], 3)
    rows = np.where(m.sum(axis=1) > 150)[0]
    if len(rows) == 0:
        return None
    runs = []
    for r in rows:
        run = longest_run(m[r])
        if run and run[1] - run[0] >= 200:
            runs.append((run[0], run[1], int(r)))
    if not runs:
        return None
    groups = {}
    for x0, x1, r in runs:
        groups.setdefault(round((x1 - x0) / 6), []).append((x0, x1, r))
    key = max(groups, key=lambda k: len(groups[k]))
    g = groups[key]
    xs0 = np.median([v[0] for v in g])
    xs1 = np.median([v[1] for v in g])
    rs = [v[2] for v in g]
    return {"x0": int(xs0) + x_lo, "y0": min(rs) + y_lo, "x1": int(xs1) + x_lo, "y1": max(rs) + y_lo,
            "w": int(xs1 - xs0 + 1), "h": max(rs) - min(rs) + 1, "rows": len(g)}


def blue_mask(img):
    """蓝像素判据：B 明显高于 R（C.blue B−R=122，C.sub 仅 26，文字 5）"""
    return (img[:, :, 2] - img[:, :, 0]) > 60


res = {"checks": {}}
paths = sorted(FRAMES.glob("element-*.png"))
n = len(paths)
if n == 0:
    raise SystemExit("缺少渲染帧：先运行 t04_render.py")

f0, f12, f24, f40, f64, f149 = (load(k) for k in (0, 12, 24, 40, 64, 149))

# ---------- 1. 素材槽几何 ----------
s0, s12, s24, send = slot_geom(f0), slot_geom(f12), slot_geom(f24), slot_geom(f149)
ok_start = bool(s0 and abs(s0["x0"] - (SLOT_START["x"] + 1)) <= 1 and abs(s0["y0"] - (SLOT_START["y"] + 1)) <= 1
                and abs(s0["w"] - (SLOT_START["w"] - 2)) <= 1 and abs(s0["h"] - (SLOT_START["h"] - 2)) <= 1)
ok_end = bool(send and abs(send["w"] - (SLOT_END["w"] - 2)) <= 1 and abs(send["h"] - (SLOT_END["h"] - 2)) <= 1
              and abs(send["x0"] - (SLOT_END["x"] + 1)) <= 1 and abs(send["y0"] - (SLOT_END["y"] + 1)) <= 1)
res["checks"]["slot"] = {
    "desc": "素材槽 f000 = S01 末态 640×480 @(296,240)；f149 = 320×240 @(140,700)，尺寸误差 ≤1px",
    "expect": "f000 内框 638×478@(297,241)；f149 内框 318×238@(141,701)（1px 描边各占 1px）",
    "value": {"f000": s0, "f012": s12, "f024": s24, "f149": send},
    "pass": bool(ok_start and ok_end),
}

# ---------- 2. 槽内是空槽 ----------
interior = f149[SLOT_END["y"] + 3:SLOT_END["y"] + SLOT_END["h"] - 3,
                SLOT_END["x"] + 3:SLOT_END["x"] + SLOT_END["w"] - 3]
diff = np.abs(interior - RGB["panel"]).max(axis=2)
ink = diff > 8
rows_with_ink = np.where(ink.sum(axis=1) > 0)[0]
ink_frac = float(ink.mean())
text_band = [int(rows_with_ink.min()), int(rows_with_ink.max())] if len(rows_with_ink) else None
ok_empty = bool(text_band and (text_band[1] - text_band[0]) <= 22 and ink_frac < 0.08
                and 95 <= text_band[0] <= 140)
res["checks"]["slot_empty"] = {
    "desc": "槽内为纯 panel 底 + 一行「待授权 · 不嵌入照片」，无任何照片像素",
    "expect": "墨迹仅一行（高度 ≤22px、占比 <8%），且位于槽内中线",
    "value": {"ink_band_y": text_band, "ink_fraction": round(ink_frac, 4)},
    "pass": ok_empty,
}

# ---------- 3. 板端可见 + 安全区 + 无裁切 ----------
plate_reg = f149[190:1000, 520:1540]
inkp = near(plate_reg, RGB["sub"], 40)
pb = bbox(inkp)
pb = None if pb is None else [pb[0] + 520, pb[1] + 190, pb[2] + 520, pb[3] + 190]
ok_plate = bool(pb and pb[0] >= 556 and pb[2] <= 1504 and pb[1] >= 186 and pb[3] <= 998
                and inkp.sum() > 1500)
res["checks"]["plate"] = {
    "desc": "板端结构在 f149 完整可见，落在设计区 x 560–1500 / y 190–990 内（距画布边缘 ≥96px）",
    "expect": "bbox ⊂ [556,186,1504,998]，结构墨迹 >1500px（members 关闭后只剩板面轮廓 + 铆钉）",
    "value": {"bbox": pb, "ink_px": int(inkp.sum())},
    "pass": ok_plate,
}

# ---------- 4. 自由边强调 ----------
def edge_state(img):
    col = blue_mask(img[:, FREE_EDGE_X - 3:FREE_EDGE_X + 4])
    row = blue_mask(img[535:536, FREE_EDGE_X - 8:FREE_EDGE_X + 9])[0]
    return {"blue_px_in_column": int(col.sum()), "width_at_P2_row": int(row.sum())}


e24, e40, e64, e149 = edge_state(f24), edge_state(f40), edge_state(f64), edge_state(f149)
ok_edge = bool(e24["blue_px_in_column"] == 0 and e40["blue_px_in_column"] == 0
               and e64["blue_px_in_column"] > 200 and 1 <= e149["width_at_P2_row"] <= 4
               and e64["width_at_P2_row"] >= 2)
res["checks"]["free_edge"] = {
    "desc": "自由边 40–64 帧由中性描边过渡为蓝 1→2.5px（列 x=1150，行 y=535 量线宽）",
    "expect": "f24/f40 蓝 = 0；f64 长蓝线 >200px；f149 宽 2–4px",
    "value": {"f024": e24, "f040": e40, "f064": e64, "f149": e149},
    "pass": ok_edge,
}

# ---------- 5. 右侧三类来源 ----------
bands = []
for y in ROW_Y:
    reg = f149[y - 18:y + 6, 1560:1845]
    m = near(reg, RGB["sub"], 60)
    bb = bbox(m)
    bands.append({"y": y, "ink_px": int(m.sum()),
                  "bbox": None if bb is None else [bb[0] + 1560, bb[1] + y - 18, bb[2] + 1560, bb[3] + y - 18]})
ok_src = all(b["ink_px"] > 150 and b["bbox"] and b["bbox"][1] <= y - 8 and b["bbox"][3] >= y - 4
             for b, y in zip(bands, ROW_Y))
res["checks"]["sources"] = {
    "desc": "f149 三类来源说明三行同屏可见（x=1560 起，15px，C.sub）",
    "expect": "三行各 >150 墨迹像素，纵向落在各自基线之上",
    "value": bands,
    "pass": ok_src,
}

# ---------- 6. 运动节奏 ----------
seq = [(k, slot_geom(load(k))) for k in (0, 6, 12, 18, 24)]
xs = [g["x0"] for _, g in seq if g]
ws = [g["w"] for _, g in seq if g]
mono = all(xs[i] >= xs[i + 1] for i in range(len(xs) - 1)) and all(ws[i] >= ws[i + 1] for i in range(len(ws) - 1))

mafd, stats, prev = [], [], None
for i in range(n):
    g = load(i).mean(axis=2)
    stats.append(float(g.mean()))
    if prev is not None:
        mafd.append(float(np.abs(g - prev).mean()))
    prev = g
static_run = best = 0
for v in mafd:
    static_run = static_run + 1 if v == 0 else 0
    best = max(best, static_run)
longest_s = best + 1 if best else 0
ok_motion = bool(mono and longest_s < 24)
res["checks"]["motion"] = {
    "desc": "0–24 帧素材槽单调收缩左移；全片无 ≥24 帧（0.8 s）完全静止段",
    "expect": "x 递减、宽递减；最长静止 <24 帧",
    "value": {"slot_x": xs, "slot_w": ws, "longest_static_frames": longest_s,
              "mafd_max": round(max(mafd), 8), "mafd_mean": round(float(np.mean(mafd)), 8),
              "luma_range": [round(min(stats), 3), round(max(stats), 3)]},
    "pass": ok_motion,
}

# ---------- 7. 板端入场 ----------
# 采样区取板面内部 (x 960–1120, y 400–700)：素材槽最右只到 x=936，不落入该区；板端淡入后此处出现铆钉与板面
def plate_ink(img):
    reg = img[400:700, 960:1120]
    return int((np.abs(reg - RGB["bg"]).max(axis=2) > 12).sum())


counts = {k: plate_ink(load(k)) for k in (0, 12, 24, 40, 64, 149)}
ok_in = bool(counts[0] == 0 and counts[12] == 0 and counts[24] > 200 and counts[40] >= counts[24])
res["checks"]["entrance"] = {
    "desc": "板端 12–40 帧淡入（f000/f012 板面区无墨迹，f024 已有结构，f040 完成）",
    "expect": "f000=f012=0 < f024 ≤ f040",
    "value": {"ink_px": counts},
    "pass": ok_in,
}

res["all_pass"] = all(v["pass"] for v in res["checks"].values())
res["frames"] = {"count": n, "first": paths[0].name, "last": paths[-1].name}
(T04 / "t04_verify_output.json").write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

ch = res["checks"]
md = ["# T04 · S02 像素级测量结果", "",
      f"- 帧数：{n}（`frames/element-000.png` … `element-{n-1:03d}.png`）",
      "- 测量对象：Composition `02-photo-b`（1920×1080 / 150 帧）", "",
      "| # | 检查项 | 期望 | 实测 | 结论 |", "|---|---|---|---|---|"]
for k, v in ch.items():
    md.append(f"| {k} | {v['desc']} | {v['expect']} | `{json.dumps(v['value'], ensure_ascii=False)[:420]}` | {'通过' if v['pass'] else '不通过'} |")
md += ["", f"**总计：{'全部通过' if res['all_pass'] else '存在未通过项'}**"]
(T04 / "t04_verify_output.md").write_text("\n".join(md) + "\n", encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in ch.items()}, ensure_ascii=False))
print("all_pass:", res["all_pass"])
