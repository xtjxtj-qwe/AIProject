# -*- coding: utf-8 -*-
"""
T131 Phase 2.1 关键视觉资产生成器（修订版 V1.1）
修订要点：
  1. A07 拆分「照片实测值」与「模型设定值」，两者分属不同节点，禁止互相代入
  2. 受压/受拉改为中性线型编码；琥珀只留给既有弯曲
  3. mini-map 统一 x=96 / y=846，标准 232x116、紧凑 232x90
  4. 全部资产采用统一 12 列 / 122px 列宽 / 24px 沟槽栅格
  5. 画面去除项目代号、资产编号、制作流程指引与跨资产引用
"""
import os

W, H = 1920, 1080

# ---------- 视觉系统 ----------
BG      = "#0E1116"
BG2     = "#151A21"
PANEL   = "#11151B"
PAPER   = "#E8E3D9"
MAIN    = "#EDEFF2"
SEC     = "#8C97A6"
BLUE    = "#2E6FA8"
AMBER   = "#D8A23B"
RED     = "#C2482F"
GREEN   = "#4E8C6A"
MODEL   = "#5C8FA6"
MEMBER  = "#232C36"
PLATEF  = "#1B3A52"
DIM     = "#2A313A"
MID     = "#454F5C"

FONT, MONO = "Noto Sans SC", "Consolas"

# ---------- 栅格 ----------
X0, X1 = 96, 1824
CW_CONTENT = X1 - X0            # 1728
COL, GUT = 122, 24              # 12 列 / 沟槽 24 → 12*122 + 11*24 = 1728
def SPAN(n):
    return n * COL + (n - 1) * GUT
S2, S3, S4, S6, S8 = SPAN(2), SPAN(3), SPAN(4), SPAN(6), SPAN(8)  # 268/414/560/852/1144
GAP = GUT

# ---------- mini-map ----------
MM_Y, MM_W, MM_H, MM_HC = 846, 232, 116, 90


# ---------- 原语 ----------
def e(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def T(x, y, s, size=18, fill=MAIN, anchor="start", weight=400, fam=FONT, ls=0, op=1.0):
    a = f' text-anchor="{anchor}"' if anchor != "start" else ""
    l = f' letter-spacing="{ls}"' if ls else ""
    o = f' opacity="{op}"' if op != 1.0 else ""
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{fam}" font-size="{size}" '
            f'font-weight="{weight}" fill="{fill}"{a}{l}{o}>{e(s)}</text>')

def line(x1, y1, x2, y2, stroke=SEC, w=1.5, dash=None, op=1.0, cap="butt"):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    o = f' opacity="{op}"' if op != 1.0 else ""
    return (f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" '
            f'stroke="{stroke}" stroke-width="{w}" stroke-linecap="{cap}"{d}{o}/>')

def rect(x, y, w, h, stroke=SEC, sw=1.5, fill="none", dash=None, rx=0, op=1.0):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    o = f' opacity="{op}"' if op != 1.0 else ""
    return (f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}{o}/>')

def circle(cx, cy, r, stroke=SEC, sw=1.5, fill="none", op=1.0):
    o = f' opacity="{op}"' if op != 1.0 else ""
    return (f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{fill}" '
            f'stroke="{stroke}" stroke-width="{sw}"{o}/>')

def path(d, stroke=SEC, sw=1.5, fill="none", dash=None, op=1.0, cap="butt", join="miter"):
    ds = f' stroke-dasharray="{dash}"' if dash else ""
    o = f' opacity="{op}"' if op != 1.0 else ""
    return (f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" '
            f'stroke-linecap="{cap}" stroke-linejoin="{join}"{ds}{o}/>')

def poly(pts, stroke=SEC, sw=1.5, fill="none", dash=None, op=1.0):
    p = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    ds = f' stroke-dasharray="{dash}"' if dash else ""
    o = f' opacity="{op}"' if op != 1.0 else ""
    return f'<polygon points="{p}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{ds}{o}/>'

def arrow_x(x1, x2, y, stroke=AMBER, w=2, head=7, dash=None):
    s = line(x1, y, x2, y, stroke, w, dash, cap="round")
    d = 1 if x2 > x1 else -1
    s += path(f"M {x2 - d*head} {y - head*0.55} L {x2} {y} L {x2 - d*head} {y + head*0.55}",
              stroke, w, "none", cap="round", join="round")
    return s

def arrow_v(x, y1, y2, stroke=AMBER, w=2, head=7, dash=None):
    s = line(x, y1, x, y2, stroke, w, dash, cap="round")
    d = 1 if y2 > y1 else -1
    s += path(f"M {x - head*0.55} {y2 - d*head} L {x} {y2} L {x + head*0.55} {y2 - d*head}",
              stroke, w, "none", cap="round", join="round")
    return s

TAG_COLOR = {"raw": SEC, "redraw": BLUE, "model": MODEL, "concept": "#7A8595"}
TAG_DASH  = {"raw": None, "redraw": "4 3", "model": None, "concept": "4 3"}

def tag(x, y, text, kind="redraw"):
    color = TAG_COLOR[kind]
    fs = 14
    wdt = min(len(text) * fs * 1.02 + 22, 560)
    x0 = x - wdt
    return (rect(x0, y - 20, wdt, 28, color, 1, "none", TAG_DASH[kind], 2) +
            T(x0 + wdt / 2, y, text, fs, color, "middle", 500))

def header(kicker, title, sub):
    return (T(X0, 74, kicker, 14, SEC, ls=2.4, weight=500) +
            T(X0, 122, title, 38, MAIN, weight=500, ls=0.5) +
            T(X0, 158, sub, 18, SEC))

def footer(source, label, kind="redraw", active=(0.52, 0.58)):
    s = line(X0, 1004, X1, 1004, DIM, 0.75)
    if isinstance(source, (list, tuple)):
        for i, ln in enumerate(source[:2]):
            s += T(X0, 1026 + i * 22, ln, 13, MID)
    else:
        s += T(X0, 1032, source, 13, MID)
    s += tag(X1, 1030, label, kind)
    s += minimap(X0, MM_Y, active)
    return s

def minimap(x, y, active, h=MM_H, label="当前观察区域"):
    s = rect(x, y, MM_W, h, MID, 0.75, BG, None, 2)
    bx0, bx1 = x + 14, x + MM_W - 14
    by = y + h - 30
    s += line(bx0, by - 16, bx1, by - 16, SEC, 1.5)
    s += line(bx0, by, bx1, by, SEC, 1.5)
    for i in range(7):
        xx = bx0 + (bx1 - bx0) * i / 6
        s += line(xx, by - 16, xx, by, SEC, 0.75)
    ax0 = bx0 + (bx1 - bx0) * active[0]
    ax1 = bx0 + (bx1 - bx0) * active[1]
    s += rect(ax0, by - 30, max(ax1 - ax0, 8), 40, BLUE, 1.25, "none", None, 1)
    s += T(x + 12, y + 22, "全桥定位", 12, MID, ls=1.2)
    s += T(x + MM_W - 12, y + 22, label, 11, MID, "end")
    return s

def panel(x, y, w, h, title=None, num=None, fill=PANEL):
    s = rect(x, y, w, h, DIM, 0.75, fill, None, 2)
    if num:
        s += T(x + 18, y + 32, num, 13, MID, weight=700, fam=MONO, ls=1)
    if title:
        s += T(x + (18 if not num else 46), y + 32, title, 17, MAIN, weight=500)
    return s

DEFS = """
<defs>
  <pattern id="hatchW" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
    <line x1="0" y1="0" x2="0" y2="7" stroke="#8C97A6" stroke-width="1.1" opacity="0.75"/>
  </pattern>
</defs>
"""

def wrap(body, bg=BG):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" '
            f'viewBox="0 0 {W} {H}" font-family="{FONT}">' + DEFS +
            f'<rect width="{W}" height="{H}" fill="{bg}"/>' + body + "</svg>")


# =====================================================================
# A01 全桥空间定位图
# =====================================================================
def a01():
    s = header("空间定位 ｜ SPATIAL LOCATOR",
               "一座桥，一个节点：先看清它在哪里",
               "全桥侧视 · 两榀主桁架 · U10 节点区域定位")

    x0, x1 = 300, 1540
    deckT, deckB, chordB = 372, 392, 572
    s += rect(x0, deckT, x1 - x0, deckB - deckT, SEC, 1.2, BG2)
    s += line(x0, deckB, x1, deckB, MAIN, 3)
    s += line(x0, chordB, x1, chordB, MAIN, 3)

    n = 15
    xs = [x0 + (x1 - x0) * i / (n - 1) for i in range(n)]
    for i, xx in enumerate(xs):
        s += line(xx, deckB, xx, chordB, MAIN, 1.5)
        if i < n - 1:
            if i % 2 == 0:
                s += line(xx, chordB, xs[i + 1], deckB, SEC, 1.5)
            else:
                s += line(xx, deckB, xs[i + 1], chordB, SEC, 1.5)
    for px in (xs[3], xs[6], xs[10], xs[12]):
        s += poly([(px - 11, chordB), (px + 11, chordB), (px + 17, 748), (px - 17, 748)],
                  SEC, 1.5, "url(#hatchW)")
    s += line(x0, 706, x1, 706, "#3A4A5A", 1, "6 5")
    s += T(x0 + 6, 698, "密西西比河", 14, "#5A6E80")
    s += poly([(x0, 748), (x1, 748), (x1, 776), (x0, 776)], "none", 0, "#0A0D11")
    s += line(x0, 748, x1, 748, "#232B34", 0.75, "12 6")

    ux0, ux1 = 1088, 1172
    s += rect(ux0, deckT - 14, ux1 - ux0, chordB - deckT + 42, BLUE, 1.5, "none", "7 5", 1)
    s += line(1130, deckT - 16, 1210, 330, BLUE, 1, "3 3")
    s += T(1216, 312, "U10 节点区域", 20, BLUE, weight=500)
    s += T(1216, 338, "东、西两榀主桁架上各有一个", 14, SEC)
    s += T(1216, 360, "位于主跨坍塌段内", 14, SEC)

    s += T(300, 348, "上弦（与桥面相连）", 14, SEC)
    s += line(340, 356, 340, deckT - 2, SEC, 0.75, "3 3")
    s += T(300, 608, "下弦", 14, SEC)
    s += line(328, 596, 344, chordB + 4, SEC, 0.75, "3 3")

    def dim(xa, xb, y, label, color=SEC):
        d = line(xa, y, xb, y, color, 0.75)
        d += line(xa, y - 7, xa, y + 7, color, 0.75)
        d += line(xb, y - 7, xb, y + 7, color, 0.75)
        d += rect(xa + (xb - xa) / 2 - 116, y - 12, 232, 24, BG, 0, BG)
        d += T(xa + (xb - xa) / 2, y + 5, label, 14, color, "middle", 400, MONO)
        return d

    s += dim(x0, x1, 820, "全长 1,907 ft / 581 m")
    s += dim(998, 1330, 858, "坍塌段 ≈1,000 ft")
    s += line(998, 700, 998, 830, DIM, 0.75, "2 3")
    s += line(1330, 700, 1330, 830, DIM, 0.75, "2 3")

    px, py = 1580, 196
    s += rect(px, py, 244, 196, DIM, 0.75, PANEL, None, 2)
    s += T(px + 14, py + 26, "平面关系", 13, MID, ls=1.2)
    s += line(px + 34, py + 50, px + 210, py + 50, SEC, 5, None, 0.9)
    s += line(px + 34, py + 150, px + 210, py + 150, "url(#hatchW)", 9)
    s += line(px + 34, py + 50, px + 210, py + 50, SEC, 1)
    s += line(px + 34, py + 150, px + 210, py + 150, SEC, 1)
    s += line(px + 122, py + 62, px + 122, py + 138, MID, 1, "5 4")
    s += T(px + 122, py + 108, "中心线", 11, MID, "middle")
    s += T(px + 214, py + 42, "东榀", 12, SEC, "end")
    s += T(px + 214, py + 166, "西榀", 12, SEC, "end")
    s += line(px + 30, py + 110, px + 30, py + 70, SEC, 1)
    s += path(f"M {px+26} {py+76} L {px+30} {py+68} L {px+34} {py+76}", SEC, 1, "none")
    s += T(px + 30, py + 126, "N", 11, SEC, "middle", 500, MONO)

    ty = 430
    notes = [
        "· 两榀主桁架各有一处 U10 节点",
        "· 西侧 = 桥外侧方向；",
        "　 东侧 = 朝桥中心线方向",
        "· 本图只追踪内侧节点板：",
        "　 East 在内侧，即西侧板",
        "· 构件数量与间距非按图比例",
    ]
    for i, t in enumerate(notes):
        s += T(1566, ty + i * 26, t, 14, SEC)

    s += footer("依据：NTSB HWY07MH024 事故报告与卷宗；桥梁整体形态按公开报告描述简化重绘，构件数量与间距非按图比例，不构成逐跨复刻。",
                "依据公开调查资料重绘", "redraw", active=(0.56, 0.64))
    return s


# =====================================================================
# A02 桁架与 U10 层级定位图
# =====================================================================
def a02():
    s = header("三级定位 ｜ HIERARCHY",
               "从全桥到一块板：U10 是连接节点，不是一块孤立的板",
               "全桥 → 单榀主桁架 → U10 节点，每一级保留上一级定位锚")

    pw = S4
    px = [X0, X0 + pw + GAP, X0 + 2 * (pw + GAP)]
    py, ph = 210, 600

    # L1 全桥
    s += panel(px[0], py, pw, ph, "全桥", "L1")
    bx0, bx1 = px[0] + 40, px[0] + pw - 40
    dT, dB = py + 168, py + 258
    s += rect(bx0, dT - 12, bx1 - bx0, 12, SEC, 1, BG2)
    s += line(bx0, dT, bx1, dT, MAIN, 2.5)
    s += line(bx0, dB, bx1, dB, MAIN, 2.5)
    for i in range(9):
        xx = bx0 + (bx1 - bx0) * i / 8
        s += line(xx, dT, xx, dB, MAIN, 1.2)
        if i < 8:
            s += line(xx, dB, bx0 + (bx1 - bx0) * (i + 1) / 8, dT, SEC, 1.2)
    for i in (2, 5, 7):
        xx = bx0 + (bx1 - bx0) * i / 8
        s += poly([(xx - 7, dB), (xx + 7, dB), (xx + 11, dB + 52), (xx - 11, dB + 52)],
                  SEC, 1, "url(#hatchW)")
    ux = bx0 + (bx1 - bx0) * 0.5
    s += rect(ux - 26, dT - 10, 52, dB - dT + 20, BLUE, 1.25, "none", "5 4", 1)
    s += T(ux, dB + 64, "U10", 15, BLUE, "middle", 500, MONO)
    s += arrow_x(ux + 40, px[0] + pw - 20, dB + 92, SEC, 1.25, 6)
    s += T(px[0] + 40, py + 82, "两榀主桁架并列；U10 分别位于", 13, SEC)
    s += T(px[0] + 40, py + 104, "东、西两榀，此处只展开其中一榀", 13, SEC)

    # L2 单榀
    s += panel(px[1], py, pw, ph, "单榀主桁架", "L2")
    tT, tB = py + 180, py + 350
    tx0, tx1 = px[1] + 36, px[1] + pw - 36
    s += line(tx0, tT, tx1, tT, MAIN, 2.5)
    s += line(tx0, tB, tx1, tB, MAIN, 2.5)
    nv = 6
    xs = [tx0 + (tx1 - tx0) * i / nv for i in range(nv + 1)]
    for xx in xs:
        s += line(xx, tT, xx, tB, MAIN, 1.5)
    for i in range(nv):
        s += line(xs[i], tB, xs[i + 1], tT, SEC, 1.5)
    s += T(xs[3], tT - 18, "U9", 15, SEC, "middle", 500, MONO)
    s += T(xs[4], tT - 40, "U10", 16, BLUE, "middle", 700, MONO)
    s += T(xs[4], tB + 24, "L11", 15, SEC, "middle", 500, MONO)
    s += T(xs[2], tB + 24, "L9", 15, SEC, "middle", 500, MONO)
    s += line(xs[2], tB, xs[4], tT, MAIN, 3.4, None, 0.95)
    s += line(xs[4], tT, xs[5], tB, SEC, 3.2, "7 4", 0.9)
    s += T(px[1] + 34, py + 452, "— 实线加粗：受压斜杆 L9/U10", 13, MAIN)
    s += T(px[1] + 34, py + 476, "┄ 虚线：受拉斜杆 U10/L11", 13, SEC)
    s += rect(xs[4] - 34, tT - 32, 68, tB - tT + 54, BLUE, 1, "none", "4 3", 1)
    s += arrow_x(px[1] + pw + 4, px[2] - 6, py + 150, SEC, 1.25, 6)

    # L3 节点
    s += panel(px[2], py, pw, ph, "U10 节点", "L3")
    cx = px[2] + pw / 2
    ut = py + 210
    s += rect(px[2] + 40, ut - 46, pw - 80, 46, MAIN, 1.25, MEMBER)
    s += line(px[2] + 40, ut - 46, px[2] + pw - 40, ut - 46, MAIN, 2)
    s += line(px[2] + 40, ut, px[2] + pw - 40, ut, MAIN, 2)
    s += T(px[2] + 46, ut - 54, "上弦 U9 / U10", 13, SEC)
    s += poly([(cx - 92, ut), (cx + 92, ut), (cx + 52, ut + 176), (cx - 52, ut + 176)],
              BLUE, 1.75, PLATEF, None, 1)
    for r in range(5):
        for c in range(6):
            s += circle(cx - 62 + c * 25, ut + 24 + r * 30, 1.8, BLUE, 0.8, BLUE, 0.55)
    s += line(cx - 30, ut + 168, cx - 190, py + ph - 56, MAIN, 4, None, 0.95)
    s += line(cx + 30, ut + 168, cx + 176, py + ph - 56, SEC, 4, "8 4", 0.9)
    s += T(cx - 194, py + ph - 34, "受压斜杆 L9/U10", 12, MAIN, "end", 500)
    s += T(cx + 182, py + ph - 34, "受拉斜杆", 12, SEC, "start", 500)
    s += T(cx + 182, py + ph - 14, "U10/L11", 11, SEC, "start")
    s += T(px[2] + pw - 26, ut + 60, "内侧（朝桥中心线）", 12, SEC, "end")
    s += T(px[2] + pw - 26, ut + 78, "本图为该侧板大样", 11, MID, "end")

    s += T(X0, 830, "层级规则：任一级放大都保留上一级定位锚（左下 mini-map 常驻）；构件命名按 NTSB 卷宗体系，本图只表达拓扑关系。", 13, SEC)

    s += footer("依据：NTSB HWY07MH024 #11 节点位置示意、#59 设计图与施工图、#38 照片测量报告；构件布置为拓扑性重绘，不表达真实夹角、长度与板厚。",
                "依据公开调查资料重绘", "redraw", active=(0.46, 0.56))
    return s


# =====================================================================
# A03 U10 East / West 方位与内外侧关系图
# =====================================================================
def a03():
    s = header("方位纠正 ｜ ORIENTATION",
               "“内侧”并不指向同一个方向",
               "U10 East 的内侧板在西侧；U10 West 的内侧板在东侧——这一条画反，全片失效")

    py, ph = 196, 334
    for i, side in enumerate(["E", "W"]):
        x = X0 + i * (S6 + GAP)
        s += rect(x, py, S6, ph, DIM, 0.75, PANEL, None, 2)
        c = BLUE if side == "E" else SEC
        name = "U10 East 榀" if side == "E" else "U10 West 榀"
        s += T(x + 22, py + 34, name, 17, c if side == "E" else MAIN, weight=500)
        s += T(x + 22, py + 58, "节点横断面（沿桥轴看）", 12, MID)

        cx = x + S6 / 2
        top, bot = py + 96, py + 292
        s += rect(cx - 24, top + 18, 48, bot - top - 36, SEC, 1.25, BG2)
        s += T(cx, bot + 22, "构件截面", 11, MID, "middle")

        pw_board = 12
        for is_inner, px_ in ((True, cx - 24 - pw_board), (False, cx + 24)):
            if is_inner:
                if side == "E":
                    s += rect(px_, top, pw_board, bot - top, BLUE, 1.5, BLUE, None, 4, 0.8)
                else:
                    k = 10
                    s += path(f"M {px_} {top} h {pw_board} v {bot-top-k} l {-k} {k} h {-pw_board+k} z",
                              SEC, 1.5, "url(#hatchW)")
            else:
                s += rect(px_, top, pw_board, bot - top, MID, 1.25, "#232B34")

        if side == "E":
            s += T(cx - 70, py + 88, "内侧板", 15, c, "end", 500)
            s += T(cx - 70, py + 108, "＝ 西侧", 15, c, "end", 500)
            s += T(cx + 70, py + 88, "外侧板", 13, MID, "start")
            s += T(cx + 70, py + 106, "（东侧）", 12, MID, "start")
            s += arrow_x(cx - 92, cx - 124, py + 200, c, 1.5, 6)
            s += T(cx - 130, py + 205, "朝桥心（西）", 12, c, "end")
        else:
            s += T(cx + 70, py + 88, "内侧板", 15, SEC, "start", 500)
            s += T(cx + 70, py + 108, "＝ 东侧", 15, SEC, "start", 500)
            s += T(cx - 70, py + 88, "外侧板", 13, MID, "end")
            s += T(cx - 70, py + 106, "（西侧）", 12, MID, "end")
            s += arrow_x(cx + 92, cx + 124, py + 200, SEC, 1.5, 6)
            s += T(cx + 130, py + 205, "朝桥心（东）", 12, SEC, "start")
        s += T(x + 22, py + 320, "内侧 = 朝向桥中心线的那一块", 11, MID)

    s += rect(X0, 552, CW_CONTENT, 46, BLUE, 1.25, "none", "5 4", 2)
    s += T(960, 581, "U10 East 的内侧板 = 西侧板　｜　U10 West 的内侧板 = 东侧板", 18, MAIN, "middle", 500)

    sy, sh = 616, 230
    s += rect(X0, sy, CW_CONTENT, sh, DIM, 0.75, PANEL, None, 2)
    s += T(X0 + 22, sy + 32, "两榀桁架面对面竖立：着色板都是内侧板，所以一个朝东、一个朝西", 13, MID)

    for xl in (700, 784):
        s += line(xl, sy + 66, xl, sy + 182, MAIN, 5)
    for k in range(4):
        yy = sy + 80 + k * 30
        s += line(700, yy, 784, yy, SEC, 1)
    for xl in (1136, 1220):
        s += line(xl, sy + 66, xl, sy + 182, MAIN, 5)
    for k in range(4):
        yy = sy + 80 + k * 30
        s += line(1136, yy, 1220, yy, SEC, 1)

    s += line(640, sy + 58, 1280, sy + 58, MAIN, 3)
    s += T(626, sy + 63, "桥面", 13, SEC, "end")
    s += line(960, sy + 22, 960, sy + 190, DIM, 1, "8 6")
    s += T(960, sy + 212, "桥中心线", 12, MID, "middle")

    s += rect(784, sy + 88, 12, 72, SEC, 1.5, "url(#hatchW)", None, 1)
    s += rect(1124, sy + 88, 12, 72, BLUE, 1.5, BLUE, None, 4, 0.8)

    s += T(742, sy + 200, "西榀（West truss）", 13, SEC, "middle", 500)
    s += T(1178, sy + 200, "东榀（East truss）", 13, BLUE, "middle", 500)
    s += arrow_x(690, 638, sy + 170, MID, 1.25, 6)
    s += T(632, sy + 175, "桥外", 12, MID, "end")
    s += arrow_x(1230, 1282, sy + 170, MID, 1.25, 6)
    s += T(1288, sy + 175, "桥外", 12, MID, "start")

    lx, ly = 1460, sy + 62
    s += rect(lx, ly, 34, 26, BLUE, 1.5, BLUE, None, 4, 0.8)
    s += T(lx + 46, ly + 18, "East：圆角 + 实心蓝", 12, SEC)
    s += path(f"M {lx} {ly+46} h 24 l 10 10 v 16 h -34 z", SEC, 1.5, "url(#hatchW)")
    s += T(lx + 46, ly + 64, "West：切角 + 45° 斜纹", 12, SEC)
    s += T(lx, ly + 96, "颜色与形状同时区分，", 11, MID)
    s += T(lx, ly + 114, "不依赖文字或单一色彩。", 11, MID)

    s += footer("依据：NTSB #38 报告原文 “western (inner) gusset plate at node U10 East” 与 “eastern (inner) gusset plate at node U10 West”。方位为报告原文表述，非推断。",
                "依据公开调查资料重绘", "redraw", active=(0.46, 0.56))
    return s


# =====================================================================
# A04 节点板既有弯曲示意图
# =====================================================================
def a04():
    s = header("既有弯曲 ｜ BOWING (AS-BUILT)",
               "事故前，这块板就已经是弯的",
               "静态几何状态 · 不是失效过程 · 琥珀色只用于测量标记")

    px, py, pw, ph = X0, 196, S8, 540
    s += panel(px, py, pw, ph, "平面视角（俯视）：板端偏离板面", "①")
    s += T(px + 22, py + 66, "向上 = 朝西（桥外侧）；板身沿桥轴方向延伸", 12, MID)

    bx0, by, bx1 = px + 90, py + 330, px + 640
    tipx, tipy = bx1 + 96, by - 96
    s += path(f"M {bx0} {by} L {bx1} {by} Q {bx1+64} {by} {tipx} {tipy}",
              MAIN, 5, "none", None, 1, "round", "round")
    s += T(bx0 + 4, by + 34, "节点板板身（线宽 = 板厚，非实际厚度）", 12, SEC)
    s += line(bx1, by, px + pw - 60, by, MAIN, 1.25, "7 5", 0.85)
    s += T(px + pw - 60, by + 26, "基准面（板未弯曲时端部所在平面）", 13, MAIN, "end")
    s += line(tipx, by, tipx, tipy - 6, AMBER, 1, "3 3", 0.9)
    s += arrow_v(tipx, by, tipy + 6, AMBER, 2.5, 9)
    s += arrow_v(tipx, tipy, by - 6, AMBER, 2.5, 9)
    s += T(tipx + 16, (by + tipy) / 2 + 6, "Δ", 24, AMBER, weight=500, fam=MONO)
    s += T(tipx + 44, (by + tipy) / 2 - 2, "端部最大偏移", 15, AMBER, weight=500)
    s += T(tipx + 44, (by + tipy) / 2 + 22, "0.69 – 0.81 in（朝西）", 13, AMBER)
    s += circle(tipx, tipy, 5.5, AMBER, 1.75, BG)
    s += T(tipx + 12, tipy - 12, "板端", 12, SEC)

    s += arrow_v(px + 150, py + 290, py + 230, SEC, 1.5, 7)
    s += T(px + 150, py + 214, "西（桥外）", 12, SEC, "middle")
    s += arrow_v(px + 150, py + 362, py + 410, SEC, 1.5, 7)
    s += T(px + 150, py + 434, "东（桥心）", 12, SEC, "middle")

    s += T(px + 22, py + ph - 40, "弯曲幅度已放大以便观察：真实偏移量相对于板件尺度很小，不放大则几乎不可见。", 13, MID)
    s += T(px + 22, py + ph - 18, "本图只表达几何关系，不复刻任何第三方照片。", 13, MID)

    rx, rw = X0 + S8 + GAP, S4
    s += panel(rx, 196, rw, 228, "正视（辅助）：测量的是哪条边", "②")
    fx, fy = rx + 60, 262
    s += path(f"M {fx} {fy} L {fx+166} {fy} L {fx+146} {fy+116} L {fx} {fy+116} Z",
              MAIN, 1.5, BG2, None, 1)
    for r in range(3):
        for c in range(3):
            s += circle(fx + 32 + c * 54, fy + 32 + r * 32, 3, MID, 0.9, BG, 0.8)
    s += line(fx + 166, fy, fx + 146, fy + 116, AMBER, 3.5, None, 1)
    s += T(fx + 178, fy + 44, "右侧板边 = 被测量的端部", 10, AMBER)
    s += T(fx + 178, fy + 64, "取该边中部的最大偏移", 10, SEC)
    s += T(fx + 178, fy + 84, "板面正对观察者时形变不可见", 10, MID)
    s += T(rx + 22, 404, "此视图仅用于指明位置；偏移量须在平面视角下测量。", 11, MID)

    s += rect(rx, 444, rw, 292, AMBER, 1, "none", None, 2)
    s += T(rx + 22, 474, "测得偏移范围", 12, SEC, ls=1.2)
    s += T(rx + 22, 532, "0.69 – 0.81", 44, AMBER, weight=500, fam=MONO)
    s += T(rx + 316, 532, "in", 22, AMBER, weight=500, fam=MONO)
    s += line(rx + 22, 556, rx + rw - 22, 556, AMBER, 0.75, "4 3", 0.6)
    rows = [("节点", "U10 East"), ("板件", "西侧 · 内侧板"), ("部位", "板端部 · 最大偏移点"), ("方向", "朝西 towards the west")]
    for i, (k, v) in enumerate(rows):
        yy = 584 + i * 32
        s += T(rx + 22, yy, k, 13, MID)
        s += T(rx + 76, yy, v, 13, MAIN if i < 3 else AMBER, weight=500 if i in (0, 3) else 400)

    s += rect(X0, 744, S8, 84, DIM, 0.75, BG2, None, 2)
    s += T(X0 + 22, 770, "相隔近四年的两次记录", 12, SEC, ls=1.2)
    s += line(X0 + 60, 800, S8 - 20, 800, MID, 1)
    s += circle(X0 + 130, 800, 4.5, AMBER, 0, AMBER)
    s += circle(S8 - 130, 800, 4.5, AMBER, 0, AMBER)
    s += T(X0 + 130, 786, "1999-08", 11, SEC, "middle", 400, MONO)
    s += T(S8 - 130, 786, "2003-06", 11, SEC, "middle", 400, MONO)
    s += T(S8 / 2, 818, "两次记录弯曲量无明显变化（did not change over that 4 year period）", 12, AMBER, "middle", 500)

    s += rect(rx, 744, rw, 84, DIM, 0.75, BG2, None, 2)
    s += T(rx + 22, 770, "时间属性", 12, SEC, ls=1.2)
    s += T(rx + 22, 794, "事故前长期存在的静态几何状态，", 11, SEC)
    s += T(rx + 22, 816, "不是 2007-08-01 的失效事件。", 11, MID)

    s += footer("依据：NTSB #38 Gusset Plate Photograph Measurement Study Report（2008-07-16）正文与 Table 1；0.69–0.81 in 为两种测量方法合并后的范围，方向朝西。",
                "依据公开调查资料重绘", "redraw", active=(0.52, 0.58))
    return s


# =====================================================================
# A05 16 个端部位移分布图（统计版）
# =====================================================================
def a05():
    s = header("位移分布 ｜ DISPLACEMENT DISTRIBUTION",
               "可检出位移，只出现在受压一侧",
               "16 个节点板端部中 7 个可检出位移 · 全部位于受压斜杆与上弦之间")

    lx, ly, lw, lh = X0, 196, S4, 604
    s += panel(lx, ly, lw, lh, "16 个端部的检出结果", "①")
    s += T(lx + 20, ly + 60, "单位格 = 1 个端部；按结果分组排列", 11, MID)

    cats = [("可检出位移", 7, AMBER, "solid"), ("未见可检出位移", 5, MID, "empty"),
            ("无法判定（影像不清）", 2, MID, "half"), ("无照片（未覆盖）", 2, MID, "dash")]
    idx = 0
    cw, ch, gpx = 48, 48, 10
    cells = []
    for name, n, col, kind in cats:
        for _ in range(n):
            r, c = idx // 4, idx % 4
            cells.append((lx + 30 + c * (cw + gpx), ly + 84 + r * (ch + gpx), col, kind))
            idx += 1
    for (x, y, col, kind) in cells:
        if kind == "solid":
            s += rect(x, y, cw, ch, col, 1.5, col, None, 1, 0.85)
        elif kind == "empty":
            s += rect(x, y, cw, ch, col, 1.25, "none", None, 1)
        elif kind == "half":
            s += path(f"M {x} {y+ch} L {x} {y} L {x+cw/2} {y} L {x+cw/2} {y+ch} Z", col, 1, col, None, 0.45)
            s += rect(x, y, cw, ch, col, 1.25, "none")
        else:
            s += rect(x, y, cw, ch, col, 1.25, "none", "4 3")

    s += T(lx + 28, ly + 372, "7", 72, AMBER, weight=500, fam=MONO)
    s += T(lx + 92, ly + 372, "/ 16", 32, SEC, weight=400, fam=MONO)
    s += T(lx + 28, ly + 400, "个端部可检出位移", 13, MAIN)

    for i, (name, n, col, kind) in enumerate(cats):
        yy = ly + 428 + i * 28
        if kind == "solid":
            s += rect(lx + 28, yy - 13, 20, 20, col, 1.25, col, None, 1, 0.85)
        elif kind == "empty":
            s += rect(lx + 28, yy - 13, 20, 20, col, 1.25, "none", None, 1)
        elif kind == "half":
            s += path(f"M {lx+28} {yy+7} L {lx+28} {yy-13} L {lx+38} {yy-13} L {lx+38} {yy+7} Z", col, 1, col, None, 0.45)
            s += rect(lx + 28, yy - 13, 20, 20, col, 1.25, "none")
        else:
            s += rect(lx + 28, yy - 13, 20, 20, col, 1.25, "none", "4 3")
        s += T(lx + 58, yy + 2, name, 12, SEC)
        s += T(lx + lw - 26, yy + 2, str(n), 12, MAIN, "end", 500, MONO)

    s += rect(lx + 20, ly + 548, lw - 40, 42, MID, 0.75, "none", "4 3", 2)
    s += T(lx + 34, ly + 566, "“未检出” ≠ “绝对不存在变形”", 11, MID, weight=500)
    s += T(lx + 34, ly + 582, "报告只记录照片可见范围", 10, MID)

    mx, my, mw = X0 + S4 + GAP, 196, S4
    s += panel(mx, my, mw, lh, "空间规则：只出现在受压一侧", "②")

    cx = mx + mw / 2
    ut = my + 168
    s += rect(mx + 50, ut - 40, mw - 100, 40, MAIN, 1.25, MEMBER)
    s += line(mx + 50, ut - 40, mx + mw - 50, ut - 40, MAIN, 2)
    s += line(mx + 50, ut, mx + mw - 50, ut, MAIN, 2)
    s += T(mx + 56, ut - 46, "上弦", 12, SEC)
    s += poly([(cx - 78, ut), (cx + 78, ut), (cx + 44, ut + 150), (cx - 44, ut + 150)],
              MAIN, 1.5, "#1A222B", None, 1)

    s += line(cx - 24, ut + 144, cx - 168, my + 400, MAIN, 3.5, None, 0.95)
    s += rect(cx - 184, my + 412, 176, 56, MAIN, 0.75, "none", "3 3", 1)
    s += T(cx - 174, my + 434, "受压斜杆 L9/U10", 12, MAIN, weight=500)
    s += T(cx - 174, my + 454, "此处可检出位移", 11, AMBER)

    s += line(cx + 24, ut + 144, cx + 162, my + 400, SEC, 3.5, "8 4", 0.95)
    s += rect(cx + 92, my + 412, 176, 56, SEC, 0.75, "none", "3 3", 1)
    s += T(cx + 102, my + 434, "受拉斜杆 U10/L11", 12, SEC, weight=500)
    s += T(cx + 102, my + 454, "无可检出位移", 11, MID)

    s += T(mx + 30, my + 72, "16 个端部中，所有可检出的位移边缘都位于", 12, MAIN)
    s += T(mx + 30, my + 94, "受压斜杆与上弦之间；受拉斜杆一侧", 12, MAIN)
    s += T(mx + 30, my + 116, "没有任何可检出位移。", 12, MAIN, weight=500)

    s += line(mx + 30, my + 500, mx + 74, my + 500, MAIN, 3)
    s += T(mx + 84, my + 504, "受压侧", 11, SEC)
    s += line(mx + 164, my + 500, mx + 208, my + 500, SEC, 3, "8 4")
    s += T(mx + 218, my + 504, "受拉侧", 11, SEC)
    s += T(mx + 30, my + 530, "线型（实线/虚线）与文字双重区分，不依赖颜色。", 11, MID)
    s += T(mx + 30, my + 560, "统计口径：7 可检出 / 5 未见可检出位移 / 2 无法判定 / 2 无照片 = 16。", 11, MID)

    rx, ry, rw = X0 + 2 * (S4 + GAP), 196, S4
    s += panel(rx, ry, rw, lh, "逐图测量值（Table 1）", "③")
    hy = ry + 78
    cols = [rx + 18, rx + 92, rx + 200, rx + 274, rx + 420]
    for i, h in enumerate(["影像", "节点", "板件", "位移范围 in", "方向"]):
        s += T(cols[i], hy, h, 11, MID, weight=500)
    s += line(rx + 18, hy + 10, rx + rw - 18, hy + 10, MID, 0.75)
    rows = [
        ("MVC-010F", "U10E", "西(内)", "0.69–0.81*", "西"),
        ("DSK9-029S", "U10E", "西(内)", "0.70–0.81*", "西"),
        ("DSK5-02S", "U10W", "东(内)", "0.52–0.64", "西"),
        ("DSK5-03S", "U10W", "东(内)", "0.47–0.57", "西"),
        ("DSK5-04S", "U10W", "东(内)", "0.46–0.55", "西"),
        ("DSK9-02S", "U10'E", "西(内)", "0.49–0.60", "东"),
        ("DSK4-04S", "U10'W", "东(内)", "0.82–0.99", "东"),
    ]
    for i, r in enumerate(rows):
        yy = hy + 38 + i * 32
        if i % 2 == 0:
            s += rect(rx + 14, yy - 19, rw - 28, 28, "none", 0, "#171C23")
        s += T(cols[0], yy, r[0], 11, MAIN, fam=MONO)
        s += T(cols[1], yy, r[1], 12, MAIN if r[1] == "U10E" else SEC, fam=MONO, weight=500)
        s += T(cols[2], yy, r[2], 12, SEC)
        s += T(cols[3], yy, r[3], 11, MAIN, fam=MONO)
        s += T(cols[4], yy, r[4], 12, MAIN, weight=500)

    s += T(rx + 18, hy + 288, "* 两图合并后报告给出 0.69–0.81 in。", 10, MID)
    s += T(rx + 18, hy + 306, "U10' 节点弯曲朝东，与 U10 相反，不可混用。", 10, MID)

    s += rect(rx + 18, hy + 326, rw - 36, 160, MID, 0.75, "none", "4 3", 2)
    s += T(rx + 32, hy + 350, "计数依据", 12, MAIN, weight=500)
    for i, t in enumerate([
        "报告只按检出结果计数，未逐端给出",
        "节点、板件与端部位置的对应关系。",
        "因此无法把 7 个端部逐一落到具体",
        "位置，只能给出统计与空间规则。",
    ]):
        s += T(rx + 32, hy + 374 + i * 21, t, 11, SEC)

    s += footer("依据：NTSB #38 报告正文、Table 1 与端部观察表；#20 建模组报告（受压斜杆受力背景）。统计口径：7 可检出 / 5 未见可检出位移 / 2 无法判定 / 2 无照片。",
                "依据公开调查资料重绘", "redraw", active=(0.44, 0.58))
    return s


# =====================================================================
# A06 照片测量四步图
# =====================================================================
def a06():
    s = header("测量方法 ｜ MEASUREMENT METHOD",
               "照片里的像素，怎么变成英寸？",
               "参考线 → 透视校正 → 比例标定 → 端部最大偏移测量（四步，顺序不可交换）")

    pw = S3
    xs = [X0 + i * (pw + GAP) for i in range(4)]
    py, ph = 252, 470

    steps = [
        ("01", "建立参考线", "假定板未弯曲时，端边应当落在哪里。", "一条直线，作为此后所有测量的零点。"),
        ("02", "透视校正", "照片是斜着拍的，必须先把它“扶正”。", "把斜视影像校正到正投影平面。"),
        ("03", "比例标定", "已知尺寸 → 比例尺 → 像素换算为英寸。", "没有这一步，任何长度都只是像素。"),
        ("04", "端部最大偏移", "垂直于基准面，量端部偏离了多少。", "只测端部最大偏移点，不外推整块板。"),
    ]
    for i, (num, name, d1, d2) in enumerate(steps):
        x = xs[i]
        s += panel(x, py, pw, ph)
        s += T(x + 18, py + 36, num, 20, BLUE, weight=700, fam=MONO)
        s += T(x + 54, py + 36, name, 16, MAIN, weight=500)
        s += T(x + 18, py + 66, d1, 12, SEC)
        s += T(x + 18, py + 85, d2, 12, MID)
        s += line(x + 18, py + 100, x + pw - 18, py + 100, DIM, 0.75)

    # 1 参考线
    x = xs[0]
    bx, by, bw, bh = x + 96, py + 146, 176, 212
    s += path(f"M {bx} {by} L {bx+bw} {by} L {bx+bw} {by+bh} Q {bx+bw/2} {by+bh-22} {bx} {by+bh} Z",
              MAIN, 1.5, BG2)
    s += line(bx - 36, by + bh, bx + bw + 36, by + bh, MAIN, 1.5, "7 5")
    s += T(bx + bw / 2, by + bh + 28, "参考线", 13, MAIN, "middle", 500)
    s += T(bx + bw / 2, by + bh + 46, "＝ 测量的基准", 11, MID, "middle")
    for r in range(4):
        for c in range(4):
            s += circle(bx + 38 + c * 38, by + 42 + r * 40, 3, MID, 0.9, BG, 0.85)

    # 2 透视校正
    x = xs[1]
    gx, gy, gw, gh = x + 76, py + 156, 232, 150
    s += poly([(gx + 24, gy), (gx + gw - 24, gy), (gx + gw, gy + gh), (gx, gy + gh)], MID, 1.2, "none", "5 4")
    for k in range(1, 4):
        t = k / 4
        s += line(gx + 24 + (gw - 48) * t, gy, gx + gw * t, gy + gh, MID, 0.6, None, 0.5)
        s += line(gx + 24 - 24 * t, gy + gh * t, gx + gw - 24 + 24 * t, gy + gh * t, MID, 0.6, None, 0.5)
    for (cx2, cy2) in [(gx + 24, gy), (gx + gw - 24, gy), (gx + gw, gy + gh), (gx, gy + gh)]:
        s += circle(cx2, cy2, 4, BLUE, 1.25, BG)
    s += rect(gx, gy + gh + 24, gw, 62, BLUE, 1.25, "none", None, 1)
    s += T(gx + gw / 2, gy + gh + 62, "正投影", 12, BLUE, "middle", 500)
    s += arrow_v(gx + gw + 18, gy + gh + 4, gy + gh + 20, BLUE, 1.25, 5)
    s += T(x + pw / 2, py + 418, "四角控制点定义平面", 11, MID, "middle")

    # 3 比例标定
    x = xs[2]
    sx, sy = x + 42, py + 204
    s += line(sx, sy, sx + 300, sy, MAIN, 1.5)
    for k in range(13):
        xx = sx + k * (300 / 12)
        hh = 16 if k % 3 == 0 else 9
        s += line(xx, sy, xx, sy - hh, MAIN, 1.25)
    s += T(sx, sy + 22, "0", 11, SEC, "middle", 400, MONO)
    s += T(sx + 300, sy + 22, "已知尺寸", 11, SEC, "middle")
    s += rect(x + 42, py + 252, 300, 92, "none", 0.75, "#171C23", "4 3", 2)
    s += T(x + 56, py + 274, "已知尺寸（比例标定用）", 11, MID)
    s += T(x + 56, py + 302, "板厚 ½ in", 16, MAIN, weight=500)
    s += T(x + 56, py + 324, "照片中板端的窄边宽度即板厚", 10, MID)
    s += T(x + pw / 2, py + ph - 36, "像素 × 比例 = 英寸", 12, AMBER, "middle", 500, MONO)

    # 4 端部最大偏移
    x = xs[3]
    bx, by, bw, bh = x + 96, py + 146, 176, 204
    s += path(f"M {bx} {by} L {bx+bw} {by} L {bx+bw} {by+bh} Q {bx+bw/2} {by+bh-24} {bx} {by+bh} Z",
              MAIN, 1.5, BG2)
    s += line(bx - 30, by + bh, bx + bw + 30, by + bh, MAIN, 1.25, "7 5")
    s += line(bx - 30, by + bh + 18, bx + bw + 30, by + bh + 18, AMBER, 1.25, "3 3", 0.8)
    mx = bx + bw / 2
    s += arrow_v(mx, by + bh - 24, by + bh - 2, AMBER, 2, 6)
    s += arrow_v(mx, by + bh, by + bh - 22, AMBER, 2, 6)
    s += T(mx + 10, by + bh - 26, "Δ", 14, AMBER, weight=500, fam=MONO)
    s += T(x + pw / 2, py + 392, "Δ = 0.69–0.81 in", 14, AMBER, "middle", 500, fam=MONO)
    s += T(x + pw / 2, py + 412, "U10 East · 西侧内侧板 · 端部", 10, SEC, "middle")
    s += T(x + pw / 2, py + 442, "箭头必须垂直于基准面", 11, MAIN, "middle", 500)

    for i in range(3):
        ax = xs[i] + pw + 4
        s += arrow_x(ax, ax + GAP - 10, py - 18, BLUE, 1.5, 6)

    s += rect(X0, 744, CW_CONTENT, 76, DIM, 0.75, "none", None, 2)
    s += T(X0 + 20, 772, "硬规则：测量箭头垂直于基准平面，不沿板边画；任何数字出现时必须同时具备节点、板件方位、测量部位、偏移方向四项。", 14, MAIN)
    s += T(X0 + 20, 798, "本页为方法解释性重绘，不含任何原始第三方照片，也不生成仿制照片。", 14, SEC)

    s += footer("依据：NTSB #38 Gusset Plate Photograph Measurement Study Report；四步顺序对应报告“参考线—透视校准—已知尺寸比例—端部最大偏移”的方法描述。",
                "解释性示意，非现场影像", "concept", active=(0.52, 0.58))
    return s


# =====================================================================
# A07 照片参数进入模型图（修订：实测值 / 设定值分列）
# =====================================================================
def a07():
    s = header("参数传递 ｜ PARAMETER HANDOFF",
               "照片测量与模型设定，不能直接画等号",
               "0.69–0.81 in 属 U10 East 的照片测量；0.5 in 属 U10W 局部模型的初始缺陷设定——两个节点、两种性质")

    ly, lh = 200, 486
    lx, lw = X0, S4                    # 96 .. 656
    mx, mw = lx + lw + GAP, S2         # 680 .. 948
    rx, rw = mx + mw + GAP, S6         # 972 .. 1824

    # ---- 左：照片实测
    s += panel(lx, ly, lw, lh, "U10 East · 照片测量", "①")
    s += T(lx + 20, ly + 62, "事故前影像 · 示意重绘", 11, MID)

    bx0, by, bx1 = lx + 50, ly + 262, lx + 290
    tipx, tipy = bx1 + 62, by - 66
    s += path(f"M {bx0} {by} L {bx1} {by} Q {bx1+40} {by} {tipx} {tipy}",
              AMBER, 4, "none", None, 1, "round", "round")
    s += line(bx1, by, lx + lw - 26, by, MAIN, 1, "6 5", 0.7)
    s += line(tipx, by, tipx, tipy + 4, AMBER, 0.75, "3 3", 0.8)
    s += arrow_v(tipx, by, tipy + 4, AMBER, 2, 7)
    s += T(tipx + 12, (by + tipy) / 2 + 4, "Δ", 15, AMBER, weight=500, fam=MONO)
    s += T(lx + 20, ly + 82, "向上 = 朝西（桥外侧）", 10, MID)
    s += T(bx0, by + 26, "节点板", 11, SEC)
    s += T(lx + lw - 26, by + 22, "基准面", 10, MID, "end")
    s += T(tipx + 10, tipy - 10, "板端", 10, SEC)

    s += rect(lx + 20, ly + 344, lw - 40, 118, AMBER, 0.75, "none", None, 2)
    s += T(lx + 34, ly + 368, "照片实测值", 11, AMBER, weight=500, ls=1.2)
    s += T(lx + 34, ly + 400, "0.69 – 0.81 in · 朝西", 15, AMBER, weight=500, fam=MONO)
    s += T(lx + 34, ly + 422, "U10 East · 西侧（内侧）板", 11, MAIN)
    s += T(lx + 34, ly + 440, "端部最大偏移点", 11, SEC)

    # ---- 中：形态，不是数字
    s += T(mx + mw / 2, ly + 44, "形态 → 设定", 12, BLUE, "middle", 500)
    s += arrow_x(lx + lw + 4, mx - 4, ly + 214, BLUE, 1.6, 7)
    s += arrow_x(mx + mw + 4, rx - 6, ly + 214, BLUE, 1.6, 7)

    cy0 = ly + 262
    s += path(f"M {mx+24} {cy0} L {mx+128} {cy0} Q {mx+166} {cy0} {mx+196} {cy0-54}",
              BLUE, 2.2, "none", None, 0.85, "round", "round")
    s += line(mx + 128, cy0, mx + mw - 20, cy0, BLUE, 0.75, "5 4", 0.45)
    for k in range(3):
        s += circle(mx + 136 + k * 14, cy0 - k * 18, 2, BLUE, 0, BLUE, 0.9)

    s += T(mx + mw / 2, ly + 292, "进入模型的是形态", 11, BLUE, "middle", 500)
    s += T(mx + mw / 2, ly + 330, "形态 ≠ 实测数字", 15, MAIN, "middle", 500)

    s += rect(mx + 14, ly + 360, mw - 28, 100, BLUE, 1, "#141C26", None, 2)
    s += T(mx + 26, ly + 386, "形状、方位 → 取自照片", 10, MAIN)
    s += T(mx + 26, ly + 408, "幅度 → 模型设定", 10, MODEL)
    s += T(mx + 26, ly + 428, "（不是实测值）", 10, MID)

    # ---- 右：模型
    s += panel(rx, ly, rw, lh, "U10W · 有限元模型（缺陷为分析设定）", "②")
    s += T(rx + 22, ly + 62, "局部精细模型嵌入整体模型", 11, MID)

    cx = rx + rw / 2
    s += rect(rx + 50, ly + 84, rw - 100, 32, MODEL, 1.25, BG2)
    for k in range(1, 11):
        xx = rx + 50 + (rw - 100) * k / 11
        s += line(xx, ly + 84, xx, ly + 116, MODEL, 0.5, None, 0.3)
    ut, ub = ly + 116, ly + 246
    s += poly([(cx - 112, ut), (cx + 112, ut), (cx + 70, ub), (cx - 70, ub)], MODEL, 1.25, BG2, None, 0.9)
    for k in range(1, 7):
        s += line(cx - 112 + 224 * k / 7, ut, cx - 70 + 140 * k / 7, ub, MODEL, 0.5, None, 0.4)
    for k in range(1, 5):
        s += line(cx - 112 + 42 * k / 5, ut + (ub - ut) * k / 5,
                  cx + 112 - 42 * k / 5, ut + (ub - ut) * k / 5, MODEL, 0.5, None, 0.4)
    s += line(cx - 56, ub, cx - 140, ub + 82, MODEL, 6, None, 0.85)
    s += line(cx + 56, ub, cx + 140, ub + 82, MODEL, 6, "8 4", 0.85)
    s += T(cx - 140, ub + 104, "受压斜杆 L9/U10W", 11, SEC)
    s += T(cx + 140, ub + 104, "受拉斜杆", 11, SEC, "end")

    s += rect(rx + 22, ly + 386, rw - 44, 84, MODEL, 0.75, "none", None, 2)
    s += T(rx + 40, ly + 410, "模型的初始几何设定", 11, MODEL, weight=500, ls=1)
    s += T(rx + 40, ly + 438, "初始最大面外偏移 0.5 in（#20 §10 的 U10W 局部模型设定）", 12, MAIN)
    s += T(rx + 40, ly + 458, "缺陷方向取自照片；0.5 in 是设定值，不是实测值", 11, SEC)

    # ---- 底部说明
    s += rect(X0, 706, CW_CONTENT, 92, DIM, 0.75, "#11151B", None, 2)
    s += T(X0 + 20, 736, "两个数字属于两个不同的节点，不能互相代入。", 18, MAIN, weight=500)
    s += T(X0 + 20, 764, "0.69–0.81 in 是 U10 East 西侧内侧板的照片测量结果；0.5 in 是 U10W 局部模型设定的初始偏移，不是实测值。", 13, SEC)
    s += T(X0 + 20, 786, "照片提供的是弯曲的形态与方位，模型据此设定缺陷；0.69–0.81 in 从未作为 U10W 的输入值。既有弯曲（事故前）与弯曲失稳（加载中）是两件事，本图只表现至失稳起始。", 13, MID)

    s += footer([
        "依据：NTSB #38（U10 East 测量值 0.69–0.81 in）；#20 Modeling Group Chairman Final Report 08-119，§3.2.1 与 §10 “Effect of Initial Bowing Geometry in the U10W 3D Local Model”。",
        "原文：“The initial maximum out-of-plane deflection was defined to be 0.5 inches in both gusset plates.” —— 该 0.5 in 为模型设定值，不是照片测量结果。",
    ], "基于NTSB建模报告的解释性模型", "model", active=(0.52, 0.58))
    return s


# =====================================================================
# A08 双模型预测方向对照图
# =====================================================================
def a08():
    s = header("方向检验 ｜ DIRECTION TEST",
               "一次排除，一次确认",
               "同一节点、两种初始几何，预测出两个相反方向；残骸只认同其中一个")

    pw = S4
    xs = [X0 + i * (pw + GAP) for i in range(3)]
    py, ph = 200, 480

    cols = [
        ("平板模型", "假定板面无既有弯曲", MAIN, -1, "✕ 与残骸不符", MID, "3 3", "预测：向桥内侧偏移"),
        ("含既有弯曲模型", "按照片所示方向输入弯曲", MAIN, +1, "✓ 与残骸相符", GREEN, None, "预测：向桥外侧偏移"),
        ("残骸观察", "坍塌后实物的实际偏移方向", MAIN, +1, "观察基准", SEC, "3 3", "实测：向桥外侧偏移"),
    ]

    for i, (h1, h2, tcol, dx_sign, badge, bcol, bdash, cap) in enumerate(cols):
        x = xs[i]
        s += panel(x, py, pw, ph)
        cx = x + pw / 2
        s += T(x + 22, py + 38, h1, 20, tcol, weight=500)
        s += T(x + 22, py + 62, h2, 12, SEC)

        s += rect(x + 40, py + 108, pw - 80, 32, MAIN, 1.25, MEMBER)
        s += line(cx, py + 112, cx, py + 136, MID, 0.75, "3 3")
        s += T(x + 46, py + 102, "上弦", 11, SEC)

        dx = dx_sign * 38
        top_y, tip_y = py + 140, py + 250
        s += path(f"M {cx} {top_y} L {cx} {tip_y-70} Q {cx+dx*0.12} {tip_y-26} {cx+dx} {tip_y}",
                  MAIN, 3.5, "none", None, 1, "round", "round")
        s += circle(cx + dx, tip_y, 4.5, MAIN, 1.5, BG)
        s += line(cx + dx, tip_y, cx + dx * 1.45, tip_y + 48, MAIN, 10, None, 0.9)
        s += T(cx + dx * 1.45, tip_y + 72, "L9/U10W 受压斜杆上端", 10, SEC, "middle")
        s += arrow_x(cx + dx + dx_sign * 12, cx + dx + dx_sign * 72, tip_y + 2, MAIN, 2.5, 9)

        ay = py + 350
        s += line(x + 40, ay, x + pw - 40, ay, MID, 0.75)
        s += T(x + 40, ay + 20, "← 桥内侧（东）", 10, SEC)
        s += T(x + pw - 40, ay + 20, "桥外侧（西） →", 10, SEC, "end")

        by = py + 396
        s += rect(x + 22, by, pw - 44, 34, bcol, 1, "#131A1D", bdash, 2)
        s += T(cx, by + 23, badge, 14, bcol, "middle", 500)
        s += T(cx, by + 62, cap, 13, MAIN, "middle", 500)

    s += rect(X0, 700, CW_CONTENT, 78, DIM, 0.75, "#11151B", None, 2)
    s += T(X0 + 20, 728, "两个模型给出相反的方向，只有与照片弯曲一致的那一个，和残骸对上了。", 17, MAIN, weight=500)
    s += T(X0 + 20, 756, "这是模型预测与实物观察的方向比对，不是模型对事故过程的复现。", 13, SEC)

    s += T(X0, 810, "限制：本图只表现失稳起始时的方向判断，不表现失稳之后的过程；失稳点之后的动态行为需动态求解方法才能更准确捕捉。", 12, MID)

    s += footer([
        "依据：NTSB #20 报告 C. SYNOPSIS —— “With the U10W gusset plates bowed in the directions shown in the photographs, the upper end of the L9/U10W diagonal shifts to the outside of the bridge”；",
        "平板情形为 “shifts toward the inside”。本图为模型预测方向与残骸观察方向的比对，非现场过程影像。",
    ], "基于NTSB建模报告的解释性模型", "model", active=(0.52, 0.58))
    return s


# =====================================================================
OUT = os.path.dirname(os.path.abspath(__file__))
FIGS = [
    ("A01_全桥空间定位图", a01),
    ("A02_桁架与U10层级定位图", a02),
    ("A03_U10方位与内外侧关系图", a03),
    ("A04_节点板既有弯曲示意图", a04),
    ("A05_16端部位移分布图", a05),
    ("A06_照片测量四步图", a06),
    ("A07_照片参数进入模型图", a07),
    ("A08_双模型预测方向对照图", a08),
]

for name, fn in FIGS:
    with open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8") as f:
        f.write(wrap(fn()))
    print("SVG", name)
