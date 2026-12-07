import numpy as np, json
from PIL import Image
c = np.asarray(Image.open(r"C:\t131_stage\c_stills\s15_f239.png").convert("L")).astype(np.int16)
for i, px in enumerate([96,680,1264]):
    seg = c[300:380, px+30:px+530]
    rows = (seg>=110).sum(axis=1)
    lines = [(j+300, int(v)) for j,v in enumerate(rows) if v>450]
    # 取最亮的一行做水平范围
    best = max(lines, key=lambda t:t[1])[0] if lines else None
    ext = None
    if best:
        row = c[best, px+30:px+530]
        idx = np.where(row>=110)[0]
        ext = [int(idx.min())+30, int(idx.max())+30]
    print(json.dumps({"col":i+1,"border_rows":lines,"brightest_row":best,"x_extent_rel":ext}, ensure_ascii=False))
a = np.asarray(Image.open(r"C:\t131_stage\c_stills\s13_f179.png").convert("L")).astype(np.int16)
b = np.asarray(Image.open(r"C:\t131_stage\c_stills\s14_f209.png").convert("L")).astype(np.int16)
for nm, img in (("S13",a),("S14",b)):
    seg = img[250:350, 470:1450]
    rows = (seg>=110).sum(axis=1)
    lines = [(j+250,int(v)) for j,v in enumerate(rows) if v>800]
    print(json.dumps({"img":nm,"chord_border_rows":lines}, ensure_ascii=False))
