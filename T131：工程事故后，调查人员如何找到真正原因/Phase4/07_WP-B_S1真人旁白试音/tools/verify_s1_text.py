#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""校验 S1 三段文本是否从 V1.3 逐字复制，以及 Cue/Take 表行数。"""

from __future__ import annotations

import csv
import sys
from pathlib import Path

S1 = Path(__file__).resolve().parents[1]
ROOT = S1.parents[1]
V13 = ROOT / "Phase4/06_WP-B_声音制作准备/script/正式版旁白稿_V1.3_建议稿.md"

TEXTS = {
    "P01": "2007 年 8 月 1 日，明尼阿波利斯。一座每天都有车流经过的桥，塌了。",
    "P03": "约三百米的桥面桁架塌了；落进河里的，是其中约一百四十米的主跨，落差三十多米。",
    "P16": "NTSB 认定的可能原因是：U10 节点板承载力不足，源于设计错误；改造增重，加上当天交通与集中施工荷载，使它失效。设计审查与质量控制不足，促成了这个错误；检查与荷载评级的不足，促成了事故。",
}


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def main() -> int:
    failures: list[str] = []
    if not V13.is_file():
        print(f"FAIL: missing V1.3: {V13}")
        return 1
    v13 = V13.read_text(encoding="utf-8")

    for segment, text in TEXTS.items():
        if text not in v13:
            failures.append(f"{segment}: full text not found in V1.3")
        else:
            print(f"PASS {segment}: full text exact in V1.3")

    cues = read_csv(S1 / "script/S1_试音Cue表.csv")
    if len(cues) != 9:
        failures.append(f"cue table rows={len(cues)}, expected 9")
    for row in cues:
        if row["text"] not in v13:
            failures.append(f"{row['cue_id']}: cue text not in V1.3")
        segment = row["segment"]
        if segment in TEXTS and row["text"] not in TEXTS[segment]:
            failures.append(f"{row['cue_id']}: cue text not inside {segment} full text")

    blank_cues = read_csv(S1 / "script/S1_空白Cue表.csv")
    if len(blank_cues) != 9:
        failures.append(f"blank cue table rows={len(blank_cues)}, expected 9")
    if any(r.get("actual_duration_s", "") for r in blank_cues):
        failures.append("blank cue table has non-empty actual_duration_s")

    takes = read_csv(S1 / "script/S1_空白Take表.csv")
    if len(takes) != 9:
        failures.append(f"take table rows={len(takes)}, expected 9")
    if any(r.get("status") != "WAITING_FOR_HUMAN" for r in takes):
        failures.append("take table has non-waiting status")

    if failures:
        print("\nFAILURES:")
        for item in failures:
            print(" - " + item)
        return 1

    print("STATUS=PASS")
    print("CUE_ROWS=9")
    print("BLANK_CUE_ROWS=9")
    print("TAKE_ROWS=9")
    print("NOTE=只证明文本逐字匹配和表结构，不证明有真人音频。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
