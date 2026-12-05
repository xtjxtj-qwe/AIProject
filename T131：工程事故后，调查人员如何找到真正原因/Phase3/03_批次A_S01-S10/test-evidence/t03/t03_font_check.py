#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T03 · S01 字号 / 颜色检查（只查本任务新增或改动的文件，不触碰 T02 已冻结的扫描证据）

检查对象：src/scenes/PhotoArchive.tsx、src/Root.tsx
规则（沿用 T02 令牌）：
  - 事实 / 免责 / 数据解释 >= 15px，且不得用 C.dim
  - 注记 >= 13px，且不得用 C.dim
  - 低于 13px 只允许纯装饰，且必须在 ALLOW_DECO 中说明理由

用法（在工程根目录 03_批次A_S01-S10 下）：
  python test-evidence/t03/t03_font_check.py
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t03"
FILES = ["src/scenes/PhotoArchive.tsx", "src/Root.tsx"]

MIN_FACT, MIN_NOTE = 15, 13
TOKENS = {"T.minFact": MIN_FACT, "T.note": MIN_NOTE}

TEXT_OPEN = re.compile(r"<text\b((?:[^<>{}]|\{[^{}]*\})*)>", re.S)
ATTR_SIZE = re.compile(r"fontSize=\{?([^}\s]+)\}?")
ATTR_FILL = re.compile(r"fill=\{((?:[^{}]|\{[^{}]*\})*)\}")

# 低于 13px 的装饰字符白名单（本任务无此类节点；如有必须在此写理由）
ALLOW_DECO: dict = {}

# 语义分类：键 = 文件相对路径 + <text 起始行号
CLASSIFY = {
    "src/scenes/PhotoArchive.tsx:38": ("note", "档案表字段名（拍摄时间/摄制单位/…），注记，15px"),
    "src/scenes/PhotoArchive.tsx:41": ("fact", "档案表字段值，事实信息，17px"),
    "src/scenes/PhotoArchive.tsx:81": ("note", "素材槽单行状态说明「C1 档案照片 · 待置入」，注记，15px"),
    "src/scenes/PhotoArchive.tsx:92": ("note", "照片编号行「MVC-010F · Figure 3」，注记，13px"),
}


def px(raw):
    if raw is None:
        return None
    s = str(raw).strip()
    if s in TOKENS:
        return float(TOKENS[s])
    try:
        return float(s)
    except ValueError:
        return None


def strip_jsx(raw: str) -> str:
    s = re.sub(r"\{[^{}]*\}", "…", raw.strip())
    return re.sub(r"\s+", " ", s).strip()


def main() -> int:
    rows = []
    for rel in FILES:
        p = ROOT / rel
        src = p.read_text(encoding="utf-8")
        for m in TEXT_OPEN.finditer(src):
            attrs = m.group(1)
            close = src.find("</text>", m.end())
            if close < 0:
                continue
            line = src[: m.start()].count("\n") + 1
            size = ATTR_SIZE.search(attrs)
            fill = ATTR_FILL.search(attrs)
            rows.append({
                "file": rel,
                "line": line,
                "fontSize": size.group(1) if size else None,
                "fill": fill.group(1).strip() if fill else None,
                "text": strip_jsx(src[m.end():close])[:90],
            })

    problems = []
    for r in rows:
        cat, why = CLASSIFY.get(f"{r['file']}:{r['line']}", ("UNCLASSIFIED", "未登记"))
        r["category"], r["reason"] = cat, why
        size = px(r["fontSize"])
        fill = r["fill"] or ""
        if cat == "UNCLASSIFIED":
            problems.append(f"{r['file']}:{r['line']} 未登记分类")
            continue
        if cat in ("fact", "note", "brand"):
            if size is None:
                problems.append(f"{r['file']}:{r['line']} 字号无法判定")
            elif size < (MIN_FACT if cat == "fact" else MIN_NOTE):
                problems.append(f"{r['file']}:{r['line']} {cat} 字号 {size:g} 低于下限")
            if "C.dim" in fill:
                problems.append(f"{r['file']}:{r['line']} C.dim 承载信息性文字")
        if size is not None and size < MIN_NOTE:
            k = f"{r['file']}:{r['line']}"
            if k not in ALLOW_DECO:
                problems.append(f"{k} 字号 {size:g} < 13 且未在 ALLOW_DECO 说明理由")

    # 全文件层面：C.dim 是否出现在文字节点之外（本任务应完全不用 C.dim）
    dim_refs = []
    for rel in FILES:
        src = (ROOT / rel).read_text(encoding="utf-8")
        for m in re.finditer(r"C\.dim", src):
            dim_refs.append({"file": rel, "line": src[: m.start()].count("\n") + 1})

    res = {
        "task": "T03 S01 font/color check",
        "files": FILES,
        "thresholds": {"minFact": MIN_FACT, "minNote": MIN_NOTE},
        "text_nodes": len(rows),
        "problems": problems,
        "dim_refs": dim_refs,
        "nodes": rows,
    }
    (OUT / "t03_font_check_output.json").write_text(
        json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")

    L = ["# T03 · S01 字号 / 颜色检查", "",
         f"检查文件：{'、'.join(f'`{f}`' for f in FILES)}", "",
         f"- 文字节点：{len(rows)}",
         f"- 违规：{len(problems)}",
         f"- `C.dim` 引用：{len(dim_refs)}", "",
         "| 文件:行 | 字号 | 颜色 | 文字 | 分类 | 理由 | 判定 |",
         "|---|---|---|---|---|---|---|"]
    for r in rows:
        L.append(f"| `{r['file']}:{r['line']}` | {r['fontSize']} | {(r['fill'] or '—').replace('C.', '')} | "
                 f"{(r['text'] or '').replace('|', chr(92) + '|')[:38]} | {r['category']} | {r['reason']} | "
                 f"{'通过' if not any(str(r['line']) in p and r['file'] in p for p in problems) else '违规'} |")
    L.append("")
    L.append("结论：" + ("全部通过，无低于下限的信息文字，无 `C.dim` 承载文字。" if not problems else "存在违规，见 JSON。"))
    (OUT / "t03_font_check_output.md").write_text("\n".join(L) + "\n", encoding="utf-8")

    print(f"files        : {len(FILES)}")
    print(f"text nodes   : {len(rows)}")
    print(f"problems     : {len(problems)}")
    for p in problems:
        print("  " + p)
    print(f"C.dim refs   : {len(dim_refs)}")
    for d in dim_refs:
        print(f"  {d['file']}:{d['line']}")
    return 0 if not problems else 1


if __name__ == "__main__":
    raise SystemExit(main())
