#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T12 · S10 静态检查（源码口径 / 文案 / 字号 / 版面盒 / 时间线）

不渲染，只读源码与 Root.tsx。
输出 t12_static_output.json / .md

用法（工程根目录）：
  python -X utf8 test-evidence/t12/t12_static.py
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"
T12 = ROOT / "test-evidence" / "t12"

GRID = (SRC / "scenes" / "EndGrid.tsx").read_text(encoding="utf-8")
ROOT_TSX = (SRC / "Root.tsx").read_text(encoding="utf-8")
THEME = (SRC / "theme.ts").read_text(encoding="utf-8")

TITLE_NEW = "16 个端部，7 处检出位移"
TITLE_OLD = "16 个端部，只有 7 个量得出来"
BAR_TEXT = "7 处检出位移；未见可检出 ≠ 无变形"
NOTE_TEXT = "「未见可检出位移」只表示照片上看不出来，不等于该处绝对没有变形。"
TOTAL_TEXT = "合计 ${total} 个端部"


def num(name):
    m = re.search(rf"const {name} = ([0-9.]+);", GRID)
    return float(m.group(1)) if m else None


def all_src_text():
    out = []
    for p in SRC.rglob("*.tsx"):
        out.append((p.relative_to(SRC).as_posix(), p.read_text(encoding="utf-8")))
    for p in SRC.rglob("*.ts"):
        out.append((p.relative_to(SRC).as_posix(), p.read_text(encoding="utf-8")))
    return out


checks = {}


def add(key, desc, expect, actual, ok):
    checks[key] = {"desc": desc, "expect": expect, "actual": actual, "pass": bool(ok)}


# S1 标题
add("S1-title", "主标题为新口径，全片无旧标题",
    [TITLE_NEW, "无旧标题"],
    [TITLE_NEW in GRID, [f for f, t in all_src_text() if TITLE_OLD in t]],
    TITLE_NEW in GRID and not any(TITLE_OLD in t for _, t in all_src_text()))

# S2 构图常量
cell, gap, x0, y0 = num("CELL"), num("GAP"), num("X0"), num("Y0")
add("S2-grid", "网格 4×4 参数", "CELL=104 GAP=20 X0=420 Y0=300",
    f"CELL={cell:g} GAP={gap:g} X0={x0:g} Y0={y0:g}",
    (cell, gap, x0, y0) == (104, 20, 420, 300))

# S3 四类计数
ns = [int(m) for m in re.findall(r"\{ key: \"(?:det|none|unk|nop)\", n: (\d+)", GRID)]
add("S3-counts", "四类计数 7/5/2/2，合计 16", [7, 5, 2, 2, 16], ns + [sum(ns)],
    ns == [7, 5, 2, 2] and sum(ns) == 16 and "7+5+2+2" not in GRID)

# S4 结论条
blue = re.search(r'<rect x=\{96\} y=\{(\d+)\} width=\{(\d+)\} height=\{\d+\} fill=\{C\.blue\} />', GRID)
bar_fs = re.search(r'fontSize=\{(\d+)\} fontWeight=\{500\} fill=\{C\.text\}>\s*\{?\s*7 处检出位移', GRID)
add("S4-conclusion", "结论条：蓝 2px 竖条 + 20px 文本",
    ["y=908", "width=2", "20px", BAR_TEXT],
    [f"y={blue.group(1) if blue else None}", f"width={blue.group(2) if blue else None}",
     bar_fs.group(1) if bar_fs else None, BAR_TEXT in GRID],
    bool(blue) and blue.group(2) == "2" and bar_fs is not None and bar_fs.group(1) == "20" and BAR_TEXT in GRID)

# S5 事实注记
note_fs = re.search(r'fontSize=\{T\.minFact\} fill=\{C\.sub\}>\s*「未见可检出位移」', GRID)
add("S5-note", "事实注记保留且 ≥15px（T.minFact）",
    ["T.minFact", "15"], ["T.minFact" in GRID, re.search(r"minFact: (\d+)", THEME).group(1)],
    note_fs is not None and re.search(r"minFact: 15", THEME) is not None)

# S6 合计（固定总数，不参与动画）
tot = re.search(r'x=\{1824\}\s*y=\{124\}\s*textAnchor="end"[\s\S]{0,200}?fontSize=\{28\}', GRID)
static_total = "`合计 ${GRAND_TOTAL} 个端部`" in GRID and "GRAND_TOTAL = 16" in GRID
add("S6-total", "合计：28px、y=124、右端 1824，文本恒为「合计 16 个端部」",
    ["28px", "y=124", "x=1824", "静态 16"],
    [bool(tot), "y={124}" in GRID, "x={1824}" in GRID, static_total],
    tot is not None and static_total)

# S6b 动态累计（已归类 X / 16）
cum = re.search(r"const CUM: \[number, number\]\[\] = \[([\s\S]*?)\];", GRID)
cum_pairs = re.findall(r"\[(\d+), (\d+)\]", cum.group(1)) if cum else []
label = "已归类" in GRID and "`${classified} / ${GRAND_TOTAL}`" in GRID
add("S6b-classified", "动态累计标注为「已归类 X / 16」，与合计分离",
    [[("104", "0"), ("110", "7"), ("116", "12"), ("121", "14"), ("126", "16")], True],
    [cum_pairs, label],
    cum_pairs == [("104", "0"), ("110", "7"), ("116", "12"), ("121", "14"), ("126", "16")] and label)

# S6c 高亮窗口：12 帧一组，前 8 起后 4 落
hi_rise, hi_fall, hi_step = num("HI_RISE"), num("HI_FALL"), num("HI_STEP")
add("S6c-highlight", "高亮窗口 12 帧 = 8 帧起 + 4 帧落，窗口不重叠",
    ["HI_RISE=8", "HI_FALL=4", "HI_STEP=12", "无跨组累积"],
    [hi_rise, hi_fall, hi_step, "1 - settle" not in GRID],
    (hi_rise, hi_fall, hi_step) == (8, 4, 12) and "1 - settle" not in GRID)

# S7 图例
lx, blk, cntx = num("LX"), num("BLOCK"), num("COUNT_X")
note_token = "fontSize={T.note}" in GRID
count24 = re.search(r'fontSize=\{24\}\s*fontWeight=\{700\}', GRID) is not None
add("S7-legend", "图例：起点 1180、色块 22×22、说明 13px、计数 24px 粗体",
    ["LX=1180", "BLOCK=22", "T.note=13", "24/700"],
    [lx, blk, re.search(r"note: (\d+)", THEME).group(1), count24],
    lx == 1180 and blk == 22 and note_token and count24)

# S8 无 C.dim 文字
dim_text = re.findall(r"<text[^>]*fill=\{C\.dim\}", GRID)
add("S8-dim", "无文字使用 C.dim（dim 只用于描边/装饰）", 0, len(dim_text), len(dim_text) == 0)

# S9 时间线
seq = re.search(r'<Sequence from=\{1020\} durationInFrames=\{180\}>\s*<EndGrid />', ROOT_TSX)
comp = re.search(r'id="10-grid" component=\{EndGrid\} durationInFrames=\{180\}', ROOT_TSX)
add("S9-timeline", "S10 时间线 1020+180 与 Composition 10-grid 180 未动",
    ["from=1020", "180", "10-grid 180"], [bool(seq), bool(comp)], bool(seq) and bool(comp))

all_pass = all(v["pass"] for v in checks.values())

res = {"file": "src/scenes/EndGrid.tsx", "checks": checks, "all_pass": all_pass}
(T12 / "t12_static_output.json").write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

md = ["# T12 · S10 静态检查结果", "",
      f"- 检查对象：`src/scenes/EndGrid.tsx`、`src/Root.tsx`、`src/theme.ts`",
      f"- 结论：**{'全部通过' if all_pass else '存在未通过项'}**", "",
      "| # | 检查项 | 期望 | 实测 | 结论 |", "|---|---|---|---|---|"]
for k, v in checks.items():
    md.append(f"| {k} | {v['desc']} | {v['expect']} | {v['actual']} | {'通过' if v['pass'] else '不通过'} |")
(T12 / "t12_static_output.md").write_text("\n".join(md) + "\n", encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", all_pass)
