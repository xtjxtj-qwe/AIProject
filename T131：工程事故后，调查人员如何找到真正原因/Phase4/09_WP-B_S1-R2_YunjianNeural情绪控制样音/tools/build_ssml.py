#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Build and locally validate YunjianNeural SSML variants.

This script does NOT call Azure. It writes SSML and a manifest marked
NOT_SENT; service-side style acceptance must be verified separately.
"""
from __future__ import annotations

import hashlib
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path
from xml.sax.saxutils import escape

PROJECT_ROOT = Path(__file__).resolve().parents[1]
TEXTS = json.loads((PROJECT_ROOT / "script" / "voice_texts.json").read_text(encoding="utf-8"))
OUT = PROJECT_ROOT / "ssml"
LOG = PROJECT_ROOT / "logs" / "ssml_validation.txt"
MANIFEST = PROJECT_ROOT / "config" / "ssml_variants.json"

VOICE = "zh-CN-YunjianNeural"
STYLES = [
    ("A", "documentary-narration", 0.95),
    ("B", "serious", 0.90),
    ("C", "narration-relaxed", 0.85),
]
PROSODY = {
    "P01": {"rate": "-2%", "pitch": "-1%"},
    "P03": {"rate": "-3%", "pitch": "-1%"},
    "P16": {"rate": "-4%", "pitch": "-2%"},
}
BREAKS_MS = {"P01": [250], "P03": [320], "P16": [350, 450, 350]}


def split_sentences(text: str) -> list[str]:
    """Split after Chinese full stop/semicolon, preserving punctuation."""
    parts = re.findall(r"[^。；]+[。；]?", text)
    return [p.strip() for p in parts if p.strip()]


def with_say_as(text: str, cue_id: str) -> str:
    safe = escape(text)
    if cue_id == "P16":
        safe = safe.replace("NTSB", '<say-as interpret-as="characters">NTSB</say-as>')
        safe = safe.replace("U10", '<say-as interpret-as="characters">U</say-as><say-as interpret-as="cardinal">10</say-as>')
    return safe


def build_ssml(cue: dict, style: str, degree: float) -> str:
    cue_id = cue["cue_id"]
    prosody = PROSODY[cue_id]
    sentences = split_sentences(cue["source_text"])
    if len(sentences) != len(BREAKS_MS[cue_id]) + 1:
        raise ValueError(f"{cue_id}: sentence/break count mismatch {sentences}")
    body = []
    for idx, sentence in enumerate(sentences):
        inner = with_say_as(sentence, cue_id)
        body.append(
            f'      <mstts:express-as style="{style}" styledegree="{degree:.2f}">\n'
            f'        <prosody rate="{prosody["rate"]}" pitch="{prosody["pitch"]}">{inner}</prosody>\n'
            f'      </mstts:express-as>'
        )
        if idx < len(BREAKS_MS[cue_id]):
            body.append(f'      <break time="{BREAKS_MS[cue_id][idx]}ms"/>')
    return (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" '
        'xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="zh-CN">\n'
        f'  <voice name="{VOICE}">\n'
        + "\n".join(body)
        + "\n  </voice>\n</speak>\n"
    )


def text_content(xml_text: str) -> str:
    root = ET.fromstring(xml_text)
    return "".join(root.itertext())


def validate(xml_text: str, cue: dict) -> list[str]:
    errors = []
    root = ET.fromstring(xml_text)
    ns = {"s": "http://www.w3.org/2001/10/synthesis",
          "mstts": "https://www.w3.org/2001/mstts"}
    voices = root.findall(".//s:voice", ns)
    if len(voices) != 1 or voices[0].get("name") != VOICE:
        errors.append("voice name mismatch")
    got = re.sub(r"\s+", "", text_content(xml_text))
    want = re.sub(r"\s+", "", cue["source_text"])
    if got != want:
        errors.append(f"text mismatch got={got!r} want={want!r}")
    for el in root.findall(".//mstts:express-as", ns):
        style = el.get("style")
        degree = float(el.get("styledegree", "1"))
        if style not in {"documentary-narration", "serious", "narration-relaxed"}:
            errors.append(f"unexpected style {style}")
        if not (0.01 <= degree <= 2.0):
            errors.append(f"styledegree out of range {degree}")
    for el in root.findall(".//s:prosody", ns):
        for attr in ("rate", "pitch"):
            v = el.get(attr, "")
            if not re.fullmatch(r"[+-]?\d+(?:\.\d+)?%", v):
                errors.append(f"bad prosody {attr}={v!r}")
    return errors


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    records = []
    lines = []
    for cue in TEXTS["cues"]:
        for tag, style, degree in STYLES:
            xml_text = build_ssml(cue, style, degree)
            errors = validate(xml_text, cue)
            path = OUT / f"{cue['cue_id']}_{tag}_{style}.ssml"
            path.write_text(xml_text, encoding="utf-8", newline="\n")
            rec = {
                "cue_id": cue["cue_id"],
                "variant": tag,
                "style": style,
                "styledegree": degree,
                "voice": VOICE,
                "prosody": PROSODY[cue["cue_id"]],
                "breaks_ms": BREAKS_MS[cue["cue_id"]],
                "path": path.relative_to(PROJECT_ROOT).as_posix(),
                "char_count_source": cue["char_count_source"],
                "char_count_tts": cue["char_count_tts"],
                "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                "local_xml_valid": not errors,
                "errors": errors,
                "service_status": "NOT_SENT",
            }
            records.append(rec)
            lines.append(f"{path.name}: {'PASS' if not errors else 'FAIL'} style={style} degree={degree} chars={cue['char_count_tts']}")
    MANIFEST.write_text(json.dumps({"task_id": TEXTS["task_id"], "voice": VOICE, "records": records}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    LOG.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print("\n".join(lines))
    bad = [r for r in records if not r["local_xml_valid"]]
    print(f"VARIANTS={len(records)} LOCAL_VALID={len(records)-len(bad)} FAIL={len(bad)}")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
