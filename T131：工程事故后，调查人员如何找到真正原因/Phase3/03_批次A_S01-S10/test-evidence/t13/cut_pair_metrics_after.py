# -*- coding: utf-8 -*-
"""T13 改后切点度量：与改前用同一套取点规则，便于逐条对照。"""
import json
import os

import numpy as np
from PIL import Image

EV = r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10\test-evidence"


def load(rel):
    return np.asarray(Image.open(os.path.join(EV, rel)).convert("RGB")).astype(np.int16)


def lum(a):
    return 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]


def plate(a):
    """自由边 = 全画面最长的一条竖向亮线；返回 x、竖段与按 300px 基准折算的倍率。"""
    m = a.max(axis=2) > 140
    m[:60, :] = False
    m[1020:, :] = False
    m[:, :300] = False
    m[:, 1800:] = False
    counts = m.sum(axis=0)
    cand = [c for c in range(300, 1800) if counts[c] > 120]
    best = None
    for c in cand:
        ys = np.where(m[:, c])[0]
        splits = np.split(ys, np.where(np.diff(ys) > 2)[0] + 1)
        seg = max(splits, key=len)
        ln = int(seg[-1] - seg[0] + 1)
        if best is None or ln > best[1]:
            best = (c, ln, int(seg[0]), int(seg[-1]))
    if best is None:
        return None
    return {"free_x": best[0], "run": [best[2], best[3]], "run_len": best[1],
            "scale_by_300": round(best[1] / 300.0, 4)}


def slot(a):
    m = np.all(np.abs(a - np.array([17, 21, 27])) <= 4, axis=2)
    m[:, 1000:] = False
    m[:120, :] = False
    m[1000:, :] = False
    ys, xs = np.where(m)
    if len(xs) == 0:
        return None
    # 只取面积占比最大的连通块用「列直方图」近似：取出现次数最多的列区间
    return {"bbox": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
            "w": int(xs.max() - xs.min() + 1), "h": int(ys.max() - ys.min() + 1)}


def diff(fa, fb):
    a, b = load(fa), load(fb)
    d = np.abs(lum(a) - lum(b))
    return {"mean": round(float(d.mean()), 3), "px_gt8": int((d > 8).sum()),
            "pct_gt8": round(float((d > 8).mean() * 100), 2)}


PAIRS = [
    ("S01末→S02首（素材槽）", "t03/frames/element-89.png", "t13/frames_S02/element-000.png"),
    ("S02末→S03首（单镜对比，叠化在 batch）", "t13/frames_S02/element-149.png", "t13/part_S03_f000-013/element-00.png"),
    ("S03末→S04首", "t05/frames/element-119.png", "t13/frames_S04/element-000.png"),
    ("S04末→S05首", "t13/frames_S04/element-149.png", "t13/part_S05_f000-013/element-00.png"),
    ("S05末→S06首", "t07/final/frames/element-89.png", "t13/frames_S06/element-00.png"),
    ("S06末→S07首", "t13/frames_S06/element-89.png", "t13/part_S07_f000-013/element-00.png"),
]

if __name__ == "__main__":
    rows = []
    for name, fa, fb in PAIRS:
        r = {"cut": name, "A": fa, "B": fb, "diff": diff(fa, fb)}
        if "S02首" in name:
            r["A_slot"], r["B_slot"] = slot(load(fa)), slot(load(fb))
        if "S04首" in name or "S03末" in name:
            r["A"] = fa
        if any(k in name for k in ("S04首", "S05首", "S06首", "S07首", "S04末")):
            r["A_plate"], r["B_plate"] = plate(load(fa)), plate(load(fb))
        rows.append(r)
        print(json.dumps(r, ensure_ascii=False))
    with open(os.path.join(EV, "t13", "cut_pair_metrics_after.json"), "w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, indent=1)
