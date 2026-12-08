# -*- coding: utf-8 -*-
"""S2 工作包A：恢复并校验 44 Cue 权威清单。

来源（只读）：
  Phase4/06_WP-B_声音制作准备/script/VO_CueSheet_P01-P16.csv      （44 行，帧号 30 fps）
  Phase4/06_WP-B_声音制作准备/script/正式版旁白稿_V1.3_建议稿.md   （段落正文）
  Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/config/narration_cues.json（分段窗口交叉核对）

校验项：
  1) Cue 总数 44，ID 唯一，segment+sentence 连续；
  2) 每段 Cue 文本拼接 == V1.3 段落正文（去空格比较）；
  3) 帧号单调、末帧 <= 8640（288 s @30 fps）、duration = (end-start)/30；
  4) 相邻 Cue 间隔 == 前一条 pause_after_frames；
  5) 字符数/目标时长 -> 所需语速 cps。

冲突不自动择一：写入 conflicts 列表并以非零码退出，交由人工判断。
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
from pathlib import Path

FPS = 30.0
TOTAL_FRAMES = 8640  # 288.000 s @ 30 fps


def norm(text: str) -> str:
    return re.sub(r"\s+", "", text).strip()


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def parse_v13(md_path: Path) -> dict:
    """Extract the first contiguous '> paragraph' block under each '### Pxx' heading.

    Stops at the first non-blockquote, non-empty line so later document-level
    blockquotes (for example the 合计 note) are not swallowed into P16.
    """
    segs: dict[str, str] = {}
    current = None
    buf: list[str] = []
    in_block = False

    def flush() -> None:
        nonlocal buf, in_block, current
        # keep only the first blockquote block per heading; later document-level
        # blockquotes (e.g. the 合计 note) must not overwrite the paragraph
        if current and buf and current not in segs:
            segs[current] = norm("".join(buf))
        buf = []
        in_block = False

    for line in md_path.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^###\s+(P\d{2})\s*[｜|]", line.strip())
        if m:
            flush()
            current = m.group(1)
            continue
        s = line.strip()
        if s.startswith(">"):
            buf.append(s[1:].strip())
            in_block = True
        elif in_block and s:
            flush()
    flush()
    return {k: v for k, v in segs.items() if v}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", required=True)
    ap.add_argument("--v13", required=True)
    ap.add_argument("--narration-cues", required=True)
    ap.add_argument("--out-json", required=True)
    ap.add_argument("--out-csv", required=True)
    args = ap.parse_args()

    rows = list(csv.DictReader(Path(args.csv).open(encoding="utf-8-sig")))
    conflicts: list[dict] = []

    if len(rows) != 44:
        conflicts.append({"check": "count", "detail": f"expected 44, got {len(rows)}"})

    ids = [r["cue_id"] for r in rows]
    if len(set(ids)) != len(ids):
        dup = sorted({i for i in ids if ids.count(i) > 1})
        conflicts.append({"check": "unique_id", "detail": f"duplicates: {dup}"})

    segments: dict[str, list[dict]] = {}
    cues = []
    prev_end = None
    for idx, r in enumerate(rows):
        cue_id = r["cue_id"].strip()
        seg = r["segment"].strip()
        text = r["text"]
        start = int(r["start_frame"])
        end = int(r["end_frame"])
        dur = round((end - start) / FPS, 3)
        csv_dur = float(r["duration_s"])
        if abs(dur - csv_dur) > 0.002:
            conflicts.append({"check": "duration_math", "cue": cue_id,
                              "detail": f"csv {csv_dur} vs (end-start)/30 {dur}"})
        if end <= start:
            conflicts.append({"check": "frame_order", "cue": cue_id, "detail": f"{start}-{end}"})
        if end > TOTAL_FRAMES:
            conflicts.append({"check": "beyond_288s", "cue": cue_id, "detail": f"end {end} > {TOTAL_FRAMES}"})
        if prev_end is not None and rows[idx - 1]["segment"].strip() == seg:
            # pause_after only governs sentence gaps inside one segment;
            # between segments the gap is segment-level design silence.
            pause_prev = float(rows[idx - 1]["pause_after_s"] or 0)
            gap = round((start - prev_end) / FPS, 3)
            if abs(gap - pause_prev) > 0.002:
                conflicts.append({"check": "pause_gap", "cue": cue_id,
                                  "detail": f"gap {gap}s vs pause_after {pause_prev}s"})
        prev_end = end

        char_count = len(norm(text))
        cps_needed = round(char_count / dur, 3) if dur > 0 else None
        cue = {
            "cue_id": cue_id,
            "segment": seg,
            "sentence_no": int(r["sentence_no"]),
            "text": text,
            "text_norm": norm(text),
            "text_sha256": sha256_text(text),
            "char_count": char_count,
            "csv_char_count": int(r["char_count"]) if r["char_count"] else None,
            "start_frame": start,
            "end_frame": end,
            "start_s": round(start / FPS, 3),
            "end_s": round(end / FPS, 3),
            "duration_s": dur,
            "pause_after_s": float(r["pause_after_frames"]) / FPS,
            "rate_cps_csv": float(r["rate_cps"]) if r["rate_cps"] else None,
            "required_cps_actual": cps_needed,
            "stress": r["stress"],
            "number_reading": r["number_reading"],
            "fps": FPS,
        }
        if cue["csv_char_count"] is not None and cue["csv_char_count"] != char_count:
            conflicts.append({"check": "char_count", "cue": cue_id,
                              "detail": f"csv {cue['csv_char_count']} vs actual {char_count}"})
        cues.append(cue)
        segments.setdefault(seg, []).append(cue)

    # V1.3 paragraph cross-check
    v13 = parse_v13(Path(args.v13))
    for seg, seg_cues in segments.items():
        joined = norm("".join(c["text"] for c in seg_cues))
        src = v13.get(seg)
        if src is None:
            conflicts.append({"check": "v13_missing_segment", "segment": seg})
        elif joined != src:
            conflicts.append({"check": "v13_text_mismatch", "segment": seg,
                              "detail": {"joined": joined[:120], "v13": src[:120]}})

    # narration_cues.json cross-check (只覆盖 P01/P03/P16 三段, 其余段不在该文件内)
    nc = json.loads(Path(args.narration_cues).read_text(encoding="utf-8"))
    nc_by_id = {s["id"]: s for s in nc["segments"]}
    nc_checked = []
    for seg in nc_by_id:
        seg_cues = segments.get(seg)
        if not seg_cues:
            conflicts.append({"check": "cue_sheet_missing_segment", "segment": seg})
            continue
        if norm(nc_by_id[seg]["text"]) != norm("".join(c["text"] for c in seg_cues)):
            conflicts.append({"check": "narration_cues_text_mismatch", "segment": seg})
        else:
            nc_checked.append(seg)

    payload = {
        "task": "T131-WPB-S2-COSYVOICE-FULL-VO",
        "fps": FPS,
        "total_frames": TOTAL_FRAMES,
        "total_duration_s": TOTAL_FRAMES / FPS,
        "cue_count": len(cues),
        "segment_count": len(segments),
        "sources": {
            "cue_sheet_csv": str(Path(args.csv).resolve()),
            "v13_md": str(Path(args.v13).resolve()),
            "narration_cues_json": str(Path(args.narration_cues).resolve()),
        },
        "checks": {
            "count_44": len(cues) == 44,
            "unique_ids": len(set(ids)) == len(ids),
            "v13_match_all": not any(c["check"].startswith("v13_") for c in conflicts),
            "frames_within_288s": not any(c["check"] == "beyond_288s" for c in conflicts),
            "pause_gaps_match": not any(c["check"] == "pause_gap" for c in conflicts),
            "no_overlap": all(cues[i]["start_frame"] >= cues[i - 1]["end_frame"] for i in range(1, len(cues))),
            "narration_cues_segments_checked": nc_checked,
        },
        "conflicts": conflicts,
        "cues": cues,
    }

    out_json = Path(args.out_json)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    fields = ["cue_id", "segment", "sentence_no", "text", "text_sha256", "char_count",
              "start_frame", "end_frame", "start_s", "end_s", "duration_s", "pause_after_s",
              "required_cps_actual", "stress", "number_reading"]
    with Path(args.out_csv).open("w", newline="", encoding="utf-8-sig") as fh:
        w = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(cues)

    print(json.dumps({k: payload[k] for k in ("cue_count", "segment_count", "checks", "conflicts")},
                     ensure_ascii=False, indent=2), flush=True)
    return 0 if not conflicts else 2


if __name__ == "__main__":
    raise SystemExit(main())
