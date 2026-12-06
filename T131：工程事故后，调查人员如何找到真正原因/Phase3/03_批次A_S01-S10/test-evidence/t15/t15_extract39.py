#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T15 · NTSB 卷宗 40295468《Pre-Collapse Images – Nodes U10 and L11》全量抽取

既有 `_extract39/` 只抽了前 6 张，本脚本补齐全量并落 manifest 与逐页文本，
用于判定每张图的拍摄方、节点与日期戳（既有 6 张不动，避免覆盖）。
"""

import hashlib
import json
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[4]
SRC = ROOT / "资产" / "Phase3" / "源照片" / "NTSB_39_PreCollapse_Images_U10_L11.pdf"
OUT = ROOT / "资产" / "Phase3" / "源照片" / "_extract39_full"
OUT.mkdir(parents=True, exist_ok=True)

doc = pymupdf.open(SRC)
man, texts = [], {}
for pno in range(doc.page_count):
    page = doc[pno]
    t = page.get_text("text")
    texts[pno + 1] = t
    for img in page.get_images(full=True):
        xref = img[0]
        try:
            info = doc.extract_image(xref)
        except Exception as e:                                   # noqa
            man.append({"page": pno + 1, "xref": xref, "error": str(e)})
            continue
        name = f"p{pno + 1:02d}_x{xref}_{info['width']}x{info['height']}.{info['ext']}"
        if not (OUT / name).exists():
            (OUT / name).write_bytes(info["image"])
        man.append({"page": pno + 1, "xref": xref, "w": info["width"], "h": info["height"],
                    "ext": info["ext"], "bytes": len(info["image"]), "file": name,
                    "sha256_12": hashlib.sha256(info["image"]).hexdigest()[:12]})

(OUT / "_manifest.json").write_text(
    json.dumps({"pdf": SRC.name, "sha256": hashlib.sha256(SRC.read_bytes()).hexdigest(),
                "pages": doc.page_count, "images": man}, ensure_ascii=False, indent=1), encoding="utf-8")
(OUT / "_pages_text.json").write_text(json.dumps(texts, ensure_ascii=False, indent=1), encoding="utf-8")
doc.close()

print("pages:", len(texts), "images:", len(man))
for p in sorted(texts, key=int):
    head = " / ".join([ln.strip() for ln in texts[p].splitlines() if ln.strip()][:4])
    print(f"p{p:>2} {len([m for m in man if m['page'] == p])} img | {head[:150]}")
