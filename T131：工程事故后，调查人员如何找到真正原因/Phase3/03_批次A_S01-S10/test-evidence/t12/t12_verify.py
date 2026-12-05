#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T12 · S10 像素级测量（16 格 / 四类计数 / 时间节奏 / 结论条 / 连续运动 / 闪帧）

读取 test-evidence/t12/frames/element-NN.png 与 stills，输出
  t12_verify_output.json / .md

用法（工程根目录）：
  python -X utf8 test-evidence/t12/t12_verify.py
"""

import json
import re
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
T12 = ROOT / "test-evidence" / "t12"
FRAMES = T12 / "frames"

C = {
    "bg": (14, 17, 22),
    "panel": (17, 21, 27),
    "rule": (42, 49, 58),
    "text": (237, 239, 242),
    "sub": (140, 151, 166),
    "dim": (69, 79, 92),
    "amber": (216, 162, 59),
    "blue": (46, 111, 168),
}
TOL = 12

CELL, GAP, X0, Y0 = 104, 20, 420, 300
ROW_Y = [340, 436, 532, 628]
LABEL_X = 1216
EXPECT_WITH_GUARD = ["det"] * 7 + ["none"] * 5 + ["unk"] * 2 + ["nop"] * 2
HI_SAMPLES = {56: None, 64: 0, 68: None, 76: 1, 80: None, 88: 2, 92: None, 100: 3, 103: 3}
CUM_FRAMES = {104: "0", 110: "7", 116: "12", 121: "14", 126: "16"}
HI_EMPH = 0.8  # 图例该行亮度相对基线的增量阈值（实测强调态 +1.5~+3.1，普通态 0.0）


def frame_paths():
    items = []
    for p in FRAMES.glob("element-*.png"):
        m = re.search(r"element-(\d+)\.png$", p.name)
        if m:
            items.append((int(m.group(1)), p))
    return [p for _, p in sorted(items)]


def load(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(np.int16)


def mask(img, color, tol=TOL):
    return np.abs(img - np.array(color, dtype=np.int16)).max(axis=2) <= tol


def cell_xy(i):
    col, row = i % 4, i // 4
    return X0 + col * (CELL + GAP), Y0 + row * (CELL + GAP)


def classify(img, x, y):
    """按像素特征分类：琥珀条=det，斜线=unk，虚线框=nop，其余=none
    注意：琥珀条 opacity=0.85 叠在 panel 上，实际像素≈(186,141,54)；斜线 dim opacity=0.5≈(43,50,60)。
    """
    bar = mask(img[y + 6:y + CELL - 6, x + 1:x + 9], C["amber"], tol=45)
    interior = img[y + 8:y + CELL - 8, x + 12:x + CELL - 8]
    hatch = int(mask(interior, (43, 50, 60), tol=10).sum())
    top = img[max(0, y - 1):y + 2, x + 2:x + CELL - 2]
    far = np.abs(top - np.array(C["bg"], dtype=np.int16)).max(axis=2) > 6
    cov = float((far.any(axis=0)).mean())
    if int(bar.sum()) > 200:
        return "det", cov, hatch
    if hatch > 150:
        return "unk", cov, hatch
    if cov < 0.85:
        return "nop", cov, hatch
    return "none", cov, hatch


def present(img, x, y):
    """格子是否已经出现（左侧描边有可辨墨迹）"""
    col = img[y + 10:y + CELL - 10, max(0, x - 1):x + 2]
    return bool((np.abs(col - np.array(C["bg"], dtype=np.int16)).max(axis=2) > 6).any())


def main():
    paths = frame_paths()
    n = len(paths)
    res = {"frames": n, "checks": {}}
    f0, f30, f60, f104, f126, f179 = [load(paths[k]) for k in (0, 30, 60, 104, 126, n - 1)]

    # ---- 1. 16 格分类与计数
    kinds, covs, hatches = [], [], []
    for i in range(16):
        x, y = cell_xy(i)
        k, cov, h = classify(f179, x, y)
        kinds.append(k)
        covs.append(round(cov, 3))
        hatches.append(h)
    counts = {k: kinds.count(k) for k in ("det", "none", "unk", "nop")}
    res["checks"]["cells"] = {
        "value": {"kinds": kinds, "counts": counts,
                  "geom": f"CELL={CELL} GAP={GAP} X0={X0} Y0={Y0}",
                  "top_edge_coverage": covs, "hatch_px": hatches},
        "pass": bool(kinds == EXPECT_WITH_GUARD and counts == {"det": 7, "none": 5, "unk": 2, "nop": 2}),
    }

    # ---- 2. 网格几何：首格左上角与格宽（用 det 格琥珀条量高、用描边量宽）
    x0, y0 = cell_xy(0)
    bar = mask(f179[y0:y0 + CELL, x0:x0 + 12], C["amber"])
    rows = np.where(bar.any(axis=1))[0]
    bar_h = int(rows.max() - rows.min() + 1) if rows.size else 0
    left_edge = np.where((np.abs(f179[y0 + 50, X0 - 4:X0 + 8] - np.array(C["bg"], dtype=np.int16)).max(axis=1) > 6))[0]
    left_x = int(X0 - 4 + left_edge.min()) if left_edge.size else None
    res["checks"]["grid_geom"] = {
        "value": {"first_cell_x": x0, "first_cell_y": y0, "measured_left_x": left_x,
                  "cell_height_px": bar_h, "cell_width_px": CELL, "gap_px": GAP},
        "pass": bool(left_x is not None and abs(left_x - X0) <= 2 and abs(bar_h - CELL) <= 2),
    }

    # ---- 3. 逐格出现节奏
    seen = lambda img: sum(1 for i in range(16) if present(img, *cell_xy(i)))
    timeline = {"f00": seen(f0), "f30": seen(f30), "f60": seen(f60), "f179": seen(f179)}
    res["checks"]["reveal"] = {
        "value": timeline,
        "pass": bool(timeline["f00"] <= 2 and 4 <= timeline["f30"] <= 12 and timeline["f60"] == 16),
    }

    # ---- 3b. 抽样帧 f90：16 格已满、合计（固定）在位、已归类和结论条尚未出现
    f90 = load(paths[90])
    n90 = seen(f90)
    blue90 = int(mask(f90[900:970, 94:102], C["blue"], tol=30).sum())
    tot90 = int(mask(f90[96:140, 1150:1830], C["text"], tol=40).sum())
    cls90 = int(mask(f90[240:290, 1180:1420], C["text"], tol=40).sum())
    res["checks"]["sample90"] = {
        "value": {"cells": n90, "blue_px": blue90, "total_px": tot90, "classified_px": cls90},
        "pass": bool(n90 == 16 and blue90 == 0 and tot90 > 400 and cls90 == 0),
    }

    # ---- 4. 固定总数：全程恒为「合计 16 个端部」，任何帧都不随累计变化
    def total_bbox(img):
        box = img[96:140, 1150:1830]
        ink = (np.abs(box - np.array(C["bg"], dtype=np.int16)).max(axis=2) > 6)
        cols = np.where(ink.any(axis=0))[0]
        if not cols.size:
            return None
        return (int(1150 + cols.min()), int(1150 + cols.max()))

    tb = {f"f{k:03d}": total_bbox(load(paths[k])) for k in (0, 56, 104, 126, 179)}
    widths = [None if b is None else b[1] - b[0] for b in tb.values()]
    res["checks"]["total"] = {
        "value": {"bbox": tb, "widths": widths},
        "pass": bool(all(w is not None and abs(w - widths[0]) <= 1 for w in widths) and widths[0] > 150),
    }

    # ---- 4b. 动态累计「已归类 X / 16」：字符数 + 值 + 与固定总数分离
    def digits_runs(img):
        box = img[240:290, 1235:1420]
        ink = (np.abs(box - np.array(C["bg"], dtype=np.int16)).max(axis=2) > 6).any(axis=0)
        out, s = [], None
        for i, v in enumerate(ink):
            if v and s is None:
                s = i
            elif not v and s is not None:
                out.append((s + 1235, i - 1 + 1235)); s = None
        if s is not None:
            out.append((s + 1235, len(ink) - 1 + 1235))
        return out

    cum_info, crops = {}, {}
    for f, want in CUM_FRAMES.items():
        img = load(paths[f])
        runs = digits_runs(img)
        first_w = (runs[0][1] - runs[0][0] + 1) if runs else 0
        cum_info[str(f)] = {"want": want, "runs": runs, "first_w": first_w, "wide": first_w > 14}
        if len(runs) >= 4:
            sx0, sx1 = runs[-2][0], runs[-1][1]
            crops[str(f)] = {"lead": img[240:290, runs[0][0]:runs[0][1] + 1],
                             "tail": img[240:290, sx0:sx1 + 1]}
    zero_vs_seven = not np.array_equal(crops["104"]["lead"], crops["110"]["lead"])
    twelve_vs_fourteen = not np.array_equal(crops["116"]["lead"], crops["121"]["lead"])
    sixteen_same = np.array_equal(crops["116"]["tail"], crops["126"]["tail"])
    runs_ok = all(len(v["runs"]) == 4 for v in cum_info.values())
    res["checks"]["classified"] = {
        "value": {"frames": cum_info, "run_count_4": runs_ok,
                  "zero_vs_seven": zero_vs_seven,
                  "twelve_vs_fourteen": twelve_vs_fourteen,
                  "tail_16_same_116_126": sixteen_same},
        "pass": bool(runs_ok
                     and all(v["wide"] == (len(v["want"]) == 2) for v in cum_info.values())
                     and zero_vs_seven and twelve_vs_fourteen and sixteen_same),
    }

    # ---- 5. 结论条：126 帧前不出现，179 帧蓝条 + 文本在位
    def bar_px(img):
        blue = int(mask(img[900:970, 94:102], C["blue"], tol=30).sum())
        txt = int(mask(img[915:970, 115:900], C["text"], tol=40).sum())
        return blue, txt

    b126, b179 = bar_px(f126), bar_px(f179)
    res["checks"]["conclusion"] = {
        "value": {"f126": b126, "f179": b179},
        "pass": bool(b126[0] == 0 and b126[1] == 0 and b179[0] > 60 and b179[1] > 800),
    }

    # ---- 6. 事实注记：与结论条同屏
    note_px = int(mask(f179[860:890, 90:1000], C["sub"], tol=40).sum())
    res["checks"]["note"] = {
        "value": {"f179_sub_px": note_px},
        "pass": bool(note_px > 300),
    }

    # ---- 6b. 四组高亮：逐帧测图例行亮度增量，验证"任一时段只有一组强调、结束后必回落"
    def row_luma(img, gi):
        y = ROW_Y[gi]
        return float(img[y - 18:y + 6, LABEL_X:LABEL_X + 200].astype(np.float32).mean())

    base = [row_luma(load(paths[104]), gi) for gi in range(4)]
    emph = []          # 每帧：各组的强调程度（超出基线的亮度增量）
    emph_group = []    # 每帧被强调的组（None = 无）
    multi = []         # 出现多组同时强调的帧
    for k in range(n):
        img = load(paths[k])
        d = [round(row_luma(img, gi) - base[gi], 3) for gi in range(4)]
        emph.append(d)
        hot = [gi for gi in range(4) if d[gi] > HI_EMPH]
        if len(hot) > 1:
            multi.append(k)
        emph_group.append(hot[0] if len(hot) == 1 else None)

    samples = {}
    for f, want in HI_SAMPLES.items():
        samples[f"{f:03d}"] = {"frame": f, "expect": want, "deltas": emph[f],
                              "hot": [gi for gi in range(4) if emph[f][gi] > HI_EMPH],
                              "argmax": int(np.argmax(emph[f])), "max_delta": round(max(emph[f]), 3)}

    # 每一组的强调窗口必须落在自己的 12 帧区间内且回落
    windows = {}
    for gi in range(4):
        s = 56 + gi * 12
        inside = [k for k in range(s, s + 12) if emph[k][gi] > HI_EMPH]
        after = [k for k in range(s + 12, 180) if emph[k][gi] > HI_EMPH]
        windows[str(gi)] = {"window": [s, s + 11], "emph_frames": [min(inside), max(inside)] if inside else None,
                            "emph_count": len(inside), "leak_after_window": after}

    # 任意时刻最多一组强调；每组只在自己窗口内强调；窗口之间不重叠（相邻组交接帧不双亮）
    # 采样帧期望：56/68/80/92 为交接帧（不应有强调）；64/76/88/100 为各组峰值；103 为第 4 组回落尾段
    def sample_hit(f):
        s = samples[f"{f:03d}"]
        if s["hot"]:
            return s["hot"][0]
        return None

    ok = (not multi) and all(v["emph_count"] >= 6 and not v["leak_after_window"] for v in windows.values())
    for f, want in HI_SAMPLES.items():
        got = sample_hit(f)
        if f == 103:
            # 尾段允许"已在回落"或"已归零"，但不得是其他组
            ok = ok and (got is None or got == 3)
        else:
            ok = ok and got == want
    res["checks"]["highlight"] = {
        "value": {"samples": samples, "windows": windows, "multi_group_frames": multi,
                  "baseline_luma": [round(b, 3) for b in base]},
        "pass": bool(ok),
    }

    # ---- 7. 连续运动：MAFD + 最长静止段
    prev, mafd = None, []
    for p in paths:
        cur = load(p).astype(np.float32)
        if prev is not None:
            mafd.append(float(np.abs(cur - prev).mean() / 255))
        prev = cur
    zero = [i for i, v in enumerate(mafd) if v == 0]
    longest, run = 0, 0
    for v in mafd:
        run = run + 1 if v == 0 else 0
        longest = max(longest, run)
    seg = mafd[125:179]  # 126–179 定格段
    res["checks"]["motion"] = {
        "value": {"pairs": len(mafd), "min": round(min(mafd), 8), "max": round(max(mafd), 8),
                  "mean": round(sum(mafd) / len(mafd), 8),
                  "nonzero_pairs": sum(1 for v in mafd if v > 0),
                  "longest_static_run": longest,
                  "zero_pairs": [f"{i}->{i+1}" for i in zero],
                  "tail_126_179_pairs": len(seg),
                  "tail_126_179_nonzero": sum(1 for v in seg if v > 0)},
        "pass": bool(longest <= 60 and sum(1 for v in mafd if v > 0) > 100),
    }

    # ---- 8. 无纯黑 / 纯白 / 单色帧
    stats = [(float(load(p).astype(np.float32).mean()), float(load(p).astype(np.float32).std())) for p in paths]
    min_std = min(s for _, s in stats)
    max_jump = max(abs(stats[i + 1][0] - stats[i][0]) for i in range(len(stats) - 1))
    res["checks"]["flash"] = {
        "value": {"min_frame_std": round(min_std, 3), "max_mean_jump": round(max_jump, 3),
                  "mean_range": [round(min(m for m, _ in stats), 3), round(max(m for m, _ in stats), 3)]},
        "pass": bool(min_std > 4 and max_jump < 20),
    }

    res["all_pass"] = all(v["pass"] for v in res["checks"].values())
    res["frames_detail"] = {"mafd": [round(v, 8) for v in mafd],
                            "mean_luma": [round(m, 2) for m, _ in stats]}
    (T12 / "t12_verify_output.json").write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    ch = res["checks"]
    md = ["# T12 · S10 像素级测量结果", "",
          f"- 帧数：{n}（`frames/element-00.png` … `element-{n-1:02d}.png`）",
          "- 测量对象：Composition `10-grid`（1920×1080 / 180 帧）", "",
          "## 1. 16 格与四类计数", "",
          f"- 逐格分类（行优先）：{kinds}",
          f"- 计数：det {counts['det']} / none {counts['none']} / unk {counts['unk']} / nop {counts['nop']}（合计 {sum(counts.values())}）",
          f"- 格顶边墨迹覆盖率：{covs}（虚线框 <0.85，实线 ≈1.0）",
          f"- 斜线像素数（unk 判定）：{hatches}", "",
          "## 2. 网格几何", "",
          f"- 首格左上角：({x0}, {y0})；实测左界 {left_x}（要求 420±2）",
          f"- 格高（琥珀条）{bar_h}px、格宽 {CELL}px、间距 {GAP}px（要求 104/104/20）", "",
          "## 3. 逐格出现节奏", "",
          f"- f00 已出现 {timeline['f00']} 格（要求 ≤2）；f30 {timeline['f30']} 格（要求 4–12）；f60 {timeline['f60']} 格（要求 16）",
          f"- 抽样帧 f90：已出现 {n90} 格、结论条蓝像素 {blue90}、合计亮像素 {tot90}、已归类像素 {cls90}（要求 16 / 0 / >400 / 0）", "",
          "## 4. 固定总数（不参与动画）", "",
          f"- 「合计 16 个端部」墨迹包围盒：{tb}；宽度 {widths}（各帧一致，说明数不随累计变化）", "",
          "## 4b. 动态累计「已归类 X / 16」", "",
          *[f"- f{k}：{v['want']} / 16，字形段 {v['runs']}，首位宽 {v['first_w']}px（2 位数字 ≈20px）"
            for k, v in cum_info.items()],
          f"- 0 与 7 字形不同：{zero_vs_seven}；12 与 14 首位不同：{twelve_vs_fourteen}；「/ 16」在 116 与 126 完全一致：{sixteen_same}", "",
          "## 4c. 四组依次高亮（逐帧实测）", "",
          f"- 基线亮度（f104，四组）：{ch['highlight']['value']['baseline_luma']}",
          f"- 多组同时强调的帧：{ch['highlight']['value']['multi_group_frames'] or '无'}",
          *[f"- 组 {k}：窗口 {v['window'][0]}–{v['window'][1]}，实测强调帧 {v['emph_frames']}（{v['emph_count']} 帧），窗口外残留 {v['leak_after_window'] or '无'}"
            for k, v in ch['highlight']['value']['windows'].items()],
          *[f"- 采样 f{s['frame']}：四组增量 {s['deltas']}，强调组 {s['hot']}（期望 {s['expect']}）"
            for s in ch['highlight']['value']['samples'].values()], "",
          "## 5. 结论条", "",
          f"- f126（蓝像素, 文本像素）= {b126}；f179 = {b179}", "",
          "## 6. 事实注记", "",
          f"- f179 注记区 sub 像素：{note_px}（与结论条同屏）", "",
          "## 7. 连续运动", "",
          f"- 帧对 {len(mafd)}；MAFD 最小/最大/平均 = {ch['motion']['value']['min']} / {ch['motion']['value']['max']} / {ch['motion']['value']['mean']}",
          f"- 非零帧对 {ch['motion']['value']['nonzero_pairs']} / {len(mafd)}；最长完全静止 {longest} 帧（{longest/30:.2f} s）",
          f"- 126–179 定格段非零 {ch['motion']['value']['tail_126_179_nonzero']} / {ch['motion']['value']['tail_126_179_pairs']}",
          f"- 零帧对：{', '.join(ch['motion']['value']['zero_pairs']) or '无'}", "",
          "## 8. 闪帧统计", "",
          f"- 逐帧最小标准差 {ch['flash']['value']['min_frame_std']}；相邻帧亮度均值最大跳变 {ch['flash']['value']['max_mean_jump']}",
          f"- 亮度均值范围 {ch['flash']['value']['mean_range']}", "",
          f"**总计：{'全部通过' if res['all_pass'] else '存在未通过项'}**"]
    (T12 / "t12_verify_output.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print(json.dumps({k: v["pass"] for k, v in ch.items()}, ensure_ascii=False))
    print("counts:", counts, "reveal:", timeline, "all_pass:", res["all_pass"])


if __name__ == "__main__":
    main()
