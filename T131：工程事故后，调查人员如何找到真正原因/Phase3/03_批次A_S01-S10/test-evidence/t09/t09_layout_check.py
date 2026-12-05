#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T09 · S07 版面检查（设计坐标推算 + 安全区）

说明：本脚本比对的是**由源码常量推出的设计矩形**（板边/标尺/刻度的屏幕投影取
`t09_geometry_output.json` 的实测值），不是像素级墨迹测量；像素层的位置另有
`t09_verify.py` 用渲染帧复核。两者不可互相替代。

输出：t09_layout_check_output.json / .md
用法（工程根目录）：python -X utf8 test-evidence/t09/t09_layout_check.py
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
T09 = ROOT / "test-evidence" / "t09"

geo = json.loads((T09 / "t09_geometry_output.json").read_text(encoding="utf-8"))
d = geo["derived"]
edge_x = d["edge_top_end"]["x"]
ruler_x = d["ruler_x_end"]

PAD = 96
W, H = 1920, 1080

# 元素盒（x0,y0,x1,y1）；文字块按其字号与最长行宽保守估计
boxes = {
    "header_kicker": (PAD, 56, PAD + 320, 80),
    "header_title": (PAD, 86, PAD + 486, 132),
    "plate": (d["edge_bot_end"]["x"] - 552, edge_x and d["edge_top_end"]["y"], d["edge_bot_end"]["x"], d["edge_bot_end"]["y"]),
    "ruler_with_ticks": (ruler_x - 9, d["edge_top_end"]["y"] - 2, ruler_x + 14, d["edge_bot_end"]["y"] + 2),
    "value_block": (930, 502, 1180, 616),
    "side_block": (1420, 306, 1824, 414),
    "footnote": (PAD, 1002, W - PAD, 1038),
}

# 板件可见范围：Q0 最左点 D(404,636) 投影与取景窗 x0=560 取较大者
plate_left_geom = round(d["edge_bot_end"]["x"] + (404 - 760) * 1.55, 2)
VIEW_X0 = 560
plate_left = max(plate_left_geom, VIEW_X0)
boxes["plate"] = (plate_left, d["edge_top_end"]["y"], d["edge_bot_end"]["x"], d["edge_bot_end"]["y"])
view_window = (VIEW_X0, 250, 1160, 830)

names = list(boxes)
pairs = []
overlaps = []
for i in range(len(names)):
    for j in range(i + 1, len(names)):
        a, b = boxes[names[i]], boxes[names[j]]
        ox = min(a[2], b[2]) - max(a[0], b[0])
        oy = min(a[3], b[3]) - max(a[1], b[1])
        hit = ox > 0 and oy > 0
        pairs.append({"a": names[i], "b": names[j], "overlap": bool(hit), "intersection": [round(ox, 1), round(oy, 1)]})
        if hit:
            overlaps.append((names[i], names[j], round(ox, 1), round(oy, 1)))

outside = []
for n, b in boxes.items():
    # 页脚由 Sheet 统一压在 y=1032（全片既定版式），其安全区下限按 H-24 判，其余元素按 PAD
    bottom_limit = H - 24 if n == "footnote" else H - PAD
    if b[0] < PAD or b[1] < 0 or b[2] > W - PAD or b[3] > bottom_limit:
        outside.append({"element": n, "box": [round(v, 1) for v in b], "bottom_limit": bottom_limit})

out = {
    "elements": {k: [round(v, 2) for v in b] for k, b in boxes.items()},
    "view_window": list(view_window),
    "plate_geom_left_before_crop": plate_left_geom,
    "plate_visible_width": round(d["edge_bot_end"]["x"] - plate_left, 2),
    "pairs": pairs,
    "overlaps": overlaps,
    "outside_safe_area": outside,
    "pass": len(overlaps) == 0 and len(outside) == 0,
}
(T09 / "t09_layout_check_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

md = ["# T09 · S07 版面检查（设计坐标推算）", ""]
md.append("- 元素盒由源码常量与 `t09_geometry_output.json` 的投影值推出；像素层位置另见 `t09_verify.py`。")
md.append("")
md.append("| 元素 | 盒 (x0,y0,x1,y1) |")
md.append("|---|---|")
for k, b in boxes.items():
    md.append(f"| {k} | ({round(b[0], 1)}, {round(b[1], 1)}, {round(b[2], 1)}, {round(b[3], 1)}) |")
md.append("")
md.append(f"- 元素数：{len(boxes)}；两两比对：{len(pairs)} 对")
md.append(f"- 取景窗：x={view_window[0]}–{view_window[2]}，y={view_window[1]}–{view_window[3]}（方案 V1.5 §7）")
md.append(f"- 板面几何左界 {plate_left_geom} → 裁切后可见左界 {plate_left}，可见宽度 {round(d['edge_bot_end']['x'] - plate_left, 2)} px（全宽 552px）")
md.append(f"- 相交：{len(overlaps)} 对")
md.append(f"- 越出安全区（PAD={PAD}）：{len(outside)} 个")
md.append("")
md.append(f"**结论：{'通过' if out['pass'] else '不通过'}**")
md.append("")
(T09 / "t09_layout_check_output.md").write_text("\n".join(md), encoding="utf-8")

print(f"boxes={len(boxes)} pairs={len(pairs)} overlaps={len(overlaps)} outside={len(outside)} pass={out['pass']}")
for o in overlaps:
    print(" 重叠:", o)
for o in outside:
    print(" 越界:", o)
