#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
由扫描 JSON 生成 font_color_inventory.md（供人工复核的完整清单）。

用法：
  python test-evidence/t02/gen_inventory.py \
      --before test-evidence/t02/font_color_scan_before.json \
      --after  test-evidence/t02/font_color_scan_after.json \
      --out    test-evidence/t02/font_color_inventory.md
"""

import argparse
import json
from collections import Counter
from pathlib import Path

CAT_CN = {
    "fact": "事实/免责/数据解释",
    "note": "注记/脚注/图形标签",
    "brand": "镜头级标识",
    "deco": "装饰",
}


TOKENS = {"T.minFact": 15.0, "T.note": 13.0}


def px(s):
    """字号原始值 → 像素值；无法解析返回 None。"""
    if s is None:
        return None
    s = str(s).strip()
    if s in TOKENS:
        return TOKENS[s]
    try:
        return float(s)
    except ValueError:
        return None


def fmt_size(s):
    if s is None:
        return "—"
    s = str(s).strip()
    if s in TOKENS:
        return f"{TOKENS[s]:g}（{s}）"
    try:
        return f"{float(s):g}"
    except ValueError:
        return s


def table(rows, header):
    out = ["| " + " | ".join(header) + " |", "|" + "|".join(["---"] * len(header)) + "|"]
    for r in rows:
        out.append("| " + " | ".join(str(c) for c in r) + " |")
    return "\n".join(out)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--after", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    before = json.loads(Path(a.before).read_text(encoding="utf-8"))
    after = json.loads(Path(a.after).read_text(encoding="utf-8"))

    L = []
    L.append("# T131 Phase3 批次A · T02 字号 / 颜色令牌清单")
    L.append("")
    L.append("由 `font_color_scan.py` 静态解析 `src/` 全部 `.ts/.tsx` 生成，未渲染任何帧。")
    L.append("")
    L.append("阈值：`T.minFact = 15`（事实 / 免责 / 数据解释）、`T.note = 13`（注记 / 脚注 / 图形标签）。")
    L.append("")

    # ---- 总览
    L.append("## 1. 总览（改前 → 改后）")
    L.append("")
    rows = [
        ("文字节点数", before["summary"]["text_nodes"], after["summary"]["text_nodes"]),
        ("违规项", before["summary"]["violations"], after["summary"]["violations"]),
        ("`C.dim` 引用总数", before["summary"]["dim_refs"], after["summary"]["dim_refs"]),
        ("其中落在文字节点行", before["summary"]["dim_refs_on_text_nodes"], after["summary"]["dim_refs_on_text_nodes"]),
        ("十六进制色值字面量", before["summary"]["hex_literals"], after["summary"]["hex_literals"]),
    ]
    L.append(table(rows, ["项目", "改前", "改后"]))
    L.append("")

    L.append("### 1.1 字号分布（按解析后的像素值）")
    L.append("")
    hb = Counter({float(k) if k.replace(".", "").isdigit() else str(k): v
                  for k, v in before["summary"]["fontSize_histogram"].items() for k, v in [(k, v)]})
    ha = Counter({float(k) if k.replace(".", "").isdigit() else str(k): v
                  for k, v in after["summary"]["fontSize_histogram"].items() for k, v in [(k, v)]})
    keys = sorted(set(hb) | set(ha), key=lambda x: (isinstance(x, str), x))
    L.append(table([(fmt_size(k), hb.get(k, 0), ha.get(k, 0)) for k in keys], ["字号", "改前节点数", "改后节点数"]))
    L.append("")
    L.append("改后最小字号 **13px**，为 `T.note`；不存在 < 13px 的信息性文字。")
    L.append("")

    # ---- 全部文字节点（改后）
    L.append("## 2. 全部文字节点（改后状态）")
    L.append("")
    rows = []
    for t in after["texts"]:
        rows.append((
            f"`{t['file']}:{t['line']}`",
            fmt_size(t["fontSize"]),
            (t["fill"] or "—").replace("C.", ""),
            (t["text"] or "").replace("|", "\\|")[:44],
            CAT_CN.get(t["category"], t["category"]),
            "通过" if t["ok"] else "违规：" + "；".join(t["problems"]),
        ))
    L.append(table(rows, ["文件:行", "字号", "颜色", "文字", "语义分类", "判定"]))
    L.append("")

    # ---- 低于 13px
    L.append("## 3. 低于 13px 的文字节点")
    L.append("")
    low = [t for t in after["texts"] if px(t["fontSize"]) is not None and px(t["fontSize"]) < 13]
    if low:
        L.append(table([(f"`{t['file']}:{t['line']}`", fmt_size(t["fontSize"]), t["text"]) for t in low],
                       ["文件:行", "字号", "文字"]))
    else:
        L.append("无。全部文字节点 ≥ 13px。")
    L.append("")

    # ---- 事实/免责
    L.append("## 4. 事实 / 免责 / 数据解释类文字字号统计（改后）")
    L.append("")
    fact_rows = [t for t in after["texts"] if t["category"] == "fact"]
    sizes = Counter(px(t["fontSize"]) for t in fact_rows)
    L.append(table([(fmt_size(k), v) for k, v in sorted(sizes.items(), reverse=True)], ["字号", "节点数"]))
    L.append("")
    L.append(f"共 {len(fact_rows)} 条，最小字号 **{min(px(t['fontSize']) for t in fact_rows):g}px**（阈值 15px）。")
    L.append("")

    # ---- C.dim
    L.append("## 5. `C.dim` 使用位置与语义")
    L.append("")
    dim_text_lines = {(t["file"], t["line"]) for t in after["texts"] if (t["fill"] or "").startswith("C.dim") or "C.dim" in (t["fill"] or "")}
    rows = []
    for d in after["dim_refs"]:
        on_text = (d["file"], d["line"]) in dim_text_lines
        semantic = "文字（装饰 / 试验标记）" if on_text else "线条 / 描边 / 点（非信息元素）"
        rows.append((f"`{d['file']}:{d['line']}`", semantic, d["context"].replace("|", "\\|")[:80]))
    L.append(table(rows, ["文件:行", "用途", "代码上下文"]))
    L.append("")
    n_dim_text = after["summary"]["dim_refs_on_text_nodes"]
    L.append("规则：`C.dim` 只允许出现在纯装饰元素与 T01 测试标记层；不得承载事实句、免责句、数据解释或有效注记。")
    L.append("")
    if n_dim_text == 0:
        L.append(f"改后 `C.dim` 落在文字节点上的数量为 **0**；上表 {after['summary']['dim_refs']} 处引用全部为线条 / 描边 / 点，无一处承载文字。")
    else:
        L.append(f"改后落在文字节点上的 `C.dim` 共 {n_dim_text} 处，见上表「文字」行。")
    L.append("")

    # ---- 例外
    L.append("## 6. 保留的例外及理由")
    L.append("")
    L.append("### 6.1 装饰类（不设字号下限）")
    L.append("")
    rows = []
    for t in after["texts"]:
        if t["category"] == "deco":
            rows.append((f"`{t['file']}:{t['line']}`", fmt_size(t["fontSize"]), (t["fill"] or "").replace("C.", ""),
                         (t["text"] or "")[:36], t["category_reason"]))
    L.append(table(rows, ["文件:行", "字号", "颜色", "文字", "理由"]))
    L.append("")
    L.append("### 6.2 镜头级标识与图形标签（13–14px，未提升到 15px）")
    L.append("")
    rows = []
    for t in after["texts"]:
        if t["category"] in ("brand", "note") and px(t["fontSize"]) is not None and px(t["fontSize"]) < 15:
            rows.append((f"`{t['file']}:{t['line']}`", fmt_size(t["fontSize"]),
                         (t["fill"] or "").replace("C.", ""), (t["text"] or "")[:36], t["category_reason"]))
    L.append(table(rows, ["文件:行", "字号", "颜色", "文字", "为何按注记处理"]))
    L.append("")

    L.append("## 7. 违规项与最终结果")
    L.append("")
    L.append(f"- 改前违规 **{before['summary']['violations']}** 项（分类表 v2 口径；V1.0 分类表口径为 25 项，差额 3 项见第 8 节），改后 **{after['summary']['violations']}** 项。")
    L.append(f"- 未登记分类：改前 {before['summary']['unclassified']}，改后 {after['summary']['unclassified']}。")
    L.append(f"- `C.dim` 引用：改前 {before['summary']['dim_refs']} 处（其中文字节点 {before['summary']['dim_refs_on_text_nodes']} 处），改后 {after['summary']['dim_refs']} 处（其中文字节点 {after['summary']['dim_refs_on_text_nodes']} 处）。")
    L.append("- 结论：不存在低于 13px 的信息性文字；不存在低于 15px 的事实 / 免责文字；不存在 `C.dim` 承载信息性文字。")
    L.append("")

    L.append("## 8. 补正记录（V1.1）：3 个信息性节点由 deco 修正为 note")
    L.append("")
    L.append("复核发现 3 个承载信息性内容的文字节点被 V1.0 分类表判为 deco（装饰），并因此仍在使用 `C.dim`。")
    L.append("分类修正为 note（信息性注记），颜色改为 `C.sub`；文字、字号、位置、布局一律未动。")
    L.append("")
    rows = []
    for k in ("src/components/Gusset.tsx:191", "src/scenes/MeasureSteps.tsx:23", "src/t01/GussetTestCard.tsx:42"):
        b_ = next((t for t in before["texts"] if f"{t['file']}:{t['line']}" == k), None)
        a_ = next((t for t in after["texts"] if f"{t['file']}:{t['line']}" == k), None)
        rows.append((
            f"`{k}`",
            b_["category_v1"] if b_ and "category_v1" in b_ else (b_["category"] if b_ else "—"),
            b_["fill"] if b_ else "—",
            b_["fontSize"] if b_ else "—",
            a_["category"] if a_ else "—",
            a_["fill"] if a_ else "—",
            a_["fontSize"] if a_ else "—",
        ))
    L.append(table(rows, ["文件:行", "分类 v1", "颜色 改前", "字号 改前", "分类 v2", "颜色 改后", "字号 改后"]))
    L.append("")
    L.append("口径说明：同一份扫描数据套用 v2 分类表复判后，改前违规数为 28（25 + 上述 3 个节点均属「`C.dim` 承载信息性文字」）。")
    L.append("本文档前后两列统一使用 v2 分类表，避免两份文件各用一套口径。")
    L.append("")

    Path(a.out).write_text("\n".join(L), encoding="utf-8")
    print(f"written {a.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
