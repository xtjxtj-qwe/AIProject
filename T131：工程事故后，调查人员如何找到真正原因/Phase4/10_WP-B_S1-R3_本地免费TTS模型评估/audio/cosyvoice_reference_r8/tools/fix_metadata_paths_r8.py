# -*- coding: utf-8 -*-
"""One-off record fix: the generation run wrote probe WAVs to audio/probes_raw
because config out_subdir was 'probes_raw'. The files were moved byte-identically
to audio/probes/raw and config was corrected to 'probes/raw'. This script only
rewrites the recorded absolute paths and appends a note; it does not touch audio.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
meta_path = ROOT / "logs" / "r8_generation_metadata.json"
meta = json.loads(meta_path.read_text(encoding="utf-8"))
changed = 0
for item in meta["items"]:
    if item["kind"] != "pronunciation_probe":
        continue
    p = Path(item["file"])
    if p.parent.name == "probes_raw":
        new_path = ROOT / "audio" / "probes" / "raw" / p.name
        if not new_path.exists():
            raise FileNotFoundError(new_path)
        item["file"] = str(new_path)
        item["file_path_note"] = (
            "generation wrote to audio/probes_raw via config out_subdir; file moved byte-identically "
            "to audio/probes/raw and config corrected to 'probes/raw'; audio hash unchanged"
        )
        changed += 1
meta["record_fix"] = {
    "reason": "probe output subdirectory naming mismatch (probes_raw vs probes/raw)",
    "action": "paths rewritten after byte-identical move; no audio modified or regenerated",
    "items_changed": changed,
}
meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"changed={changed}")
