#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T07 · S05 渲染（只渲 05-refline 90 帧 + 关键静帧 + mp4）

用法（在工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t07/t07_render.py
"""

import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t07"
STILLS = OUT / "stills"
FRAMES = OUT / "frames"
STILLS.mkdir(parents=True, exist_ok=True)
FRAMES.mkdir(parents=True, exist_ok=True)

REMOTION = ROOT / "node_modules" / ".bin" / "remotion.cmd"
COMP = "05-refline"
KEYS = [0, 6, 10, 20, 30, 40, 52, 58, 70, 80, 89]

log = []


def run(args, tag):
    t0 = time.time()
    p = subprocess.run(args, cwd=str(ROOT), capture_output=True, text=True, encoding="utf-8", errors="replace")
    log.append({"step": tag, "cmd": " ".join(str(a) for a in args), "exit": p.returncode,
                "seconds": round(time.time() - t0, 1),
                "tail": (p.stdout or "").strip().splitlines()[-1:] + (p.stderr or "").strip().splitlines()[-3:]})
    if p.returncode != 0:
        print(json.dumps(log[-1], ensure_ascii=False))
        sys.exit(1)
    return log[-1]


# 1) 关键静帧
for f in KEYS:
    run([str(REMOTION), "still", "src/index.ts", COMP, f"test-evidence/t07/stills/f{f:03d}.png", f"--frame={f}"], f"still-f{f:03d}")

# 2) 全 90 帧 PNG 序列
run([str(REMOTION), "render", "src/index.ts", COMP, "test-evidence/t07/frames", "--sequence",
     "--image-format=png", "--frames=0-89"], "render-sequence")

# 3) mp4
run([str(REMOTION), "render", "src/index.ts", COMP, "test-evidence/t07/preview_S05_90f.mp4",
     "--codec=h264", "--crf=18", "--pixel-format=yuv420p"], "render-mp4")

(OUT / "t07_render_output.json").write_text(json.dumps({"steps": log}, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps([{k: v for k, v in s.items() if k in ("step", "exit", "seconds")} for s in log], ensure_ascii=False))
