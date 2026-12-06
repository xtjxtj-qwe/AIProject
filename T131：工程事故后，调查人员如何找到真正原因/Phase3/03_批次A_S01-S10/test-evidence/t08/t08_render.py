#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T08 · S06 网格叠板：独立渲染（90 帧 + mp4）
输出到 test-evidence/t08/，不覆盖 S05 与批次 A 的任何既有证据。
"""

import json
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t08"
FRAMES = OUT / "frames"
FRAMES.mkdir(parents=True, exist_ok=True)

REMOTION = ROOT / "node_modules" / ".bin" / "remotion.cmd"
COMP = "06-perspective"

log = []
t0all = datetime.now()


def run(args, tag):
    t0 = time.time()
    p = subprocess.run(args, cwd=str(ROOT), capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    rec = {"step": tag, "cmd": " ".join(str(a) for a in args), "exit": p.returncode,
           "seconds": round(time.time() - t0, 1),
           "start": datetime.fromtimestamp(t0).strftime("%H:%M:%S"),
           "end": datetime.now().strftime("%H:%M:%S"),
           "tail": (p.stdout or "").strip().splitlines()[-1:]
           + (p.stderr or "").strip().splitlines()[-3:]}
    log.append(rec)
    print(json.dumps({k: rec[k] for k in ("step", "exit", "seconds")}, ensure_ascii=False))
    if p.returncode != 0:
        sys.exit(1)


run([str(REMOTION), "render", "src/index.ts", COMP, "test-evidence/t08/frames",
     "--sequence", "--image-format=png", "--frames=0-89"], "render-sequence")
run([str(REMOTION), "render", "src/index.ts", COMP,
     "test-evidence/t08/preview_S06_90f.mp4",
     "--codec=h264", "--crf=18", "--pixel-format=yuv420p"], "render-mp4")

n = len(list(FRAMES.glob("*.png")))
payload = {"task": "T08", "comp": COMP, "frames_rendered": n,
           "run_start": t0all.strftime("%Y-%m-%d %H:%M:%S"),
           "run_end": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "steps": log}
(OUT / "t08_render_output.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "t08_render.log").write_text("\n".join(
    f"{s['start']}-{s['end']}\t{s['step']}\texit={s['exit']}\t{s['seconds']}s\t{s['cmd']}" for s in log)
    + f"\nframe_png={n}\n", encoding="utf-8")
print(json.dumps({"frames": n, "ok": all(s["exit"] == 0 for s in log)}, ensure_ascii=False))
