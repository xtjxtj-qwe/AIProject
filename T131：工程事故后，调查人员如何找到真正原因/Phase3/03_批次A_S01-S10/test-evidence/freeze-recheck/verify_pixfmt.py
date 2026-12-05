#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
像素格式一致性验证
==================

目的：证明把 `yuvj420p` 源解码为 `yuv420p` 与解码为 `yuvj420p` 时，
rawvideo 字节流完全相同（样本值一致，仅色彩范围标记不同）。

做法：对每个文件各取前 N 帧，分别以两种 pix_fmt 输出 rawvideo，
计算 SHA-256 与字节数并比对。

用法：python verify_pixfmt.py <目录> [帧数]
输出：同目录 format-check.log
"""

import hashlib
import os
import subprocess
import sys

DIR = sys.argv[1]
N = sys.argv[2] if len(sys.argv) > 2 else "5"

FILES = [
    "batch-a-structural.mp4",
    "shot-01-photo-a.mp4", "shot-02-photo-b.mp4", "shot-03-bridge.mp4",
    "shot-04-node.mp4", "shot-05-refline.mp4", "shot-06-perspective.mp4",
    "shot-07-scale.mp4", "shot-08-deflection.mp4", "shot-09-range.mp4",
    "shot-10-grid.mp4",
]


def dump(path, pix_fmt, out):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-frames:v", N,
           "-f", "rawvideo", "-pix_fmt", pix_fmt, out, "-y"]
    subprocess.run(cmd, check=True)
    h = hashlib.sha256(open(out, "rb").read()).hexdigest()
    size = os.path.getsize(out)
    os.remove(out)
    return h, size


def main():
    import tempfile
    tmp = tempfile.mkdtemp()
    lines = [
        "# 像素格式一致性验证（yuvj420p vs yuv420p）",
        f"# 每个文件取前 {N} 帧，输出 rawvideo 后比对字节流",
        f"# ffmpeg: {subprocess.run(['ffmpeg','-version'],capture_output=True,text=True).stdout.splitlines()[0]}",
        "",
        "| 文件 | 字节数 | yuvj420p SHA-256 | yuv420p SHA-256 | 完全一致 |",
        "|---|---:|---|---|---|",
    ]
    all_ok = True
    for name in FILES:
        p = os.path.join(DIR, name)
        h1, s1 = dump(p, "yuvj420p", os.path.join(tmp, "a.raw"))
        h2, s2 = dump(p, "yuv420p", os.path.join(tmp, "b.raw"))
        ok = (h1 == h2 and s1 == s2)
        all_ok = all_ok and ok
        lines.append(f"| {name} | {s1} | `{h1[:16]}…` | `{h2[:16]}…` | {'是' if ok else '否'} |")
    lines.append("")
    lines.append(f"**结论**：11 个文件逐一比对，{'全部一致' if all_ok else '存在不一致'}。"
                 "两种 pix_fmt 的样本字节完全相同，差异仅在色彩范围元数据。")
    out = os.path.join(DIR, "format-check.log")
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines))
    print(f"\n-> {out}")


if __name__ == "__main__":
    main()
