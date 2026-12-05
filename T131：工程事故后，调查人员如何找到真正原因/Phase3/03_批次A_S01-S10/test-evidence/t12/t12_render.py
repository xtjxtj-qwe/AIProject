#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T12 · S10 渲染与日志（静帧 / PNG 序列 / 预览 mp4）

由脚本实际调用 remotion CLI 并捕获输出与退出码，render.log 内容即本次运行返回值。
只渲染 Composition `10-grid`（180 帧），不渲染 batch-a、不渲染任何其他镜头。

用法（在工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t12/t12_render.py
"""

import subprocess
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t12"
REMOTION = ROOT / "node_modules" / ".bin" / "remotion.cmd"
BAR = "=" * 72

STILLS = (0, 30, 56, 60, 64, 68, 76, 80, 88, 92, 100, 103, 104, 110, 116, 121, 126, 179)


def run(title: str, args, log):
    t = datetime.now().astimezone().strftime("%Y-%m-%d %H:%M:%S %z")
    sub = "still" if title.startswith("still") else "render"
    argv = [str(REMOTION), sub, "src/index.ts", "10-grid"] + args
    log.append(f"[{title}]")
    log.append("$ " + " ".join([".\\node_modules\\.bin\\remotion.cmd", sub, "src/index.ts", "10-grid"] + [str(a) for a in args]))
    log.append(f"  执行时间 : {t}")
    p = subprocess.run(argv, cwd=str(ROOT), capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    tail = [ln for ln in (p.stdout or "").splitlines() if ln.strip()][-3:]
    log.append("  --- stdout（末 3 行）---")
    log.extend(tail if tail else ["(空)"])
    err = (p.stderr or "").strip()
    log.append("  --- stderr ---")
    log.append(err if err else "(空)")
    log.append(f"  exit code : {p.returncode}")
    log.append("")
    return p.returncode


def main() -> int:
    stamp = datetime.now().astimezone().strftime("%Y-%m-%d %H:%M:%S %z")
    (OUT / "stills").mkdir(parents=True, exist_ok=True)
    (OUT / "frames").mkdir(parents=True, exist_ok=True)

    log = [
        BAR,
        "T12 · S10「16 个端部的统计结果」· 渲染日志",
        f"工程目录：{ROOT}",
        f"生成时间：{stamp}",
        "渲染对象：Composition `10-grid`（1920×1080 / 30 fps / 180 帧）",
        "说明：由 test-evidence/t12/t12_render.py 实际调用 remotion CLI 并捕获输出与退出码。",
        "第二轮补正：关键静帧 6 张 + 中间帧证据 12 张（高亮 56/64/68/76/80/88/92/100/103、累计 104/110/116/121）。",
        BAR,
        "",
    ]
    codes = []

    for f in STILLS:
        codes.append(run(f"still f{f:03d}", [f"test-evidence/t12/stills/f{f:03d}.png", f"--frame={f}"], log))

    codes.append(run("render PNG 序列 0–179",
                     ["test-evidence/t12/frames", "--sequence", "--image-format=png", "--frames=0-179"], log))
    codes.append(run("render 预览 mp4",
                     ["test-evidence/t12/preview_S10_180f.mp4", "--codec=h264", "--crf=18", "--pixel-format=yuv420p"], log))

    log.append(BAR)
    log.append("退出码汇总")
    for i, c in enumerate(codes):
        log.append(f"  第 {i+1} 条命令 : {c}")
    log.append(f"  非零退出码数：{sum(1 for c in codes if c != 0)}")
    log.append(BAR)

    (OUT / "render.log").write_text("\n".join(log) + "\n", encoding="utf-8")
    print("render.log written")
    print("非零退出码数：", sum(1 for c in codes if c != 0))
    return 0 if all(c == 0 for c in codes) else 1


if __name__ == "__main__":
    raise SystemExit(main())
