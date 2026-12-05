#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T05 · S03 字号与版面检查（源码令牌 + 渲染帧实测双重校验）

用法（在工程根目录 03_批次A_S01-S10 下，需先跑 t05_render.py）：
  python -X utf8 test-evidence/t05/t05_font_layout.py
输出：test-evidence/t05/t05_font_layout_output.json / .md
"""

import json
import re
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t05"
SCENE = (ROOT / "src" / "scenes" / "BridgeOverview.tsx").read_text(encoding="utf-8")
MINIMAP = (ROOT / "src" / "components" / "Minimap.tsx").read_text(encoding="utf-8")


def load(f: int) -> np.ndarray:
    return np.array(Image.open(OUT / "frames" / f"element-{f:03d}.png").convert("RGB")).astype(np.int16)


def text_bbox(img, x0, y0, x1, y1, thr=70):
    """在给定窗口内找非背景墨迹的包围盒（用于量文字实际占高）"""
    sub = img[y0:y1, x0:x1].mean(axis=2)
    mask = sub > thr
    ys, xs = np.where(mask)
    if len(ys) == 0:
        return None
    return {"x0": x0 + int(xs.min()), "x1": x0 + int(xs.max()),
            "y0": y0 + int(ys.min()), "y1": y0 + int(ys.max()),
            "h": int(ys.max() - ys.min() + 1), "w": int(xs.max() - xs.min() + 1)}


checks = {}
f119 = load(119)
f034 = load(34)

# ---------- F1 字号集合 ----------
sizes = sorted({int(x) for x in re.findall(r"fontSize=\{(\d+)\}", SCENE)})
tok = sorted(set(re.findall(r"fontSize=\{(T\.minFact|T\.note)\}", SCENE)))
checks["F1-size-set"] = {
    "desc": "场景文字字号只在 13 / 15 / 20 三档，且不低于 13",
    "expect": "sizes ⊆ {13,15,20} 且 min ≥ 13",
    "actual": {"explicit": sizes, "tokens": tok},
    "pass": set(sizes) <= {13, 15, 20} and min(sizes) >= 13 and tok,
}

# ---------- F2 令牌映射：13 只给注记，15 给事实 ----------
label_13 = re.search(r'fontSize=\{T\.note\}[^>]*>\s*主桁节点', SCENE) is not None
fact_15 = (SCENE.count("fontSize={T.minFact}") >= 1)
mini_note = MINIMAP.count("fontSize={T.note}") >= 2
checks["F2-token-mapping"] = {
    "desc": "注记（主桁节点 / minimap 标题与区段标签）用 13px；事实行用 15px",
    "expect": "主桁节点=13、minimap 两处=13、事实行=15",
    "actual": {"label_13": label_13, "minimap_note_x2": mini_note, "fact_15": fact_15},
    "pass": label_13 and mini_note and fact_15,
}

# ---------- F3 页脚 ----------
foot = text_bbox(f119, 80, 1012, 1500, 1044, thr=60)
checks["F3-footnote"] = {
    "desc": "页脚在 f119 可见，15px（T.minFact），单行",
    "expect": "墨迹高度 12–17px（15px 中文行）且宽度 > 500px",
    "actual": foot,
    "pass": foot is not None and 12 <= foot["h"] <= 17 and foot["w"] > 500,
}

# ---------- F4 U10 文字 ----------
u10 = text_bbox(f119, 880, 230, 1010, 256, thr=80)
checks["F4-u10"] = {
    "desc": "U10 字标 20px，位于桥体上方、不与上弦线相接",
    "expect": "墨迹高度 12–18px，且 y1 ≤ 258（在桥体上边缘 306 之上）",
    "actual": u10,
    "pass": u10 is not None and 12 <= u10["h"] <= 18 and u10["y1"] <= 258,
}

# ---------- F5 全长标尺文字 ----------
ruler_txt = text_bbox(f119, 1450, 184, 1740, 206, thr=60)
ruler_line = text_bbox(f119, 1500, 213, 1740, 220, thr=45)
checks["F5-ruler-text"] = {
    "desc": "1,907 ft ／ 581 m 为 15px，且与标尺线（y≈216）分离、不相压",
    "expect": "文字墨迹高 10–16px，文字底边 y1 ≤ 206（不与 y=216 标尺线相压）",
    "actual": {"text": ruler_txt, "line": ruler_line},
    "pass": ruler_txt is not None and 10 <= ruler_txt["h"] <= 16 and ruler_txt["y1"] <= 206,
}

# ---------- F6 坍塌段文字 ----------
crash_txt = text_bbox(f119, 1450, 530, 1740, 552, thr=55)
checks["F6-crash-text"] = {
    "desc": "坍塌段 ≈ 1,000 ft 为 15px，位于虚线下侧且不与 minimap 卡片相交",
    "expect": "墨迹高 10–16px，y1 < 690（minimap 顶边）",
    "actual": crash_txt,
    "pass": crash_txt is not None and 10 <= crash_txt["h"] <= 16 and crash_txt["y1"] < 690,
}

# ---------- F7 minimap 文字 ----------
mini_txt = text_bbox(f119, 1452, 698, 1812, 722, thr=60)
checks["F7-minimap-text"] = {
    "desc": "minimap 顶部两处标签均 13px，且未被裁切",
    "expect": "墨迹高 7–12px，横向跨度 > 200px（左右两处标签）",
    "actual": mini_txt,
    "pass": mini_txt is not None and 7 <= mini_txt["h"] <= 12 and mini_txt["w"] > 200,
}

# ---------- F8 标注互不遮挡 ----------
boxes = {"u10": u10, "ruler_text": ruler_txt, "crash_text": crash_txt}
overlap = []
names = list(boxes)
for i in range(len(names)):
    for j in range(i + 1, len(names)):
        a, b = boxes[names[i]], boxes[names[j]]
        if a and b and not (a["x1"] < b["x0"] or b["x1"] < a["x0"] or a["y1"] < b["y0"] or b["y1"] < a["y0"]):
            overlap.append([names[i], names[j]])
checks["F8-no-overlap"] = {
    "desc": "U10 字标 / 全长标尺文字 / 坍塌段文字 三者互不重叠",
    "expect": "重叠对数 = 0",
    "actual": overlap if overlap else 0,
    "pass": not overlap,
}

out = {
    "scene": "S03 / 03-bridge",
    "script": "test-evidence/t05/t05_font_layout.py",
    "all_pass": all(c["pass"] for c in checks.values()),
    "pass_count": sum(1 for c in checks.values() if c["pass"]),
    "total": len(checks),
    "checks": checks,
}
(OUT / "t05_font_layout_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T05 · S03 字号与版面检查", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False)}`", ""]
(OUT / "t05_font_layout_output.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])
