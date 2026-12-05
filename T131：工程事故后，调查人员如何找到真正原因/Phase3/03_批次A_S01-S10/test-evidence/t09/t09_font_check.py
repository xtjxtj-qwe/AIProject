#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T09 · S07 文字节点字号 / 颜色检查（静态代码扫描）

范围：`src/scenes/ScaleCalibration.tsx`（本镜自有文字节点）
口径：T02 令牌（fact ≥15 且禁 C.dim；note ≥13 且禁 C.dim；deco 无下限但须写明理由）

输出：t09_font_check_output.json / .md
用法（工程根目录）：python -X utf8 test-evidence/t09/t09_font_check.py
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
T09 = ROOT / "test-evidence" / "t09"
SRC = ROOT / "src" / "scenes" / "ScaleCalibration.tsx"
THEME = ROOT / "src" / "theme.ts"

theme = THEME.read_text(encoding="utf-8")
TOKENS = {
    "T.minFact": int(re.search(r"minFact:\s*(\d+)", theme).group(1)),
    "T.note": int(re.search(r"note:\s*(\d+)", theme).group(1)),
}

text = SRC.read_text(encoding="utf-8")

# 逐个 <text ...> ... </text>（允许花括号内含 >）
node_re = re.compile(r"<text\b(.*?)>\s*(.*?)\s*</text>", re.S)
nodes = []
for i, m in enumerate(node_re.finditer(text), start=1):
    attrs, body = m.group(1), m.group(2)
    line = text[: m.start()].count("\n") + 1
    fs = re.search(r"fontSize=\{([^}]+)\}", attrs)
    fill = re.search(r"fill=\{([^}]+)\}", attrs)
    size_raw = fs.group(1).strip() if fs else "?"
    size = TOKENS.get(size_raw)
    if size is None:
        try:
            size = int(float(size_raw))
        except ValueError:
            size = None
    fill_raw = fill.group(1).strip() if fill else "?"
    nodes.append(
        {
            "n": i,
            "line": line,
            "text": " ".join(body.split()),
            "fontSize_raw": size_raw,
            "fontSize": size,
            "fill": fill_raw,
        }
    )

# 人工分类（本镜只有事实性文字，无纯装饰文字）
CLASSIFY = {1: "fact", 2: "fact", 3: "fact", 4: "fact", 5: "fact", 6: "fact", 7: "fact"}

problems = []
for nd in nodes:
    cls = CLASSIFY.get(nd["n"])
    nd["class"] = cls
    if cls is None:
        problems.append(f"未分类：第 {nd['n']} 个文字节点（行 {nd['line']}）{nd['text']}")
        continue
    if nd["fontSize"] is None:
        problems.append(f"字号无法解析：{nd['text']}")
        continue
    if cls in ("fact", "note", "brand"):
        floor = TOKENS["T.minFact"] if cls == "fact" else TOKENS["T.note"]
        if nd["fontSize"] < floor:
            problems.append(f"{cls} 字号 {nd['fontSize']} < {floor}：{nd['text']}")
        if "C.dim" in nd["fill"]:
            problems.append(f"{cls} 使用 C.dim：{nd['text']}")

dim_refs = len(re.findall(r"C\.dim", text))
below13 = [nd for nd in nodes if nd["fontSize"] is not None and nd["fontSize"] < 13]

out = {
    "file": "src/scenes/ScaleCalibration.tsx",
    "tokens": TOKENS,
    "nodes": nodes,
    "problems": problems,
    "C_dim_refs": dim_refs,
    "below_13_nodes": len(below13),
    "pass": len(problems) == 0 and dim_refs == 0,
}
(T09 / "t09_font_check_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

md = ["# T09 · S07 字号 / 颜色检查（静态代码扫描）", ""]
md.append(f"- 文件：`{out['file']}`（{len(nodes)} 个文字节点）")
md.append(f"- 令牌：`T.minFact = {TOKENS['T.minFact']}`、`T.note = {TOKENS['T.note']}`（读自 `src/theme.ts`）")
md.append("")
md.append("| # | 行 | 文字 | 字号 | 颜色 | 分类 |")
md.append("|---|---|---|---|---|---|")
for nd in nodes:
    md.append(f"| {nd['n']} | {nd['line']} | {nd['text']} | {nd['fontSize']} | `{nd['fill']}` | {nd['class']} |")
md.append("")
md.append(f"- `C.dim` 引用：{dim_refs} 处")
md.append(f"- <13px 文字节点：{len(below13)} 个")
md.append(f"- 问题：{len(problems)} 项")
for p in problems:
    md.append(f"  - {p}")
md.append("")
md.append(f"**结论：{'通过' if out['pass'] else '不通过'}**")
md.append("")
(T09 / "t09_font_check_output.md").write_text("\n".join(md), encoding="utf-8")

print(f"nodes={len(nodes)} problems={len(problems)} C.dim={dim_refs} pass={out['pass']}")
for p in problems:
    print(" -", p)
