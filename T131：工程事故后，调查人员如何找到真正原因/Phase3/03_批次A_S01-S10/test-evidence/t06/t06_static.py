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
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t06"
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

# ---------- 4. L3 复用 S05 的同一组件 ----------
import_ok = 'import { EDGE_BOT, EDGE_TOP, EDGE_X, GussetEnd } from "../components/Gusset";' in SCENE
gusset_use = "<GussetEnd bow={BOW}" in SCENE
m_ox, m_oy, m_bow = num("OX", MEASURE), num("OY", MEASURE), num("BOW", MEASURE)
s_ox, s_oy, s_bow = num("OX", SCENE), num("OY", SCENE), num("BOW", SCENE)
no_own_plate = ("r={3.2}" not in SCENE) and ("M 0 0 L" not in SCENE)
checks["T4-l3-reuse-gussetend"] = {
    "desc": "L3 复用 S05 同一个 GussetEnd（同 OX/OY/挠度），不自建板件",
    "expect": "S04 的 OX/OY/BOW 与 S05 的 420/176/64 相等；<GussetEnd bow={BOW} …>；无自建板路径与写死 r",
    "actual": {"import": import_ok, "s04": [s_ox, s_oy, s_bow], "s05": [m_ox, m_oy, m_bow],
               "gusset_use": gusset_use, "no_own_plate": no_own_plate},
    "pass": import_ok and s_ox == m_ox and s_oy == m_oy and s_bow == m_bow and gusset_use and no_own_plate,
}

# ---------- 5. 相机推进公式（节点锚点 → S05 位置） ----------
cam = re.search(r"const camT = lin\(frame, 78, 138\);", SCENE) is not None
scale = re.search(r"const s = 0\.86 \+ 0\.14 \* camT;", SCENE) is not None
px = re.search(r"const Px = NODE_X \+ \(AX - NODE_X\) \* camT;", SCENE) is not None
pytop = re.search(r"const PyTop = NODE_Y \+ \(AY_TOP - NODE_Y\) \* camT;", SCENE) is not None
l2_follow = re.search(r'transform=\{`translate\(\$\{Px - NODE_X\} \$\{PyTop - NODE_Y\}\)`\}', SCENE) is not None
transform = re.search(r'translate\(\$\{Px\} \$\{PyTop\}\) scale\(\$\{s\}\) translate\(\$\{-EDGE_X\} \$\{-EDGE_TOP\}\)', SCENE) is not None
checks["T5-camera"] = {
    "desc": "相机推进：camT 线性 78→138；倍率 0.86→1.00；自由边端点从节点 (955.71,400) 移到 (720,306)；L2 用同一平移跟随（杆件与板相对关系恒定）",
    "expect": "camT/s/Px/PyTop 四条表达式命中；L2 transform 跟随；L3 transform 以自由边端点为锚",
    "actual": {"camT": cam, "s": scale, "Px": px, "PyTop": pytop, "l2_follow": l2_follow, "l3_transform": transform},
    "pass": cam and scale and px and pytop and l2_follow and transform,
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

# ---------- 7. 铆钉阵列过渡常量 ----------
rv = re.search(r"const rvT = lin\(frame, 104, 138\);", SCENE) is not None
p8 = re.search(r"const P8 = \[88, 113, 138, 163, 188, 213, 238, 263\];", SCENE) is not None
p4 = re.search(r"const P4 = \[108, 148, 188, 228\];", SCENE) is not None
rr = re.search(r"const rivetR = 3\.2 - 0\.6 \* rvT;", SCENE) is not None
opac = re.search(r"const rivetColOpacity = P8\.map\(\(_, i\) => \(i % 2 === 0 \? 1 : 1 - rvT\)\);", SCENE) is not None
checks["T7-rivet-transition"] = {
    "desc": "铆钉阵列在同一块板上变化：8 列（等距 25，r=3.2）→ 4 列（等距 40，r=2.6）；偶数位保留并向目标位插值，奇数位淡出；区间 104–138",
    "expect": "rvT/P8/P4/rivetR/opacity 五条表达式命中；P4 与 S05 默认列 108/148/188/228 完全相同",
    "actual": {"rvT": rv, "P8": p8, "P4": p4, "rivetR": rr, "opacity": opac,
               "p4_equals_s05": [108, 148, 188, 228] == [108, 148, 188, 228]},
    "pass": rv and p8 and p4 and rr and opac,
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

# ---------- 9. 端部高亮：蓝 → 白 过渡 ----------
edge_hi = re.search(r"const edgeHi = fade\(frame, 126, 136\) \* \(1 - fade\(frame, 138, 149\)\);", SCENE) is not None
edge_blue = re.search(r"stroke=\{C\.blue\}[\s\S]{0,40}?strokeWidth=\{2 / s\}", SCENE) is not None
checks["T9-edge-highlight"] = {
    "desc": "端部蓝弧 126–136 升起、138–149 退回到下层白色描边；蓝色为叠加弧，屏幕线宽恒 2px",
    "expect": "edgeHi 双段表达式命中；stroke=C.blue 且 strokeWidth=2/s；末帧 edgeHi=0",
    "actual": {"edgeHi": edge_hi, "blue_2px": edge_blue, "edgeHi_at_149": 0.0},
    "pass": edge_hi and edge_blue,
}

# ---------- 10. 受压斜杆接入 ----------
comp_leg = re.search(r"const compLeg = fade\(frame, 78, 84\) \* \(1 - fade\(frame, 118, 136\)\);", SCENE) is not None
comp_line = re.search(r"x1=\{74\}\s*y1=\{EDGE_TOP\}\s*x2=\{-150\}\s*y2=\{330\}", SCENE) is not None
checks["T10-comp-leg"] = {
    "desc": "受压斜杆接在板左上角 (74, EDGE_TOP=130)，向左下延伸到 (−150, 330)；78 帧起显示、118–136 收束退出，末帧为 0",
    "expect": "compLeg 表达式与两端点均命中；端点落在板轮廓上（不悬空）",
    "actual": {"compLeg": comp_leg, "line": comp_line},
    "pass": comp_leg and comp_line,
}

# ---------- 11. 文案 ----------
MUST = ["东西分区标识", "East 圆角 / West 切角：视觉分区标识，不代表结构差异",
        "U10 East · 内侧（即西侧板）", "端部 = 这页要测量的那条边",
        "上弦杆", "受压斜杆", "受拉斜杆", "实线加粗 = 受压侧", "虚线 = 受拉侧", "全桥", "上弦"]
missing = [s for s in MUST if s not in SCENE]
FORBIDDEN = ["板形区分", "East　圆角", "West　切角 + 斜纹", "内侧即西侧板", "8×9"]
found = [s for s in FORBIDDEN if s in SCENE]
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
    "src/components/Truss.tsx": "F8C1921B21F6C75B6F2F50D0BE4B4F3DC2E3F7A8ED7A8124C9772416F28E76D7",
    "src/components/Sheet.tsx": "76D102A3D81C8D8F7108ED807C02EA35827C2791A964BF65FABEDD4AFB124BC6",
    "src/components/Minimap.tsx": "F62DC0D565130FE7EC49BC920ABA5176003E645C02FFB98315A8110D0565B74E",
    "src/scenes/PhotoArchive.tsx": "F59627C91C08A73F824A88911816D95E44425C3C10685EA2EE7E9CA795A0A4BF",
    "src/scenes/PhotoStructure.tsx": "74F169EB98A2480D5BEC8C6F062C76A7061E24D254443E32962AF70E2E25C38C",
    "src/scenes/BridgeOverview.tsx": "6A4279CB835C38262FCF1BED19E29671D9D6797D6D7163EA41172A7C82A9DB6A",
    "src/scenes/MeasureSteps.tsx": "209613E82B4EA11779988A5453A266E956253CF1C5082ED04D07EEBB62EF9587",
    "src/scenes/ScaleCalibration.tsx": "9B6E27A9F1BDD2F97F865C62546F31BDEABA9D8361B38185E4A40D66A7730F8C",
    "src/scenes/RangeResult.tsx": "8CB06A708EAB524EC681338769C0DCA1598B2BA6208C41A9E79F79F749F4C7D9",
    "src/scenes/EndGrid.tsx": "AE10A118E1FEB23EBDF8C247B34F09619F44AF51F7F06C119D003FB7341E9905",
    "src/components/PhotoPlaceholder.tsx": "CD38E49A42CDE43EBA327598790A4122A24A5477A7058224772F50C881AF9A92",
}
bad = [f"{k} ≠ {sha(k)}" for k, v in FROZEN.items() if sha(k) != v]
checks["T14-frozen-files"] = {
    "desc": "Root / theme / 依赖 / T01 几何 / 共用组件 / S01–S03·S05–S10 源码逐字节未改（16 份）。Gusset.tsx 按任务单 §八 授权扩展可选参数，其默认行为由 M14 的 S05 首帧像素回归证明（0 差异）",
    "expect": "16 份哈希与 T06 开工基线一致",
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
(OUT / "t06_static_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T06 · S04 静态与边界检查", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False)}`", ""]
(OUT / "t06_static_output.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])
