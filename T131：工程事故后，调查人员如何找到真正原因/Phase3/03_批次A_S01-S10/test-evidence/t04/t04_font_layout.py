#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T04 · S02 字号与版面检查（源码字号令牌 + 版面盒相交/越界）

版面盒：页眉（kicker/主标题/副标题）、素材槽（含上方标记）、右侧三类来源说明、页脚；
板件区域取 t04_verify_output.json 里实测的墨迹包围盒（若不存在则用设计区）。

输出 t04_font_layout_output.json / .md

用法（在工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t04/t04_font_layout.py
"""

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"
T04 = ROOT / "test-evidence" / "t04"

W, H, PAD = 1920, 1080, 96
SCENE = (SRC / "scenes" / "PhotoStructure.tsx").read_text(encoding="utf-8")
THEME = (SRC / "theme.ts").read_text(encoding="utf-8")
MIN_FACT = int(re.search(r"minFact: (\d+)", THEME).group(1))
NOTE = int(re.search(r"note: (\d+)", THEME).group(1))


def text_w(s: str, size: float) -> float:
    w = 0.0
    for ch in s:
        w += 1.0 if unicodedata.east_asian_width(ch) in ("W", "F") else 0.56
    return w * size


# ---------- 1. 字号节点 ----------
nodes = []
for m in re.finditer(r"<text\b([\s\S]*?)>([\s\S]*?)</text>", SCENE):
    attrs, body = m.group(1), m.group(2)
    fs = re.search(r"fontSize=\{([^}]+)\}", attrs)
    if not fs:
        continue
    raw = fs.group(1)
    size = int(raw) if raw.isdigit() else (NOTE if "T.note" in raw else MIN_FACT)
    label = re.sub(r"\s+", " ", re.sub(r"[{}<>]", "", body)).strip()[:26] or "(空)"
    wt = re.search(r"fontWeight=\{(\d+)\}", attrs)
    nodes.append({
        "size": size, "token": raw, "text": label,
        "weight": int(wt.group(1)) if wt else None,
        "fill": (re.search(r"fill=\{([^}]+)\}", attrs).group(1).strip()
                 if re.search(r"fill=\{([^}]+)\}", attrs) else None),
        "fill_dim": "C.dim" in attrs,
    })

too_small = [n for n in nodes if n["size"] < NOTE]
dim_text = [n for n in nodes if n["fill_dim"]]
SRC_LINES = ["原始照片：", "本画面：", "线条与铆钉不代表照片像素"]
# 三行文案在 SOURCES 数组里，由 map 渲染；校验数组内容 + 渲染节点的字号
src_arr = re.search(r"const SOURCES[^=]*=\s*\[([\s\S]*?)\];", SCENE)
src_items = re.findall(r'"([^"]+)"', src_arr.group(1)) if src_arr else []
src_node = [n for n in nodes if n["text"].strip() == "s"]
slot_label = [n for n in nodes if "C1 候选影像槽" in n["text"]]
slot_inner = [n for n in nodes if "不嵌入照片" in n["text"]]

checks = {
    "F1-min-px": {"desc": "全部文字节点 ≥13px（T.note）", "expect": f">= {NOTE}",
                  "actual": min(n["size"] for n in nodes), "pass": not too_small},
    "F2-no-dim": {"desc": "无文字使用 C.dim", "expect": 0, "actual": len(dim_text),
                  "pass": not dim_text},
    "F3-sources": {"desc": "三类来源说明三行均 ≥15px（T.minFact）且文本完整",
                   "expect": f"3 行 / >= {MIN_FACT}",
                   "actual": (f"{len(src_items)} 行 {src_items}；渲染节点字号 "
                              f"{src_node[0]['size'] if src_node else '缺失'}"),
                   "pass": (len(src_items) == 3
                            and all(s in "".join(src_items) for s in ("原始照片", "本画面", "不代表照片像素"))
                            and bool(src_node) and src_node[0]["size"] >= MIN_FACT)},
    "F4-slot-label": {"desc": "素材槽上方标记 ≥13px", "expect": f">= {NOTE}",
                      "actual": slot_label[0]["size"] if slot_label else None,
                      "pass": bool(slot_label) and slot_label[0]["size"] >= NOTE},
    "F5-slot-inner": {"desc": "槽内说明 ≥15px", "expect": f">= {MIN_FACT}",
                      "actual": slot_inner[0]["size"] if slot_inner else None,
                      "pass": bool(slot_inner) and slot_inner[0]["size"] >= MIN_FACT},
}

# ---------- 2. 版面盒（设计坐标；板件取实测） ----------
SLOT = (140, 700, 460, 940)
SLOT_LABEL = (140, 672, 140 + text_w("C1 候选影像槽 · 0.5× · 待授权", NOTE), 692)
SRC_BLOCK = (1560, 268, 1560 + text_w("线条与铆钉不代表照片像素", MIN_FACT), 410)
TITLE = (PAD, 92, PAD + text_w("从一张照片，到一个可测量的边", 38), 130)
SUB = (PAD, 146, PAD + text_w("先看清结构，再谈这条边偏了多少", 18), 168)
KICK = (PAD, 58, PAD + text_w("结构示意 ｜ SCHEMATIC", 14), 78)
FOOT = (PAD, 1006, W - PAD, 1042)

plate = None
vp = T04 / "t04_verify_output.json"
if vp.exists():
    try:
        plate = json.loads(vp.read_text(encoding="utf-8"))["checks"]["plate"]["value"]["bbox"]
    except Exception:
        plate = None
PLATE = tuple(plate) if plate else (560, 190, 1500, 990)

boxes = {"kicker": KICK, "title": TITLE, "subtitle": SUB, "slot_label": SLOT_LABEL,
         "slot": SLOT, "sources": SRC_BLOCK, "plate": PLATE, "footnote": FOOT}


def inter(a, b):
    dx = min(a[2], b[2]) - max(a[0], b[0])
    dy = min(a[3], b[3]) - max(a[1], b[1])
    return (dx, dy) if dx > 0 and dy > 0 else None


pairs = [("kicker", "title"), ("title", "subtitle"), ("subtitle", "plate"),
         ("slot_label", "slot"), ("slot", "plate"), ("slot", "sources"),
         ("sources", "plate"), ("slot", "footnote"), ("plate", "footnote"),
         ("title", "sources")]
overlaps = []
for a, b in pairs:
    hit = inter(boxes[a], boxes[b])
    if hit:
        overlaps.append({"pair": f"{a}×{b}", "dx": round(hit[0], 1), "dy": round(hit[1], 1)})

out_of_canvas = [k for k, b in boxes.items()
                 if b[0] < PAD - 8 or b[1] < 40 or b[2] > W - PAD + 8 or b[3] > H - 36]

checks["L1-overlap"] = {"desc": "版面盒两两不相交（页眉/素材槽/来源说明/板件/页脚）",
                        "expect": "0 处相交", "actual": overlaps or "0 处",
                        "pass": not overlaps}
checks["L2-outside"] = {"desc": "版面盒均在安全区内（左右 ≥96px，上下留边）",
                        "expect": "0 处越界", "actual": out_of_canvas or "0 处",
                        "pass": not out_of_canvas}
checks["L3-sources-right"] = {"desc": "三类来源说明在板件右侧、互不压叠",
                              "expect": "sources.x0 > plate.x1", "actual": f"{SRC_BLOCK[0]} vs {PLATE[2]}",
                              "pass": SRC_BLOCK[0] > PLATE[2]}
checks["L4-slot-above-foot"] = {"desc": "素材槽底界与页脚分隔线（y=1004）留空",
                                "expect": "gap > 40px", "actual": round(FOOT[1] - SLOT[3], 1),
                                "pass": FOOT[1] - SLOT[3] > 40}

all_pass = all(v["pass"] for v in checks.values())
res = {"tokens": {"minFact": MIN_FACT, "note": NOTE}, "nodes": nodes,
       "boxes": {k: list(v) for k, v in boxes.items()}, "overlaps": overlaps,
       "checks": checks, "all_pass": all_pass}
(T04 / "t04_font_layout_output.json").write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

md = ["# T04 · S02 字号与版面检查结果", "",
      f"- 令牌：`T.minFact={MIN_FACT}`、`T.note={NOTE}`",
      f"- 文字节点数：{len(nodes)}（最小 {min(n['size'] for n in nodes)}px，最大 {max(n['size'] for n in nodes)}px）",
      f"- 板件盒来源：{'t04_verify_output.json 实测' if plate else '设计区（未找到实测值）'}",
      f"- 结论：**{'全部通过' if all_pass else '存在未通过项'}**", "",
      "## 1. 文字节点", "",
      "| 字号 | 字重 | 取值方式 | 填充 | 内容（截断） |", "|---:|---:|---|---|---|"]
for n in nodes:
    md.append(f"| {n['size']} | {n['weight'] or '默认'} | {n['token']} | {n['fill'] or '—'} | {n['text']} |")
md += ["", "## 2. 检查项", "", "| # | 检查项 | 期望 | 实测 | 结论 |", "|---|---|---|---|---|"]
for k, v in checks.items():
    md.append(f"| {k} | {v['desc']} | {v['expect']} | {v['actual']} | {'通过' if v['pass'] else '不通过'} |")
md += ["", "## 3. 版面盒（设计坐标）", "", "| 元素 | x0 | y0 | x1 | y1 |", "|---|---:|---:|---:|---:|"]
for k, b in boxes.items():
    md.append(f"| {k} | {b[0]:.1f} | {b[1]:.1f} | {b[2]:.1f} | {b[3]:.1f} |")
(T04 / "t04_font_layout_output.md").write_text("\n".join(md) + "\n", encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("nodes:", len(nodes), "all_pass:", all_pass)
