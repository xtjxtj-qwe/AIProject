#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Build and verify a SHA256 manifest for the S1 AI voice project."""
from __future__ import annotations

import hashlib
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
OUT = PROJECT_ROOT / "checksums" / "SHA256SUMS.txt"
EXCLUDE = {OUT.resolve()}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    files = sorted(p for p in PROJECT_ROOT.rglob("*") if p.is_file() and p.resolve() not in EXCLUDE)
    lines = [f"{sha256(p)}  {p.relative_to(PROJECT_ROOT).as_posix()}" for p in files]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    ok = 0
    bad = 0
    for line in lines:
        digest, rel = line.split("  ", 1)
        actual = sha256(PROJECT_ROOT / rel)
        if actual == digest:
            ok += 1
        else:
            bad += 1
            print(f"MISMATCH {rel}: {digest} != {actual}")
    print(f"FILES={len(lines)} OK={ok} BAD={bad}")
    print(f"WROTE {OUT}")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
