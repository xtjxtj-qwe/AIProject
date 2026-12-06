#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T14 · 批次 A 整条正式重渲（1200 帧 / 40 秒）

固定参数：Composition=batch-a，1920×1080，30fps，1200 帧。
产出：
  preview/batchA_final_1200f_40s.mp4      正式成片
  test-evidence/t14/keyframes/            21 张关键帧（分镜缩略图用）
  test-evidence/t14/14_render.log/.json   逐步退出码与耗时

不重新设计、不改已验收源码：本脚本只调用渲染与取帧，不写 src/。
"""

import json
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t14"
KF = OUT / "keyframes"
KF.mkdir(parents=True, exist_ok=True)
FINAL = ROOT / "preview" / "batchA_final_1200f_40s.mp4"

REMOTION = ROOT / "node_modules" / ".bin" / "remotion.cmd"
TSC = ROOT / "node_modules" / ".bin" / "tsc.cmd"

# 分镜取帧：每镜首末各一帧 + S02→S03 叠化 3 帧
KEY = [0, 89, 100, 239, 240, 243, 246, 250, 359, 360, 509, 510, 599,
       600, 689, 690, 779, 780, 869, 870, 1019, 1020, 1199]

log = []
t0all = datetime.now()


def run(args, tag):
    t0 = time.time()
    p = subprocess.run([str(a) for a in args], cwd=str(ROOT), capture_output=True,
                       text=True, encoding="utf-8", errors="replace")
    rec = {"step": tag, "cmd": " ".join(str(a) for a in args), "exit": p.returncode,
           "seconds": round(time.time() - t0, 1),
           "start": datetime.fromtimestamp(t0).strftime("%H:%M:%S"),
           "end": datetime.now().strftime("%H:%M:%S"),
           "tail": (p.stdout or "").strip().splitlines()[-2:]
           + (p.stderr or "").strip().splitlines()[-3:]}
    log.append(rec)
    print(json.dumps({k: rec[k] for k in ("step", "exit", "seconds")}, ensure_ascii=False), flush=True)
    return rec


run([TSC, "--noEmit"], "tsc-noEmit")

r = run([REMOTION, "render", "src/index.ts", "batch-a",
         "preview/batchA_final_1200f_40s.mp4",
         "--codec=h264", "--crf=18", "--pixel-format=yuv420p"], "final-render-1200f")
if r["exit"] != 0:
    print("\n".join(r["tail"]), flush=True)

for f in KEY:
    rr = run([REMOTION, "render", "src/index.ts", "batch-a",
              "test-evidence/t14/keyframes", "--sequence", "--image-format=png",
              f"--frames={f}-{f}"], f"still-{f}")
    if rr["exit"] != 0:
        print("\n".join(rr["tail"]), flush=True)

payload = {"task": "T14", "composition": "batch-a", "frames": 1200, "fps": 30,
           "width": 1920, "height": 1080, "output": str(FINAL),
           "keyframes": KEY,
           "run_start": t0all.strftime("%Y-%m-%d %H:%M:%S"),
           "run_end": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
           "all_exit_zero": all(s["exit"] == 0 for s in log), "steps": log}
(OUT / "14_render_output.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "14_render.log").write_text(
    "\n".join(f"{s['start']}-{s['end']}\t{s['step']}\texit={s['exit']}\t{s['seconds']}s\t{s['cmd']}" for s in log)
    + "\n", encoding="utf-8")
print(json.dumps({"ok": payload["all_exit_zero"],
                  "mp4": str(FINAL), "mp4_bytes": FINAL.stat().st_size if FINAL.exists() else 0},
                 ensure_ascii=False), flush=True)
sys.exit(0 if payload["all_exit_zero"] else 1)
