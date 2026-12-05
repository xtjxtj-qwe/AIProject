#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06 · S04 字号与版面检查（在成片帧上量墨迹高度，不看源码常量）

用法（在工程根目录 03_批次A_S01-S10 下，需先运行 t06_render.py）：
  python -X utf8 test-evidence/t06/t06_font_layout.py
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t06"
STILLS = OUT / "stills"

checks = {}


def gray(p):
    return np.asarray(Image.open(p).convert("L"), dtype=np.float32)


def text_h(g, x0, y0, x1, y1, thr=90):
    """窗口内墨迹的上下边界 → 行高（像素）"""
    win = g[y0:y1, x0:x1]
    rows = np.where(win.max(axis=1) > thr)[0]
    if len(rows) == 0:
        return None, None
    return int(rows[0] + y0), int(rows[-1] + y0)


def span(g, x0, y0, x1, y1, thr=90):
    win = g[y0:y1, x0:x1]
    rows = np.where(win.max(axis=1) > thr)[0]
    cols = np.where(win.max(axis=0) > thr)[0]
    if len(rows) == 0 or len(cols) == 0:
        return None
    return {"h": int(rows[-1] - rows[0] + 1), "w": int(cols[-1] - cols[0] + 1),
            "x": [int(cols[0] + x0), int(cols[-1] + x0)], "y": [int(rows[0] + y0), int(rows[-1] + y0)]}


f149 = gray(STILLS / "f149.png")
f040 = gray(OUT / "frames" / "element-038.png")
f052 = gray(OUT / "frames" / "element-052.png")

WINDOWS = [
    ("F1-u10-east-inside", f149, (805, 340, 1160, 382), 20, "U10 East · 内侧（即西侧板）"),
    ("F2-end-label", f149, (805, 408, 1130, 442), 15, "端部 = 这页要测量的那条边"),
    ("F3-zone-title", f149, (805, 464, 950, 496), 15, "东西分区标识"),
    ("F4-zone-note", f149, (805, 494, 1400, 526), 15, "East 圆角 / West 切角：视觉分区标识，不代表结构差异"),
    ("F5-chord-label", f149, (280, 218, 400, 250), 15, "上弦"),
    ("F6-comp-label", f149, (240, 662, 360, 700), 15, "受压斜杆"),
    ("F7-chord-label-l2", f040, (452, 350, 620, 380), 15, "上弦杆"),
    ("F8-comp-note-l2", f052, (620, 688, 900, 714), 15, "实线加粗 = 受压侧"),
]

rows = {}
for name, img, box, size, label in WINDOWS:
    s = span(img, *box)
    rows[name] = {"text": label, "design_px": size, "measured": s}

ok = {}
for name, r in rows.items():
    s = r["measured"]
    size = r["design_px"]
    if s is None:
        ok[name] = False
        continue
    lo, hi = (11, 18) if size == 15 else (16, 24)
    ok[name] = lo <= s["h"] <= hi

checks["F0-texts-present"] = {
    "desc": "七处关键文案在成片帧上均能测到墨迹（不是只存在源码里）",
    "expect": "全部窗口 measured ≠ None",
    "actual": {k: (v["measured"] is not None) for k, v in rows.items()},
    "pass": all(v["measured"] is not None for v in rows.values()),
}

checks["F1-fact-size"] = {
    "desc": "事实性文字实测墨迹高度落在设计字号对应区间（15px → 11–18，20px → 16–24）",
    "expect": "八处全部落在区间内",
    "actual": {k: {"design": rows[k]["design_px"],
                   "measured_h": (rows[k]["measured"] or {}).get("h"),
                   "pass": ok[k]} for k in rows},
    "pass": all(ok.values()),
}

# 版面：说明文字不得越出面板右边、不得压到页脚分隔线
note = rows["F4-zone-note"]["measured"]
edge = rows["F2-end-label"]["measured"]
checks["F2-layout-bounds"] = {
    "desc": "右上说明面板内文字不越出面板右边界（1400），且整体位于页脚分隔线（y=1004）之上",
    "expect": "note.x[1] ≤ 1400；所有窗口 y[1] < 1004",
    "actual": {"note_right": note["x"][1] if note else None,
               "max_y": max(v["measured"]["y"][1] for v in rows.values() if v["measured"])},
    "pass": note is not None and note["x"][1] <= 1400
            and max(v["measured"]["y"][1] for v in rows.values() if v["measured"]) < 1004,
}

# 端部高亮：末帧自由边必须仍是 2px 蓝线（不被任何文字/面板遮挡）
a = np.asarray(Image.open(STILLS / "f149.png").convert("RGB"), dtype=np.int16)
col = a[300:575, 719:722]
blue = ((np.abs(col[:, :, 0] - 46) < 40) & (np.abs(col[:, :, 1] - 111) < 40) & (np.abs(col[:, :, 2] - 168) < 40))
checks["F3-edge-not-covered"] = {
    "desc": "末帧自由边（x=720）整段仍是蓝色高亮，未被文字/面板覆盖",
    "expect": "蓝色覆盖 y 跨度 ≥ 250px",
    "actual": {"blue_rows": int(blue.any(axis=1).sum())},
    "pass": int(blue.any(axis=1).sum()) >= 250,
}

out = {
    "scene": "S04 / 04-node",
    "script": "test-evidence/t06/t06_font_layout.py",
    "all_pass": all(c["pass"] for c in checks.values()),
    "pass_count": sum(1 for c in checks.values() if c["pass"]),
    "total": len(checks),
    "checks": checks,
}
(OUT / "t06_font_layout_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T06 · S04 字号与版面检查", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False)}`", ""]
(OUT / "t06_font_layout_output.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])
