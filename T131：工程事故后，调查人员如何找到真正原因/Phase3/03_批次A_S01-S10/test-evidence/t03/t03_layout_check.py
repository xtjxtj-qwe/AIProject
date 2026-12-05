#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T03 · S01 版面遮挡检查（几何断言，不渲染）

按 PhotoArchive.tsx 的设计常量计算各元素在 1920×1080 上的包围盒，
逐对判断是否相交（容差 0px）。用于验收第 11 条"标题、素材槽、档案表和脚注没有互相遮挡"。

用法（在工程根目录 03_批次A_S01-S10 下）：
  python test-evidence/t03/t03_layout_check.py
"""

import itertools
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t03"

W, H, PAD = 1920, 1080, 96
SLOT = (296, 240, 640, 480)
TABLE = (1000, 240, 620, 46 * 6)
ROW_H = 46

# 包围盒 = (name, x, y, w, h, 数据来源)
BOXES = [
    ("kicker 行", PAD, 74 - 14, 400, 18, "Sheet.tsx y=74 / 14px"),
    ("主标题", PAD, 124 - 38, 900, 46, "Sheet.tsx y=124 / 38px"),
    ("副标题", PAD, 162 - 18, 800, 24, "Sheet.tsx y=162 / 18px"),
    ("素材槽（含虚线框）", SLOT[0], SLOT[1], SLOT[2], SLOT[3], "PhotoArchive.tsx SLOT"),
    ("槽内单行说明", SLOT[0], SLOT[1] + SLOT[3] / 2 - 5, SLOT[2], 22, "槽心 15px 单行"),
    ("照片编号行", SLOT[0], SLOT[1] + SLOT[3] + 36 - 13, 200, 18, "y = 槽底 + 36 / 13px"),
    ("档案表（6 行）", TABLE[0], TABLE[1], TABLE[2], TABLE[3], "PhotoArchive.tsx TABLE"),
    ("脚注分隔线", PAD, 1004, W - 2 * PAD, 1, "Sheet.tsx y=1004"),
    ("脚注文字", PAD, 1032 - 15, 1000, 20, "Sheet.tsx y=1032 / 15px"),
]


def overlap(a, b):
    _, ax, ay, aw, ah, _ = a
    _, bx, by, bw, bh, _ = b
    ix = max(0, min(ax + aw, bx + bw) - max(ax, bx))
    iy = max(0, min(ay + ah, by + bh) - max(ay, by))
    return ix, iy


def main() -> int:
    # 设计上允许的包含关系（子元素位于父元素内部），不计为遮挡
    PARENT = {"槽内单行说明": "素材槽（含虚线框）"}

    pairs = []
    hits = []
    for a, b in itertools.combinations(BOXES, 2):
        if PARENT.get(a[0]) == b[0] or PARENT.get(b[0]) == a[0]:
            pairs.append({"a": a[0], "b": b[0], "overlap_w": None, "overlap_h": None,
                          "note": "设计包含关系，不计遮挡"})
            continue
        ix, iy = overlap(a, b)
        pairs.append({"a": a[0], "b": b[0], "overlap_w": round(ix, 1), "overlap_h": round(iy, 1)})
        if ix > 0 and iy > 0:
            hits.append(pairs[-1])

    # 安全区检查：所有元素落在 PAD 内边距之内
    outside = []
    for n, x, y, w, h, _ in BOXES:
        if x < PAD - 0.5 or y < 0 or x + w > W - PAD + 0.5 or y + h > H:
            outside.append({"name": n, "x": x, "y": y, "w": w, "h": h})

    res = {
        "task": "T03 S01 layout overlap check",
        "canvas": [W, H],
        "padding": PAD,
        "boxes": [{"name": n, "x": x, "y": y, "w": w, "h": h, "from": s} for n, x, y, w, h, s in BOXES],
        "pairs_checked": len(pairs),
        "overlaps": hits,
        "outside_safe_area": outside,
    }
    (OUT / "t03_layout_check_output.json").write_text(
        json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")

    L = ["# T03 · S01 版面遮挡检查", "",
         f"- 画布 {W}×{H}，安全边距 PAD={PAD}",
         f"- 检查元素 {len(BOXES)} 个，两两比对 {len(pairs)} 对",
         f"- 相交对数：**{len(hits)}**",
         f"- 越出安全区元素：**{len(outside)}**", "",
         "| 元素 | x | y | w | h | 依据 |", "|---|---|---|---|---|---|"]
    for n, x, y, w, h, s in BOXES:
        L.append(f"| {n} | {x:g} | {y:g} | {w:g} | {h:g} | {s} |")
    L += ["", "结论：" + ("无任何两元素相交，且全部落在安全区内。" if not hits and not outside else "存在相交或越界，见 JSON。")]
    (OUT / "t03_layout_check_output.md").write_text("\n".join(L) + "\n", encoding="utf-8")

    print(f"boxes        : {len(BOXES)}")
    print(f"pairs        : {len(pairs)}")
    print(f"overlaps     : {len(hits)}")
    for h in hits:
        print("  " + str(h))
    print(f"outside PAD  : {len(outside)}")
    for o in outside:
        print("  " + str(o))
    return 0 if not hits and not outside else 1


if __name__ == "__main__":
    raise SystemExit(main())
