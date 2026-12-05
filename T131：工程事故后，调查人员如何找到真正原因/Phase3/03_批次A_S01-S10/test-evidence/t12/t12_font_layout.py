#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T12 · S10 字号与版面检查（源码字号令牌 + 版面盒相交/越界）

输出 t12_font_layout_output.json / .md

用法（工程根目录）：
  python -X utf8 test-evidence/t12/t12_font_layout.py
"""

import json
import os
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"
T12 = ROOT / "test-evidence" / "t12"

W, H, PAD = 1920, 1080, 96
# 常规运行读真实源码；T12_GRID_SRC 仅供负向自检（把源码复制到临时文件后故意改坏）使用
GRID_PATH = Path(os.environ.get("T12_GRID_SRC") or (SRC / "scenes" / "EndGrid.tsx"))
GRID = GRID_PATH.read_text(encoding="utf-8")
THEME = (SRC / "theme.ts").read_text(encoding="utf-8")
MIN_FACT = int(re.search(r"minFact: (\d+)", THEME).group(1))
NOTE = int(re.search(r"note: (\d+)", THEME).group(1))


def text_w(s: str, size: float) -> float:
    """按 CJK=1.0em、其他=0.56em 估宽（用于版面盒相交判断，只要求保守不低估）"""
    w = 0.0
    for ch in s:
        w += 1.0 if unicodedata.east_asian_width(ch) in ("W", "F") else 0.56
    return w * size


# ---------- 1. 字号节点 ----------
nodes = []
for m in re.finditer(r"<text\b([\s\S]*?)>([\s\S]*?)</text>", GRID):
    attrs, body = m.group(1), m.group(2)
    fs = re.search(r"fontSize=\{([^}]+)\}", attrs)
    if not fs:
        continue
    raw = fs.group(1)
    kind = "literal" if raw.isdigit() else "token"
    size = int(raw) if raw.isdigit() else (NOTE if "T.note" in raw else MIN_FACT)
    label = re.sub(r"\s+", " ", re.sub(r"[{}<>]", "", body)).strip()[:28] or "(空)"
    wt = re.search(r"fontWeight=\{(\d+)\}", attrs)
    nodes.append({
        "size": size,
        "token": raw,
        "kind": kind,
        "text": label,
        "weight": int(wt.group(1)) if wt else None,
        "fill": (re.search(r"fill=\{([^}]+)\}", attrs).group(1).strip()
                 if re.search(r"fill=\{([^}]+)\}", attrs) else None),
        "fill_dim": "C.dim" in attrs,
        "family": "mono" if "F.mono" in attrs else "sans",
    })

# 允许低于 13：无（本镜所有节点都必须 ≥13）
too_small = [n for n in nodes if n["size"] < NOTE]
dim_text = [n for n in nodes if n["fill_dim"]]
# 事实信息最低字号：结论条、事实注记、图例标签都必须 ≥13；结论条单独要求 ≥20
conclusion = [n for n in nodes if "检出位移；" in n["text"]]
note_node = [n for n in nodes if "只表示照片上看不出来" in n["text"]]


def by_body(name: str):
    """按 <text> 正文里的表达式名精确取节点（g.label / g.n / g.note），不按字号猜"""
    hits = [n for n in nodes if re.sub(r"\s+", "", n["text"]) == name]
    return hits[0] if len(hits) == 1 else None


legend_label = by_body("g.label")   # 图例分类名：13px、C.sub
legend_count = by_body("g.n")       # 图例计数：24px、700
legend_note = by_body("g.note")     # 图例注释：13px、C.sub

f5_ok = bool(
    legend_label and legend_count
    and legend_label["size"] == NOTE
    and legend_label["fill"] == "C.sub" and not legend_label["fill_dim"]
    and legend_count["size"] == 24
    and legend_count["weight"] == 700
    and legend_count["family"] == "mono"
)

font_checks = {
    "F1-min-px": {"desc": "全部文字节点 ≥13px（T.note）", "expect": f">= {NOTE}",
                  "actual": min(n["size"] for n in nodes), "pass": not too_small},
    "F2-no-dim": {"desc": "无文字使用 C.dim", "expect": 0, "actual": len(dim_text), "pass": not dim_text},
    "F3-conclusion": {"desc": "结论条字号 ≥20px", "expect": ">= 20",
                      "actual": conclusion[0]["size"] if conclusion else None,
                      "pass": bool(conclusion) and conclusion[0]["size"] >= 20},
    "F4-note": {"desc": "事实注记 ≥15px（T.minFact）", "expect": f">= {MIN_FACT}",
                "actual": note_node[0]["size"] if note_node else None,
                "pass": bool(note_node) and note_node[0]["size"] >= MIN_FACT},
    "F5-legend": {
        "desc": "图例按角色分别识别：分类名 g.label 13px、计数 g.n 24px / 700",
        "expect": "13 / 24（字重 700）",
        "actual": f"{legend_label['size'] if legend_label else '缺失'} / "
                  f"{legend_count['size'] if legend_count else '缺失'}"
                  f"（字重 {legend_count['weight'] if legend_count and legend_count['weight'] else '缺失'}）",
        "detail": {
            "label": ({"size": legend_label["size"], "fill": legend_label["fill"],
                       "family": legend_label["family"]} if legend_label else None),
            "count": ({"size": legend_count["size"], "weight": legend_count["weight"],
                       "family": legend_count["family"]} if legend_count else None),
            "note": ({"size": legend_note["size"], "fill": legend_note["fill"]}
                     if legend_note else None),
        },
        "pass": f5_ok,
    },
}

# ---------- 2. 版面盒 ----------
CELL, GAP, X0, Y0 = 104, 20, 420, 300
grid_w = 4 * CELL + 3 * GAP
rows = [340, 436, 532, 628]
boxes = {
    "title": (PAD, 124 - 30, PAD + text_w("16 个端部，7 处检出位移", 38), 124 + 8),
    "kicker": (PAD, 74 - 12, PAD + text_w("统计 ｜ DISTRIBUTION", 14), 74 + 4),
    "total": (1824 - text_w("合计 16 个端部", 28), 124 - 22, 1824, 124 + 8),
    "grid": (X0, Y0, X0 + grid_w, Y0 + grid_w),
    "legend": (1180, rows[0] - 18, 1520, rows[-1] + 34),
    "note": (PAD, 876 - 14, PAD + text_w("「未见可检出位移」只表示照片上看不出来，不等于该处绝对没有变形。", 15), 876 + 4),
    "conclusion": (PAD, 908, 120 + text_w("7 处检出位移；未见可检出 ≠ 无变形", 20), 960),
    "footer_rule": (PAD, 1004, W - PAD, 1004.75),
    "footnote": (PAD, 1032 - 13, PAD + text_w("统计口径来自照片检查记录：7 可检出 / 5 未见可检出 / 2 无法判定 / 2 无影像，合计 16。", 15), 1032 + 4),
}

names = list(boxes)
pairs = [(a, b) for i, a in enumerate(names) for b in names[i + 1:]]
overlaps = []
for a, b in pairs:
    ax0, ay0, ax1, ay1 = boxes[a]
    bx0, by0, bx1, by1 = boxes[b]
    if ax0 < bx1 and bx0 < ax1 and ay0 < by1 and by0 < ay1:
        overlaps.append(f"{a}×{b}")

outside = [k for k, (x0, y0, x1, y1) in boxes.items()
           if x0 < PAD - 1 or x1 > W - PAD + 1 or y0 < 0 or y1 > H]

layout_checks = {
    "L1-overlap": {"desc": "元素两两不相交", "expect": 0, "actual": len(overlaps), "pass": not overlaps},
    "L2-outside": {"desc": "元素不越出安全区（PAD=96）", "expect": 0, "actual": len(outside), "pass": not outside},
    "L3-grid-right": {"desc": "网格右界 ≤ 图例左界 1180", "expect": "<= 1180",
                      "actual": round(X0 + grid_w, 1), "pass": X0 + grid_w <= 1180},
    "L4-title-vs-total": {"desc": "标题与合计同一行不重叠", "expect": "gap > 0",
                          "actual": round(boxes["total"][0] - boxes["title"][2], 1),
                          "pass": boxes["total"][0] > boxes["title"][2]},
    "L5-conclusion-vs-footer": {"desc": "结论条不覆盖页脚分隔线（1004）", "expect": "< 1004",
                                "actual": boxes["conclusion"][3], "pass": boxes["conclusion"][3] < 1004},
    "L6-legend-vs-total": {"desc": "图例不与合计重叠（合计在上、图例在下）", "expect": "gap > 0",
                           "actual": round(boxes["legend"][1] - boxes["total"][3], 1),
                           "pass": boxes["legend"][1] > boxes["total"][3]},
}

checks = {}
for k, v in {**font_checks, **layout_checks}.items():
    checks[k] = v
all_pass = all(v["pass"] for v in checks.values())

res = {"tokens": {"minFact": MIN_FACT, "note": NOTE}, "nodes": nodes,
       "checks": checks, "overlaps": overlaps, "all_pass": all_pass}
(T12 / "t12_font_layout_output.json").write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

md = ["# T12 · S10 字号与版面检查结果", "",
      f"- 令牌：`T.minFact={MIN_FACT}`、`T.note={NOTE}`",
      f"- 文字节点数：{len(nodes)}（最小 {min(n['size'] for n in nodes)}px，最大 {max(n['size'] for n in nodes)}px）",
      f"- 结论：**{'全部通过' if all_pass else '存在未通过项'}**", "",
      "## 1. 文字节点", "",
      "| 字号 | 字重 | 取值方式 | 字族 | 填充 | 内容（截断） |", "|---:|---:|---|---|---|---|"]
for n in nodes:
    md.append(f"| {n['size']} | {n['weight'] or '默认'} | {n['token']} | {n['family']} | {n['fill'] or '—'} | {n['text']} |")
md += ["", "## 2. 检查项", "", "| # | 检查项 | 期望 | 实测 | 结论 |", "|---|---|---|---|---|"]
for k, v in checks.items():
    md.append(f"| {k} | {v['desc']} | {v['expect']} | {v['actual']} | {'通过' if v['pass'] else '不通过'} |")
md += ["", "## 3. 版面盒（设计坐标）", "", "| 元素 | x0 | y0 | x1 | y1 |", "|---|---:|---:|---:|---:|"]
for k, b in boxes.items():
    md.append(f"| {k} | {b[0]:.1f} | {b[1]:.1f} | {b[2]:.1f} | {b[3]:.1f} |")
(T12 / "t12_font_layout_output.md").write_text("\n".join(md) + "\n", encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("nodes:", len(nodes), "all_pass:", all_pass)
