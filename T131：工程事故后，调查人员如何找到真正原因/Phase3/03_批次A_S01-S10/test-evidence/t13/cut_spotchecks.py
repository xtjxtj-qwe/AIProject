# -*- coding: utf-8 -*-
"""T13 定点复核：素材槽边缘、U10 蓝框、以及四个缩放衔接点的实际位移（互相关最优偏移）。"""
import json
import os

import numpy as np
from PIL import Image

EV = r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10\test-evidence"


def load(rel):
    return np.asarray(Image.open(os.path.join(EV, rel)).convert("RGB")).astype(np.int16)


def lum(a):
    return 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]


def slot_edges(a):
    """素材槽填充 C.panel：取 y=520 一行与 x=600 一列求边界（避开标题与表格）。"""
    m = np.all(np.abs(a - np.array([17, 21, 27])) <= 4, axis=2)
    row = np.where(m[520, :1000])[0]
    col = np.where(m[100:1000, 600])[0] + 100
    return {"row_y520": [int(row.min()), int(row.max())] if len(row) else None,
            "col_x600": [int(col.min()), int(col.max())] if len(col) else None}


def blue_box(a):
    R = a[:, :, 0]
    B = a[:, :, 2]
    m = (B - R > 40) & (B > 70)
    m[:280, :] = False
    m[490:, :] = False
    m[:, :840] = False
    m[:, 1080:] = False
    ys, xs = np.where(m)
    if len(xs) == 0:
        return None
    return {"bbox": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
            "w": int(xs.max() - xs.min() + 1), "h": int(ys.max() - ys.min() + 1)}


def best_shift(fa, fb, x0, y0, w, h, r=10):
    A = lum(load(fa))[y0:y0 + h, x0:x0 + w]
    B = lum(load(fb))
    best = None
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            patch = B[y0 + dy:y0 + dy + h, x0 + dx:x0 + dx + w]
            if patch.shape != A.shape:
                continue
            v = float(np.abs(A - patch).mean())
            if best is None or v < best[0]:
                best = (v, dx, dy)
    return {"patch": [x0, y0, w, h], "best_mean_abs_diff": round(best[0], 3), "dx": best[1], "dy": best[2]}


if __name__ == "__main__":
    out = {}

    out["slot_S01末"] = slot_edges(load("t03/frames/element-89.png"))
    out["slot_S02首"] = slot_edges(load("t13/frames_S02/element-000.png"))
    out["u10box_S03末"] = blue_box(load("t05/frames/element-119.png"))
    out["u10box_S04首"] = blue_box(load("t13/frames_S04/element-000.png"))

    out["align_S04末_S05首"] = best_shift("t13/frames_S04/element-149.png", "t13/part_S05_f000-013/element-00.png", 760, 330, 260, 360)
    out["align_S05末_S06首"] = best_shift("t07/final/frames/element-89.png", "t13/frames_S06/element-00.png", 760, 330, 260, 360)
    out["align_S06末_S07首"] = best_shift("t13/frames_S06/element-89.png", "t13/part_S07_f000-013/element-00.png", 760, 330, 260, 360)
    out["align_S07末_S08首"] = best_shift("t09/frames/element-89.png", "t10/frames/element-00.png", 400, 330, 320, 380)
    out["align_S08末_S09首"] = best_shift("t10/frames/element-89.png", "t11/frames/element-000.png", 520, 200, 320, 320)

    for k, v in out.items():
        print(k, json.dumps(v, ensure_ascii=False))
    with open(os.path.join(EV, "t13", "cut_spotchecks.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
