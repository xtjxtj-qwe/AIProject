import numpy as np
import re

p = r"C:\t131_stage\b_logs\frames_gray_480x270.raw"
a = np.fromfile(p, dtype=np.uint8).reshape(-1, 270, 480).astype(np.float32)
d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
print("S11 f76-130:", [round(float(x), 4) for x in d[76:130]])
print("S12 local 120-160 (batch 300-340):", [round(float(x), 4) for x in d[300:340]])
print("S12 local 160-200 (batch 340-380):", [round(float(x), 4) for x in d[340:380]])

# YAVG from signalstats
vals = []
cur = None
for line in open(r"C:\t131_stage\b_logs\signalstats_batchB.txt", encoding="utf-8", errors="ignore"):
    m = re.match(r"frame:(\d+)", line)
    if m:
        cur = int(m.group(1))
    if "YAVG=" in line and cur is not None:
        vals.append((cur, float(line.strip().split("=")[1])))
print("YAVG frames parsed:", len(vals))
ys = np.array([v for _, v in vals])
print("YAVG min/max:", round(float(ys.min()), 2), round(float(ys.max()), 2))
print("YAVG min frame:", vals[int(ys.argmin())][0])
print("YAVG at f0,f419:", vals[0][1], vals[-1][1])
print("frames with YAVG<8:", int((ys < 8).sum()))
