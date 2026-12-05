#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""T131 Phase3 批次A：S01/S02/S07 方案对照静帧生成（1920x1080 SVG）
只做静帧对照，不进入渲染流程，不修改任何既有资产。
"""
import base64, os, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
C1 = pathlib.Path(r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\资产\Phase3\源照片\pdf-embedded\MVC-010F_Figure3_640x480.jpg")

BG, PANEL, RULE, TEXT, SUB, DIM = "#0E1116", "#11151B", "#2A313A", "#EDEFF2", "#8C97A6", "#454F5C"
AMBER, BLUE = "#D8A23B", "#2E6FA8"
SANS, MONO = "'Noto Sans SC', 'Microsoft YaHei', sans-serif", "Consolas, monospace"
W, H = 1920, 1080

b64 = base64.b64encode(C1.read_bytes()).decode()
IMG = f"data:image/jpeg;base64,{b64}"


def head():
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<rect width="{W}" height="{H}" fill="{BG}"/>')


def tag(label):
    return (f'<text x="120" y="1044" font-family="{SANS}" font-size="13" fill="{DIM}" letter-spacing="1">'
            f'{label}｜审阅用静帧，1920×1080</text>')


def kicker(y, text):
    return (f'<text x="120" y="{y}" font-family="{SANS}" font-size="14" fill="{SUB}" letter-spacing="3">{text}</text>')


def title(y, text):
    return f'<text x="120" y="{y}" font-family="{SANS}" font-size="40" font-weight="600" fill="{TEXT}">{text}</text>'


def note(x, y, text, fill=None, size=15):
    return f'<text x="{x}" y="{y}" font-family="{SANS}" font-size="{size}" fill="{fill or SUB}">{text}</text>'


def rule(x1, y1, x2, y2, color=RULE, w=1, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{w}"{d}/>'


# ---------------- S01 ----------------
def s01_a():
    x, y, w, h = 480, 200, 960, 720
    s = head()
    s += kicker(96, "历史影像  /  ARCHIVAL PHOTOGRAPH")
    s += title(152, "1999 年 8 月，节点 U10 内侧节点板端部")
    s += f'<image x="{x}" y="{y}" width="{w}" height="{h}" href="{IMG}" preserveAspectRatio="xMidYMid meet"/>'
    s += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="{RULE}" stroke-width="2"/>'
    s += note(480, 962, "来源：NTSB 案卷第 38 项，Figure 3　｜　摄于 1999 年 8 月，明尼苏达大学")
    s += note(480, 992, "图像为 PDF 内嵌 JPEG，原始 640×480 像素；此处按 2.0× 显示，未裁切")
    s += note(480, 1022, "画面未作任何修复、增强或重绘", DIM)
    s += tag("方案 A")
    return s + "</svg>"


def s01_b():
    px, py, pw, ph = 220, 260, 640, 480
    s = head()
    s += kicker(96, "档案  /  ARCHIVE SHEET")
    s += title(152, "一张 1999 年的现场照片")
    s += f'<rect x="{px-14}" y="{py-14}" width="{pw+28}" height="{ph+28}" fill="{PANEL}" stroke="{RULE}"/>'
    s += f'<image x="{px}" y="{py}" width="{pw}" height="{ph}" href="{IMG}" preserveAspectRatio="xMidYMid meet"/>'
    s += f'<rect x="{px}" y="{py}" width="{pw}" height="{ph}" fill="none" stroke="{DIM}"/>'
    s += note(px, py + ph + 44, "MVC-010F　Figure 3", MONO, 13)
    s += rule(960, 236, 960, 800)
    s += note(1010, 240, "档案信息", DIM, 13)
    rows = [("拍摄时间", "1999 年 8 月"),
            ("拍摄单位", "明尼苏达大学"),
            ("对象", "节点 U10 西侧（内侧）节点板端部"),
            ("来源", "NTSB 案卷第 38 项，Figure 3"),
            ("原始像素", "640×480，JPEG"),
            ("本画面", "1:1 原始像素，未放大、未裁切")]
    yy = 300
    for k, v in rows:
        s += note(1010, yy, k, DIM, 14)
        s += note(1170, yy, v, TEXT, 17)
        yy += 62
    s += note(1010, 760, "照片本身没有箭头、没有标注、没有日期戳", SUB, 14)
    s += tag("方案 B")
    return s + "</svg>"


# ---------------- S02 ----------------
def s02_a():
    # 基底：铺满画幅高度（等效 2.25× 原始像素）；推近 1.6× → 显示区 1920×1080
    scale = 1.6
    bw, bh = 1440 * scale, 1080 * scale  # 2304 x 1728
    ox, oy = W / 2 - bw / 2 + 120, H / 2 - bh / 2 - 40   # 偏移使端部落在画面中右
    s = head()
    s += f'<clipPath id="c"><rect width="{W}" height="{H}"/></clipPath><g clip-path="url(#c)">'
    s += f'<image x="{ox:.1f}" y="{oy:.1f}" width="{bw:.1f}" height="{bh:.1f}" href="{IMG}" preserveAspectRatio="xMidYMid meet"/>'
    s += "</g>"
    s += f'<rect width="{W}" height="{H}" fill="{BG}" opacity="0.18"/>'
    # 自绘白色参考线
    s += rule(1160, 220, 1160, 860, "#FFFFFF", 2)
    s += rule(1148, 220, 1172, 220, "#FFFFFF", 2)
    s += rule(1148, 860, 1172, 860, "#FFFFFF", 2)
    s += f'<text x="1180" y="286" font-family="{SANS}" font-size="16" fill="#FFFFFF">项目自绘参考线</text>'
    s += note(1180, 312, "不是 NTSB 原始标注", "#FFFFFF", 13)
    # 左下说明块
    s += f'<rect x="120" y="828" width="600" height="150" fill="{PANEL}" opacity="0.94" stroke="{RULE}"/>'
    s += note(144, 866, "画面构成", DIM, 13)
    s += note(144, 900, "原始照片：C1（PDF 内嵌 640×480）", TEXT, 15)
    s += note(144, 928, "白色参考线：项目自绘解释层", TEXT, 15)
    s += note(144, 956, "推近 1.6×（相对满幅铺高），合计约 3.6× 原始像素", AMBER, 13)
    s += tag("方案 A")
    return s + "</svg>"


def s02_b():
    px, py, pw, ph = 140, 690, 320, 240
    s = head()
    s += kicker(96, "端部结构  /  END DETAIL")
    s += title(152, "端部怎么画，先说清哪里是照片")
    # 矢量示意：板端
    cx, cy = 700, 520
    s += f'<path d="M {cx-210} {cy-190} L {cx+120} {cy-190} Q {cx+225} {cy} {cx+120} {cy+190} L {cx-210} {cy+190} Z" fill="{PANEL}" stroke="{SUB}" stroke-width="2"/>'
    # 铆钉阵列
    for i in range(5):
        for j in range(6):
            s += f'<circle cx="{cx-180+j*56}" cy="{cy-160+i*64}" r="3.5" fill="none" stroke="{DIM}"/>'
    # 受压边缘强调（中性白，非琥珀）
    s += f'<path d="M {cx+120} {cy-190} Q {cx+225} {cy} {cx+120} {cy+190}" fill="none" stroke="{TEXT}" stroke-width="2.5"/>'
    s += f'<text x="{cx+250}" y="{cy-150}" font-family="{SANS}" font-size="15" fill="{TEXT}">受压侧自由边</text>'
    s += f'<text x="{cx+250}" y="{cy-126}" font-family="{SANS}" font-size="13" fill="{DIM}">（示意图，非照片）</text>'
    # 缩略图
    s += f'<rect x="{px-10}" y="{py-10}" width="{320+20}" height="{240+20}" fill="{PANEL}" stroke="{RULE}"/>'
    s += f'<image x="{px}" y="{py}" width="320" height="240" href="{IMG}" preserveAspectRatio="xMidYMid meet"/>'
    s += f'<rect x="{px}" y="{py}" width="320" height="240" fill="none" stroke="{DIM}"/>'
    s += note(px, py + 286, "上下文：C1 原图缩略，仅用于示意拍摄位置", DIM, 13)
    # 右侧说明
    s += f'<rect x="1080" y="330" width="620" height="330" fill="{PANEL}" stroke="{RULE}"/>'
    s += note(1110, 372, "三类内容必须分开", DIM, 13)
    items = [("原始照片", "只有左下角缩略图，其余区域没有照片像素"),
             ("项目自绘示意", "主画面的板形、铆钉、边缘线全部为矢量绘制"),
             ("示意性放大", "主画面不是把照片放大，因此不受原图分辨率限制")]
    yy = 414
    for k, v in items:
        s += note(1110, yy, k, TEXT, 16)
        s += note(1320, yy, v, SUB, 14)
        yy += 74
    s += note(1080, 742, "观众不应把任何线条理解为来自 NTSB 照片的测量痕迹", SUB, 14)
    s += tag("方案 B")
    return s + "</svg>"


# ---------------- S07 ----------------
def plate(cx, cy, bow):
    # 板端：矩形 + 右侧弯曲边
    w, h = 460, 420
    x0, y0 = cx - w / 2, cy - h / 2
    x1, y1 = cx + w / 2, cy + h / 2
    d = (f"M {x0} {y0} L {x1} {y0} Q {x1+bow} {cy} {x1} {y1} L {x0} {y1} Z")
    s = f'<path d="{d}" fill="{PANEL}" stroke="{SUB}" stroke-width="2"/>'
    s += f'<path d="M {x1} {y0} Q {x1+bow} {cy} {x1} {y1}" fill="none" stroke="{AMBER}" stroke-width="3"/>'
    for i in range(5):
        for j in range(4):
            s += f'<circle cx="{x0+70+j*100}" cy="{y0+80+i*70}" r="4" fill="none" stroke="{DIM}"/>'
    return s, (x1, y0, y1, x0)


def s07_a():
    s = head()
    s += kicker(96, "比例标定  /  SCALE REFERENCE")
    s += title(152, "标定用的是板边竖向跨度")
    g, (x1, y0, y1, x0) = plate(520, 560, 58)
    s += g
    # 竖向跨度标注
    bx = x1 + 110
    s += rule(bx, y0, bx, y1, AMBER, 2)
    s += rule(bx - 14, y0, bx + 14, y0, AMBER, 2)
    s += rule(bx - 14, y1, bx + 14, y1, AMBER, 2)
    s += rule(x1 + 60, y0, bx, y0, DIM, 1, "4 4")
    s += rule(x1 + 60, y1, bx, y1, DIM, 1, "4 4")
    s += f'<text x="{bx+30}" y="{y0+90}" font-family="{MONO}" font-size="30" fill="{AMBER}" font-weight="600">28.98 in</text>'
    s += note(bx + 30, y0 + 122, "板边竖向跨度（比例标定依据）", TEXT, 15)
    s += f'<rect x="1196" y="380" width="604" height="300" fill="{PANEL}" stroke="{RULE}"/>'
    lines = [("这是什么", "报告用它把像素换算成实际尺寸"),
             ("不是什么", "不是弯曲量，不是板厚，不是端部偏移"),
             ("为何不用 ½ in", "½ in 是被测的板端窄边本身，不能拿它当尺子"),
             ("弯曲量在哪", "0.69–0.81 in，是照片测量区间，另镜展示")]
    yy = 424
    for k, v in lines:
        s += note(1222, yy, k, DIM, 13)
        s += note(1222, yy + 26, v, TEXT, 15)
        yy += 74
    s += tag("方案 A")
    return s + "</svg>"


def s07_b():
    s = head()
    s += kicker(96, "比例标定  /  SCALE REFERENCE")
    s += title(152, "先讲清方法，数字留空")
    g, (x1, y0, y1, x0) = plate(520, 560, 58)
    s += g
    bx = x1 + 110
    s += rule(bx, y0, bx, y1, SUB, 2)
    for i in range(9):
        yy = y0 + (y1 - y0) * i / 8
        s += rule(bx - 10, yy, bx + 10, yy, SUB, 1.5)
    s += rule(x1 + 60, y0, bx, y0, DIM, 1, "4 4")
    s += rule(x1 + 60, y1, bx, y1, DIM, 1, "4 4")
    s += f'<rect x="{bx+30}" y="{y0+40}" width="300" height="146" fill="{PANEL}" stroke="{RULE}" stroke-dasharray="5 5"/>'
    s += note(bx + 52, y0 + 78, "标尺（数值暂不展示）", TEXT, 18)
    s += note(bx + 52, y0 + 108, "标定对象已确认：节点板边缘竖向跨度", SUB, 12)
    s += note(bx + 52, y0 + 134, "画面暂不展示数值", DIM, 12)
    s += f'<rect x="1196" y="380" width="604" height="240" fill="{PANEL}" stroke="{RULE}"/>'
    s += note(1222, 424, "本方案只演示“怎么用尺子”", DIM, 13)
    s += note(1222, 456, "标尺位置、端点、读数方式均可对照", TEXT, 15)
    s += note(1222, 484, "不需要先把数字定下来", TEXT, 15)
    s += note(1222, 540, "风险：无数字会削弱“可验证感”，", SUB, 14)
    s += note(1222, 566, "需靠解说补足“为什么必须标定”", SUB, 14)
    s += tag("方案 B")
    return s + "</svg>"


FILES = {"S01_方案A.svg": s01_a(), "S01_方案B.svg": s01_b(),
         "S02_方案A.svg": s02_a(), "S02_方案B.svg": s02_b(),
         "S07_方案A.svg": s07_a(), "S07_方案B.svg": s07_b()}

for name, svg in FILES.items():
    (ROOT / name).write_text(svg, encoding="utf-8")
    print("wrote", name)




