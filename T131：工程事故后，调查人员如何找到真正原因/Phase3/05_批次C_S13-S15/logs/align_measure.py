import numpy as np
from PIL import Image
p = r"C:\t131_stage\c_evidence\three_shots_scale_check.png"
im = np.asarray(Image.open(p).convert("L")).astype(np.int16)
# 行位置：head44+pad22 = 66 起，行高475，间隔8，标题30
y2 = 44+22+(475+30+8)      # 第二行（S14）
y3 = 44+22+2*(475+30+8)    # 第三行（S15 归一化）
def chord_metrics(y0):
    band = im[y0:y0+60, 22:1002]
    rows = (band>=110).sum(axis=1)
    top = int(np.argmax(rows))
    row = im[y0+top, 22:1002]
    idx = np.where(row>=110)[0]
    return top, int(idx.min()), int(idx.max())
t2 = chord_metrics(y2); t3 = chord_metrics(y3)
print("S14 row chord top/x:", t2, "width", t2[2]-t2[1])
print("S15 row chord top/x:", t3, "width", t3[2]-t3[1])
# 节点圆心：在弦杆下方 200px 带内找亮圆
def node_x(y0):
    band = im[y0+180:y0+260, 22:1002]
    cols = (band>=150).sum(axis=0)
    return int(np.argmax(cols))
print("node col S14:", node_x(y2), "S15:", node_x(y3))
