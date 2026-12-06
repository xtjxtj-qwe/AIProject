#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T15 · 图注配对（按同页内 x 顺序一一对应）

三份卷宗都是每页两张图左/右排列、图注各自贴在图上/下方，因此按
"同页图片按 x 排序" ↔ "同页含 Source / Figure 的文本块按 x 排序" 一一对应最稳。
输出 资产/Phase3/源照片/_catalog_pairing.json
"""

import json
import re
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[4]
SRC_DIR = ROOT / "资产" / "Phase3" / "源照片"
PDFS = {
    "NTSB_39": (SRC_DIR / "NTSB_39_PreCollapse_Images_U10_L11.pdf", r"Source|Precollaps|Collaps"),
    "NTSB_38": (SRC_DIR / "NTSB_38_GussetPlate_PhotoMeasurements.pdf", r"Figure\s*\d"),
    "NTSB_40290162": (SRC_DIR / "NTSB_40290162_Photos_of_I35W_Bridge.pdf", r"[A-Za-z]{4,}"),
}


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


out = {}
for tag, (path, pat) in PDFS.items():
    doc = pymupdf.open(path)
    rows = []
    for pno in range(doc.page_count):
        page = doc[pno]
        imgs = []
        for im in page.get_images(full=True):
            try:
                b = page.get_image_bbox(im)
            except Exception:                                   # noqa
                continue
            imgs.append({"xref": im[0], "x0": b.x0, "y0": b.y0, "x1": b.x1, "y1": b.y1,
                         "w": b.width, "h": b.height})
        if not imgs:
            continue
        imgs.sort(key=lambda r: (round(r["x0"] / 50), r["y0"]))
        caps = []
        for (x0, y0, x1, y1, text, *_r) in page.get_text("blocks"):
            t = norm(text)
            if not t or not re.search(pat, t):
                continue
            if re.fullmatch(r"(May 8, 2008|[\d\s]+|U10-L11 Precollapse|Page \d+.*)", t):
                continue
            caps.append({"x0": x0, "y0": y0, "t": t})
        caps.sort(key=lambda c: round(c["x0"] / 50))
        for i, im in enumerate(imgs):
            cap = caps[i]["t"] if i < len(caps) else ""
            rows.append({"page": pno + 1, "xref": im["xref"],
                         "box": [round(im["x0"]), round(im["y0"]), round(im["x1"]), round(im["y1"])],
                         "caption": cap})
    out[tag] = {"pdf": path.name, "pages": doc.page_count, "rows": rows}
    doc.close()

(SRC_DIR / "_catalog_pairing.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
for tag in PDFS:
    d = out[tag]
    print(f"##### {tag} pages={d['pages']} imgs={len(d['rows'])}")
    for r in d["rows"]:
        print(f"  p{r['page']:>2} x{r['xref']:>3} | {r['caption'][:150]}")
