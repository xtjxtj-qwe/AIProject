#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Read-only preflight for R2. Never sends a request and never prints secrets.

Exit 0: credentials present and SSML locally valid (manual execution still
required; this script does not synthesize).
Exit 2: blocked (no key/region), which is the expected state for the current
blocker report.
"""
from __future__ import annotations

import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEXTS = json.loads((ROOT / "script" / "voice_texts.json").read_text(encoding="utf-8"))
VARIANTS = json.loads((ROOT / "config" / "ssml_variants.json").read_text(encoding="utf-8"))


def full_text(xml_path: Path) -> str:
    root = ET.parse(xml_path).getroot()
    return "".join(root.itertext())


def main() -> int:
    key = os.environ.get("AZURE_SPEECH_KEY", "")
    region = os.environ.get("AZURE_SPEECH_REGION", "")
    endpoint = os.environ.get("AZURE_SPEECH_ENDPOINT", "")
    print("T131 R2 AZURE PREFLIGHT")
    print(f"KEY_PRESENT={'YES' if bool(key) else 'NO'}")
    print(f"REGION_PRESENT={'YES' if bool(region) else 'NO'}")
    print(f"ENDPOINT_PRESENT={'YES' if bool(endpoint) else 'NO'}")
    print(f"KEY_LENGTH={len(key)} (value not printed)" if key else "KEY_LENGTH=0")
    print(f"REGION={region}" if region else "REGION=<empty>")
    errors = []
    by_cue = {c["cue_id"]: c for c in TEXTS["cues"]}
    for record in VARIANTS["records"]:
        path = ROOT / record["path"]
        got = re.sub(r"\s+", "", full_text(path))
        want = re.sub(r"\s+", "", by_cue[record["cue_id"]]["source_text"])
        if got != want:
            errors.append(f"{path.name}: text mismatch")
        if not record["local_xml_valid"]:
            errors.append(f"{path.name}: local validation failed")
    print(f"SSML_VARIANTS={len(VARIANTS['records'])}")
    print(f"SSML_ERRORS={len(errors)}")
    for err in errors:
        print("ERROR=" + err)
    if not key or not region:
        print("BLOCKED=NO_AZURE_SPEECH_KEY_OR_REGION")
        print("CLOUD_SYNTHESIS=NOT_ATTEMPTED")
        return 2
    print("READY_FOR_MANUAL_SYNTHESIS")
    print("NOTE=This preflight does not call Azure and does not guarantee F0 quota.")
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
