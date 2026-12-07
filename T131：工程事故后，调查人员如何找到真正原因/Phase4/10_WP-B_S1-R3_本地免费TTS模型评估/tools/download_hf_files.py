#!/usr/bin/env python3
"""Download selected Hugging Face model files without a local HF cache.

This avoids duplicating multi-GB weights in a cache directory. The script asks
the Hugging Face model API for the expected byte size of every selected file,
downloads to a `.part` file, then verifies the final size before renaming.

Usage:
  python download_hf_files.py --repo <org/model> --local-dir <dir> \
      --files file1,file2,subdir/file3

Requires only the Python standard library.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

CHUNK = 1024 * 1024 * 8
HF = os.environ.get("HF_ENDPOINT", "https://huggingface.co").rstrip("/")


def api_sizes(repo: str) -> dict[str, int]:
    url = f"{HF}/api/models/{repo}?blobs=true"
    with urllib.request.urlopen(url, timeout=60) as resp:
        data = json.load(resp)
    return {s["rfilename"]: int(s.get("size") or 0) for s in data.get("siblings", [])}


def download(repo: str, local_dir: Path, filename: str, expected: int) -> dict:
    dest = local_dir / filename
    url = f"{HF}/{repo}/resolve/main/{urllib.parse.quote(filename)}?download=true"
    if dest.exists() and dest.stat().st_size == expected and expected > 0:
        return {"file": filename, "bytes": expected, "status": "skipped-existing"}
    dest.parent.mkdir(parents=True, exist_ok=True)
    part = dest.with_suffix(dest.suffix + ".part")
    received = 0
    started = time.time()
    req = urllib.request.Request(url, headers={"User-Agent": "T131-R3-downloader/1.0"})
    with urllib.request.urlopen(req, timeout=120) as resp, open(part, "wb") as fh:
        total = int(resp.headers.get("Content-Length") or expected)
        while True:
            chunk = resp.read(CHUNK)
            if not chunk:
                break
            fh.write(chunk)
            received += len(chunk)
            if received // (256 * 1024 * 1024) != (received - len(chunk)) // (256 * 1024 * 1024):
                elapsed = max(time.time() - started, 0.1)
                print(f"  {filename}: {received / 1024**3:.2f}/{total / 1024**3:.2f} GiB, "
                      f"{received / 1024**2 / elapsed:.1f} MiB/s", flush=True)
    actual = part.stat().st_size
    if expected and actual != expected:
        raise RuntimeError(f"size mismatch for {filename}: got {actual}, expected {expected}")
    part.replace(dest)
    return {
        "file": filename,
        "bytes": actual,
        "status": "downloaded",
        "seconds": round(time.time() - started, 2),
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", required=True)
    parser.add_argument("--local-dir", required=True)
    parser.add_argument("--files", required=True, help="comma-separated relative paths")
    args = parser.parse_args()
    files = [f.strip() for f in args.files.split(",") if f.strip()]
    sizes = api_sizes(args.repo)
    missing = [f for f in files if f not in sizes]
    if missing:
        print(f"Files not present in model API: {missing}", file=sys.stderr)
        return 2
    local_dir = Path(args.local_dir)
    local_dir.mkdir(parents=True, exist_ok=True)
    results = []
    for filename in files:
        print(f"GET {filename} ({sizes[filename] / 1024**2:.1f} MiB)", flush=True)
        results.append(download(args.repo, local_dir, filename, sizes[filename]))
    manifest = {
        "repo": args.repo,
        "endpoint": HF,
        "local_dir": str(local_dir),
        "files": results,
        "total_bytes": sum(r["bytes"] for r in results),
    }
    out = local_dir / "download_manifest.json"
    out.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
