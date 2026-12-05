#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T131 Phase3 批次A · T02 字号 / 颜色令牌静态扫描

只做静态解析，不渲染任何帧。扫描范围：工程根目录下 src/ 全部 .ts/.tsx。

提取对象：
  1. 每个 <text ...>...</text> 节点：所在文件、起始行、fontSize、fill、文本内容
  2. 数据驱动的 fontSize（fontSize={变量}）单独标记，避免漏检
  3. 全部 C.dim 引用（含非文字用途：线条/描边）
  4. 直接写死的颜色值（"#RRGGBB"）

分类与判定：
  - 分类来自脚本内 CLASSIFY 表（逐条人工判定，键 = 文件相对路径 + 起始行号）
  - 未在表中登记的条目输出 category="UNCLASSIFIED"，由人工补登记后重跑
  - 判定规则：
      fact  → 字号必须 >= 15，且 fill 不得为 C.dim
      note  → 字号必须 >= 13，且 fill 不得为 C.dim
      brand → 字号必须 >= 13（栏目名/镜头级标识，非事实句）
      deco  → 无字号下限（装饰性字符/图形标签），必须写明理由
      graphic → 非文字元素（线条、描边、点），只登记 C.dim 用途

用法：
  python test-evidence/t02/font_color_scan.py --out test-evidence/t02/font_color_scan_before.json
"""

import argparse
import io
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]          # …\03_批次A_S01-S10
SRC = ROOT / "src"

MIN_FACT = 15
MIN_NOTE = 13

# 字号令牌解析：src/theme.ts 中 T = { minFact: 15, note: 13 }
TOKENS = {"T.minFact": MIN_FACT, "T.note": MIN_NOTE}


def resolve_size(raw):
    """把 15 / "15" / "T.minFact" 统一解析为数值；无法解析返回 None。"""
    if raw is None:
        return None
    s = str(raw).strip()
    if s in TOKENS:
        return float(TOKENS[s])
    try:
        return float(s)
    except ValueError:
        return None

TEXT_OPEN = re.compile(r"<text\b((?:[^<>{}]|\{[^{}]*\})*)>", re.S)
ATTR_SIZE = re.compile(r"fontSize=\{?([^}\s]+)\}?")
ATTR_FILL = re.compile(r"fill=\{((?:[^{}]|\{[^{}]*\})*)\}")
HEX_RE = re.compile(r'"#([0-9A-Fa-f]{6})"')

# ---------------------------------------------------------------- 分类表
# key: (相对路径, <text 起始行号) ; value: (category, reason)
CLASSIFY = {}


def load_classify(path: Path):
    if not path.exists():
        return
    data = json.loads(path.read_text(encoding="utf-8"))
    for k, v in data.items():
        f, ln = k.rsplit(":", 1)
        CLASSIFY[(f, int(ln))] = (v["category"], v["reason"])


def strip_jsx(raw: str) -> str:
    s = raw.strip()
    s = re.sub(r"\{[^{}]*\}", "…", s)          # 表达式占位
    s = re.sub(r"\s+", " ", s)
    return s.strip()


def scan_texts():
    rows = []
    for p in sorted(SRC.rglob("*")):
        if p.suffix not in (".ts", ".tsx"):
            continue
        src = p.read_text(encoding="utf-8")
        rel = p.relative_to(ROOT).as_posix()
        for m in TEXT_OPEN.finditer(src):
            attrs = m.group(1)
            close = src.find("</text>", m.end())
            if close < 0:
                continue
            body = src[m.end(): close]
            line = src[: m.start()].count("\n") + 1
            size_m = ATTR_SIZE.search(attrs)
            fill_m = ATTR_FILL.search(attrs)
            size = size_m.group(1) if size_m else None
            fill = fill_m.group(1).strip() if fill_m else None
            rows.append(
                {
                    "file": rel,
                    "line": line,
                    "fontSize": size,
                    "fill": fill,
                    "text": strip_jsx(body)[:120],
                }
            )
    return rows


def scan_dynamic_text():
    """<text ...> 里 fontSize 为变量 / 无 fontSize 属性的节点，单列一份，防止漏检。"""
    rows = []
    for p in sorted(SRC.rglob("*")):
        if p.suffix not in (".ts", ".tsx"):
            continue
        src = p.read_text(encoding="utf-8")
        rel = p.relative_to(ROOT).as_posix()
        for m in re.finditer(r"<text\b([^>]*?)>", src, re.S):
            attrs = m.group(1)
            size_m = ATTR_SIZE.search(attrs)
            if not size_m:
                line = src[: m.start()].count("\n") + 1
                rows.append({"file": rel, "line": line, "fontSize": None, "note": "无 fontSize 属性（继承默认 16px）"})
            elif not re.fullmatch(r"[\d.]+", size_m.group(1)):
                line = src[: m.start()].count("\n") + 1
                rows.append({"file": rel, "line": line, "fontSize": size_m.group(1), "note": "fontSize 为变量"})
    return rows


def scan_dim():
    rows = []
    for p in sorted(SRC.rglob("*")):
        if p.suffix not in (".ts", ".tsx"):
            continue
        src = p.read_text(encoding="utf-8")
        rel = p.relative_to(ROOT).as_posix()
        for m in re.finditer(r"C\.dim", src):
            line = src[: m.start()].count("\n") + 1
            ctx = src.splitlines()[line - 1].strip()[:120]
            rows.append({"file": rel, "line": line, "context": ctx})
    return rows


def scan_hex():
    rows = []
    for p in sorted(SRC.rglob("*")):
        if p.suffix not in (".ts", ".tsx"):
            continue
        src = p.read_text(encoding="utf-8")
        rel = p.relative_to(ROOT).as_posix()
        for m in HEX_RE.finditer(src):
            line = src[: m.start()].count("\n") + 1
            ctx = src.splitlines()[line - 1].strip()[:120]
            rows.append({"file": rel, "line": line, "hex": "#" + m.group(1), "context": ctx})
    return rows


def judge(row):
    cat, reason = CLASSIFY.get((row["file"], row["line"]), ("UNCLASSIFIED", "未登记分类"))
    size = row["fontSize"]
    fill = row["fill"] or ""
    problems = []
    size_n = resolve_size(size)

    if cat == "fact":
        if size_n is None:
            problems.append("字号无法静态判定")
        elif size_n < MIN_FACT:
            problems.append(f"事实/免责字号 {size_n:g} < {MIN_FACT}")
    elif cat in ("note", "brand"):
        if size_n is None:
            problems.append("字号无法静态判定")
        elif size_n < MIN_NOTE:
            problems.append(f"注记字号 {size_n:g} < {MIN_NOTE}")

    if cat in ("fact", "note") and "C.dim" in fill:
        problems.append("C.dim 承载信息性文字")

    return {
        "category": cat,
        "category_reason": reason,
        "problems": problems,
        "ok": not problems,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--classify", default=str(Path(__file__).with_name("font_color_classify.json")))
    args = ap.parse_args()

    load_classify(Path(args.classify))

    texts = scan_texts()
    for r in texts:
        r.update(judge(r))

    unclassified = [r for r in texts if r["category"] == "UNCLASSIFIED"]
    violations = [r for r in texts if not r["ok"]]

    size_hist = {}
    for r in texts:
        k = resolve_size(r["fontSize"]) if r["fontSize"] is not None else "dynamic"
        size_hist[k] = size_hist.get(k, 0) + 1

    dim_rows = scan_dim()
    dim_on_text = [d for d in dim_rows if any(
        r["file"] == d["file"] and r["line"] == d["line"] for r in texts
    )]

    result = {
        "task": "T02 font/color static scan",
        "root": str(ROOT),
        "thresholds": {"minFact": MIN_FACT, "minNote": MIN_NOTE},
        "summary": {
            "text_nodes": len(texts),
            "violations": len(violations),
            "unclassified": len(unclassified),
            "dim_refs": len(dim_rows),
            "dim_refs_on_text_nodes": len(dim_on_text),
            "hex_literals": len(scan_hex()),
            "fontSize_histogram": dict(sorted(size_hist.items(), key=lambda kv: str(kv[0]))),
        },
        "texts": texts,
        "dynamic_text": scan_dynamic_text(),
        "dim_refs": dim_rows,
        "hex_literals": scan_hex(),
    }

    Path(args.out).write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"text nodes        : {len(texts)}")
    print(f"violations        : {len(violations)}")
    print(f"unclassified      : {len(unclassified)}")
    print(f"C.dim refs        : {len(dim_rows)}  (其中落在文字节点行上 {len(dim_on_text)})")
    print(f"hex literals      : {len(scan_hex())}")
    print(f"fontSize histogram: {result['summary']['fontSize_histogram']}")
    if unclassified:
        print("\n[未登记分类]")
        for r in unclassified:
            print(f"  {r['file']}:{r['line']}  {r['fontSize']}  {r['fill']}  {r['text'][:40]}")
    if violations:
        print("\n[当前违规]")
        for r in violations:
            print(f"  {r['file']}:{r['line']}  {r['fontSize']}  {r['fill']}  {r['category']}  " + "; ".join(r["problems"]))
    return 0


if __name__ == "__main__":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    raise SystemExit(main())
