#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T13-CORR-01 · S02→S03 六帧交叉淡出：只渲切点窗口

用法：
  python -X utf8 test-evidence/t13/corr01_render.py A     # 变体 A：S02 1→0、S03 0→1（字面实现）
  python -X utf8 test-evidence/t13/corr01_render.py B     # 变体 B：混叠等价实现

渲染内容（全部落在 test-evidence/t13/corr01/ 下，不覆盖任何既有证据）：
  batch-a 238-247          → A_literal/ 或 B_mix/   10 帧，覆盖 S02 末帧 239、叠化 240-245、S03 独帧 246
  03-bridge 0-5            → ref_S03/               理想混叠用的 S03 独立帧（只渲一次）
"""

import json
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t13" / "corr01"
OUT.mkdir(parents=True, exist_ok=True)
REMOTION = ROOT / "node_modules" / ".bin" / "remotion.cmd"

VARIANT = (sys.argv[1] if len(sys.argv) > 1 else "A").strip().upper()
if VARIANT not in ("A", "B"):
    print("variant 只能是 A 或 B")
    sys.exit(2)
DST = "A_literal" if VARIANT == "A" else "B_mix"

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
    if p.returncode != 0:
        print("\n".join(rec["tail"]), flush=True)
        sys.exit(1)


steps = [
    ("batch-a", f"corr01/{DST}", "238-247"),
]
if not (OUT / "ref_S03").exists() or not any((OUT / "ref_S03").glob("*.png")):
    steps.append(("03-bridge", "corr01/ref_S03", "0-5"))

for comp, outdir, frames in steps:
    run([REMOTION, "render", "src/index.ts", comp, f"test-evidence/t13/{outdir}",
         "--sequence", "--image-format=png", f"--frames={frames}"], f"render-{comp}")

payload = {"task": "T13-CORR-01", "variant": VARIANT, "outdir": DST,
           "run_start": t0all.strftime("%Y-%m-%d %H:%M:%S"),
           "run_end": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "steps": log}
(OUT / f"corr01_render_{VARIANT}.json").write_text(
    json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "corr01_render.log").write_text(
    "\n".join(f"{s['start']}-{s['end']}\t{s['step']}\texit={s['exit']}\t{s['seconds']}s\t{s['cmd']}"
              for s in log) + "\n", encoding="utf-8")
print(json.dumps({"ok": all(s["exit"] == 0 for s in log), "variant": VARIANT,
                  "frames": sorted(p.name for p in (OUT / DST).glob("*.png"))}, ensure_ascii=False))
