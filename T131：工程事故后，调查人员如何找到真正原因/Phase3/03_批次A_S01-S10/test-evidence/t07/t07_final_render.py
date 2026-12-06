#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T07 最终验收 · S05 重渲染（相机推近改用 animCam 之后）
输出到 test-evidence/t07/final/，不覆盖 T07 原始交付的 stills/frames/preview。
"""

import json
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t07" / "final"
FRAMES = OUT / "frames"
FRAMES.mkdir(parents=True, exist_ok=True)

REMOTION = ROOT / "node_modules" / ".bin" / "remotion.cmd"
COMP = "05-refline"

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


run([str(REMOTION), "render", "src/index.ts", COMP, "test-evidence/t07/final/frames",
     "--sequence", "--image-format=png", "--frames=0-89"], "render-sequence")
run([str(REMOTION), "render", "src/index.ts", COMP,
     "test-evidence/t07/final/preview_S05_90f_final.mp4",
     "--codec=h264", "--crf=18", "--pixel-format=yuv420p"], "render-mp4")

n = len(list(FRAMES.glob("*.png")))
payload = {"task": "T07-final", "comp": COMP, "frames_rendered": n,
           "run_start": t0all.strftime("%Y-%m-%d %H:%M:%S"),
           "run_end": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "steps": log}
(OUT / "render_output.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "render.log").write_text("\n".join(
    f"{s['start']}-{s['end']}\t{s['step']}\texit={s['exit']}\t{s['seconds']}s\t{s['cmd']}" for s in log)
    + f"\nframe_png={n}\n", encoding="utf-8")
print(json.dumps({"frames": n, "ok": all(s["exit"] == 0 for s in log)}, ensure_ascii=False))
