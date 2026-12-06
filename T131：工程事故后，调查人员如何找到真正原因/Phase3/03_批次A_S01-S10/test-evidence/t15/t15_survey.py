#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T15 · NTSB 卷宗 40290162《Photos of I-35W bridge》盘点

产出（全部落在 资产/Phase3/源照片/ 下，不覆盖任何既有文件）：
  _extract_40290162/            内嵌影像提取件（能取原始字节流就原样保存，否则整页 pixmap）
  _extract_40290162/_manifest.json  每张图的页码、xref、尺寸、字节数、保存文件名
  _extract_40290162/_pages_text.json 每页文本（用来读图注，判定拍摄方与节点）
"""

import hashlib
import json
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[4]          # …\T131：工程事故后…
SRC = ROOT / "资产" / "Phase3" / "源照片" / "NTSB_40290162_Photos_of_I35W_Bridge.pdf"
OUT = ROOT / "资产" / "Phase3" / "源照片" / "_extract_40290162"
OUT.mkdir(parents=True, exist_ok=True)

doc = pymupdf.open(SRC)
print("pages:", doc.page_count, "sha256:", hashlib.sha256(SRC.read_bytes()).hexdigest())

man, texts = [], {}
for pno in range(doc.page_count):
    page = doc[pno]
    texts[pno + 1] = page.get_text("text")
    for img in page.get_images(full=True):
        xref, w, h = img[0], img[2], img[3]
        try:
            info = doc.extract_image(xref)
        except Exception as e:                                   # noqa
            man.append({"page": pno + 1, "xref": xref, "w": w, "h": h, "error": str(e)})
            continue
        ext = info["ext"]
        name = f"p{pno + 1:02d}_x{xref}_{info['width']}x{info['height']}.{ext}"
        if (OUT / name).exists():                                # 同图跨页重复，只存一份
            name = f"p{pno + 1:02d}_x{xref}_{info['width']}x{info['height']}_dup.{ext}"
        (OUT / name).write_bytes(info["image"])
        man.append({"page": pno + 1, "xref": xref, "w": info["width"], "h": info["height"],
                    "ext": ext, "bytes": len(info["image"]), "file": name,
                    "sha256_12": hashlib.sha256(info["image"]).hexdigest()[:12]})

(OUT / "_manifest.json").write_text(json.dumps({"pdf": SRC.name, "pages": doc.page_count,
                                                "images": man}, ensure_ascii=False, indent=1),
                                   encoding="utf-8")
(OUT / "_pages_text.json").write_text(json.dumps(texts, ensure_ascii=False, indent=1), encoding="utf-8")
doc.close()

print("images:", len(man))
for m in man:
    print(f"  p{m['page']:>2} x{m['xref']:>3} {m.get('w')}x{m.get('h')} {m.get('bytes',0):>8} B  {m.get('file')}")
