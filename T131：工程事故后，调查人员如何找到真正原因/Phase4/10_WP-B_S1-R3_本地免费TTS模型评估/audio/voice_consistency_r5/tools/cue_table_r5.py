#!/usr/bin/env python3
"""Build the R5 Cue duration table from R5 QC and the R3 P01 reference QC."""
from __future__ import annotations

import csv
import json
from pathlib import Path

R5 = Path(__file__).resolve().parents[1]
R3 = R5.parents[1]
WINDOWS = {"P01": (8.08, 9.00), "P03": (9.44, 9.48), "P16": (21.52, 21.60)}


def load(path: Path) -> dict:
    items = json.loads(path.read_text(encoding="utf-8"))
    return {Path(x["file"]).name: x for x in items}


def row(seg: str, label: str, q: dict) -> dict:
    total = q["duration_s"]
    lead = q["leading_silence_s_at_minus_50dbfs"]
    tail = q["trailing_silence_s_at_minus_50dbfs"]
    effective = max(0.0, total - lead - tail)
    target, hard = WINDOWS[seg]
    if total > hard:
        position = "总时长超硬上限"
    elif total < target:
        position = "总时长低于目标"
    else:
        position = "总时长在目标与硬上限之间"
    if "trim" in label:
        trim = "已交付去头尾+轻变速版本（非原始全时长）"
    elif effective > hard:
        trim = "仅去头尾仍超硬窗"
    elif effective > target:
        trim = "仅去头尾可落入硬窗（未交付）"
    else:
        trim = "仅去头尾可落入目标窗（未交付）"
    return {
        "segment": seg,
        "file": label,
        "total_s": round(total, 6),
        "lead_s": round(lead, 4),
        "tail_s": round(tail, 4),
        "effective_s": round(effective, 6),
        "target_s": target,
        "hard_s": hard,
        "total_minus_target_s": round(total - target, 6),
        "total_minus_hard_s": round(total - hard, 6),
        "effective_minus_hard_s": round(effective - hard, 6),
        "position": position,
        "head_tail_note": trim,
    }


def main() -> int:
    r3qc = load(R3 / "report" / "qc_all_standardized.json")
    r5qc = load(R5 / "report" / "qc_r5.json")
    trim_qc = R5 / "report" / "qc_trim_variants.json"
    if trim_qc.exists():
        r5qc.update(load(trim_qc))
    rows = []
    p01 = r3qc["qwen3tts_unclefu_P01_48k24.wav"]
    rows.append(row("P01", "R3 P01 基准（未改动）", p01))
    for name, q in sorted(r5qc.items()):
        seg = name[:3]
        rows.append(row(seg, name, q))
    out = R5 / "report"
    (out / "cue_duration_table.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    with (out / "cue_duration_table.csv").open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    lines = [
        "# R5 Cue 时长核验",
        "",
        "说明：总时长含原始头尾静音；自然版与全时长变速版不剪切头尾；trim 版本为另行交付的去头尾轻变速备选，不冒充原始全时长版本。最后一列只作头尾说明。",
        "",
        "| 段 | 文件 | 总时长(s) | 头静音(s) | 尾静音(s) | 有效语音+停顿(s) | 目标(s) | 硬上限(s) | 总时长−硬上限(s) | 有效−硬上限(s) | 判定 | 头尾说明 |",
        "|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|",
    ]
    for r in rows:
        lines.append(
            f"| {r['segment']} | {r['file']} | {r['total_s']:.3f} | {r['lead_s']:.4f} | {r['tail_s']:.4f} | "
            f"{r['effective_s']:.3f} | {r['target_s']:.2f} | {r['hard_s']:.2f} | {r['total_minus_hard_s']:+.3f} | "
            f"{r['effective_minus_hard_s']:+.3f} | {r['position']} | {r['head_tail_note']} |"
        )
    (out / "cue_duration_table.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
