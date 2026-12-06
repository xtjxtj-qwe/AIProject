# -*- coding: utf-8 -*-
"""T13 切点前后帧基础度量（只取少量可复算指标，不做逐帧矩阵）。"""
import json
import os

import numpy as np
from PIL import Image

EV = r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10\test-evidence"

PAIRS = [
    ("S01->S02", "t03/frames/element-89.png", "t04/frames/element-000.png", "slot"),
    ("S02->S03", "t04/frames/element-149.png", "t05/frames/element-000.png", None),
    ("S03->S04", "t05/frames/element-119.png", "t06/corr02/frames/element-000.png", "u10box"),
    ("S04->S05", "t06/corr02/frames/element-149.png", "t07/final/frames/element-00.png", "plate"),
    ("S05->S06", "t07/final/frames/element-89.png", "t08/frames/element-00.png", "plate"),
    ("S06->S07", "t08/frames/element-89.png", "t09/frames/element-00.png", "plate"),
    ("S07->S08", "t09/frames/element-89.png", "t10/frames/element-89.png", "plate"),
    ("S08->S09", "t10/frames/element-89.png", "t11/frames/element-000.png", "plate"),
    ("S09->S10", "t11/frames/element-149.png", "t12/frames/element-000.png", None),
]


def load(rel):
    return np.asarray(Image.open(os.path.join(EV, rel)).convert("RGB")).astype(np.int16)


def lum(a):
    return 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]


def bbox(mask):
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return None
    return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]


def plate_metrics(a):
    """取「亮描边」列：自由边是全画面最长的一条竖向亮线（白/琥珀），
    其余亮像素（标题、注记、铆钉、横向轮廓）单列计数远小于它。"""
    br = a.max(axis=2)
    m = br > 140
    m[:60, :] = False
    m[1020:, :] = False
    m[:, :300] = False
    m[:, 1800:] = False
    counts = m.sum(axis=0)
    fx = int(np.argmax(counts))
    ys = np.where(m[:, fx])[0]
    if len(ys) == 0:
        return None
    splits = np.split(ys, np.where(np.diff(ys) > 2)[0] + 1)
    seg = max(splits, key=len)
    return {
        "free_x": fx,
        "col_count": int(counts[fx]),
        "run": [int(seg[0]), int(seg[-1])],
        "run_len": int(seg[-1] - seg[0] + 1),
        "scale": round(float(seg[-1] - seg[0] + 1) / 300.0, 4),
    }


def slot_metrics(a):
    R, G, B = 17, 21, 27
    m = (np.abs(a[:, :, 0] - R) <= 3) & (np.abs(a[:, :, 1] - G) <= 3) & (np.abs(a[:, :, 2] - B) <= 3)
    m[:, 900:] = False
    m[:120, :] = False
    return bbox(m)


def blue_metrics(a):
    """U10 蓝框：按色相判定（B 明显高于 R），避开细描边被背景冲淡的问题；只取框体区域。"""
    R = a[:, :, 0].astype(np.int16)
    B = a[:, :, 2].astype(np.int16)
    m = (B - R > 40) & (B > 70)
    m[:290, :] = False
    m[500:, :] = False
    m[:, :840] = False
    m[:, 1080:] = False
    return bbox(m)


def report(name, fa, fb, kind):
    a, b = load(fa), load(fb)
    la, lb = lum(a), lum(b)
    d = np.abs(la - lb)
    out = {
        "cut": name,
        "A": fa,
        "B": fb,
        "mean_abs_diff": round(float(d.mean()), 3),
        "px_gt8": int((d > 8).sum()),
        "pct_gt8": round(float((d > 8).mean() * 100), 2),
        "px_gt32": int((d > 32).sum()),
    }
    if kind == "plate":
        out["A_plate"] = plate_metrics(a)
        out["B_plate"] = plate_metrics(b)
    elif kind == "slot":
        out["A_slot"] = slot_metrics(a)
        out["B_slot"] = slot_metrics(b)
    elif kind == "u10box":
        out["A_box"] = blue_metrics(a)
        out["B_box"] = blue_metrics(b)
    return out


if __name__ == "__main__":
    rows = [report(n, a, b, k) for n, a, b, k in PAIRS]
    for r in rows:
        print(json.dumps(r, ensure_ascii=False))
    with open(os.path.join(EV, "t13", "cut_pair_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, indent=1)
