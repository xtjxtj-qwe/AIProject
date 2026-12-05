#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
复算区间 vs 原始 ffmpeg freezedetect 日志 逐条比对
==================================================

输入：
  test-evidence/logs/freezedetect_*.log   （原始日志）
  test-evidence/freeze-recheck/results/*.recheck.json（复算结果）
输出：
  test-evidence/freeze-recheck/interval-match.log

比对口径：freeze_start / freeze_end 时间点，容差 0.002 s（36.7 ms，小于 1 帧）。
日志中被截断（到文件末尾仍未解冻）的区间，只比 freeze_start。
"""

import glob
import json
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # test-evidence
LOGS = os.path.join(BASE, "logs")
RES = os.path.join(BASE, "freeze-recheck", "results")
TOL = 0.002

FILES = [
    ("batch-a-structural", "batch-a-structural"),
    ("shot-01-photo-a", "shot-01-photo-a"),
    ("shot-02-photo-b", "shot-02-photo-b"),
    ("shot-03-bridge", "shot-03-bridge"),
    ("shot-04-node", "shot-04-node"),
    ("shot-05-refline", "shot-05-refline"),
    ("shot-06-perspective", "shot-06-perspective"),
    ("shot-07-scale", "shot-07-scale"),
    ("shot-08-deflection", "shot-08-deflection"),
    ("shot-09-range", "shot-09-range"),
    ("shot-10-grid", "shot-10-grid"),
]


def parse_log(path):
    txt = open(path, encoding="utf-8", errors="ignore").read()
    st = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", txt)]
    en = [float(x) for x in re.findall(r"freeze_end: ([\d.]+)", txt)]
    return st, en


def main():
    lines = ["# 复算区间 vs 原始 freezedetect 日志", ""]
    total = 0
    ok_all = True
    for log_name, json_name in FILES:
        lp = os.path.join(LOGS, f"freezedetect_{log_name}.log")
        jp = os.path.join(RES, f"{json_name}.mp4.recheck.json")
        if not (os.path.exists(lp) and os.path.exists(jp)):
            lines.append(f"- {log_name}: 缺少日志或结果，跳过")
            ok_all = False
            continue
        st, en = parse_log(lp)
        j = json.load(open(jp, encoding="utf-8"))
        mine = j["intervals"]
        n = len(st)
        total += n
        rows = []
        ok = (n == len(mine))
        for i in range(min(n, len(mine))):
            ds = abs(st[i] - mine[i]["start"])
            de = abs(en[i] - mine[i]["end"]) if i < len(en) and mine[i]["end"] is not None else None
            good = ds <= TOL and (de is None or de <= TOL)
            ok = ok and good
            rows.append(f"  {i+1}. 日志 start={st[i]:.3f}"
                        + (f" end={en[i]:.3f}" if i < len(en) else " end=EOF")
                        + f" | 复算 start={mine[i]['start']:.3f}"
                        + (f" end={mine[i]['end']:.3f}" if mine[i]["end"] is not None else " end=EOF")
                        + f" | {'一致' if good else '不一致'}")
        ok_all = ok_all and ok
        lines.append(f"## {json_name}（日志 {n} 段 / 复算 {len(mine)} 段，{'全部一致' if ok else '存在差异'}）")
        lines.extend(rows)
        lines.append("")
    lines.append(f"**合计比对 {total} 段起点；结论：{'全部一致' if ok_all else '存在不一致，需复核'}**（容差 {TOL}s）")
    out = os.path.join(BASE, "freeze-recheck", "interval-match.log")
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines[-6:]))
    print(f"-> {out}")


if __name__ == "__main__":
    main()
