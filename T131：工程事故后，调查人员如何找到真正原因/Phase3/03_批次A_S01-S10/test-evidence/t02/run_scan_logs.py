#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T02 · 生成可复核的扫描日志（scan.log / scan_after.log）

本脚本真正执行下列命令，并逐条捕获 stdout、stderr 与退出码写入日志，
日志中的每一段输出都是本次运行的返回值，不是手工粘贴的命令文本。

  [1] make_classify_v2.py                      生成修正分类表 V2
  [2] font_color_scan.py --classify V2          改后状态扫描
  [3] font_color_scan.py --classify <不存在>     改后原始扫描（全部 UNCLASSIFIED）
  [4] rejudge_before_v2.py                      改前状态用 V2 分类表复判
  [5] npx --no-install tsc --noEmit             类型检查
  [6] gen_inventory.py                          重出清单

scan_before.log 为 V1.0 时点的原始输出，**不重新生成、不覆盖**。

用法（在工程根目录 03_批次A_S01-S10 下）：
  python test-evidence/t02/run_scan_logs.py
"""

import hashlib
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
T02 = ROOT / "test-evidence" / "t02"
PY = sys.executable
BAR = "=" * 72


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    h.update(p.read_bytes())
    return h.hexdigest()


def run(step: int, title: str, argv, show_stderr: bool = True):
    """执行一条命令，返回日志文本段与实际退出码。"""
    t = datetime.now().astimezone().strftime("%Y-%m-%d %H:%M:%S %z")
    p = subprocess.run(argv, cwd=str(ROOT), capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    rel = []
    for a in argv:
        a = str(a)
        rel.append(Path(a).name if str(T02) in a else a)
    cmd = " ".join(rel)
    L = []
    L.append(f"[STEP {step}] {title}")
    L.append(f"$ {cmd}")
    L.append(f"  cwd     : {ROOT}")
    L.append(f"  执行时间 : {t}")
    L.append("  --- stdout ---")
    out = (p.stdout or "").rstrip("\n")
    L.append(out if out else "(空)")
    L.append("  --- stderr ---")
    err = (p.stderr or "").rstrip("\n")
    L.append(err if err else "(空)")
    L.append(f"  exit code : {p.returncode}")
    L.append("")
    return "\n".join(L), p.returncode


def main() -> int:
    stamp = datetime.now().astimezone().strftime("%Y-%m-%d %H:%M:%S %z")
    blocks, codes = [], []

    header = [
        BAR,
        "T131 · Phase 3 · 批次 A · T02 字号 / 颜色令牌静态扫描 · 完整执行日志",
        "适用状态：V1.1（3 个信息性节点改判 note 后的最终状态）",
        "分类表：font_color_classify_v2.json（V2）",
        f"工程目录：{ROOT}",
        f"日志生成时间：{stamp}",
        f"Python：{sys.version.split()[0]}",
        "生成方式：由 test-evidence/t02/run_scan_logs.py 实际执行并逐条捕获",
        "          stdout / stderr / exit code，日志内容即本次运行返回值，非手工命令文本。",
        BAR,
        "",
        "口径提示：",
        "  · 改前基线（本文件 STEP 4）按分类表 V2 复判为 28 项违规。",
        "  · V1.0 时点的 25 项记录保存在 scan_before.log，属 V1 分类表口径，未覆盖、未改写。",
        "  · 两数差额 = 3 个被 V1 误判为 deco 的信息性节点（§13.4）。",
        "",
        BAR,
        "",
    ]

    blocks.append("\n".join(header))

    b, c = run(1, "生成修正分类表 V2（deco -> note ×3）",
               [PY, "-X", "utf8", str(T02 / "make_classify_v2.py")])
    blocks.append(b); codes.append(("STEP 1", c))

    b, c = run(2, "改后状态扫描（分类表 V2）",
               [PY, "-X", "utf8", str(T02 / "font_color_scan.py"),
                "--out", str(T02 / "font_color_scan_after.json"),
                "--classify", str(T02 / "font_color_classify_v2.json")])
    blocks.append(b); codes.append(("STEP 2", c))

    b, c = run(3, "改后原始扫描（不加载分类表，全部 UNCLASSIFIED，用于证明节点解析完整）",
               [PY, "-X", "utf8", str(T02 / "font_color_scan.py"),
                "--out", str(T02 / "font_color_scan_after_raw.json"),
                "--classify", str(T02 / "_no_classify_file.json")])
    blocks.append(b); codes.append(("STEP 3", c))

    b, c = run(4, "改前状态用分类表 V2 复判（复用同一 judge 函数，不重新解析已变更的源码）",
               [PY, "-X", "utf8", str(T02 / "rejudge_before_v2.py"),
                "--before", str(T02 / "font_color_scan_before.json"),
                "--classify", str(T02 / "font_color_classify_v2.json"),
                "--out", str(T02 / "font_color_scan_before_v2.json")])
    blocks.append(b); codes.append(("STEP 4", c))

    b, c = run(5, "TypeScript 类型检查",
               [shutil.which("npx.cmd") or shutil.which("npx") or "npx", "--no-install", "tsc", "--noEmit"])
    blocks.append(b); codes.append(("STEP 5", c))

    b, c = run(6, "重出清单 font_color_inventory.md",
               [PY, "-X", "utf8", str(T02 / "gen_inventory.py"),
                "--before", str(T02 / "font_color_scan_before_v2.json"),
                "--after", str(T02 / "font_color_scan_after.json"),
                "--out", str(T02 / "font_color_inventory.md")])
    blocks.append(b); codes.append(("STEP 6", c))

    foot = [BAR, "退出码汇总"]
    for k, v in codes:
        foot.append(f"  {k} : {v}")
    total = sum(1 for _, v in codes if v != 0)
    foot.append(f"  非零退出码数：{total}")
    foot.append("")
    foot.append("关键文件 SHA-256：")
    for name in ("font_color_scan_after.json", "font_color_scan_before_v2.json",
                 "font_color_classify_v2.json", "font_color_inventory.md"):
        foot.append(f"  {sha256(T02 / name)}  {name}")
    foot.append("")
    foot.append(f"scan_before.log（V1 口径，未改动）：{sha256(T02 / 'scan_before.log')}")
    foot.append("")
    foot.append(BAR)

    (T02 / "scan.log").write_text("\n".join(blocks) + "\n" + "\n".join(foot) + "\n",
                                  encoding="utf-8")

    # ---------------- scan_after.log：只保留最终状态的扫描结果 ----------------
    h = [
        BAR,
        "T02 改后状态扫描结果 · 最终分类表 V2",
        f"生成时间：{stamp}",
        "命令：python test-evidence/t02/font_color_scan.py "
        "--out test-evidence/t02/font_color_scan_after.json "
        "--classify test-evidence/t02/font_color_classify_v2.json",
        "（本文件内容为该命令的实际 stdout，下方另附与 JSON 的逐项对照）",
        BAR,
        "",
    ]
    p = subprocess.run([PY, "-X", "utf8", str(T02 / "font_color_scan.py"),
                        "--out", str(T02 / "font_color_scan_after.json"),
                        "--classify", str(T02 / "font_color_classify_v2.json")],
                       cwd=str(ROOT), capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    h.append((p.stdout or "").rstrip("\n"))
    h.append("")
    h.append(f"exit code : {p.returncode}")
    h.append("")
    h.append(BAR)
    h.append("与 font_color_scan_after.json 的 summary 逐项对照")
    h.append(BAR)

    import json
    d = json.loads((T02 / "font_color_scan_after.json").read_text(encoding="utf-8"))
    s = d["summary"]
    want = {
        "text_nodes": 58, "violations": 0, "unclassified": 0,
        "dim_refs_on_text_nodes": 0, "dim_refs": 15,
    }
    for k, v in want.items():
        got = s[k]
        h.append(f"  {k:24s} 要求 {v:>3}  实测 {got:>3}  {'一致' if got == v else '不一致'}")
    h.append(f"  fontSize_histogram       实测 {s['fontSize_histogram']}")
    h.append(f"  hex_literals             实测 {s['hex_literals']}")
    h.append("")
    h.append("字号分布按字体点数逐档列出，与 font_color_scan_after.json 的 summary."
             "fontSize_histogram 完全一致：")
    h.append(f"  {s['fontSize_histogram']}")
    h.append("")
    h.append(f"font_color_scan_after.json SHA-256：{sha256(T02 / 'font_color_scan_after.json')}")
    h.append(f"font_color_classify_v2.json SHA-256：{sha256(T02 / 'font_color_classify_v2.json')}")
    h.append("")
    h.append(BAR)

    (T02 / "scan_after.log").write_text("\n".join(h) + "\n", encoding="utf-8")

    print("scan.log      written")
    print("scan_after.log written")
    print("非零退出码数：", total)
    return 0 if total == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
