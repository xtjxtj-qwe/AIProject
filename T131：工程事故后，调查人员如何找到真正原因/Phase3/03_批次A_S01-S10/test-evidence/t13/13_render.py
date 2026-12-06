#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T13 · 九处切点对位：受影响镜头的重渲（只在 test-evidence/t13/ 下产出，不覆盖任何既有证据）

改了哪几处、要对哪几镜重渲：
  S02 02-photo-b    素材槽起点改为 S01 末帧实位（前 24 帧）           → 全片 150 帧
  S04 04-node       全桥层首帧不再淡入 + U10 框同参 + minimap 承接   → 全片 150 帧
  S06 06-perspective 60–90 帧推到 1.10× + 参考线残影                 → 全片 90 帧
  S03 03-bridge     页头进入时序（delay −10）                        → 仅 0–13 帧
  S05 05-refline    页头进入时序                                     → 仅 0–13 帧
  S07 07-scale      校正矩形残影（前 12 帧）                          → 仅 0–13 帧
  batch-a            S02→S03 六帧交叉淡出                            → 切点附近 225–260 帧
"""

import json
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t13"
OUT.mkdir(parents=True, exist_ok=True)

REMOTION = ROOT / "node_modules" / ".bin" / "remotion.cmd"
FFMPEG = Path(r"D:\Programs\JianyingPro\11.8.0.14778\ffmpeg.exe")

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
           "tail": (p.stdout or "").strip().splitlines()[-1:]
           + (p.stderr or "").strip().splitlines()[-3:]}
    log.append(rec)
    print(json.dumps({k: rec[k] for k in ("step", "exit", "seconds")}, ensure_ascii=False), flush=True)
    if p.returncode != 0:
        print("\n".join(rec["tail"]), flush=True)
        sys.exit(1)


FULL = [
    ("S02", "02-photo-b", 150, "frames_S02", "preview_S02_150f.mp4", "%03d"),
    ("S04", "04-node", 150, "frames_S04", "preview_S04_150f.mp4", "%03d"),
    ("S06", "06-perspective", 90, "frames_S06", "preview_S06_90f.mp4", "%02d"),
]
PART = [
    ("S03", "03-bridge", "0-13", "part_S03_f000-013"),
    ("S05", "05-refline", "0-13", "part_S05_f000-013"),
    ("S07", "07-scale", "0-13", "part_S07_f000-013"),
    ("batch", "batch-a", "225-260", "part_batchA_f225-260"),
]

for tag, comp, n, outdir, mp4, pad in FULL:
    run([REMOTION, "render", "src/index.ts", comp, f"test-evidence/t13/{outdir}",
         "--sequence", "--image-format=png", f"--frames=0-{n - 1}"], f"render-{tag}-sequence")
    # 剪辑器自带 ffmpeg 不带 libx264 / -crf，改用 Remotion 自带的编码链路出 mp4
    run([REMOTION, "render", "src/index.ts", comp, f"test-evidence/t13/{mp4}",
         "--codec=h264", "--crf=18", "--pixel-format=yuv420p"], f"render-{tag}-mp4")

for tag, comp, frames, outdir in PART:
    run([REMOTION, "render", "src/index.ts", comp, f"test-evidence/t13/{outdir}",
         "--sequence", "--image-format=png", f"--frames={frames}"], f"render-{tag}-part")

payload = {"task": "T13", "frames": [c[1] for c in FULL] + [c[1] for c in PART],
           "run_start": t0all.strftime("%Y-%m-%d %H:%M:%S"),
           "run_end": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "steps": log}
(OUT / "t13_render_output.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "t13_render.log").write_text("\n".join(
    f"{s['start']}-{s['end']}\t{s['step']}\texit={s['exit']}\t{s['seconds']}s\t{s['cmd']}" for s in log)
    + "\n", encoding="utf-8")
print(json.dumps({"ok": all(s["exit"] == 0 for s in log)}, ensure_ascii=False))
