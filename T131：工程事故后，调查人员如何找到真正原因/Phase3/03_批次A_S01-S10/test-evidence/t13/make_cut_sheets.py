# -*- coding: utf-8 -*-
"""T13 九处切点前后帧对照图：三张拼图，每张三行，每行 = 前镜末帧 | 后镜首帧。"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

EV = r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10\test-evidence"
OUT = os.path.join(EV, "t13")

CUTS = [
    ("S01→S02", "t03/frames/element-89.png", "t04/frames/element-000.png"),
    ("S02→S03", "t04/frames/element-149.png", "t05/frames/element-000.png"),
    ("S03→S04", "t05/frames/element-119.png", "t06/corr02/frames/element-000.png"),
    ("S04→S05", "t06/corr02/frames/element-149.png", "t07/final/frames/element-00.png"),
    ("S05→S06", "t07/final/frames/element-89.png", "t08/frames/element-00.png"),
    ("S06→S07", "t08/frames/element-89.png", "t09/frames/element-00.png"),
    ("S07→S08", "t09/frames/element-89.png", "t10/frames/element-00.png"),
    ("S08→S09", "t10/frames/element-89.png", "t11/frames/element-000.png"),
    ("S09→S10", "t11/frames/element-149.png", "t12/frames/element-000.png"),
]


def font(size):
    for p in (r"C:\Windows\Fonts\msyh.ttc", r"C:\Windows\Fonts\simhei.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def sheet(rows, name):
    W, H = 960, 540
    BAR = 34
    img = Image.new("RGB", (W * 2, (H + BAR) * len(rows)), (8, 10, 13))
    d = ImageDraw.Draw(img)
    f = font(20)
    for i, (label, a, b) in enumerate(rows):
        top = i * (H + BAR)
        for j, rel in enumerate((a, b)):
            im = Image.open(os.path.join(EV, rel)).convert("RGB").resize((W, H), Image.LANCZOS)
            img.paste(im, (j * W, top + BAR))
        d.rectangle([0, top, W * 2, top + BAR], fill=(24, 28, 34))
        d.text((12, top + 6), f"{label}   左=前镜末帧  {a}", font=f, fill=(230, 230, 235))
        d.text((W + 12, top + 6), f"右=后镜首帧  {b}", font=f, fill=(230, 230, 235))
        d.line([(W, top), (W, top + BAR + H)], fill=(120, 120, 120), width=2)
    path = os.path.join(OUT, name)
    img.save(path)
    print(path, img.size)


if __name__ == "__main__":
    sheet(CUTS[0:3], "cuts_01-03.png")
    sheet(CUTS[3:6], "cuts_04-06.png")
    sheet(CUTS[6:9], "cuts_07-09.png")
