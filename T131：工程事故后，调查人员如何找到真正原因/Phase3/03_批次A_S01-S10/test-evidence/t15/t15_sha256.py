#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T15 · 新增素材 SHA-256 清单（不改动 2026-12-05 的 SHA256_源照片完整清单，另出一份）
范围：本轮新下载的 PDF、两个新抽取目录、清单/来源登记、candidates/、approved/
"""

import csv
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
SRC = ROOT / "资产" / "Phase3" / "源照片"

targets = []
targets.append(SRC / "NTSB_40290162_Photos_of_I35W_Bridge.pdf")
for d in ("_extract_40290162", "_extract39_full", "candidates", "approved"):
    targets += sorted((SRC / d).rglob("*"))
for f in ("_catalog_pairing.json", "_candidates_t15.csv", "_candidates_t15.json", "_sources_t15.md"):
    targets.append(SRC / f)
targets = [p for p in targets if p.is_file()]


def sha(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as fh:
        for blk in iter(lambda: fh.read(1 << 20), b""):
            h.update(blk)
    return h.hexdigest()


rows = []
for p in targets:
    rows.append({
        "file": str(p.relative_to(ROOT)).replace("\\", "/"),
        "bytes": p.stat().st_size,
        "sha256": sha(p),
    })

md = ["# 源照片 · T15 新增素材 SHA-256 清单", "",
      "- 生成时间：2026-12-06",
      "- 范围：NTSB 40290162 卷宗、两个新抽取目录（`_extract_40290162/`、`_extract39_full/`）、"
      "核查表与来源登记、`candidates/`（24 个候选副本）、`approved/`（空目录说明）",
      f"- 文件数：{len(rows)}",
      "- 说明：2026-12-05 的 `SHA256_源照片完整清单.md/.csv` 保持原样，不覆盖；本清单只记本轮新增。",
      "", "| 文件 | 字节 | SHA-256 |", "|---|---:|---|"]
for r in rows:
    md.append(f'| `{r["file"]}` | {r["bytes"]:,} | `{r["sha256"].upper()}` |')
(SRC / "SHA256_T15新增清单.md").write_text("\n".join(md) + "\n", encoding="utf-8")

with open(SRC / "SHA256_T15新增清单.csv", "w", newline="", encoding="utf-8-sig") as fh:
    wr = csv.DictWriter(fh, fieldnames=["file", "bytes", "sha256"])
    wr.writeheader()
    for r in rows:
        wr.writerow({**r, "sha256": r["sha256"].upper()})

print(f"已写 SHA256_T15新增清单.md/.csv，共 {len(rows)} 个文件")
