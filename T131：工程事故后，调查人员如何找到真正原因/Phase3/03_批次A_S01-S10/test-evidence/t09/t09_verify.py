#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T09 · S07 像素级测量（尺寸 / 标尺 / 刻度 / 高亮 / 连续性 / 连续运动）

读取 test-evidence/t09/frames/element-NN.png 与 stills，输出
  t09_verify_output.json / .md

用法（工程根目录）：
  python -X utf8 test-evidence/t09/t09_verify.py
"""

import json
import re
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
T09 = ROOT / "test-evidence" / "t09"
FRAMES = T09 / "frames"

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
    d = np.abs(img - np.array(color, dtype=np.int16)).max(axis=2)
    return d <= tol


def runs(idx):
    """把布尔序列的连续 True 段转成 [(start,end)] 闭区间列表"""
    out = []
    start = None
    for i, v in enumerate(idx):
        if v and start is None:
            start = i
        elif not v and start is not None:
            out.append((start, i - 1))
            start = None
    if start is not None:
        out.append((start, len(idx) - 1))
    return out


def centers(mask1d):
    return [round((a + b) / 2, 1) for a, b in runs(mask1d)]


def main():
    paths = frame_paths()
    n = len(paths)
    res = {"frames": n, "checks": {}, "frames_detail": {}}

    imgs = [load(p) for p in [paths[0], paths[12], paths[30], paths[52], paths[70], paths[-1]]]
    f0, f12, f30, f52, f70, f89 = imgs

    # ---- 1. 板边竖直与位移：取 y=350/540/700 三条行线，找板边（琥珀或中性灰）最右竖线
    def edge_x(img, y, use_amber):
        row = img[y]
        if use_amber:
            m = mask(row.reshape(1, -1, 3), C["amber"])[0]
            xs = np.where(m)[0]
            xs = xs[(xs > 700) & (xs < 1250)]
            return int(xs.min()) if xs.size else None
        m = mask(row.reshape(1, -1, 3), C["sub"])[0]
        xs = np.where(m)[0]
        xs = xs[(xs > 800) & (xs < 1250)]
        return int(xs.max()) if xs.size else None

    e0 = [edge_x(f0, y, False) for y in (450, 540, 690)]
    e12 = [edge_x(f12, y, False) for y in (350, 540, 700)]
    e70 = [edge_x(f70, y, True) for y in (350, 540, 700)]
    devs = [
        (max(v) - min(v)) / 240 * 100 for v in ([e0] if all(x is not None for x in e0) else [])
    ] + [
        (max(v) - min(v)) / 350 * 100 for v in ([e12] if all(x is not None for x in e12) else [])
    ] + [
        (max(v) - min(v)) / 350 * 100 for v in ([e70] if all(x is not None for x in e70) else [])
    ]
    edge_vs = {
        "f00": e0,
        "f12": e12,
        "f70": e70,
        "f00_edge_x": e0[1],
        "f12_edge_x": e12[1],
        "f70_edge_x": e70[1],
        "vertical_deviation_px_per_100px": round(max(devs), 3) if devs else None,
    }
    res["checks"]["edge"] = {
        "value": edge_vs,
        "pass": (
            e0[1] is not None and abs(e0[1] - 1060) <= 2
            and e12[1] is not None and abs(e12[1] - 860) <= 2
            and edge_vs["vertical_deviation_px_per_100px"] <= 2.0
        ),
    }

    # ---- 2. 标尺 x 与量程（f70/f89）
    def ruler_x(img):
        """在 y=320..760 内统计各列的亮像素数量，取最亮的一列"""
        band = img[320:760, 880:948]
        lum = band.mean(axis=2)
        counts = (lum > 100).sum(axis=0)
        if counts.max() < 200:
            return None
        return int(880 + int(np.argmax(counts)))

    rx = ruler_x(f70)
    rx89 = ruler_x(f89)

    def column_extent(img, x, colors, lo=250, hi=850, lum_th=None, tol=40):
        col = img[lo:hi, x]
        m = np.zeros(col.shape[0], dtype=bool)
        for color in colors:
            m |= np.abs(col - np.array(color, dtype=np.int16)).max(axis=1) <= tol
        if lum_th is not None:
            m |= col.mean(axis=1) > lum_th
        r = runs(m)
        if not r:
            return None
        a, b = max(r, key=lambda t: t[1] - t[0])
        return (a + lo, b + lo)

    ruler_span = column_extent(f70, rx, [C["text"]], lum_th=100) if rx else None
    res["checks"]["ruler"] = {
        "value": {
            "ruler_x_f70": rx,
            "ruler_x_f89": rx89,
            "gap_to_edge_px": None if rx is None else rx - e70[1],
            "ruler_span_f70": ruler_span,
            "ruler_len_px": None if not ruler_span else ruler_span[1] - ruler_span[0],
        },
        "pass": bool(
            rx and abs((rx - e70[1]) - 52) <= 4
            and ruler_span and abs((ruler_span[1] - ruler_span[0]) - 465) <= 2
            and abs(ruler_span[0] - 308) <= 2 and abs(ruler_span[1] - 773) <= 2
        ),
    }

    # ---- 3. 11 档刻度：先按列亮像素数把标尺主列与刻度列分开，再取刻度所在 y
    band_all = f70[320:760, 880:948]
    lum_all = band_all.mean(axis=2)
    col_counts = (lum_all > 100).sum(axis=0)
    x_abs = np.arange(880, 948)
    ruler_cols = x_abs[col_counts > 300]
    rx_refined = float(ruler_cols.mean()) if ruler_cols.size else None
    tick_cols = x_abs[(col_counts >= 5) & (col_counts <= 120) & (x_abs > (ruler_cols.max() if ruler_cols.size else 0))]
    tick_band = f70[250:850, tick_cols] if tick_cols.size else None
    idx = np.where((tick_band.mean(axis=2) > 100).any(axis=1))[0] if tick_band is not None else np.array([])
    clusters = []
    if idx.size:
        s = idx[0]
        prev = idx[0]
        for v in idx[1:]:
            if v - prev > 1:
                clusters.append((s, prev))
                s = v
            prev = v
        clusters.append((s, prev))
    tick_rows = [round((a + b) / 2 + 250, 1) for a, b in clusters]
    tick_rows = [float(t) if not isinstance(t, np.floating) else float(t) for t in tick_rows]
    gaps = [round(tick_rows[i + 1] - tick_rows[i], 2) for i in range(len(tick_rows) - 1)]
    tick_ok = (
        len(tick_rows) == 11
        and all(abs(g - 46.5) <= 1 for g in gaps)
        and abs(tick_rows[0] - ruler_span[0]) <= 2
        and abs(tick_rows[-1] - ruler_span[1]) <= 2
    )
    res["checks"]["ticks"] = {
        "value": {
            "count": len(tick_rows),
            "rows": tick_rows,
            "gaps": gaps,
            "ruler_cols": [int(v) for v in ruler_cols],
            "tick_cols": [int(v) for v in tick_cols],
        },
        "pass": bool(tick_ok),
    }

    # ---- 3b. 相机：由自由边竖向像素长度反推倍率，由中点反推锚点屏幕 y
    def edge_vertical(img, x):
        col = img[200:900, x]
        m = np.zeros(col.shape[0], dtype=bool)
        for color in (C["sub"], C["amber"]):
            m |= np.abs(col - np.array(color, dtype=np.int16)).max(axis=1) <= 40
        r = runs(m)
        if not r:
            return None
        a, b = max(r, key=lambda t: t[1] - t[0])
        return (a + 200, b + 200)

    cam_meas = {}
    for name, img, ex in (("f00", f0, e0[1]), ("f12", f12, e12[1]), ("f70", f70, e70[1])):
        ext = edge_vertical(img, ex) if ex is not None else None
        if ext:
            cam_meas[name] = {
                "edge_x": ex,
                "top": ext[0],
                "bottom": ext[1],
                "len_px": ext[1] - ext[0] + 1,
                "scale": round((ext[1] - ext[0] + 1) / 300, 4),
                "anchor_y": round((ext[0] + ext[1]) / 2, 1),
            }
        else:
            cam_meas[name] = {"edge_x": ex, "top": None, "bottom": None, "len_px": None, "scale": None, "anchor_y": None}
    cam_ok = (
        cam_meas["f00"]["scale"] is not None
        and abs(cam_meas["f00"]["scale"] - 1.10) <= 0.01
        and abs(cam_meas["f00"]["anchor_y"] - 580) <= 2
        and abs(cam_meas["f00"]["edge_x"] - 1060) <= 2
        and abs(cam_meas["f70"]["scale"] - 1.55) <= 0.01
        and abs(cam_meas["f70"]["anchor_y"] - 540) <= 2
        and abs(cam_meas["f12"]["scale"] - 1.55) <= 0.01
        and abs(cam_meas["f12"]["anchor_y"] - 540) <= 2
    )
    res["checks"]["camera"] = {"value": cam_meas, "pass": bool(cam_ok)}

    # ---- 4. 高亮段：x=edge 列上琥珀连续段，与标尺量程比对
    def highlight_span(img, x):
        col = img[200:900, x]
        m = np.abs(col - np.array(C["amber"], dtype=np.int16)).max(axis=1) <= 60
        r = runs(m)
        if not r:
            return None
        a, b = max(r, key=lambda t: t[1] - t[0])
        return (a + 200, b + 200)

    hi70 = highlight_span(f70, e70[1])
    hi89 = highlight_span(f89, e70[1])
    hi52 = highlight_span(f52, e70[1])
    hi30 = highlight_span(f30, e12[1] or 860)
    res["checks"]["highlight"] = {
        "value": {
            "f70": hi70,
            "f70_len_px": None if not hi70 else hi70[1] - hi70[0],
            "f89": hi89,
            "f52_len_px": None if not hi52 else hi52[1] - hi52[0],
            "f30_len_px": None if not hi30 else hi30[1] - hi30[0],
            "delta_vs_ruler_f70": None if not (hi70 and ruler_span) else (hi70[0] - ruler_span[0], hi70[1] - ruler_span[1]),
        },
        "pass": bool(
            hi70 and abs(hi70[0] - ruler_span[0]) <= 2 and abs(hi70[1] - ruler_span[1]) <= 2
            and (hi30 is None or (hi30[1] - hi30[0]) < 60)  # 34 帧前应基本没有高亮
        ),
    }

    # ---- 5. 数值与三项说明同屏（f70 文本像素存在性）
    def text_present(img, x0, x1, y0, y1, color):
        sub = img[y0:y1, x0:x1]
        return int(mask(sub, color).sum())

    amber_val = text_present(f70, 940, 1120, 500, 535, C["amber"])
    sub_lines = [
        text_present(f70, 940, 1200, 537, 562, C["sub"]),
        text_present(f70, 940, 1200, 562, 586, C["sub"]),
        text_present(f70, 940, 1200, 586, 610, C["sub"]),
    ]
    res["checks"]["value_text"] = {
        "value": {"amber_28_98_px": amber_val, "sub_three_lines_px": sub_lines},
        "pass": amber_val > 150 and all(v > 60 for v in sub_lines),
    }

    # ---- 5b. 取景窗：板面墨迹的左边界（f70，rows 400–700，x 300–900）
    band = f70[400:700, 300:900].astype(np.float32)
    bg = np.array(C["bg"], dtype=np.float32)
    col_diff = np.abs(band - bg).mean(axis=(0, 2))
    ink_cols = np.where(col_diff > 1.0)[0]
    plate_left_px = int(300 + ink_cols.min()) if ink_cols.size else None
    # 淡出区是否存在真正的过渡（560–740 之间亮度递增）
    seg = col_diff[260:440]  # x=560..740
    window_info = {
        "plate_ink_left_px": plate_left_px,
        "window_x0": 560,
        "fade_to": 740,
        "plate_visible_width_px": None if plate_left_px is None else 860 - plate_left_px,
        "fade_zone_monotonic_up": bool(np.corrcoef(np.arange(len(seg)), seg)[0, 1] > 0.8),
        "col_diff_at_540": round(float(col_diff[240]), 3),
        "col_diff_at_600": round(float(col_diff[300]), 3),
        "col_diff_at_760": round(float(col_diff[460]), 3),
    }
    res["checks"]["window"] = {
        "value": window_info,
        "pass": bool(
            plate_left_px is not None
            and plate_left_px >= 545
            and window_info["plate_visible_width_px"] <= 330
            and window_info["col_diff_at_540"] < 0.8
            and window_info["col_diff_at_760"] > 1.5
        ),
    }

    # ---- 6. 连续运动：MAFD + 最长静止段
    prev = None
    mafd = []
    for p in paths:
        cur = load(p).astype(np.float32)
        if prev is not None:
            mafd.append(float(np.abs(cur - prev).mean() / 255))
        prev = cur
    zero = [i for i, v in enumerate(mafd) if v == 0]
    longest = 0
    cur_run = 0
    for v in mafd:
        cur_run = cur_run + 1 if v == 0 else 0
        longest = max(longest, cur_run)
    seg = mafd[19:77]  # 20→78 之间共 58 帧对（下标 19..76）
    res["checks"]["motion"] = {
        "value": {
            "pairs": len(mafd),
            "min": round(min(mafd), 8),
            "max": round(max(mafd), 8),
            "mean": round(sum(mafd) / len(mafd), 8),
            "nonzero_pairs": sum(1 for v in mafd if v > 0),
            "seg_20_78_pairs": len(seg),
            "seg_20_78_nonzero": sum(1 for v in seg if v > 0),
            "longest_static_run": longest,
            "zero_pairs": [f"{i}->{i+1}" for i in zero],
        },
        "pass": bool(longest < 24 and sum(1 for v in seg if v > 0) >= 40),
    }

    # ---- 7. 无全屏白闪 / 黑闪 / 单色帧：逐帧亮度均值与标准差
    stats = []
    for p in paths:
        a = load(p).astype(np.float32)
        stats.append((float(a.mean()), float(a.std())))
    min_std = min(s for _, s in stats)
    max_mean_jump = max(abs(stats[i + 1][0] - stats[i][0]) for i in range(len(stats) - 1))
    res["checks"]["flash"] = {
        "value": {
            "min_frame_std": round(min_std, 3),
            "max_mean_jump": round(max_mean_jump, 3),
            "mean_range": (round(min(m for m, _ in stats), 3), round(max(m for m, _ in stats), 3)),
        },
        "pass": bool(min_std > 4 and max_mean_jump < 20),
    }

    # ---- 8. 逐帧 MAFD 明细
    res["frames_detail"] = {
        "mafd": [round(v, 8) for v in mafd],
        "mean_luma": [round(m, 2) for m, _ in stats],
    }

    all_pass = all(v["pass"] for v in res["checks"].values())
    res["all_pass"] = all_pass

    (T09 / "t09_verify_output.json").write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    ch = res["checks"]
    md = []
    md.append("# T09 · S07 像素级测量结果")
    md.append("")
    md.append(f"- 帧数：{n}（`frames/element-00.png` … `element-{n-1:02d}.png`）")
    md.append("- 测量对象：Composition `07-scale`（1920×1080 / 90 帧）")
    md.append("")
    md.append("## 1. 板边与相机")
    md.append("")
    md.append(f"- 板边 x（y=350/540/700 三点）：f00 {e0}、f12 {e12}、f70 {e70}")
    md.append(f"- 板边竖直偏差：{edge_vs['vertical_deviation_px_per_100px']} px/100px（要求 ≤2）")
    md.append(f"- 首帧板边 x = {e0[1]}（目标 1060，±2）；第 12 帧 = {e12[1]}（目标 860，±2）")
    md.append("")
    md.append("## 2. 标尺")
    md.append("")
    md.append(f"- 标尺 x：f70 {rx}、f89 {rx89}；与板边间距 {None if rx is None else rx - e70[1]} px（要求 52±4）")
    md.append(f"- 标尺竖向范围：{ruler_span}，长度 {None if not ruler_span else ruler_span[1]-ruler_span[0]} px（要求 308–773 / 465px ±2）")
    md.append("")
    md.append("## 3. 11 档刻度")
    md.append("")
    md.append(f"- 刻度数：{len(tick_rows)}；y = {tick_rows}")
    md.append(f"- 相邻间距：{gaps}（要求 46.5±1）")
    md.append("")
    md.append("## 4. 跨度高亮")
    md.append("")
    md.append(f"- f30：{hi30}（长度 {None if not hi30 else hi30[1]-hi30[0]}，34 帧前应≈0）")
    md.append(f"- f52：{hi52}（长度 {None if not hi52 else hi52[1]-hi52[0]}，展开中）")
    md.append(f"- f70：{hi70}（长度 {None if not hi70 else hi70[1]-hi70[0]}，与标尺量程差 {ch['highlight']['value']['delta_vs_ruler_f70']}）")
    md.append(f"- f89：{hi89}")
    md.append("")
    md.append("## 5. 数值与三项说明同屏（f70 像素计数）")
    md.append("")
    md.append(f"- `28.98 in` 琥珀像素：{amber_val}")
    md.append(f"- 三行说明 sub 像素：{sub_lines}")
    md.append("")
    md.append("## 5b. 取景窗（f70，rows 400–700）")
    md.append("")
    md.append(f"- 板面墨迹左边界：{plate_left_px} px（要求 ≥545，即窗口 x0=560 附近）")
    md.append(f"- 板面可见宽度：{window_info['plate_visible_width_px']} px（要求 ≤330，避免整板入画）")
    md.append(
        f"- 淡出区列差：x=540 → {window_info['col_diff_at_540']}、x=600 → {window_info['col_diff_at_600']}、"
        f"x=760 → {window_info['col_diff_at_760']}（要求 540 处≈0、760 处 >1.5）"
    )
    md.append(f"- 560–740 单调递增：{window_info['fade_zone_monotonic_up']}")
    md.append("")
    md.append("## 6. 连续运动")
    md.append("")
    v = ch["motion"]["value"]
    md.append(f"- 帧对数 {v['pairs']}；MAFD 最小/最大/平均 = {v['min']} / {v['max']} / {v['mean']}")
    md.append(f"- 非零帧对：{v['nonzero_pairs']} / {v['pairs']}")
    md.append(f"- 20–78 区间：{v['seg_20_78_nonzero']} / {v['seg_20_78_pairs']} 非零（要求 ≥40）")
    md.append(f"- 最长完全静止段：{v['longest_static_run']} 帧（要求 <24 帧）")
    md.append(f"- MAFD=0 的帧对：{v['zero_pairs']}")
    md.append("")
    md.append("## 7. 闪帧检查")
    md.append("")
    fv = ch["flash"]["value"]
    md.append(f"- 逐帧最小标准差：{fv['min_frame_std']}（无单色帧）")
    md.append(f"- 相邻帧亮度均值最大跳变：{fv['max_mean_jump']}（无白闪/黑闪）")
    md.append(f"- 全片亮度均值范围：{fv['mean_range']}")
    md.append("")
    md.append("## 8. 逐项结论")
    md.append("")
    md.append("| 检查 | 结果 |")
    md.append("|---|---|")
    for k, vv in ch.items():
        md.append(f"| {k} | {'通过' if vv['pass'] else '不通过'} |")
    md.append("")
    md.append(f"**总体：{'全部通过' if all_pass else '存在不通过项'}**")
    md.append("")
    (T09 / "t09_verify_output.md").write_text("\n".join(md), encoding="utf-8")

    for k, vv in ch.items():
        print(f"{k:12s}: {'PASS' if vv['pass'] else 'FAIL'}  {vv['value']}")
    print("all_pass:", all_pass)


if __name__ == "__main__":
    main()
