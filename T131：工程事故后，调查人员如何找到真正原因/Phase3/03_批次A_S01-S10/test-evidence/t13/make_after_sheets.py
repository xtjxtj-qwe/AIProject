# -*- coding: utf-8 -*-
"""T13 改后对照图：三张（切点 1–4、切点 5–9、batch 叠化序列）。"""
import os

from PIL import Image, ImageDraw, ImageFont

EV = r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10\test-evidence"
OUT = os.path.join(EV, "t13")


def font(size):
    for p in (r"C:\Windows\Fonts\msyh.ttc", r"C:\Windows\Fonts\simhei.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def pair_sheet(rows, name):
    W, H, BAR = 960, 540, 34
    img = Image.new("RGB", (W * 2, (H + BAR) * len(rows)), (8, 10, 13))
    d = ImageDraw.Draw(img)
    f = font(19)
    for i, (label, a, b) in enumerate(rows):
        top = i * (H + BAR)
        for j, rel in enumerate((a, b)):
            im = Image.open(os.path.join(EV, rel)).convert("RGB").resize((W, H), Image.LANCZOS)
            img.paste(im, (j * W, top + BAR))
        d.rectangle([0, top, W * 2, top + BAR], fill=(24, 28, 34))
        d.text((10, top + 7), f"{label} ｜ 左={a}", font=f, fill=(232, 232, 236))
        d.text((W + 10, top + 7), f"右={b}", font=f, fill=(232, 232, 236))
        d.line([(W, top), (W, top + BAR + H)], fill=(120, 120, 120), width=2)
    p = os.path.join(OUT, name)
    img.save(p)
    print(p, img.size)


def strip(frames, name, cols=5):
    W, H, BAR = 384, 216, 26
    rows = (len(frames) + cols - 1) // cols
    img = Image.new("RGB", (W * cols, (H + BAR) * rows), (8, 10, 13))
    d = ImageDraw.Draw(img)
    f = font(15)
    for i, (label, rel) in enumerate(frames):
        cx, cy = i % cols, i // cols
        im = Image.open(os.path.join(EV, rel)).convert("RGB").resize((W, H), Image.LANCZOS)
        img.paste(im, (cx * W, cy * (H + BAR) + BAR))
        d.rectangle([cx * W, cy * (H + BAR), cx * W + W, cy * (H + BAR) + BAR], fill=(24, 28, 34))
        d.text((cx * W + 6, cy * (H + BAR) + 5), label, font=f, fill=(232, 232, 236))
    p = os.path.join(OUT, name)
    img.save(p)
    print(p, img.size)


if __name__ == "__main__":
    pair_sheet([
        ("S01→S02 改后", "t03/frames/element-89.png", "t13/frames_S02/element-000.png"),
        ("S03→S04 改后", "t05/frames/element-119.png", "t13/frames_S04/element-000.png"),
        ("S04→S05 改后", "t13/frames_S04/element-149.png", "t13/part_S05_f000-013/element-00.png"),
    ], "after_cuts_01-04.png")
    pair_sheet([
        ("S05→S06 改后", "t07/final/frames/element-89.png", "t13/frames_S06/element-00.png"),
        ("S06→S07 改后", "t13/frames_S06/element-89.png", "t13/part_S07_f000-013/element-00.png"),
        ("S07→S08 改后", "t09/frames/element-89.png", "t10/frames/element-00.png"),
    ], "after_cuts_05-09.png")
    strip([(f"batch f{n}", f"t13/part_batchA_f225-260/element-{n:03d}.png") for n in (238, 240, 242, 244, 246)],
          "after_dissolve_S02-S03.png")
