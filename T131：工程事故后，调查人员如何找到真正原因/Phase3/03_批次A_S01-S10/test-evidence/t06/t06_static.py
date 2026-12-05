#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06 · S04 静态与边界检查（源码 / 时间线 / 文案 / 受保护文件）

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
ROOT_TSX = (ROOT / "src" / "Root.tsx").read_text(encoding="utf-8")


def sha(rel: str) -> str:
    p = ROOT / rel
    return hashlib.sha256(p.read_bytes()).hexdigest().upper()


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

# ---------- 2. 三级几何常量 ----------
want_num = {"EL": 238.2, "PW": 205, "AX": 720, "MIDY": 437}
got_num = {}
for k, v in want_num.items():
    m = re.search(rf"const {k} = ([\d.]+);", SCENE)
    got_num[k] = float(m.group(1)) if m else None
want_str = {"x0": 460, "w2": 1000, "top2": 400}
got_str = {}
for k, v in want_str.items():
    m = re.search(rf"const {k} = (\d+);", SCENE)
    got_str[k] = int(m.group(1)) if m else None
checks["T2-geometry"] = {
    "desc": "三级几何常量：自由边屏幕 x=720、自由边中点 y=437、板高 238.2（×1.10 = 262 = S05 自由边长）、单榀 x=460 w=1000 y=400（居中）",
    "expect": {**want_num, **want_str},
    "actual": {**got_num, **got_str},
    "pass": got_num == {k: float(v) for k, v in want_num.items()} and got_str == want_str,
}

# ---------- 3. 推近曲线 ----------
m_s = re.search(r"const s = frame <= 96 \? 0\.94 \+ 0\.06 \* fade\(frame, 78, 96\) : 1 \+ 0\.1 \* lin\(frame, 96, 138\);", SCENE)
checks["T3-push"] = {
    "desc": "第三级推近：78–96 帧 0.94→1.00，96–138 帧 1.00→1.10（线性），138 帧后保持 1.10",
    "expect": "0.94 / 1.00 / 1.10 与区间 78-96 / 96-138 均命中",
    "actual": "命中" if m_s else "未命中",
    "pass": bool(m_s),
}

# ---------- 4. 铆钉阵列 8×9 / r=3.2 ----------
riv9 = "Array.from({ length: 9 })" in SCENE
riv8 = "Array.from({ length: 8 })" in SCENE
rivr = re.search(r"r=\{3\.2\}", SCENE) is not None
no_old_r = "r={2.6}" not in SCENE
checks["T4-rivets"] = {
    "desc": "铆钉阵列 8 列×9 行、半径 3.2px，不再沿用旧的 2.6px",
    "expect": "length:9 / length:8 / r=3.2 / 无 r=2.6",
    "actual": {"rows9": riv9, "cols8": riv8, "r3_2": rivr, "no_r2_6": no_old_r},
    "pass": riv9 and riv8 and rivr and no_old_r,
}

# ---------- 5. 第二级高亮时间表 ----------
want_hi = {"hiChord": (30, 38, 40, 46), "hiComp": (46, 52, 56, 62), "hiTens": (62, 68, 70, 74)}
got_hi = {}
for k, _ in want_hi.items():
    m = re.search(rf"const {k} = fade\(frame, (\d+), (\d+)\) \* \(1 - fade\(frame, (\d+), (\d+)\)\);", SCENE)
    got_hi[k] = tuple(int(m.group(i)) for i in range(1, 5)) if m else None
# 每个高亮组的升起起始 / 完全退出帧必须落进 30–46 / 46–62 / 62–74
span_ok = (got_hi["hiChord"] and 30 <= got_hi["hiChord"][0] and got_hi["hiChord"][3] <= 46
           and got_hi["hiComp"] and 46 <= got_hi["hiComp"][0] and got_hi["hiComp"][3] <= 62
           and got_hi["hiTens"] and 62 <= got_hi["hiTens"][0] and got_hi["hiTens"][3] <= 74)
checks["T5-highlight-schedule"] = {
    "desc": "上弦杆 30–46 / 受压斜杆 46–62 / 受拉斜杆 62–74：各组在自身区间内升起并在区间末完全退出（fade × (1−fade)）",
    "expect": "四个端点分别为 30/38/40/46、46/52/56/62、62/68/70/74，且不越出各自区间",
    "actual": got_hi,
    "pass": got_hi == want_hi and bool(span_ok),
}

# ---------- 6. 端部自由边高亮 ----------
edge_hi = re.search(r"const edgeHi = fade\(frame, 126, 138\);", SCENE) is not None
edge_w = "const edgeW = 1.4 + 0.6 * edgeHi;" in SCENE
edge_blue = "stroke={C.blue}" in SCENE
checks["T6-edge-highlight"] = {
    "desc": "自由边 126–138 帧升至 2px C.blue，138–150 帧保持（末帧高亮持续可见）",
    "expect": "edgeHi 126-138 / edgeW 1.4→2.0 / C.blue",
    "actual": {"edgeHi": edge_hi, "edgeW": edge_w, "blue": edge_blue},
    "pass": edge_hi and edge_w and edge_blue,
}

# ---------- 7. 文案：分区标识口径 ----------
MUST = ["东西分区标识", "East 圆角 / West 切角：视觉分区标识，不代表结构差异",
        "U10 East · 内侧（即西侧板）", "端部 = 这页要测量的那条边",
        "上弦杆", "受压斜杆", "受拉斜杆", "实线加粗 = 受压侧", "虚线 = 受拉侧"]
missing = [s for s in MUST if s not in SCENE]
FORBIDDEN = ["板形区分", "East　圆角", "West　切角 + 斜纹", "内侧即西侧板", "（即西侧板）板形"]
found = [s for s in FORBIDDEN if s in SCENE]
checks["T7-copy"] = {
    "desc": "分区标识统一为「东西分区标识」+ 说明句；禁用「板形区分」及 East/West 形状并置写法",
    "expect": "9 条必现全部命中；5 条禁用 0 命中",
    "actual": {"missing": missing, "forbidden": found},
    "pass": not missing and not found,
}

# ---------- 8. 字号与颜色语义 ----------
sizes = sorted({int(x) for x in re.findall(r"fontSize=\{(\d+)\}", SCENE)})
tok = re.findall(r"fontSize=\{(T\.minFact|T\.note)\}", SCENE)
tok_sizes = sorted({15 if t == "T.minFact" else 13 for t in tok})
dim_text = [b.strip()[:16] for b in re.findall(r"<text[^>]*fill=\{C\.dim\}[^>]*>([\s\S]*?)</text>", SCENE)]
checks["T8-typography"] = {
    "desc": "事实性文字 ≥15px（T.minFact），注记 ≥13px，C.dim 不承载文字",
    "expect": "min ≥ 13；C.dim 文字 = 0",
    "actual": {"sizes": sorted(set(sizes) | set(tok_sizes)), "tokens": tok_sizes, "dim_text": dim_text},
    "pass": bool(sizes) and min(sorted(set(sizes) | set(tok_sizes))) >= 13 and not dim_text,
}

# ---------- 9. 动画实现方式 ----------
bad_api = [s for s in ["setTimeout", "setInterval", "requestAnimationFrame", "transition:",
                       "animation:", "@keyframes", "useState"] if s in SCENE]
checks["T9-motion-api"] = {
    "desc": "只用 useCurrentFrame + interpolate（帧驱动），无 CSS 动画/定时器",
    "expect": "0 命中",
    "actual": bad_api if bad_api else "0 命中",
    "pass": not bad_api,
}

# ---------- 10. 受保护文件逐字节未改 ----------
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
checks["T10-frozen-files"] = {
    "desc": "Root / theme / 依赖 / T01 几何 / S01–S03·S05–S10 源码逐字节未改（17 份）",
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
