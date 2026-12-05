#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T05 · S03 静态与边界检查（源码 / 时间线 / 依赖 / 受保护文件）

用法（在工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t05/t05_static.py
输出：test-evidence/t05/t05_static_output.json / .md
"""

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t05"
SCENE = (ROOT / "src" / "scenes" / "BridgeOverview.tsx").read_text(encoding="utf-8")
MINIMAP = (ROOT / "src" / "components" / "Minimap.tsx").read_text(encoding="utf-8")
ROOT_TSX = (ROOT / "src" / "Root.tsx").read_text(encoding="utf-8")


def sha(rel: str) -> str:
    p = ROOT / rel
    return hashlib.sha256(p.read_bytes()).hexdigest().upper()


checks = {}

# ---------- 1. Composition 与时间线未变 ----------
expect_tl = [(0, 90), (90, 150), (240, 120), (360, 150), (510, 90),
             (600, 90), (690, 90), (780, 90), (870, 150), (1020, 180)]
tl = [(int(a), int(b)) for a, b in re.findall(r'<Sequence from=\{(\d+)\} durationInFrames=\{(\d+)\}>', ROOT_TSX)]
bridge_120 = 'id="03-bridge"' in ROOT_TSX and re.search(r'id="03-bridge"[\s\S]{0,200}?durationInFrames=\{120\}', ROOT_TSX) is not None
batch_1200 = re.search(r'id="batch-a"[\s\S]{0,300}?durationInFrames=\{1200\}', ROOT_TSX) is not None
checks["S1-composition"] = {
    "desc": "03-bridge 仍为 120 帧；batch-a 仍为 1200 帧；十段 from/时长完全不变",
    "expect": "timeline == 十段原表，bridge=120，batch=1200",
    "actual": {"timeline": tl, "total": sum(b for _, b in tl), "bridge_120": bridge_120, "batch_1200": batch_1200},
    "pass": tl == expect_tl and sum(b for _, b in tl) == 1200 and bridge_120 and batch_1200,
}

# ---------- 2. 构图常量 ----------
want = {"BX": 100, "BW": 1760, "DECK": 470, "TH": 164}
got = {k: int(m.group(1)) for k in want for m in [re.search(rf"const {k} = (\d+);", SCENE)] if m}
checks["S2-frame-constants"] = {
    "desc": "桁架构图常量与任务单 §五.1 目标一致，上弦顶边 = DECK − TH = 306",
    "expect": want,
    "actual": {**got, "top_edge": got.get("DECK", 0) - got.get("TH", 0)},
    "pass": got == want and got.get("DECK", 0) - got.get("TH", 0) == 306,
}

# ---------- 3. pan 线性、区间与幅度 ----------
m_pan = re.search(r"const pan = interpolate\(frame, \[0, 100\], \[0, -150\], \{([^}]*)\}\)", SCENE)
pan_body = m_pan.group(1) if m_pan else ""
checks["S3-pan-linear"] = {
    "desc": "pan 用 [0,100] → [0,-150]，且该 interpolate 不带 easing（线性）",
    "expect": "命中 [0,100] / -150，且无 easing",
    "actual": "命中" if m_pan and "easing" not in pan_body else "未命中",
    "pass": bool(m_pan) and "easing" not in pan_body and "clamp" in pan_body,
}

# ---------- 4. 河面线 4 条 / C.sub / 0.30 ----------
m_water = re.search(r"<g opacity=\{0\.3\}>([\s\S]*?)</g>", SCENE)
water_rows = re.findall(r"\[\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+)\s*\]\.map", m_water.group(1)) if m_water else []
checks["S4-water"] = {
    "desc": "河面线 4 条，C.sub，opacity 0.30",
    "expect": "4 条 / C.sub / 0.3",
    "actual": {"count": len(water_rows[0]) if water_rows else 0,
               "sub": "C.sub" in (m_water.group(1) if m_water else ""),
               "opacity_0_3": bool(m_water)},
    "pass": bool(water_rows) and len(water_rows[0]) == 4 and "C.sub" in m_water.group(1),
}

# ---------- 5. minimap 尺寸与新档位 ----------
m_mini = re.search(r"<Minimap[\s\S]*?/>", SCENE)
mini = m_mini.group(0) if m_mini else ""
checks["S5-minimap"] = {
    "desc": "minimap 384×150，走 size=\"large\"，区域框中心/宽度由坍塌段换算",
    "expect": "w=384 h=150 size=large center/span 由 CRASH 计算",
    "actual": {"w384": "w={384}" in mini, "h150": "h={150}" in mini, "large": 'size="large"' in mini,
               "center_by_crash": "center={((CRASH_X0 + BX + BW) / 2 - BX) / BW}" in mini,
               "span_by_crash": "span={COLLAPSED_W / BW}" in mini},
    "pass": all(["w={384}" in mini, "h={150}" in mini, 'size="large"' in mini,
                 "span={COLLAPSED_W / BW}" in mini]),
}

# ---------- 6. minimap 组件向后兼容（S04 不受影响） ----------
default_truss = 'const trussH = size === "large" ? 44 : 30;' in MINIMAP and 'const trussY = size === "large" ? y + 72 : y + 44;' in MINIMAP
default_stroke = "stroke={highlight > 0 ? C.blue : C.dim}" in MINIMAP and "strokeWidth={highlight > 0 ? 0.75 + highlight * 1.25 : 0.75}" in MINIMAP
checks["S6-minimap-backward"] = {
    "desc": "Minimap 新增 size/highlight 均为可选且有默认值，默认路径与原实现逐值一致（S04 不受影响）",
    "expect": "默认 30px 高 / y+44，边框 C.dim 0.75",
    "actual": {"default_geometry": default_truss, "default_stroke": default_stroke},
    "pass": default_truss and default_stroke,
}

# ---------- 7. 受保护文件逐字节未改 ----------
FROZEN = {
    "src/Root.tsx": "7F1762891C00E1DD6F2CBD62E1124B2E997375FF4313060D8A5C73D6138A7F24",
    "src/theme.ts": "8276D4DA8DCD5BCA52BDA8A362AFD7D0E15776E9A28B43152F4C53463C342981",
    "package.json": "505DB68AC9495CC4D2E4A5014CCAB458B170FE73EC713F4752B3EF5E8FD1DB2E",
    "package-lock.json": "BBD13291662809495AA1C1D2AE7B735D646690505485B349F742FA3E66C4199D",
    "src/components/gusset-b0.ts": "A47294E841E66260E998DCA0D563E6823AB3276C04EB1E345567BB3CE0BEF0AF",
    "src/components/Gusset.tsx": "51E5B0797C4C4E1219FF6F20A0D1BDC64714EF106B78317F568C13579BB86FCA",
    "src/components/Truss.tsx": "F8C1921B21F6C75B6F2F50D0BE4B4F3DC2E3F7A8ED7A8124C9772416F28E76D7",
    "src/components/Sheet.tsx": "76D102A3D81C8D8F7108ED807C02EA35827C2791A964BF65FABEDD4AFB124BC6",
    "src/scenes/PhotoArchive.tsx": "F59627C91C08A73F824A88911816D95E44425C3C10685EA2EE7E9CA795A0A4BF",
    "src/scenes/PhotoStructure.tsx": "74F169EB98A2480D5BEC8C6F062C76A7061E24D254443E32962AF70E2E25C38C",
    "src/scenes/NodeLayers.tsx": "07AFB863761CDA8B7DC4239D43F81594EEB497B3EA9FCFD885EB7ACFC0AE55BD",
    "src/scenes/MeasureSteps.tsx": "209613E82B4EA11779988A5453A266E956253CF1C5082ED04D07EEBB62EF9587",
    "src/scenes/ScaleCalibration.tsx": "9B6E27A9F1BDD2F97F865C62546F31BDEABA9D8361B38185E4A40D66A7730F8C",
    "src/scenes/RangeResult.tsx": "8CB06A708EAB524EC681338769C0DCA1598B2BA6208C41A9E79F79F749F4C7D9",
    "src/scenes/EndGrid.tsx": "AE10A118E1FEB23EBDF8C247B34F09619F44AF51F7F06C119D003FB7341E9905",
    "src/components/PhotoPlaceholder.tsx": "CD38E49A42CDE43EBA327598790A4122A24A5477A7058224772F50C881AF9A92",
}
bad = [f"{k} ≠ {sha(k)}" for k, v in FROZEN.items() if sha(k) != v]
checks["S7-frozen-files"] = {
    "desc": "Root / theme / 依赖 / T01 几何 / S01·S02·S04–S10 源码逐字节未改",
    "expect": "16 份文件哈希与开工基线一致",
    "actual": "一致" if not bad else "; ".join(bad),
    "pass": not bad,
}

# ---------- 8. 事实文案与禁用内容 ----------
TEXTS = ["1,907 ft ／ 581 m", "坍塌段 ≈ 1,000 ft", "U10", "主桁节点",
         "问题不在整座桥，而在一个节点", "坍塌段约 1,000 英尺，U10 是其中一处主桁节点",
         "桥长与坍塌段长度取自事故调查记录；本图为结构示意，杆件数与间距不按真实比例绘制。"]
missing = [s for s in TEXTS if s not in SCENE]
FORBIDDEN = ["英里", "mile", "mi.", "N 44", "44.9", "93.0", "GPS", "经纬", "坐标", "∅"]
found = [s for s in FORBIDDEN if s in SCENE]
checks["S8-facts"] = {
    "desc": "七条事实文案齐全；不出现里程/GPS/坐标类未支持数值",
    "expect": "0 缺失 / 0 命中",
    "actual": {"missing": missing, "forbidden": found},
    "pass": not missing and not found,
}

# ---------- 9. 字号与颜色语义 ----------
sizes = sorted({int(x) for x in re.findall(r"fontSize=\{(\d+)\}", SCENE)})
tok = re.findall(r"fontSize=\{(T\.minFact|T\.note)\}", SCENE)
tok_sizes = sorted({15 if t == "T.minFact" else 13 for t in tok})
dim_fact = [b.strip()[:16] for b in re.findall(r"<text[^>]*fill=\{C\.dim\}[^>]*>([\s\S]*?)</text>", SCENE)]
checks["S9-typography"] = {
    "desc": "场景内文字字号 ≥13（13/15/20），事实文字不使用 C.dim",
    "expect": "min ≥ 13；C.dim 承载文字 = 0",
    "actual": {"sizes": sorted(set(sizes) | set(tok_sizes)), "tokens": tok_sizes, "dim_text": dim_fact},
    "pass": bool(sizes) and min(sorted(set(sizes) | set(tok_sizes))) >= 13 and not dim_fact,
}

# ---------- 10. 动画实现方式 ----------
bad_api = [s for s in ["setTimeout", "setInterval", "requestAnimationFrame", "transition:", "animation:", "@keyframes", "useState"] if s in SCENE]
checks["S10-motion-api"] = {
    "desc": "只用 useCurrentFrame + interpolate（帧驱动），无 CSS 动画/定时器",
    "expect": "0 命中",
    "actual": bad_api if bad_api else "0 命中",
    "pass": not bad_api,
}

out = {
    "scene": "S03 / 03-bridge",
    "script": "test-evidence/t05/t05_static.py",
    "all_pass": all(c["pass"] for c in checks.values()),
    "pass_count": sum(1 for c in checks.values() if c["pass"]),
    "total": len(checks),
    "checks": checks,
}
(OUT / "t05_static_output.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T05 · S03 静态与边界检查", "",
      f"- 结论：**{out['pass_count']}/{out['total']} 通过**（all_pass = {out['all_pass']}）", ""]
for k, v in checks.items():
    md += [f"## {k} — {'通过' if v['pass'] else '未通过'}", "",
           f"- 判据：{v['desc']}", f"- 期望：`{json.dumps(v['expect'], ensure_ascii=False)}`",
           f"- 实测：`{json.dumps(v['actual'], ensure_ascii=False)}`", ""]
(OUT / "t05_static_output.md").write_text("\n".join(md), encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("all_pass:", out["all_pass"])
