# -*- coding: utf-8 -*-
"""把停顿检测结果与人工画面判读合并为交付 CSV。"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
intervals = json.loads((ROOT / "logs/01_pause_intervals.json").read_text(encoding="utf-8"))["intervals"]
judge = {x["i"]: x for x in json.loads((ROOT / "config/pause_judgements.json").read_text(encoding="utf-8"))["items"]}

out = ROOT / "report/全片无旁白停顿诊断.csv"
with out.open("w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["序号", "起点TC", "止点TC", "起(s)", "止(s)", "时长(s)", "前一条Cue", "后一条Cue", "段落",
                "是否数字静音", "内部零样本占比", "内部峰值dBFS", "对应画面", "判断", "理由"])
    for i, it in enumerate(intervals, 1):
        j = judge[i]
        w.writerow([i, it["start_tc"], it["end_tc"], f'{it["start_s"]:.2f}', f'{it["end_s"]:.2f}',
                    f'{it["duration_s"]:.2f}', it["prev_cue"] or "—", it["next_cue"] or "—", it["segment"],
                    "是" if it["digital_silence"] else "否", f'{it["zero_ratio"]:.4f}',
                    f'{it["inner_max_dbfs"]:.2f}', j["picture"], j["verdict"], j["reason"]])

total = sum(i["duration_s"] for i in intervals)
ge4 = [i for i in intervals if i["duration_s"] >= 4.0]
print(json.dumps({"count": len(intervals), "ge4": len(ge4), "ge4_sum": round(sum(i["duration_s"] for i in ge4), 2),
                  "sum": round(total, 2), "longest": max(i["duration_s"] for i in intervals),
                  "digital": sum(1 for i in intervals if i["digital_silence"])}, ensure_ascii=False))
