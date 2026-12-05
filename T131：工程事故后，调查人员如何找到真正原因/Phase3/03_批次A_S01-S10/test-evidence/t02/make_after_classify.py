#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
由 before 分类表生成 after 分类表。

不按行号硬编码，而是按「文件 + 该文件内文字节点的出现序号」对齐：
T02 只改字号表达式与 fill，不增删任何文字节点，因此序号一一对应。
已人工核对：改前 58 个文字节点，改后仍 58 个，逐文件分布一致。

用法：
  python test-evidence/t02/make_after_classify.py \
      --before-json test-evidence/t02/font_color_scan_before.json \
      --after-json  test-evidence/t02/font_color_scan_after_raw.json \
      --before-classify test-evidence/t02/font_color_classify_before.json \
      --out test-evidence/t02/font_color_classify_after.json
"""

import argparse
import collections
import json
from pathlib import Path


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--before-json", required=True)
    ap.add_argument("--after-json", required=True)
    ap.add_argument("--before-classify", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    before = json.loads(Path(a.before_json).read_text(encoding="utf-8"))
    after = json.loads(Path(a.after_json).read_text(encoding="utf-8"))
    cls = json.loads(Path(a.before_classify).read_text(encoding="utf-8"))

    def index_by_ordinal(scan):
        counter = collections.Counter()
        out = {}
        for row in scan["texts"]:
            n = counter[row["file"]]
            counter[row["file"]] += 1
            out[(row["file"], n)] = row
        return out

    b_idx = index_by_ordinal(before)
    a_idx = index_by_ordinal(after)

    if len(b_idx) != len(a_idx):
        raise SystemExit(f"文字节点数量不一致：before={len(b_idx)} after={len(a_idx)}")

    out = {}
    for (f, n), arow in a_idx.items():
        brow = b_idx[(f, n)]
        key = f"{brow['file']}:{brow['line']}"
        if key not in cls:
            raise SystemExit(f"before 分类表缺少 {key}")
        entry = dict(cls[key])
        entry["before_line"] = brow["line"]
        entry["before_fontSize"] = brow["fontSize"]
        entry["before_fill"] = brow["fill"]
        entry["text"] = arow["text"][:60]
        out[f"{arow['file']}:{arow['line']}"] = entry

    Path(a.out).write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"written {a.out}: {len(out)} entries")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
