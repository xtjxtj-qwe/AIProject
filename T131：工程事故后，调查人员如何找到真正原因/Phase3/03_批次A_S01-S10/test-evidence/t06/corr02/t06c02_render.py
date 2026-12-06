#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06-CORR-02 · S04 淡入突变修复后的独立重渲染
只渲 04-node 150 帧 PNG 序列 + mp4，不碰其他镜头。

用法（工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t06/corr02/t06c02_render.py
"""

import json
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "test-evidence" / "t06" / "corr02"
FRAMES = OUT / "frames"
FRAMES.mkdir(parents=True, exist_ok=True)

REMOTION = ROOT / "node_modules" / ".bin" / "remotion.cmd"
COMP = "04-node"

log = []
t_start = datetime.now()


def run(args, tag):
    t0 = time.time()
    p = subprocess.run(args, cwd=str(ROOT), capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    rec = {
        "step": tag,
        "cmd": " ".join(str(a) for a in args),
        "exit": p.returncode,
        "seconds": round(time.time() - t0, 1),
        "start": datetime.fromtimestamp(t0).strftime("%H:%M:%S"),
        "end": datetime.now().strftime("%H:%M:%S"),
        "tail": (p.stdout or "").strip().splitlines()[-1:]
        + (p.stderr or "").strip().splitlines()[-3:],
    }
    log.append(rec)
    print(json.dumps({k: rec[k] for k in ("step", "exit", "seconds", "start", "end")},
                     ensure_ascii=False))
    if p.returncode != 0:
        sys.exit(1)


# 1) 全 150 帧 PNG 序列（独立重渲染，覆盖 corr02/frames）
run([str(REMOTION), "render", "src/index.ts", COMP, "test-evidence/t06/corr02/frames",
     "--sequence", "--image-format=png", "--frames=0-149"], "render-sequence")

# 2) mp4（同一批帧的编码产物，供动态审看）
run([str(REMOTION), "render", "src/index.ts", COMP,
     "test-evidence/t06/corr02/preview_S04_150f_c02.mp4",
     "--codec=h264", "--crf=18", "--pixel-format=yuv420p"], "render-mp4")

n = len(list(FRAMES.glob("*.png")))
payload = {
    "task": "T06-CORR-02",
    "comp": COMP,
    "frames_expected": 150,
    "frames_rendered": n,
    "run_start": t_start.strftime("%Y-%m-%d %H:%M:%S"),
    "run_end": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    "steps": log,
}
(OUT / "t06c02_render_output.json").write_text(
    json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "render.log").write_text(
    "\n".join(
        f"{s['start']}-{s['end']}\t{s['step']}\texit={s['exit']}\t{s['seconds']}s\t{s['cmd']}"
        for s in log) + f"\nframe_png={n}\n",
    encoding="utf-8")
print(json.dumps({"frames": n, "all_exit_zero": all(s["exit"] == 0 for s in log)},
                 ensure_ascii=False))
