# -*- coding: utf-8 -*-
"""T16.2 · USGS R-01 裁切件生成（从 2048 原图取 640x480 原生 1:1 裁切，压暗烘焙）"""
from pathlib import Path
from PIL import Image
import hashlib

SRC = Path(r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\资产\Phase3\源照片\usgs_r01\I35WBridgeMinneapolisSatellite2004_2048.jpg")
OUT640 = Path(r"public\t16\usgs_2004_bridge_640x480.jpg")
OUT320 = Path(r"public\t16\usgs_2004_bridge_320x240.jpg")
ARCH = Path(r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\资产\Phase3\源照片\usgs_r01")

im = Image.open(SRC).convert("RGB")
assert im.size == (2048, 2048), im.size
X0, Y0 = 533, 677          # 原生 640x480 窗口，中心 (853.3, 917.3) ≈ 预览裁切的中心
crop = im.crop((X0, Y0, X0 + 640, Y0 + 480))
k = 0.72
px = crop.load()
for y in range(480):
    for x in range(640):
        r, g, b = px[x, y]
        px[x, y] = (int(r * k + 12), int(g * k + 14), int(b * k + 16))
OUT640.parent.mkdir(parents=True, exist_ok=True)
crop.save(OUT640, quality=94, subsampling=0, optimize=True)
small = crop.resize((320, 240), Image.LANCZOS)
small.save(OUT320, quality=94, subsampling=0, optimize=True)
crop.save(ARCH / "crop_640x480_brightness072.jpg", quality=94, subsampling=0, optimize=True)
small.save(ARCH / "crop_320x240_brightness072.jpg", quality=94, subsampling=0, optimize=True)

def sha(p):
    h = hashlib.sha256()
    h.update(Path(p).read_bytes())
    return h.hexdigest().upper()

def mean(p):
    a = Image.open(p).convert("L")
    import numpy as np
    return float(np.asarray(a).mean())

for p in (OUT640, OUT320):
    print(p, Path(p).stat().st_size, "B", sha(p), "meanL=%.2f" % mean(p))
print("crop window in original:", (X0, Y0, X0 + 640, Y0 + 480))
print("src sha256:", sha(SRC), Path(SRC).stat().st_size, "B")
