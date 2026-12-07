#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Extract the locked P01/P03/P16 paragraphs from V1.3 and write a local
manifest. No text is rewritten; tts_text only removes layout whitespace."""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
V13 = PROJECT_ROOT.parent / "06_WP-B_声音制作准备" / "script" / "正式版旁白稿_V1.3_建议稿.md"
OUT = PROJECT_ROOT / "script" / "voice_texts.json"

CUE_META = {
    "P01": {"start_tc": "00:00:03:00", "target_end_tc": "00:00:10:27", "hard_end_tc": "00:00:12:00"},
    "P03": {"start_tc": "00:00:32:03", "target_end_tc": "00:00:41:14", "hard_end_tc": "00:00:41:15"},
    "P16": {"start_tc": "00:04:24:00", "target_end_tc": "00:04:45:13", "hard_end_tc": "00:04:45:15"},
}


def extract_paragraph(markdown: str, section: str) -> str:
    match = re.search(rf"^### {re.escape(section)}｜.*?$", markdown, flags=re.MULTILINE)
    if not match:
        raise ValueError(f"section {section} not found")
    for line in markdown[match.end():].splitlines():
        line = line.strip()
        if line.startswith("### "):
            break
        if line.startswith(">"):
            return line[1:].strip()
    raise ValueError(f"paragraph for {section} not found")


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def main() -> int:
    markdown = V13.read_text(encoding="utf-8")
    cues = []
    for cue_id in ("P01", "P03", "P16"):
        source = extract_paragraph(markdown, cue_id)
        tts = re.sub(r"\s+", "", source)
        cues.append({
            "cue_id": cue_id,
            "section": cue_id,
            **CUE_META[cue_id],
            "source_text": source,
            "tts_text": tts,
            "source_sha256": sha256_text(source),
            "tts_sha256": sha256_text(tts),
            "char_count_source": len(source),
            "char_count_tts": len(tts),
            "pronunciation_policy": {
                "P01": "2007→二〇〇七；8 月 1 日→八月一日（由 Azure 中文数字读法处理）",
                "P03": "三百米=桥面桁架坍塌范围；一百四十米=落水主跨；三十多米=落差",
                "P16": "NTSB 用 say-as characters 逐字母；U10 用 say-as characters U + cardinal 10",
            }[cue_id],
        })
    payload = {
        "project": "T131",
        "task_id": "T131-WPB-S1-R2-YUNJIAN-EMOTION",
        "source_file": str(V13.relative_to(PROJECT_ROOT.parent.parent)).replace("\\", "/"),
        "source_version": "V1.3",
        "text_policy": "source_text 必须与 V1.3 逐字一致；tts_text 只删除排版空白；SSML 仅加 say-as/break/prosody/style，不改词。",
        "cues": cues,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    for cue in cues:
        print(f"{cue['cue_id']} source={cue['char_count_source']} tts={cue['char_count_tts']} sha={cue['source_sha256']}")
    print(f"WROTE {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
