#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T16.1 · 设计示意与素材预览图（PIL 绘制，不启动 Remotion、不渲染成片）

产物：
  t16_1_S01_A_卫星定位.png   —— S01 方案 A：USGS 2004 正射影像 + 矢量标注
  t16_1_S01_B_NTSB重建.png   —— S01 方案 B：NTSB 官方重建静帧（公有领域）
  t16_1_S02_A_同图缩略.png   —— S02 方案 A：同一影像缩到 320×240，槽位几何不变
  t16_1_candidates.png       —— 新素材候选合集（带许可标签）

所有几何取自源码常量（画布 1920×1080、槽 296,240,640,480、表 x=1000/w=620/rowH=46/top=240、
页脚 y=1004/1032；S02 槽终态 140,700,320,240、相机锚点 P2→(1150,535)、scale=1.1×1.12）。
字体用系统微软雅黑，字重与源码（sans/500/400）近似，非像素级复刻。
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).resolve().parent
RAW = BASE / "_raw"

W, H = 1920, 1080
PAD = 96
C = {
    "bg": (14, 17, 22),
    "panel": (17, 21, 27),
    "rule": (42, 49, 58),
    "text": (237, 239, 242),
    "sub": (140, 151, 166),
    "dim": (69, 79, 92),
    "amber": (216, 162, 59),
    "blue": (46, 111, 168),
}
FONT = r"C:\Windows\Fonts\msyh.ttc"


def f(size, bold=False):
    idx = 1 if bold else 0
    try:
        return ImageFont.truetype(FONT, size, index=idx)
    except Exception:
        return ImageFont.load_default()


def track(d, xy, text, font, fill, sp=0.0):
    """逐字绘制以模拟 letterSpacing"""
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=font, fill=fill)
        x += d.textlength(ch, font=font) + sp


def dashed_rect(d, box, color, dash=8, gap=6, width=1):
    x0, y0, x1, y1 = box
    for (a, b) in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
        (sx, sy), (ex, ey) = a, b
        ln = ((ex - sx) ** 2 + (ey - sy) ** 2) ** 0.5
        if ln == 0:
            continue
        ux, uy = (ex - sx) / ln, (ey - sy) / ln
        t = 0.0
        while t < ln:
            t2 = min(t + dash, ln)
            d.line([(sx + ux * t, sy + uy * t), (sx + ux * t2, sy + uy * t2)], fill=color, width=width)
            t = t2 + gap


def sheet(d, kicker, title, subtitle, footnote):
    track(d, (PAD, 60), kicker, f(14), C["sub"])
    d.text((PAD, 88), title, font=f(38), fill=C["text"])
    d.text((PAD, 148), subtitle, font=f(18), fill=C["sub"])
    d.line([(PAD, 1004), (W - PAD, 1004)], fill=C["rule"], width=1)
    d.text((PAD, 1018), footnote, font=f(15), fill=C["sub"])


def aerial_crop(size):
    """USGS 2004 正射影像：裁 4:3 区域，压一档饱和，贴合深色版式"""
    im = Image.open(RAW / "usgs_2004_aerial_1920.jpg").convert("RGB")
    c = im.crop((480, 620, 1120, 1100)).resize(size, Image.LANCZOS)
    px = c.load()
    for y in range(c.size[1]):
        for x in range(c.size[0]):
            r, g, b = px[x, y]
            k = 0.72
            px[x, y] = (int(r * k + 12), int(g * k + 14), int(b * k + 16))
    return c


def annotate_aerial(img, scale_note=True):
    """在影像内标注：节点示意点 + 深底说明条 + 比例尺（全部压在影像内，不越界到档案表）"""
    img = img.convert("RGBA")
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    w, h = img.size
    blue, white = C["blue"] + (255,), C["text"] + (255,)
    # 项目示意点（落在主跨水域段，不代表影像识别出的节点）
    cx, cy = int(w * 0.52), int(h * 0.56)
    r = max(6, int(w / 90))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=blue, width=3)
    if w < 400:
        # 小缩略图不放文字，避免溢出；说明写在图外
        return Image.alpha_composite(img, layer).convert("RGB")
    # 底部说明条
    bh = int(h * 0.16)
    d.rectangle([0, h - bh, w, h], fill=(8, 10, 14, 205))
    d.text((12, h - bh + 8), "USGS 0.3 m/px ｜ 无法识别单块节点板", font=f(max(11, int(w / 46))), fill=white)
    d.text((12, h - bh + 8 + int(h * 0.055)), "圆点为项目示意标注，非影像识别结果", font=f(max(11, int(w / 46))), fill=C["sub"] + (255,))
    # 比例尺
    if scale_note:
        sx, sy = w - int(w * 0.36), h - bh - 26
        d.line([(sx, sy), (sx + int(w * 0.20), sy)], fill=white, width=3)
        d.line([(sx, sy - 6), (sx, sy + 6)], fill=white, width=2)
        d.line([(sx + int(w * 0.20), sy - 6), (sx + int(w * 0.20), sy + 6)], fill=white, width=2)
        d.text((sx, sy - 24), "约 30 m", font=f(max(11, int(w / 50))), fill=white)
    return Image.alpha_composite(img, layer).convert("RGB")


def s01(option):
    im = Image.new("RGB", (W, H), C["bg"])
    d = ImageDraw.Draw(im)

    if option == "A":
        sheet(
            d,
            "档案影像 ｜ ARCHIVE",
            "主跨定位档案 · 影像信息卡",
            "USGS 0.3 m 正射影像（2004-04）· 主跨区域与项目示意标注",
            "影像：U.S. Geological Survey（联邦机构作品，公有领域）；圆点、比例尺与文字均为项目示意标注，不是影像识别结果，也不指认任何具体节点。",
        )
        slot = (296, 240, 296 + 640, 240 + 480)
        crop = Image.new("RGB", (640, 480), C["panel"])
        crop.paste(annotate_aerial(aerial_crop((640, 480))), (0, 0))
        im.paste(crop, (296, 240))
        d.rectangle(slot, outline=C["rule"], width=1)
        d.text((296, 240 + 480 + 20), "USGS 正射影像（裁切）｜ 圆点与比例尺为项目示意", font=f(13), fill=C["sub"])
        rows = [
            ("影像时间", "2004-04"),
            ("摄制单位", "U.S. Geological Survey"),
            ("对象", "I-35W 主跨区域（非节点识别）"),
            ("来源", "USGS 城市正射影像（公有领域）"),
            ("原始分辨率", "2048 × 2048 px（本槽裁 640×480）"),
            ("标注说明", "圆点为项目示意，非影像识别"),
        ]
        title_note = "方案 A"
    else:
        sheet(
            d,
            "结构档案 ｜ STRUCTURE",
            "结构档案 · 调查机构重建影像",
            "NTSB 官方事故重建动画静帧（公有领域）· 面板编号 0–8",
            "影像：NTSB 官方重建动画（NTSBgov，公有领域），此处取静帧并保留原始角标；项目未改动其几何与编号。",
        )
        slot = (296, 240, 296 + 640, 240 + 480)
        src = Image.open(RAW / "ntsb_anim_poster.jpg").convert("RGB")
        sw, sh = src.size
        # 完整保留 16:9 原帧（含 NTSB 角标与 South End 标注），上下补底色，不做裁切
        tw, th = 640, 480
        scale = min(tw / sw, th / sh)
        rs = src.resize((int(sw * scale + 0.5), int(sh * scale + 0.5)), Image.LANCZOS)
        frame = Image.new("RGB", (tw, th), C["panel"])
        frame.paste(rs, ((tw - rs.size[0]) // 2, (th - rs.size[1]) // 2))
        im.paste(frame, (296, 240))
        d.rectangle(slot, outline=C["rule"], width=1)
        d.text((296, 240 + 480 + 20), "NTSB 事故重建动画静帧 ｜ 公有领域", font=f(13), fill=C["sub"])
        rows = [
            ("影像来源", "NTSB 官方重建动画"),
            ("发布机构", "National Transportation Safety Board"),
            ("画面内容", "主跨桁架 · 面板编号 0–8"),
            ("版权状态", "公有领域（联邦机构作品）"),
            ("原始分辨率", "1280 × 720（静帧装箱 640×480）"),
            ("使用条件", "可商用、可裁切，保留 NTSB 角标"),
        ]
        title_note = "方案 B"

    # 右侧档案表
    top, row_h, x0, wid = 240, 46, 1000, 620
    for i, (label, value) in enumerate(rows):
        y = top + i * row_h
        d.text((x0, y + 12), label, font=f(15), fill=C["sub"])
        vf = f(17)
        d.text((x0 + wid - d.textlength(value, font=vf), y + 10), value, font=vf, fill=C["text"])
        d.line([(x0, y + row_h), (x0 + wid, y + row_h)], fill=C["rule"], width=1)

    d.text((PAD, 1060 - 20), f"设计示意 · {title_note}（PIL 绘制，非成片渲染）", font=f(13), fill=C["dim"])
    return im


def s02():
    im = Image.new("RGB", (W, H), C["bg"])
    d = ImageDraw.Draw(im)
    sheet(
        d,
        "结构示意 ｜ SCHEMATIC",
        "从一张档案影像，到一个可测量的边",
        "先看清结构，再谈这条边偏了多少",
        "本画面板件为项目自绘结构示意（T01 B0 几何），线条与铆钉不代表照片像素；左下为 USGS 正射影像缩略（圆点为项目示意标注，非影像识别）。",
    )
    # 板件 Q0（B0 坐标）→ 屏幕：(ax + (x−760)·s, ay + (y−430)·s)
    ax, ay, s = 1150.0, 535.0, 1.1 * 1.12
    Q0 = [(420, 288), (760, 280), (760, 580), (404, 636)]
    pts = [(ax + (x - 760) * s, ay + (y - 430) * s) for x, y in Q0]
    d.polygon(pts, outline=C["sub"])
    d.line(pts + [pts[0]], fill=C["sub"], width=2)
    # 自由边 B→C 强调
    p_b = (ax + (760 - 760) * s, ay + (280 - 430) * s)
    p_c = (ax + (760 - 760) * s, ay + (580 - 430) * s)
    d.line([p_b, p_c], fill=C["blue"], width=3)
    d.text((p_b[0] + 14, p_b[1] - 6), "自由边", font=f(15), fill=C["blue"])
    # 铆钉示意（网格点，仅示意）
    for gy in range(int(pts[0][1]) + 26, int(pts[3][1]) - 20, 34):
        for gx in range(int(pts[0][0]) + 26, int(pts[1][0]) - 16, 34):
            d.ellipse([gx - 1.6, gy - 1.6, gx + 1.6, gy + 1.6], fill=C["dim"])

    # 左下槽（S02 终态）
    sx, sy, sw2, sh2 = 140, 700, 320, 240
    thumb = Image.new("RGB", (sw2, sh2), C["panel"])
    thumb.paste(annotate_aerial(aerial_crop((sw2, sh2)), scale_note=False), (0, 0))
    im.paste(thumb, (sx, sy))
    d.rectangle([sx, sy, sx + sw2, sy + sh2], outline=C["rule"], width=1)
    d.text((sx, sy - 24), "USGS 正射影像 · 2004 · 公有领域", font=f(13), fill=C["sub"])

    # 右侧来源说明（沿用源码文案，只改第一行）
    d.text((1560, 272), "来源区分 ｜ SOURCE", font=f(13), fill=C["sub"])
    d.line([(1560, 296), (1824, 296)], fill=C["rule"], width=1)
    for i, t in enumerate(["左下：USGS 航拍（公有领域）", "本画面：项目自绘结构示意", "线条与铆钉不代表照片像素"]):
        d.text((1560, 324 + i * 32), t, font=f(15), fill=C["sub"])

    d.text((PAD, 1060 - 20), "设计示意 · S02 方案 A（PIL 绘制，非成片渲染）", font=f(13), fill=C["dim"])
    return im


def candidates_sheet():
    items = [
        ("R-01", "usgs_2004_aerial_1920.jpg", "USGS 2004 正射影像", "PD-USGov", "已入片（S01/S02，T16.2）", (110, 200, 140)),
        ("R-02", "ntsb_anim_poster.jpg", "NTSB 官方重建动画静帧", "PD-USGov", "推荐·未入片", (225, 185, 90)),
        ("R-05", "webster_2007_ccby2_1920.jpg", "2007 坍塌现场（Tony Webster）", "CC BY 2.0 需署名", "后续批次备用", (225, 185, 90)),
        ("R-04", "tomruen_2007_pd_1920.jpg", "2007 坍塌现场（Tomruen）", "PD-user-en（释权已核实）", "后续批次备用", (225, 185, 90)),
        ("R-03", "I-35W_Bridge_-_April__2006.jpg", "2006 桥下仰视（Hiway71）", "PD-user-w（释权已核实）", "备用", (225, 185, 90)),
    ]

    cols, cw, ch, lab = 3, 600, 400, 108
    rows = (len(items) + cols - 1) // cols
    sheet_im = Image.new("RGB", (cw * cols, (ch + lab) * rows + 60), (13, 14, 18))
    d = ImageDraw.Draw(sheet_im)
    d.text((16, 14), "T16.1 候选 · 状态按 V1.1 两层口径（绿=已入片 / 黄=许可已核实、未入片）", font=f(20), fill=(230, 220, 190))
    for i, (cid, fn, name, lic, use, color) in enumerate(items):
        cx, cy = (i % cols) * cw, (i // cols) * (ch + lab) + 60
        p = RAW / fn
        if p.exists():
            im = Image.open(p).convert("RGB")
            im.thumbnail((cw - 12, ch - 12), Image.LANCZOS)
            sheet_im.paste(im, (cx + 6 + (cw - 12 - im.size[0]) // 2, cy + 6 + (ch - 12 - im.size[1]) // 2))
        d.rectangle([cx, cy, cx + cw - 1, cy + ch], outline=color, width=2)
        d.text((cx + 8, cy + ch + 6), f"{cid}  {name}", font=f(17), fill=(235, 235, 235))
        d.text((cx + 8, cy + ch + 32), f"许可核实：{lic}   ｜   入片：{use}", font=f(15), fill=color)
        d.text((cx + 8, cy + ch + 58), f"{fn}", font=f(13), fill=(150, 155, 165))
        d.text((cx + 8, cy + ch + 78), "来源：Wikimedia Commons（见 新素材来源及许可记录.md）", font=f(13), fill=(120, 126, 136))
    return sheet_im


if __name__ == "__main__":
    s01("A").save(BASE / "t16_1_S01_A_卫星定位.png")
    s01("B").save(BASE / "t16_1_S01_B_NTSB重建.png")
    s02().save(BASE / "t16_1_S02_A_同图缩略.png")
    candidates_sheet().save(BASE / "t16_1_candidates.png")
    for n in ("t16_1_S01_A_卫星定位.png", "t16_1_S01_B_NTSB重建.png", "t16_1_S02_A_同图缩略.png", "t16_1_candidates.png"):
        p = BASE / n
        print(f"{n}  {p.stat().st_size:,} B")
