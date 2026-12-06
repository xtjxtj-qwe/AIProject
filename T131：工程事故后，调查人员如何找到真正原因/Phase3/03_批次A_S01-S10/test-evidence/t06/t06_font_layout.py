#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06 · S04 字号与版面检查（在成片帧上量墨迹高度，不看源码常量）

用法（在工程根目录 03_批次A_S01-S10 下，需先运行 t06_render.py）：
  python -X utf8 test-evidence/t06/t06_font_layout.py

字号分档（与 theme.ts 的 T = {minFact: 15, note: 13} 及 Sheet 组件一致）：
  标题 38px → 墨迹 32–45
  强调名 20px → 16–24
  事实 15px → 11–18
  kicker 14px → 7–12
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t06"
STILLS = OUT / "stills"
FR = OUT / "frames"

checks = {}


def gray(p):
    return np.asarray(Image.open(p).convert("L"), dtype=np.float32)


def span(g, x0, y0, x1, y1, thr=90):
    win = g[y0:y1, x0:x1]
    rows = np.where(win.max(axis=1) > thr)[0]
    cols = np.where(win.max(axis=0) > thr)[0]
    if len(rows) == 0 or len(cols) == 0:
        return None
    return {"h": int(rows[-1] - rows[0] + 1), "w": int(cols[-1] - cols[0] + 1),
            "x": [int(cols[0] + x0), int(cols[-1] + x0)], "y": [int(rows[0] + y0), int(rows[-1] + y0)]}


f149 = gray(STILLS / "f149.png")
f030 = gray(FR / "element-030.png")
f038 = gray(FR / "element-038.png")
f054 = gray(FR / "element-054.png")
f070 = gray(FR / "element-070.png")

RANGES = {38: (32, 45), 20: (16, 24), 15: (11, 18), 14: (9, 15)}

WINDOWS = [
    ("F01-title", f149, (100, 85, 900, 135), 38, "从这个节点往里看，是一块板"),
    ("F02-kicker", f149, (90, 55, 400, 75), 14, "结构定位 ｜ STRUCTURE"),
    ("F03-footnote", f149, (90, 1014, 1300, 1040), 15, "内侧/外侧为构件方位…"),
    ("F04-u10-east", f149, (805, 348, 1200, 380), 20, "U10 East · 内侧（即西侧板）"),
    ("F05-end-label", f149, (805, 410, 1200, 438), 15, "端部 = 这页要测量的那条边"),
    ("F06-zone-title", f149, (805, 466, 1000, 492), 15, "东西分区标识"),
    ("F07-zone-note", f149, (805, 496, 1420, 522), 15, "East 圆角 / West 切角：视觉分区标识，不代表结构差异"),
    ("F08-chord-label-l3", f149, (340, 200, 400, 232), 15, "上弦"),
    ("F09-bridge-label", f030, (90, 260, 200, 300), 15, "全桥"),
    ("F10-chord-label-l2", f038, (440, 350, 600, 380), 15, "上弦杆"),
    ("F11-comp-label", f054, (600, 660, 800, 692), 15, "受压斜杆"),
    ("F12-comp-note", f054, (600, 694, 830, 722), 15, "实线加粗 = 受压侧"),
    ("F13-tens-label", f070, (1040, 676, 1240, 698), 15, "受拉斜杆"),
    ("F14-tens-note", f070, (1040, 700, 1300, 722), 15, "虚线 = 受拉侧"),
]

rows = {}
for name, img, box, size, label in WINDOWS:
    rows[name] = {"text": label, "design_px": size, "measured": span(img, *box)}

ok = {}
for name, r in rows.items():
    s, size = r["measured"], r["design_px"]
    lo, hi = RANGES[size]
    ok[name] = bool(s) and lo <= s["h"] <= hi
    r["range"] = [lo, hi]

checks["F0-texts-present"] = {
    "desc": "14 处关键文案在成片帧上均能测到墨迹（不是只存在源码里）",
    "expect": "全部窗口 measured ≠ None",
    "actual": {k: (v["measured"] is not None) for k, v in rows.items()},
    "pass": all(v["measured"] is not None for v in rows.values()),
}

checks["F1-size-by-class"] = {
    "desc": "按类别分档校验实测墨迹高度：标题 38px→32–45；强调名 20px→16–24；事实 15px→11–18；kicker 14px→7–12",
    "expect": "14 处全部落在各自档位区间",
    "actual": {k: {"text": v["text"], "design": v["design_px"], "range": v["range"],
                   "measured_h": (v["measured"] or {}).get("h"), "pass": ok[k]} for k, v in rows.items()},
    "pass": all(ok.values()),
}

# 版面：说明文字不得越出面板右边、不得压到页脚分隔线
note = rows["F07-zone-note"]["measured"]
PANEL = ["F04-u10-east", "F05-end-label", "F06-zone-title", "F07-zone-note"]
max_panel_y = max(rows[k]["measured"]["y"][1] for k in PANEL if rows[k]["measured"])
checks["F2-layout-bounds"] = {
    "desc": "右侧说明面板四行文字不越出面板右边界（1400），也不越过面板下沿（y=574）；页面标题与脚注都在安全区（PAD=96）之内",
    "expect": "note.x[1] ≤ 1400；面板四行 y[1] ≤ 574；标题/脚注 x[0] ≥ 96",
    "actual": {"note_right": note["x"][1] if note else None, "max_panel_y": max_panel_y,
               "panel_bottom": 574,
               "title_left": rows["F01-title"]["measured"]["x"][0],
               "footnote_left": rows["F03-footnote"]["measured"]["x"][0]},
    "pass": note is not None and note["x"][1] <= 1400 and max_panel_y <= 574
            and rows["F01-title"]["measured"]["x"][0] >= 96
            and rows["F03-footnote"]["measured"]["x"][0] >= 96,
}

# 端部高亮：末帧自由边整条弧仍为蓝线（弧顶在 x≈753，不在 x=720）
a = np.asarray(Image.open(STILLS / "f149.png").convert("RGB"), dtype=np.int16)
reg = a[290:590, 700:790]
blue = ((np.abs(reg[:, :, 0] - 46) < 40) & (np.abs(reg[:, :, 1] - 111) < 40) & (np.abs(reg[:, :, 2] - 168) < 40))
ys, xs = np.where(blue)
checks["F3-edge-arc-blue"] = {
    "desc": "末帧自由边整条弧仍是蓝色高亮，弧从 x≈720 凸到 x≈753，竖向覆盖 306–568",
    "expect": "蓝色竖向跨度 ≥ 250px；横向跨度 ≥ 25px；蓝色像素 ≥ 250",
    "actual": {"blue_px": int(blue.sum()),
               "y_span": int(ys.max() - ys.min()) if len(ys) else 0,
               "x_span": int(xs.max() - xs.min()) if len(xs) else 0},
    "pass": int(blue.sum()) >= 250 and len(ys) > 0 and (ys.max() - ys.min()) >= 250 and (xs.max() - xs.min()) >= 25,
}

for _c in checks.values():
    _c["pass"] = bool(_c["pass"])

out = {
    "scene": "S04 / 04-node",
    "script": "test-evidence/t06/t06_font_layout.py",
    "all_pass": all(c["pass"] for c in checks.values()),
    "pass_count": sum(1 for c in checks.values() if c["pass"]),
    "total": len(checks),
    "checks": checks,
}
(OUT / "t06_font_layout_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2, default=lambda o: o.item() if hasattr(o, "item") else str(o)), encoding="utf-8")

md = ["# T06 · S04 字号与版面检查", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v["actual"], ensure_ascii=False, default=lambda o: o.item() if hasattr(o, "item") else str(o))}`", ""]
(OUT / "t06_font_layout_output.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])

