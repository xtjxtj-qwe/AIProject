#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Re-extract V1.3 paragraphs and compare them with voice_texts.json."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
V13 = ROOT.parent / "06_WP-B_声音制作准备" / "script" / "正式版旁白稿_V1.3_建议稿.md"
DATA = json.loads((ROOT / "script" / "voice_texts.json").read_text(encoding="utf-8"))


def extract(markdown: str, section: str) -> str:
    match = re.search(rf"^### {re.escape(section)}｜.*?$", markdown, flags=re.MULTILINE)
    if not match:
        raise ValueError(section)
    for line in markdown[match.end():].splitlines():
        line = line.strip()
        if line.startswith("### "):
            break
        if line.startswith(">"):
            return line[1:].strip()
    raise ValueError(section)


def main() -> int:
    markdown = V13.read_text(encoding="utf-8")
    failed = 0
    for cue in DATA["cues"]:
        source = extract(markdown, cue["cue_id"])
        source_ok = source == cue["source_text"]
        tts_ok = re.sub(r"\s+", "", source) == cue["tts_text"]
        print(f"{cue['cue_id']} SOURCE={'PASS' if source_ok else 'FAIL'} "
              f"TTS_WHITESPACE={'PASS' if tts_ok else 'FAIL'} "
              f"chars={len(cue['tts_text'])} sha256={cue['source_sha256']}")
        if not (source_ok and tts_ok):
            failed += 1
    print(f"CUES={len(DATA['cues'])} FAIL={failed}")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
