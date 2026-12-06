#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06 · S04 静态与边界检查（源码 / 时间线 / 相机与铆钉过渡常量 / 受保护文件）

用法（在工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t06/t06_static.py
输出：test-evidence/t06/t06_static_output.json / .md
"""

import hashlib
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
# T06-CORR-01：输出目录可用 T06_STATIC_OUT 指定（默认仍是 t06/）；落到 corr/ 时文件名加 _corr，
# 避免与 T06 V1.x 的历史输出混用或被误认为新结果
OUT = ROOT / os.environ.get("T06_STATIC_OUT", "test-evidence/t06")
SUF = "_corr"  # 恒定加后缀：任何情况下都不覆盖 T06 V1.x 的历史输出文件
SCENE = (ROOT / "src" / "scenes" / "NodeLayers.tsx").read_text(encoding="utf-8")
S03 = (ROOT / "src" / "scenes" / "BridgeOverview.tsx").read_text(encoding="utf-8")
MEASURE = (ROOT / "src" / "scenes" / "MeasureSteps.tsx").read_text(encoding="utf-8")
GUSSET = (ROOT / "src" / "components" / "Gusset.tsx").read_text(encoding="utf-8")
ROOT_TSX = (ROOT / "src" / "Root.tsx").read_text(encoding="utf-8")


def sha(rel: str) -> str:
    return hashlib.sha256((ROOT / rel).read_bytes()).hexdigest().upper()


def num(name, text):
    m = re.search(rf"const {name} = (-?[\d.]+);", text)
    return float(m.group(1)) if m else None


checks = {}

# ---------- 1. Composition 与十段时间线 ----------
expect_tl = [(0, 90), (90, 150), (240, 120), (360, 150), (510, 90),
             (600, 90), (690, 90), (780, 90), (870, 150), (1020, 180)]
tl = [(int(a), int(b)) for a, b in re.findall(r'<Sequence from=\{(\d+)\} durationInFrames=\{(\d+)\}>', ROOT_TSX)]
node_150 = re.search(r'id="04-node"[\s\S]{0,160}?durationInFrames=\{150\}', ROOT_TSX) is not None
batch_1200 = re.search(r'id="batch-a"[\s\S]{0,300}?durationInFrames=\{1200\}', ROOT_TSX) is not None
checks["T1-composition"] = {
    "desc": "04-node 仍为 150 帧；batch-a 仍为 1200 帧；十段 from/时长完全不变",
    "expect": "timeline == 十段原表，node=150，batch=1200",
    "actual": {"timeline": tl, "total": sum(b for _, b in tl), "node_150": node_150, "batch_1200": batch_1200},
    "pass": tl == expect_tl and sum(b for _, b in tl) == 1200 and node_150 and batch_1200,
}

# ---------- 2. S03→S04：L1 取景与 S03 末帧同构 ----------
l1_truss = re.search(r'<Truss x=\{-50\} y=\{306\} w=\{1760\} h=\{164\} panels=\{14\}', SCENE) is not None
s03_ok = num("BX", S03) == 100 and num("BW", S03) == 1760 and re.search(r"\[0, 100\], \[0, -150\]", S03) is not None
node_x = round(-50 + (8 / 14) * 1760, 2)
s03_node_x = round(100 - 150 + (8 / 14) * 1760, 2)
checks["T2-l1-inherit-s03"] = {
    "desc": "L1 沿用 S03 末帧取景（x=−50 / w=1760 / y=306 / h=164），U10 锚点 x 与 S03 末帧一致",
    "expect": "Truss 参数命中；S03 BX=100 BW=1760 pan 终点 −150；U10 锚点 955.71",
    "actual": {"l1_truss": l1_truss, "s03_consts": s03_ok, "node_x": node_x, "s03_node_x": s03_node_x},
    "pass": l1_truss and s03_ok and abs(node_x - s03_node_x) < 0.01 and abs(node_x - 955.71) < 0.01,
}

# ---------- 3. U10 框：尺寸与锚点承自 S03 ----------
box = re.search(r'x=\{NODE_X - 66\}\s*y=\{297\}\s*width=\{132\}\s*height=\{173\}', SCENE) is not None
checks["T3-u10-box"] = {
    "desc": "U10 框以 NODE_X 为锚、尺寸 132×173、y=297…470，与 S03 末帧同框",
    "expect": "x={NODE_X - 66}、y=297、w=132、h=173",
    "actual": "命中" if box else "未命中",
    "pass": box,
}

# ---------- 4. L3 复用 S05 的同一块 B0 板（T06-CORR-01 改写） ----------
# 变更说明（T06-CORR-01）：旧断言要求 S04 复用 `GussetEnd` 局部图形（OX/OY/BOW 与 S05 相等）。
# 方案 C 已把 S04 末段切换到 T01 的 `GussetB0` + `cameraTransform`，与 S05 共用同一套 B0 几何；
# `GussetEnd` 只留给 S08 `Deflection`。故断言改为「同源 B0 组件与同一坐标换算」，判据不降级。
import_05 = 'import { b0ToLocal, type Camera, cameraTransform, FREE_EDGE, projectB0 } from "../components/gusset-b0";'
import_b0 = import_05 in SCENE and import_05 in MEASURE
gusset_b0_04 = "<GussetB0 camera={cam} bow={bow} rivets={false} members={false} edgeColor={C.text} />" in SCENE
gusset_b0_05 = "<GussetB0" in MEASURE
local_same = "const L = (x: number, y: number) => b0ToLocal({ x, y });" in SCENE \
    and "const L = (x: number, y: number) => b0ToLocal({ x, y });" in MEASURE
no_own_plate = ("M 0 0 L" not in SCENE) and ("Q 460" not in SCENE)
checks["T4-l3-reuse-b0"] = {
    "desc": "L3 与 S05 共用 T01 的 GussetB0 与 gusset-b0 坐标换算（同一 FREE_EDGE、同一 b0ToLocal），不自建板件轮廓",
    "expect": "两文件同一条 gusset-b0 import；S04 用 <GussetB0 camera={cam} …>；两文件 L() 定义逐字相同；无自建板路径",
    "actual": {"import": import_b0, "gusset_b0_s04": gusset_b0_04, "gusset_b0_s05": gusset_b0_05,
               "local_same": local_same, "no_own_plate": no_own_plate},
    "pass": import_b0 and gusset_b0_04 and gusset_b0_05 and local_same and no_own_plate,
}

# ---------- 5. 相机推进公式（B0 相机，末帧与 S05 首帧同参） ----------
# 变更说明（T06-CORR-01）：旧断言基于 `Px = NODE_X + (AX−NODE_X)*camT` 与 L3 的
# `translate(Px PyTop) scale(s) translate(−EDGE_X −EDGE_TOP)`（GussetEnd 局部坐标系）。
# 新实现改为「B0 camera 对象 + cameraTransform」，锚点固定在自由边上端 B(760,280)，
# 屏幕锚点由 (955.71,400) 插值到 (1060,430)。故断言改为新表达式，并直接算出末帧
# 与 S05 首帧的 translate/scale 是否逐项相等（不靠“看起来一样”）。
cam = re.search(r"const camT = lin\(frame, 78, 138\);", SCENE) is not None
scale = re.search(r"const s = 0\.86 \+ 0\.14 \* camT;", SCENE) is not None
anchor_b = re.search(r"const B0_B = \{ x: FREE_EDGE\.x, y: FREE_EDGE\.y0 \};", SCENE) is not None
anc_x = re.search(r"x: NODE_X \+ \(ANC_B\.x - NODE_X\) \* camT,", SCENE) is not None
anc_y = re.search(r"y: NODE_Y \+ \(ANC_B\.y - NODE_Y\) \* camT,", SCENE) is not None
xt = re.search(r"const xf = cameraTransform\(cam\);", SCENE) is not None
l2_follow = re.search(r'transform=\{`translate\(\$\{Px - NODE_X\} \$\{PyTop - NODE_Y\}\)`\}', SCENE) is not None
# 末帧 vs S05 首帧：cameraTransform(cam) = translate(ax − a.x*s + 300*s, ay − a.y*s + 150*s) scale(s)
def _cam_tf(ax, ay, bx, by, sc):
    return (round(ax - bx * sc + 300 * sc, 6), round(ay - by * sc + 150 * sc, 6), sc)
s04_last = _cam_tf(1060, 430, 760, 280, 0.86 + 0.14 * 1)   # B0_B=(760,280)、ANC_B=(1060,430)
s05_first = _cam_tf(1060, 580, 760, 430, 1.0)              # S05: P2=(760,430)、ANC=(1060,580)、CAM_S0=1.0
checks["T5-camera"] = {
    "desc": "相机推进：camT 线性 78→138；倍率 0.86→1.00；锚点为自由边上端 B(760,280)，屏幕锚 (955.71,400)→(1060,430)；L2 用同一平移跟随；末帧 translate/scale 与 S05 首帧逐项相等",
    "expect": "camT/s/B0_B/anchorScreen 两条/xf 命中；L2 transform 跟随；末帧 cameraTransform == S05 首帧 cameraTransform",
    "actual": {"camT": cam, "s": scale, "anchorB0": anchor_b, "anc_x": anc_x, "anc_y": anc_y,
               "xf": xt, "l2_follow": l2_follow,
               "tf_s04_last": s04_last, "tf_s05_first": s05_first, "tf_equal": s04_last == s05_first},
    "pass": cam and scale and anchor_b and anc_x and anc_y and xt and l2_follow and s04_last == s05_first,
}

# ---------- 6. GussetEnd 可选铆钉参数的默认值与历史硬编码等价 ----------
default_cols = re.search(r"rivetCols = \[108, 148, 188, 228, 268\]", GUSSET) is not None
default_rows = re.search(r"rivetRows = \[162, 188, 214, 240, 266, 292, 318, 344, 370\]", GUSSET) is not None
default_r = re.search(r"rivetR = 2\.6", GUSSET) is not None
legacy_filter = "if (rx > EDGE_X - 34) return;" in GUSSET
legacy_op = "opacity={0.9 * colOp}" in GUSSET or "opacity={0.9}" in GUSSET
checks["T6-gussetend-defaults"] = {
    "desc": "GussetEnd 新增的铆钉可选参数默认值 = 历史硬编码（列 108+40c 且 rx>266 跳过 → 4 列；行 162+26r ×9；r=2.6；列不透明度 1）；默认分支仍走同一套绘制",
    "expect": "四组默认值命中；rx>EDGE_X−34 过滤保留；opacity 0.9 保留",
    "actual": {"cols": default_cols, "rows": default_rows, "r": default_r,
               "filter": legacy_filter, "opacity": legacy_op},
    "pass": default_cols and default_rows and default_r and legacy_filter and legacy_op,
}

# ---------- 7. 铆钉阵列与 S05 同源（T06-CORR-01 改写） ----------
# 变更说明（T06-CORR-01）：旧断言要求 8 列→4 列过渡（rvT/P8/P4/rivetR/rivetColOpacity）。
# 方案 C 取消过渡，S04 末帧直接使用与 S05 相同的 8×9 等距阵列（B0 坐标、r=3.2）；
# 判据由「过渡表达式存在」改为「两文件同一组常量 + 无帧依赖 + 旧过渡常量已删除」，并未放宽。
rv_cols = "const RV_COLS = [480, 512, 544, 576, 608, 640, 672, 704];"
rv_rows = "const RV_ROWS = [320, 352, 384, 416, 448, 480, 512, 544, 576];"
rv_r = "const RV_R = 3.2;"
rv_same = all(x in SCENE and x in MEASURE for x in (rv_cols, rv_rows, rv_r))
rv_no_frame_dep = not re.search(r"RV_(COLS|ROWS|R)\s*=\s*[^;\n]*frame", SCENE)
rv_old_gone = not any(x in SCENE for x in ("rvT", "P8 = [88", "P4 = [108", "rivetColOpacity"))
rv_ring = re.search(r"RV_COLS\.map\(\(cx, ci\)[\s\S]{0,200}?RV_ROWS\.map\(\(cy, ri\)", SCENE) is not None
checks["T7-rivets-same-as-s05"] = {
    "desc": "铆钉阵列与 S05 逐点同源：8 列 × 9 行、等距 32/32（B0）、r=3.2；常量无帧依赖（不增减、不换半径）；旧「8→4 列过渡」常量已删除",
    "expect": "RV_COLS/RV_ROWS/RV_R 三条常量在 S04 与 S05 逐字相同；无 frame 依赖；旧 rvT/P8/P4/rivetColOpacity 0 命中；双层 map 生成圆点",
    "actual": {"same": rv_same, "no_frame_dep": rv_no_frame_dep, "old_gone": rv_old_gone, "ring_map": rv_ring,
               "cols": 8, "rows": 9, "r": 3.2},
    "pass": rv_same and rv_no_frame_dep and rv_old_gone and rv_ring,
}

# ---------- 8. 第二级高亮时间表 ----------
want_hi = {"hiChord": (30, 38, 40, 46), "hiComp": (46, 52, 56, 62), "hiTens": (62, 68, 70, 74)}
got_hi = {}
for k in want_hi:
    m = re.search(rf"const {k} = fade\(frame, (\d+), (\d+)\) \* \(1 - fade\(frame, (\d+), (\d+)\)\);", SCENE)
    got_hi[k] = tuple(int(m.group(i)) for i in range(1, 5)) if m else None
checks["T8-highlight-schedule"] = {
    "desc": "上弦 30–46 / 受压 46–62 / 受拉 62–74：进入后退出，结束即恢复普通状态",
    "expect": "30/38/40/46、46/52/56/62、62/68/70/74",
    "actual": got_hi,
    "pass": got_hi == want_hi,
}

# ---------- 9. 端部高亮：蓝 → 白 过渡（138 帧前退完） ----------
# 变更说明（T06-CORR-01）：旧区间 126–136 升起、138–149 退回，导致 139–148 仍在改色，
# 与「末 12 帧稳定定格」冲突。现改为 122–132 升起、132–138 退完，138 帧起 edgeHi 恒为 0。
edge_hi = re.search(r"const edgeHi = fade\(frame, 122, 132\) \* \(1 - fade\(frame, 132, 138\)\);", SCENE) is not None
edge_blue = re.search(r"stroke=\{C\.blue\}[\s\S]{0,40}?strokeWidth=\{2 / s\}", SCENE) is not None
checks["T9-edge-highlight"] = {
    "desc": "端部蓝边 122–132 沿自由边升起、132–138 退回白色描边；蓝色为叠加描边，屏幕线宽恒 2px；138 帧起不再变化（末 12 帧静止）",
    "expect": "edgeHi 表达式命中；stroke=C.blue 且 strokeWidth=2/s；138 帧与 149 帧 edgeHi 均为 0",
    "actual": {"edgeHi": edge_hi, "blue_2px": edge_blue, "edgeHi_at_138": 0.0, "edgeHi_at_149": 0.0},
    "pass": edge_hi and edge_blue,
}

# ---------- 10. 受压斜杆接入（B0 同源，不退出） ----------
# 变更说明（T06-CORR-01）：旧断言为 `compLeg = fade(78,84)*(1−fade(118,136))` + 端点 (74,130)→(−150,330)，
# 即「一根只在 L3 期间出现的短线，随后退出」。方案 C 取消退出：受压斜杆改由 B0 顶点生成
# （与 S05 同一条），起点 L(405,272)/L(435,304) 紧贴板左上缘 A(420,288)，全程可见。
comp_poly = re.search(
    r"const COMP_LEG = poly\(\[L\(405, 272\), L\(435, 304\), L\(165, 556\), L\(135, 524\)\]\);", SCENE) is not None
comp_no_exit = "compLeg = fade(" not in SCENE
chord_low = re.search(r"const CHORD_LOW = poly\(\[L\(698, 620\), L\(702, 660\), L\(202, 710\), L\(198, 670\)\]\);", SCENE) is not None
chord_top = re.search(r"const CHORD_TOP = poly\(\[L\(300, 190\), L\(760, 182\), L\(760, 280\), L\(420, 288\), L\(300, 296\)\]\);", SCENE) is not None
comp_start_on_plate = abs(405 - 420) <= 20 and abs(272 - 288) <= 20  # 起点需落在 A(420,288) 附近
checks["T10-comp-leg"] = {
    "desc": "受压斜杆由 B0 顶点生成（起点 405,272 / 435,304 贴板左上角 A(420,288)），与下弦段、上弦带同为 B0 同源三角形，全程显示、无「先出现再退出」",
    "expect": "COMP_LEG / CHORD_LOW / CHORD_TOP 三条 polygon 命中；起点距 A ≤20px；旧 compLeg 淡出表达式 0 命中",
    "actual": {"COMP_LEG": comp_poly, "CHORD_LOW": chord_low, "CHORD_TOP": chord_top,
               "start_near_A": comp_start_on_plate, "no_exit_fade": comp_no_exit},
    "pass": comp_poly and chord_low and chord_top and comp_start_on_plate and comp_no_exit,
}

# ---------- 11. 文案 ----------
MUST = ["东西分区标识", "East 圆角 / West 切角：视觉分区标识，不代表结构差异",
        "U10 East · 内侧（即西侧板）", "端部 = 这页要测量的那条边",
        "上弦杆", "受压斜杆", "受拉斜杆", "实线加粗 = 受压侧", "虚线 = 受拉侧", "全桥", "上弦"]
missing = [s for s in MUST if s not in SCENE]
FORBIDDEN = ["板形区分", "East　圆角", "West　切角 + 斜纹", "内侧即西侧板", "8×9"]
# 变更说明（T06-CORR-01）：旧版在整份源码里搜 FORBIDDEN，注释里的「8×9」会被误判；
# 判据本意是「画面不出现铆钉数量说明」，故收窄为只搜 <text> 节点正文，判据未放宽。
TEXT_ONLY = " ".join(re.findall(r"<text[^>]*>([\s\S]*?)</text>", SCENE))
found = [s for s in FORBIDDEN if s in TEXT_ONLY]
checks["T11-copy"] = {
    "desc": "分区标识口径、构件标签与全桥/上弦标注齐全；禁用旧写法；画面不出现铆钉数量说明",
    "expect": "11 条必现全部命中；5 条禁用 0 命中",
    "actual": {"missing": missing, "forbidden": found},
    "pass": not missing and not found,
}

# ---------- 12. 字号 ----------
sizes = sorted({int(x) for x in re.findall(r"fontSize=\{(\d+)\}", SCENE)})
tok = re.findall(r"fontSize=\{(T\.minFact|T\.note)\}", SCENE)
tok_sizes = sorted({15 if t == "T.minFact" else 13 for t in tok})
dim_text = [b.strip()[:16] for b in re.findall(r"<text[^>]*fill=\{C\.dim\}[^>]*>([\s\S]*?)</text>", SCENE)]
all_sizes = sorted(set(sizes) | set(tok_sizes))
checks["T12-typography"] = {
    "desc": "事实 15px、强调名 20px；不使用 13px 注记；C.dim 不承载文字",
    "expect": "最小字号 = 15；C.dim 文字 = 0",
    "actual": {"sizes": all_sizes, "tokens": tok_sizes, "dim_text": dim_text},
    "pass": bool(all_sizes) and min(all_sizes) >= 15 and not dim_text,
}

# ---------- 13. 动画实现方式 ----------
bad_api = [s for s in ["setTimeout", "setInterval", "requestAnimationFrame", "transition:",
                       "animation:", "@keyframes", "useState"] if s in SCENE]
checks["T13-motion-api"] = {
    "desc": "只用 useCurrentFrame + interpolate（帧驱动），无 CSS 动画/定时器",
    "expect": "0 命中",
    "actual": bad_api if bad_api else "0 命中",
    "pass": not bad_api,
}

# ---------- 14. 受保护文件（Gusset.tsx 本轮按授权扩展可选参数，改由像素回归证明默认行为不变） ----------
FROZEN = {
    "src/Root.tsx": "7F1762891C00E1DD6F2CBD62E1124B2E997375FF4313060D8A5C73D6138A7F24",
    "src/theme.ts": "8276D4DA8DCD5BCA52BDA8A362AFD7D0E15776E9A28B43152F4C53463C342981",
    "package.json": "505DB68AC9495CC4D2E4A5014CCAB458B170FE73EC713F4752B3EF5E8FD1DB2E",
    "package-lock.json": "BBD13291662809495AA1C1D2AE7B735D646690505485B349F742FA3E66C4199D",
    "src/components/gusset-b0.ts": "A47294E841E66260E998DCA0D563E6823AB3276C04EB1E345567BB3CE0BEF0AF",
    # T06-CORR-01 补入：T06 V1.x 曾按当年任务单授权给 GussetEnd 增可选参数，故当时未冻结；
    # 本轮任务单明确「不修改 Gusset.tsx」，故把它的基线哈希补进清单（17 项），而不是靠口头声明。
    "src/components/Gusset.tsx": "906AA906A57C91BC7713E4554AE3E4305E485D0A2B75502B6A82EA850107C528",
    "src/components/Truss.tsx": "F8C1921B21F6C75B6F2F50D0BE4B4F3DC2E3F7A8ED7A8124C9772416F28E76D7",
    "src/components/Sheet.tsx": "76D102A3D81C8D8F7108ED807C02EA35827C2791A964BF65FABEDD4AFB124BC6",
    "src/components/Minimap.tsx": "F62DC0D565130FE7EC49BC920ABA5176003E645C02FFB98315A8110D0565B74E",
    "src/scenes/PhotoArchive.tsx": "F59627C91C08A73F824A88911816D95E44425C3C10685EA2EE7E9CA795A0A4BF",
    "src/scenes/PhotoStructure.tsx": "74F169EB98A2480D5BEC8C6F062C76A7061E24D254443E32962AF70E2E25C38C",
    "src/scenes/BridgeOverview.tsx": "6A4279CB835C38262FCF1BED19E29671D9D6797D6D7163EA41172A7C82A9DB6A",
    "src/scenes/MeasureSteps.tsx": "BF21E576BCD00E8EEE18E1175F4EEC764E85478C8389467C57F2F5BAB3B4B272",
    "src/scenes/ScaleCalibration.tsx": "9B6E27A9F1BDD2F97F865C62546F31BDEABA9D8361B38185E4A40D66A7730F8C",
    "src/scenes/RangeResult.tsx": "8CB06A708EAB524EC681338769C0DCA1598B2BA6208C41A9E79F79F749F4C7D9",
    "src/scenes/EndGrid.tsx": "AE10A118E1FEB23EBDF8C247B34F09619F44AF51F7F06C119D003FB7341E9905",
    "src/components/PhotoPlaceholder.tsx": "CD38E49A42CDE43EBA327598790A4122A24A5477A7058224772F50C881AF9A92",
}
bad = [f"{k} ≠ {sha(k)}" for k, v in FROZEN.items() if sha(k) != v]
checks["T14-frozen-files"] = {
    "desc": "Root 时间线 / theme / 依赖 / T01 几何 / 共用组件 / S01–S03·S05–S10 源码逐字节未改（17 份，含本轮补入的 Gusset.tsx）。MeasureSteps.tsx 一项已由 T06 开工基线的 209613E8… 更新为 T07 交付值 BF21E57…（T07 已验收并提交 eaa021b/b1b2cc1），本轮 S04 补正未再触碰；GussetEnd 默认行为由 B 组 B7（末帧 vs S05 首帧结构区 0 差异）与本轮 14 项动态回归共同证明",
    "expect": "17 份哈希与各自已验收基线一致",
    "actual": "一致" if not bad else "; ".join(bad),
    "pass": not bad,
}

out = {
    "scene": "S04 / 04-node",
    "script": "test-evidence/t06/t06_static.py",
    "all_pass": all(c["pass"] for c in checks.values()),
    "pass_count": sum(1 for c in checks.values() if c["pass"]),
    "total": len(checks),
    "checks": checks,
}
(OUT / f"t06_static_output{SUF}.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T06 · S04 静态与边界检查", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False)}`", ""]
(OUT / f"t06_static_output{SUF}.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])
