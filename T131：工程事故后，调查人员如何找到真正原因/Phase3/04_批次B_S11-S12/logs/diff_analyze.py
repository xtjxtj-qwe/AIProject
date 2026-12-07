import numpy as np

p = r"C:\t131_stage\b_logs\frames_gray_480x270.raw"
a = np.fromfile(p, dtype=np.uint8).reshape(-1, 270, 480).astype(np.float32)
n = a.shape[0]
print("frames", n)
d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
print("diff min/max", float(d.min()), float(d.max()))

zero = d == 0
runs = []
i = 0
while i < len(zero):
    if zero[i]:
        j = i
        while j < len(zero) and zero[j]:
            j += 1
        runs.append((i, i + j, j - i))
        i = j
    else:
        i += 1
print("exact-zero runs (prev_idx,next_idx,len):", runs)

near = d < 0.002
runs2 = []
i = 0
while i < len(near):
    if near[i]:
        j = i
        while j < len(near) and near[j]:
            j += 1
        runs2.append((i, i + j, j - i))
        i = j
    else:
        i += 1
print("near-static runs:", runs2)
print("S11 0-70 diffs:", [round(float(x), 4) for x in d[:70]])
print("S12 180-240 diffs:", [round(float(x), 4) for x in d[180:240]])
print("tail sample 235+:", [round(float(x), 4) for x in d[235::20]])
