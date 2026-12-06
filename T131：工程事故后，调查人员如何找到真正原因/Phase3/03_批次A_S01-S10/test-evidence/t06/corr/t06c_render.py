#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06-CORR-01 · S04 渲染（方案 C：末段统一到 B0）
只渲 04-node 150 帧 + 关键静帧 + 末 30 帧证据 + mp4。

用法（工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t06/corr/t06c_render.py
"""

import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "test-evidence" / "t06" / "corr"
STILLS = OUT / "stills"
FRAMES = OUT / "frames"
TAIL = OUT / "tail30"
for d in (STILLS, FRAMES, TAIL):
    d.mkdir(parents=True, exist_ok=True)

REMOTION = ROOT / "node_modules" / ".bin" / "remotion.cmd"
COMP = "04-node"
KEYS = [0, 30, 46, 62, 74, 78, 90, 104, 110, 120, 126, 132, 138, 144, 149]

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
    run([str(REMOTION), "still", "src/index.ts", COMP, f"test-evidence/t06/corr/stills/f{f:03d}.png", f"--frame={f}"],
        f"still-f{f:03d}")

# 2) 全 150 帧 PNG 序列
run([str(REMOTION), "render", "src/index.ts", COMP, "test-evidence/t06/corr/frames", "--sequence",
     "--image-format=png", "--frames=0-149"], "render-sequence")

# 3) 末 30 帧单独留证（120–149，逐帧可见）
run([str(REMOTION), "render", "src/index.ts", COMP, "test-evidence/t06/corr/tail30", "--sequence",
     "--image-format=png", "--frames=120-149"], "render-tail30")

# 4) mp4
run([str(REMOTION), "render", "src/index.ts", COMP, "test-evidence/t06/corr/preview_S04_150f_b0.mp4",
     "--codec=h264", "--crf=18", "--pixel-format=yuv420p"], "render-mp4")

(OUT / "t06c_render_output.json").write_text(json.dumps({"steps": log}, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "render.log").write_text(
    "\n".join(f"{s['step']}\texit={s['exit']}\t{s['seconds']}s\t{s['cmd']}" for s in log) + "\n",
    encoding="utf-8")
print(json.dumps([{k: v for k, v in s.items() if k in ("step", "exit", "seconds")} for s in log], ensure_ascii=False))
