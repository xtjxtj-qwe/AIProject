# -*- coding: utf-8 -*-
"""生成 R6 交付物 SHA256 清单与 CSV 台账（只读遍历，不修改音频/基线）。"""
from __future__ import annotations

import csv
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHECK_DIR = ROOT / "checksums"
CHECK_DIR.mkdir(exist_ok=True)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> None:
    files = sorted(
        p for p in ROOT.rglob("*")
        if p.is_file() and CHECK_DIR not in p.parents and p.parent != CHECK_DIR
    )
    lines = []
    rows = []
    for p in files:
        rel = p.relative_to(ROOT).as_posix()
        digest = sha256_file(p)
        size = p.stat().st_size
        lines.append(f"{digest}  {rel}")
        rows.append({"rel_path": rel, "sha256": digest, "size_bytes": size})

    (CHECK_DIR / "SHA256SUMS.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    with (CHECK_DIR / "file_manifest.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["rel_path", "sha256", "size_bytes"])
        w.writeheader()
        w.writerows(rows)

    print(f"[R6] checksums written: {len(files)} files")


if __name__ == "__main__":
    main()
