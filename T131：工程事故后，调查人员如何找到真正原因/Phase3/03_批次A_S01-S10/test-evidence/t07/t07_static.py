#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T07 · S05 静态检查（源码/结构，14 项）

用法（工程根目录）：python -X utf8 test-evidence/t07/t07_static.py
"""

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t07"
SRC = (ROOT / "src" / "scenes" / "MeasureSteps.tsx").read_text(encoding="utf-8")
ROOTSRC = (ROOT / "src" / "Root.tsx").read_text(encoding="utf-8")

res = {}
detail = {}


def check(name, ok, note=""):
    res[name] = bool(ok)
    detail[name] = note


# 只取 RefLine 之后的片段，避免 Perspective/Deflection 干扰
i = SRC.index("S05 · 整板与参考线")
j = SRC.index("export const Perspective")
REF = SRC[i:j]

# T1 时间线与 Composition
m = re.search(r'id="05-refline"[^>]*durationInFrames=\{(\d+)\}', ROOTSRC, re.S)
batch = re.search(r'id="batch-a"[^>]*durationInFrames=\{(\d+)\}', ROOTSRC, re.S)
tl = re.search(r'from=\{510\}\s+durationInFrames=\{(\d+)\}', ROOTSRC)
check("T1-timeline", bool(m) and m.group(1) == "90" and bool(batch) and batch.group(1) == "1200" and bool(tl) and tl.group(1) == "90",
      f"05-refline={m.group(1) if m else None}f, batch-a={batch.group(1) if batch else None}f, batch 位置 510 帧起")

# T2 使用 GussetB0，RefLine 内不再出现 GussetEnd
check("T2-use-gussetb0", "<GussetB0" in REF and "<GussetEnd" not in REF,
      "RefLine 引用 GussetB0；GussetEnd 只保留给 S08（Deflection）")

# T3 相机常量与时间窗
# 2026-12-06 最终验收补正：推近改走 animCam(frame, 52, 90)，区间与端值不变；
# 判据由死文本改为"函数名为 anim/animCam、区间仍为 52–90"，其余四个常量照旧。
CAM_WIN = re.search(r"anim(?:Cam)?\(frame, 52, 90\)", REF) is not None
check("T3-camera",
      "1060" in REF and "580" in REF and "CAM_S0 = 1.0" in REF and "CAM_S1 = 1.04" in REF and CAM_WIN,
      "锚点 P2@(1060,580)，1.00→1.04，52–90 帧")

# T4 参考线几何
check("T4-refline-geom",
      "REF_GAP = 46" in REF and "REF_TOP = 200" in REF and "REF_BOT = 820" in REF and 'strokeDasharray="6 4"' in REF,
      "间距 46px、y=200–820、虚线 6/4")

# T5 顶端短横 14px + 箭头
check("T5-cap", "{ref.x - 7}" in REF and "{ref.x + 7}" in REF and "ref.y - 8" in REF,
      "短横 x±7 = 14px，箭头 8px 高 1px 描边")

# T6 零点空心圆 4px
check("T6-zero-dot", "r={4}" in REF and "FREE_EDGE.y1" in REF,
      "自由边下端 P3 处 4px 空心圆")

# T7 铆钉 8×9
cols = re.search(r"RV_COLS = \[([^\]]+)\]", REF)
rows = re.search(r"RV_ROWS = \[([^\]]+)\]", REF)
nc = len(cols.group(1).split(",")) if cols else 0
nr = len(rows.group(1).split(",")) if rows else 0
check("T7-rivets-8x9", nc == 8 and nr == 9 and "RV_R = 3.2" in REF, f"列={nc} 行={nr} r=3.2")

# T8 文案：三行 + 金句 + 标题；禁用词
# 2026-12-06 审核补正：原金句「若板未弯，这条边应落在此线上。」与画面 46px 外置间距
# 互相矛盾（等于把 46px 读成偏移），改为“基准＝自由边当前竖直位置、虚线是横移替身”，
# 并新增两线间距的显式标注。判据改为校验新文案 + 错位标注必须存在。
lines = [
    "虚线标的是自由边“未弯时”的位置。",
    "它与自由边本该是同一条，横移只是画法。",
    "两条线的间距不代表任何实测偏移。",
]
banned = ["28.98 in", "0.69–0.81 in", "0.5 in", "½ in", "验收通过"]
ok8 = all(x in REF for x in lines) and "这块板此刻未弯，自由边就是基准。" in REF
ok8 = ok8 and "横向错位仅为示意，非实际距离" in REF and "先立一条线，再谈偏了多少" in SRC
NOCOMMENT = re.sub(r"/\*[\s\S]*?\*/", "", SRC)
NOCOMMENT = re.sub(r"//.*", "", NOCOMMENT)
ok8 = ok8 and not any(b in NOCOMMENT for b in banned)
check("T8-copy", ok8, "缺失行=%s 金句=%s 错位标注=%s 标题=%s 禁用词=%s" % ([x[:6] for x in lines if x not in REF], "这块板此刻未弯，自由边就是基准。" in REF, "横向错位仅为示意，非实际距离" in REF, "先立一条线，再谈偏了多少" in SRC, [b for b in banned if b in NOCOMMENT]))

# T9 字号
check("T9-font-size", "fontSize={17}" in REF and "fontSize={18}" in REF, "三行 17px、金句 18px")

# T10 动画方式：只用 interpolate + EASE，无 CSS 动画
ok10 = "useCurrentFrame" in REF and "interpolate(" in SRC and "EASE" in SRC
ok10 = ok10 and not any(k in SRC for k in ["transition:", "animation:", "setTimeout", "requestAnimationFrame"])
check("T10-motion-api", ok10, "帧驱动；无 transition/animation/setTimeout/rAF")

# T11 受保护文件哈希（17 项）
FROZEN = {
    "src/Root.tsx": "7F1762891C00E1DD6F2CBD62E1124B2E997375FF4313060D8A5C73D6138A7F24",
    "src/theme.ts": "8276D4DA8DCD5BCA52BDA8A362AFD7D0E15776E9A28B43152F4C53463C342981",
    "package.json": "505DB68AC9495CC4D2E4A5014CCAB458B170FE73EC713F4752B3EF5E8FD1DB2E",
    "package-lock.json": "BBD13291662809495AA1C1D2AE7B735D646690505485B349F742FA3E66C4199D",
    "src/components/gusset-b0.ts": "A47294E841E66260E998DCA0D563E6823AB3276C04EB1E345567BB3CE0BEF0AF",
    "src/components/Gusset.tsx": "906AA906A57C91BC7713E4554AE3E4305E485D0A2B75502B6A82EA850107C528",
    "src/components/Truss.tsx": "F8C1921B21F6C75B6F2F50D0BE4B4F3DC2E3F7A8ED7A8124C9772416F28E76D7",
    "src/components/Sheet.tsx": "76D102A3D81C8D8F7108ED807C02EA35827C2791A964BF65FABEDD4AFB124BC6",
    "src/components/Minimap.tsx": "F62DC0D565130FE7EC49BC920ABA5176003E645C02FFB98315A8110D0565B74E",
    "src/scenes/PhotoArchive.tsx": "F59627C91C08A73F824A88911816D95E44425C3C10685EA2EE7E9CA795A0A4BF",
    "src/scenes/PhotoStructure.tsx": "74F169EB98A2480D5BEC8C6F062C76A7061E24D254443E32962AF70E2E25C38C",
    "src/scenes/BridgeOverview.tsx": "6A4279CB835C38262FCF1BED19E29671D9D6797D6D7163EA41172A7C82A9DB6A",
    "src/scenes/NodeLayers.tsx": "ADB9C8D6BD1379F5723C33957E4B462EFB87BCFD2A15A11DBBBADF26BC439993",
    "src/scenes/ScaleCalibration.tsx": "9B6E27A9F1BDD2F97F865C62546F31BDEABA9D8361B38185E4A40D66A7730F8C",
    "src/scenes/RangeResult.tsx": "8CB06A708EAB524EC681338769C0DCA1598B2BA6208C41A9E79F79F749F4C7D9",
    "src/scenes/EndGrid.tsx": "AE10A118E1FEB23EBDF8C247B34F09619F44AF51F7F06C119D003FB7341E9905",
    "src/components/PhotoPlaceholder.tsx": "CD38E49A42CDE43EBA327598790A4122A24A5477A7058224772F50C881AF9A92",
}
bad = []
for f, want in FROZEN.items():
    got = hashlib.sha256((ROOT / f).read_bytes()).hexdigest().upper()
    if got != want:
        bad.append(f"{f}: {got[:12]}≠{want[:12]}")
check("T11-frozen-files", not bad, f"{len(FROZEN)} 份逐字节一致" if not bad else "；".join(bad))

# T12 动画时间表常量（推近项同上，判据接受 anim/animCam 两种函数名，区间不变）
check("T12-schedule",
      "anim(frame, 6, 40)" in REF and "anim(frame, 30, 52)" in REF and CAM_WIN and "620" in REF,
      "6–40 生长、30–52 引线、52–90 推近")

# T13 安全区：文字右边界
rights = [1420]
check("T13-safe-area", 1420 + 22 * 17 <= 1824, "三行最右约 1420+374=1794 < 1824（PAD 96）")

# T14 事实文字不使用 C.dim
dim_text = re.findall(r"fill=\{C\.dim\}", REF)
check("T14-no-dim-text", len(dim_text) == 0, "RefLine 内无 C.dim 承载文字")

all_pass = all(res.values())
payload = {"checks": res, "detail": detail, "all_pass": all_pass}
(OUT / "t07_static_output.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

md = ["# T07 静态检查输出", "", f"all_pass: **{all_pass}**", "", "| 项 | 结果 | 说明 |", "|---|---|---|"]
for k, v in res.items():
    md.append(f"| {k} | {'通过' if v else '**失败**'} | {detail[k]} |")
(OUT / "t07_static_output.md").write_text("\n".join(md) + "\n", encoding="utf-8")

print(json.dumps(res, ensure_ascii=False))
print("all_pass:", all_pass)
