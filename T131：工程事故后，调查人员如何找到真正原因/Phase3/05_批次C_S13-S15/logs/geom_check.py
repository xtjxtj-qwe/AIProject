import numpy as np, json
from PIL import Image

S13 = r"C:\t131_stage\c_stills\s13_f179.png"
S14 = r"C:\t131_stage\c_stills\s14_f209.png"
S15 = r"C:\t131_stage\c_stills\s15_f239.png"

a = np.asarray(Image.open(S13).convert("L")).astype(np.int16)
b = np.asarray(Image.open(S14).convert("L")).astype(np.int16)

# 主视图面板区域（HERO: x=414,y 210..900）
x0, x1, y0, y1 = 414, 1506, 200, 910
da = a[y0:y1, x0:x1]
db = b[y0:y1, x0:x1]
d = np.abs(da - db)

def band(name, yy0, yy1, xx0=414, xx1=1506):
    seg = np.abs(a[yy0:yy1, xx0:xx1] - b[yy0:yy1, xx0:xx1])
    n = int((seg > 12).sum())
    print(json.dumps({"band": name, "diff_px_gt12": n, "max": int(seg.max())}, ensure_ascii=False))

print(json.dumps({
    "panel_region": [x0, y0, x1, y1],
    "diff_px_gt12_total": int((d > 12).sum()),
    "diff_px_gt12_ratio": round(float((d > 12).mean()) * 100, 3),
    "diff_max": int(d.max()),
}, ensure_ascii=False))

# 分带核对：上弦带 / 方向轴带 / 面板边框
band("chord_band_y262-330", 262, 330)
band("axis_band_y720-800", 720, 800)
band("panel_border_top_y210-215", 210, 216)
band("panel_border_bottom_y894-900", 894, 900)

ys, xs = np.where(d > 12)
if len(xs):
    print(json.dumps({
        "diff_bbox_abs": [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0],
    }, ensure_ascii=False))

# S15 三列同尺度核对
c = np.asarray(Image.open(S15).convert("L")).astype(np.int16)
for i, px in enumerate([96, 680, 1264]):
    bandc = c[318:362, px + 20:px + 540]
    ys2, xs2 = np.where(bandc >= 200)
    print(json.dumps({
        "column": i + 1, "panel_x": px,
        "chord_bright_bbox_rel": [int(xs2.min()), int(ys2.min()), int(xs2.max()), int(ys2.max())] if len(xs2) else None,
    }, ensure_ascii=False))
