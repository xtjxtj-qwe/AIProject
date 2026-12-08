#!/usr/bin/env python3
"""Verify that R5 generation texts are verbatim copies of the V1.3 lines."""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

R5 = Path(__file__).resolve().parents[1]
R3 = R5.parents[1]
T131 = R3.parents[1]
V13 = T131 / "Phase4/06_WP-B_声音制作准备/script/正式版旁白稿_V1.3_建议稿.md"
CUES = json.loads((R3 / "config/narration_cues.json").read_text(encoding="utf-8"))


def main() -> int:
    lines = V13.read_text(encoding="utf-8").splitlines()
    quoted = [m.group(1) for m in (re.match(r"^>\s*(.+)$", ln) for ln in lines) if m]
    rows = []
    for seg in CUES["segments"]:
        text = seg["text"]
        found = text in quoted
        rows.append(
            {
                "id": seg["id"],
                "text": text,
                "chars_no_spaces": len(text.replace(" ", "")),
                "sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
                "verbatim_in_v13": found,
            }
        )
    out = {"v13_blob": "eadbfd5998060aa012b93e4ad6aa475b14bc2e95", "segments": rows}
    p = R5 / "report" / "text_verification.json"
    p.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    for r in rows:
        print(f"{r['id']} verbatim={r['verbatim_in_v13']} chars={r['chars_no_spaces']} sha={r['sha256'][:16]}")
    print(f"OUT {p}")
    return 0 if all(r["verbatim_in_v13"] for r in rows) else 1


if __name__ == "__main__":
    raise SystemExit(main())
