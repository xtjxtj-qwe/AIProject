#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Verify that S1 source texts are byte-for-byte V1.3 paragraphs and that the
TTS input differs only by removed layout whitespace."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
TEXTS_PATH = PROJECT_ROOT / "script" / "voice_texts.json"
V13_PATH = PROJECT_ROOT.parent / "06_WP-B_声音制作准备" / "script" / "正式版旁白稿_V1.3_建议稿.md"


def extract_paragraph(markdown: str, section: str) -> str:
    pattern = rf"^### {re.escape(section)}｜.*?$"
    match = re.search(pattern, markdown, flags=re.MULTILINE)
    if not match:
        raise ValueError(f"section {section} not found")
    tail = markdown[match.end():]
    for line in tail.splitlines():
        line = line.strip()
        if line.startswith("### "):
            break
        if line.startswith(">"):
            return line[1:].strip()
    raise ValueError(f"paragraph for {section} not found")


def main() -> int:
    data = json.loads(TEXTS_PATH.read_text(encoding="utf-8"))
    v13 = V13_PATH.read_text(encoding="utf-8")
    ok = True
    print(f"V1.3 {V13_PATH}")
    print(f"TEXTS {TEXTS_PATH}")
    for cue in data["cues"]:
        section = cue["section"]
        actual = extract_paragraph(v13, section)
        source_ok = actual == cue["source_text"]
        expected_tts = re.sub(r"\s+", "", cue["source_text"])
        tts_ok = expected_tts == cue["tts_text"]
        print(f"{cue['cue_id']} SOURCE={'PASS' if source_ok else 'FAIL'} TTS_WHITESPACE={'PASS' if tts_ok else 'FAIL'}")
        if not source_ok:
            print("  V1.3 :", repr(actual))
            print("  JSON :", repr(cue["source_text"]))
            ok = False
        if not tts_ok:
            print("  EXPECT:", repr(expected_tts))
            print("  JSON  :", repr(cue["tts_text"]))
            ok = False
    if not ok:
        print("STATUS=FAIL")
        return 1
    print("STATUS=PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
