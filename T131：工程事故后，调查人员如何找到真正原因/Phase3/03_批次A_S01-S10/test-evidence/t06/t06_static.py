#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06 · S04 静态与边界检查（源码 / 时间线 / 交接常量 / 受保护文件）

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
ROOT_TSX = (ROOT / "src" / "Root.tsx").read_text(encoding="utf-8")


def sha(rel: str) -> str:
    p = ROOT / rel
    return hashlib.sha256(p.read_bytes()).hexdigest().upper()


def num(name, text=None):
    m = re.search(rf"const {name} = (-?[\d.]+);", text if text is not None else SCENE)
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

# ---------- 2. S03→S04：全桥层取景与 S03 末帧同构 ----------
l1_truss = re.search(r'<Truss x=\{-50\} y=\{306\} w=\{1760\} h=\{164\} panels=\{14\}', SCENE) is not None
s03_bx = num("BX", S03) == 100
s03_bw = num("BW", S03) == 1760
s03_pan = re.search(r"\[0, 100\], \[0, -150\]", S03) is not None
u10_x = -50 + (8 / 14) * 1760
s03_u10_x = 100 - 150 + (8 / 14) * 1760  # = S03 末帧 U10 中心（t05 实测 955.7）
checks["T2-l1-inherit-s03"] = {
    "desc": "L1 全桥沿用 S03 末帧取景（pan 后 x=−50 / w=1760 / y=306 / h=164），U10 框屏幕 x 与 S03 末帧一致",
    "expect": "Truss 参数命中；S03 BX=100 BW=1760 pan 终点 −150；两侧 U10 中心 x 相同（955.71）",
    "actual": {"l1_truss": l1_truss, "s03_BX100": s03_bx, "s03_BW1760": s03_bw,
               "s03_pan_end_150": s03_pan, "l1_u10_center_x": round(u10_x, 2),
               "s03_u10_center_x": round(s03_u10_x, 2)},
    "pass": l1_truss and s03_bx and s03_bw and s03_pan and abs(u10_x - s03_u10_x) < 0.5,
}

# ---------- 3. U10 框尺寸承自 S03（132×173，y=297） ----------
box = re.search(r'x=\{-50 \+ \(8 / 14\) \* 1760 - 66\}[\s\S]{0,80}?y=\{297\}[\s\S]{0,40}?width=\{132\}[\s\S]{0,40}?height=\{173\}', SCENE)
checks["T3-u10-box"] = {
    "desc": "U10 框尺寸与竖向位置承自 S03 末帧（132×173，y=297…470）",
    "expect": "x 由第 8 榀推出并左移 66；y=297；w=132；h=173",
    "actual": "命中" if box else "未命中",
    "pass": bool(box),
}

# ---------- 4. S04→S05：节点板复用同一组件与同一放置 ----------
import_ok = 'import { EDGE_BOT, EDGE_TOP, EDGE_X, GussetEnd } from "../components/Gusset";' in SCENE
ox, oy, bow = num("OX"), num("OY"), num("BOW")
m_ox, m_oy, m_bow = num("OX", MEASURE), num("OY", MEASURE), num("BOW", MEASURE)
gusset_use = "<GussetEnd bow={BOW} />" in SCENE
same_transform = "translate(${AX} ${MIDY}) scale(${s}) translate(${-EDGE_X} ${-EDGE_MID})" in SCENE
no_own_plate = ("M 0 0 L ${-PW} 0" not in SCENE) and ("r={3.2}" not in SCENE)
checks["T4-l3-reuse-gussetend"] = {
    "desc": "L3 复用 S05 同一个 GussetEnd（同 OX/OY/挠度），不自建板件与铆钉；变换以自由边中点为锚",
    "expect": "S04 的 OX/OY/BOW 与 S05 的 420/176/64 完全相等；<GussetEnd bow={BOW} />；无自建板路径、无 r=3.2 铆钉",
    "actual": {"import": import_ok, "s04": [ox, oy, bow], "s05": [m_ox, m_oy, m_bow],
               "gusset_use": gusset_use, "anchor_transform": same_transform, "no_own_plate": no_own_plate},
    "pass": (import_ok and ox == m_ox and oy == m_oy and bow == m_bow and gusset_use
             and same_transform and no_own_plate),
}

# ---------- 5. 推近：末帧必须回到 1.00（与 S05 无缩放一致） ----------
m_s = re.search(r"const s = frame <= 96 \? 0\.86 \+ 0\.07 \* fade\(frame, 78, 96\) : 0\.93 \+ 0\.07 \* lin\(frame, 96, 138\);", SCENE)
checks["T5-push"] = {
    "desc": "推近 78–96 帧 0.86→0.93、96–138 帧 0.93→1.00（线性），138 帧后保持 1.00，与 S05 首帧同尺度",
    "expect": "0.86 / 0.93 / 1.00 与区间 78-96 / 96-138 均命中；末值恰为 1.00",
    "actual": "命中" if m_s else "未命中",
    "pass": bool(m_s),
}

# ---------- 6. 第二级高亮时间表 ----------
want_hi = {"hiChord": (30, 38, 40, 46), "hiComp": (46, 52, 56, 62), "hiTens": (62, 68, 70, 74)}
got_hi = {}
for k, _ in want_hi.items():
    m = re.search(rf"const {k} = fade\(frame, (\d+), (\d+)\) \* \(1 - fade\(frame, (\d+), (\d+)\)\);", SCENE)
    got_hi[k] = tuple(int(m.group(i)) for i in range(1, 5)) if m else None
checks["T6-highlight-schedule"] = {
    "desc": "上弦杆 30–46 / 受压斜杆 46–62 / 受拉斜杆 62–74：各组在自己区间内升起并在区间末完全退出",
    "expect": "四端点 30/38/40/46、46/52/56/62、62/68/70/74",
    "actual": got_hi,
    "pass": got_hi == want_hi,
}

# ---------- 7. 端部蓝色高亮 ----------
edge_hi = re.search(r"const edgeHi = fade\(frame, 126, 138\);", SCENE) is not None
edge_blue = re.search(r"stroke=\{C\.blue\}[\s\S]{0,40}?strokeWidth=\{2 / s\}", SCENE) is not None
checks["T7-edge-highlight"] = {
    "desc": "端部高亮沿自由边同一条弧线叠加，屏幕线宽恒为 2px（1/s 折算），126–138 帧升起并保持到末帧",
    "expect": "edgeHi 126-138；stroke=C.blue 且 strokeWidth=2/s",
    "actual": {"edgeHi": edge_hi, "blue_2px": edge_blue},
    "pass": edge_hi and edge_blue,
}

# ---------- 8. 文案 ----------
MUST = ["东西分区标识", "East 圆角 / West 切角：视觉分区标识，不代表结构差异",
        "U10 East · 内侧（即西侧板）", "端部 = 这页要测量的那条边",
        "上弦杆", "受压斜杆", "受拉斜杆", "实线加粗 = 受压侧", "虚线 = 受拉侧", "全桥", "上弦"]
missing = [s for s in MUST if s not in SCENE]
FORBIDDEN = ["板形区分", "East　圆角", "West　切角 + 斜纹", "内侧即西侧板"]
found = [s for s in FORBIDDEN if s in SCENE]
checks["T8-copy"] = {
    "desc": "分区标识统一为「东西分区标识」+ 说明句；构件标签与全桥/上弦标注齐全；禁用旧写法",
    "expect": "11 条必现全部命中；4 条禁用 0 命中",
    "actual": {"missing": missing, "forbidden": found},
    "pass": not missing and not found,
}

# ---------- 9. 字号：本镜头事实 15 / 标题 20，不出现低于 15 的字号 ----------
sizes = sorted({int(x) for x in re.findall(r"fontSize=\{(\d+)\}", SCENE)})
tok = re.findall(r"fontSize=\{(T\.minFact|T\.note)\}", SCENE)
tok_sizes = sorted({15 if t == "T.minFact" else 13 for t in tok})
dim_text = [b.strip()[:16] for b in re.findall(r"<text[^>]*fill=\{C\.dim\}[^>]*>([\s\S]*?)</text>", SCENE)]
all_sizes = sorted(set(sizes) | set(tok_sizes))
checks["T9-typography"] = {
    "desc": "事实性文字用 T.minFact=15、强调名用 20；本镜头不使用 13px 注记；C.dim 不承载文字",
    "expect": "最小字号 = 15；C.dim 文字 = 0",
    "actual": {"sizes": all_sizes, "tokens": tok_sizes, "dim_text": dim_text},
    "pass": bool(all_sizes) and min(all_sizes) >= 15 and not dim_text,
}

# ---------- 10. 动画实现方式 ----------
bad_api = [s for s in ["setTimeout", "setInterval", "requestAnimationFrame", "transition:",
                       "animation:", "@keyframes", "useState"] if s in SCENE]
checks["T10-motion-api"] = {
    "desc": "只用 useCurrentFrame + interpolate（帧驱动），无 CSS 动画/定时器",
    "expect": "0 命中",
    "actual": bad_api if bad_api else "0 命中",
    "pass": not bad_api,
}

# ---------- 11. 受保护文件逐字节未改 ----------
FROZEN = {
    "src/Root.tsx": "7F1762891C00E1DD6F2CBD62E1124B2E997375FF4313060D8A5C73D6138A7F24",
    "src/theme.ts": "8276D4DA8DCD5BCA52BDA8A362AFD7D0E15776E9A28B43152F4C53463C342981",
    "package.json": "505DB68AC9495CC4D2E4A5014CCAB458B170FE73EC713F4752B3EF5E8FD1DB2E",
    "package-lock.json": "BBD13291662809495AA1C1D2AE7B735D646690505485B349F742FA3E66C4199D",
    "src/components/gusset-b0.ts": "A47294E841E66260E998DCA0D563E6823AB3276C04EB1E345567BB3CE0BEF0AF",
    "src/components/Gusset.tsx": "51E5B0797C4C4E1219FF6F20A0D1BDC64714EF106B78317F568C13579BB86FCA",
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
checks["T11-frozen-files"] = {
    "desc": "Root / theme / 依赖 / T01 几何 / 共用组件 / S01–S03·S05–S10 源码逐字节未改（17 份，含 S05 的 MeasureSteps.tsx 与 Gusset.tsx）",
    "expect": "17 份文件哈希与 T06 开工基线一致",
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
