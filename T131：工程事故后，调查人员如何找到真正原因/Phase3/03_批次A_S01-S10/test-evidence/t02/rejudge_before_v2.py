#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T02 补正 · 用修正后的分类表（v2）重新判定「改前」扫描结果。

背景：V1.0 分类表把 3 个承载信息性内容的文字节点判为 deco（装饰），因此改前
基线只统计到 25 项违规。补正复核认定这 3 个节点属信息性文档（note 口径），
分类表修正为 v2。改前状态的源码已随 T02 提交变更，无法重新解析源码，但
font_color_scan_before.json 已逐节点记录 fontSize / fill / text，可直接用
v2 分类表复判，判定函数直接复用 font_color_scan.judge，避免两套口径。

用法：
  python test-evidence/t02/rejudge_before_v2.py \
      --before test-evidence/t02/font_color_scan_before.json \
      --classify test-evidence/t02/font_color_classify_v2.json \
      --out test-evidence/t02/font_color_scan_before_v2.json
"""

import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import font_color_scan as S  # noqa: E402


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--classify", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    data = json.loads(Path(a.before).read_text(encoding="utf-8"))
    S.load_classify(Path(a.classify))

    texts = data["texts"]
    for r in texts:
        r["category_v2"], r["category_reason_v2"] = S.CLASSIFY.get(
            (r["file"], r["line"]), ("UNCLASSIFIED", "未登记分类")
        )
        r["category_v1"] = r.get("category")
        r.update(S.judge(r))

    violations = [r for r in texts if not r["ok"]]
    unclassified = [r for r in texts if r["category"] == "UNCLASSIFIED"]
    dim_on_text = [d for d in data["dim_refs"] if any(
        r["file"] == d["file"] and r["line"] == d["line"] for r in texts
    )]

    data["task"] = "T02 font/color static scan (before state, re-judged with classify v2)"
    data["summary"]["violations"] = len(violations)
    data["summary"]["violations_v1_classify"] = 25
    data["summary"]["unclassified"] = len(unclassified)
    data["summary"]["dim_refs_on_text_nodes"] = len(dim_on_text)

    Path(a.out).write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"before(v2 classify) text nodes : {len(texts)}")
    print(f"violations                     : {len(violations)}  (v1 分类表口径 25)")
    print(f"unclassified                   : {len(unclassified)}")
    print(f"C.dim on text nodes            : {len(dim_on_text)}")
    for r in violations:
        print(f"  {r['file']}:{r['line']}  {r['fontSize']}  {r['fill']}  {r['category']}  "
              + "; ".join(r["problems"]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
