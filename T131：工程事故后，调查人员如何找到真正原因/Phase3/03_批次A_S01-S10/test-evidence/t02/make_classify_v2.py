#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T02 补正 · 由 V1.0 分类表生成修正分类表 v2。

修正 3 个节点的语义分类：deco（装饰）→ note（信息性注记）。
不改动其他 55 个节点，不改分类表结构（键仍为 "相对路径:行号"）。

用法：
  python test-evidence/t02/make_classify_v2.py
"""

import json
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / "font_color_classify_after.json"
DST = HERE / "font_color_classify_v2.json"

FIX = {
    "src/components/Gusset.tsx:191": (
        "note",
        "包围盒尺寸与性质说明（BBOX 680×620，含杆件伸出段、非板面轮廓），承载几何信息，"
        "按注记口径判定（14px ≥ T.note 13px）；补正说明：V1.0 判为 deco 属误分类",
    ),
    "src/scenes/MeasureSteps.tsx:23": (
        "note",
        "四步流程编号 01–04，承载流程顺序信息，按注记口径判定（15px ≥ T.note 13px）；"
        "补正说明：V1.0 判为 deco 属误分类",
    ),
    "src/t01/GussetTestCard.tsx:42": (
        "note",
        "测试卡参数读数（scale / bow / markers）与用途说明，承载实测参数信息，"
        "按注记口径判定（13px ≥ T.note 13px）；补正说明：V1.0 判为 deco 属误分类",
    ),
}


def main() -> int:
    data = json.loads(SRC.read_text(encoding="utf-8"))
    for k, (cat, why) in FIX.items():
        assert k in data, f"分类表缺少节点 {k}"
        data[k]["category_v1"] = data[k]["category"]
        data[k]["category"] = cat
        data[k]["reason"] = why
    DST.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"nodes     : {len(data)}")
    print(f"category  : {dict(Counter(v['category'] for v in data.values()))}")
    for k in FIX:
        print(f"  {k}: deco -> {data[k]['category']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
