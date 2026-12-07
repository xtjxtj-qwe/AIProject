#!/usr/bin/env python3
"""Create a deterministic SHA256 manifest for the R3 deliverable tree."""
from __future__ import annotations

import csv
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "checksums" / "SHA256SUMS.txt"
CSV = ROOT / "checksums" / "file_manifest.csv"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    rows = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(ROOT).as_posix()
        if rel in {"checksums/SHA256SUMS.txt", "checksums/file_manifest.csv"}:
            continue
        rows.append((rel, p.stat().st_size, sha256(p)))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", encoding="utf-8", newline="\n") as fh:
        for rel, _, digest in rows:
            fh.write(f"{digest}  {rel}\n")
    with CSV.open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["path", "bytes", "sha256"])
        w.writerows(rows)
    print(f"files={len(rows)}")
    print(OUT)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
