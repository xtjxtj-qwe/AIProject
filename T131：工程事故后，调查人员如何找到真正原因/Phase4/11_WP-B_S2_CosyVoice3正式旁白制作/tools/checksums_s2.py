# -*- coding: utf-8 -*-
"""S2：新增音频与关键文件的 SHA256 清单。"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    root = Path(args.root)
    rows = []
    for p in sorted(root.rglob("*")):
        if not p.is_file():
            continue
        if p.suffix.lower() not in {".wav", ".mp3", ".json", ".csv", ".md", ".py"}:
            continue
        if p.resolve() == Path(args.out).resolve():
            continue
        rows.append({"path": str(p.relative_to(root)).replace("\\", "/"),
                     "bytes": p.stat().st_size, "sha256": sha256_file(p)})
    Path(args.out).write_text(
        json.dumps({"root": str(root), "file_count": len(rows), "files": rows},
                   ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"file_count": len(rows)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
