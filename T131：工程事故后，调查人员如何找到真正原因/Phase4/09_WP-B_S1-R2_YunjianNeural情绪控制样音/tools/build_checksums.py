#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Build or verify SHA256SUMS.txt for the R2 project directory."""
from __future__ import annotations

import hashlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "checksums" / "SHA256SUMS.txt"
SKIP_DIRS = {"__pycache__", ".git"}
SKIP_NAMES = {"SHA256SUMS.txt"}


def files() -> list[Path]:
    result = []
    for path in ROOT.rglob("*"):
        if not path.is_file():
            continue
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if path.name in SKIP_NAMES:
            continue
        result.append(path)
    return sorted(result, key=lambda p: p.relative_to(ROOT).as_posix())


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def build() -> int:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    lines = []
    for path in files():
        rel = path.relative_to(ROOT).as_posix()
        lines.append(f"{sha256(path)}  {rel}")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print(f"WROTE {OUT}")
    print(f"FILES={len(lines)}")
    return 0


def verify() -> int:
    if not OUT.exists():
        print("MISSING SHA256SUMS.txt")
        return 2
    ok = bad = 0
    for line in OUT.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        digest, rel = line.split("  ", 1)
        path = ROOT / rel
        if not path.is_file():
            print(f"MISSING {rel}")
            bad += 1
            continue
        got = sha256(path)
        if got == digest:
            ok += 1
        else:
            print(f"BAD {rel} expected={digest} got={got}")
            bad += 1
    print(f"OK={ok} BAD={bad}")
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    if "--verify" in sys.argv:
        raise SystemExit(verify())
    raise SystemExit(build())
