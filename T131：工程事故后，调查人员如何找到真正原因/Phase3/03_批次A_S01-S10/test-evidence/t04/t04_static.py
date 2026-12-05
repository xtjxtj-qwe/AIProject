#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T04 · S02 静态与代码检查（源码结构、时间线、边界、令牌）

输出 t04_static_output.json / .md

用法（在工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t04/t04_static.py
"""

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"
T04 = ROOT / "test-evidence" / "t04"

SCENE = (SRC / "scenes" / "PhotoStructure.tsx").read_text(encoding="utf-8")
ROOTTSX = (SRC / "Root.tsx").read_text(encoding="utf-8")
THEME = (SRC / "theme.ts").read_text(encoding="utf-8")

NOTE = int(re.search(r"note: (\d+)", THEME).group(1))          # 13
MIN_FACT = int(re.search(r"minFact: (\d+)", THEME).group(1))   # 15


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest().upper()


# ---------- 期望值（T04 开工基线，逐项可复算） ----------
EXPECT_TIMELINE = [
    (0, 90), (90, 150), (240, 120), (360, 150), (510, 90),
    (600, 90), (690, 90), (780, 90), (870, 150), (1020, 180),
]

# 不允许被本轮改动的文件（哈希取自 T04 开工前，即提交 feaa26c 的工作副本）
FROZEN = {
    "src/components/gusset-b0.ts": "A47294E841E66260E998DCA0D563E6823AB3276C04EB1E345567BB3CE0BEF0AF",
    "src/components/Gusset.tsx": "51E5B0797C4C4E1219FF6F20A0D1BDC64714EF106B78317F568C13579BB86FCA",
    "src/scenes/PhotoArchive.tsx": "F59627C91C08A73F824A88911816D95E44425C3C10685EA2EE7E9CA795A0A4BF",
    "src/components/Sheet.tsx": "76D102A3D81C8D8F7108ED807C02EA35827C2791A964BF65FABEDD4AFB124BC6",
    "src/theme.ts": "8276D4DA8DCD5BCA52BDA8A362AFD7D0E15776E9A28B43152F4C53463C342981",
    "package.json": "505DB68AC9495CC4D2E4A5014CCAB458B170FE73EC713F4752B3EF5E8FD1DB2E",
    "package-lock.json": "BBD13291662809495AA1C1D2AE7B735D646690505485B349F742FA3E66C4199D",
}

checks = {}

# ---------- 1. Composition ----------
comp = re.search(r'<Composition\s+id="02-photo-b"[^>]*?/>', ROOTTSX, re.S)
comp_txt = comp.group(0) if comp else ""
checks["S1-composition"] = {
    "desc": "Composition `02-photo-b` 独立存在、150 帧、1920×1080、30fps",
    "expect": "id=02-photo-b duration=150 width=1920 height=1080 fps=30",
    "actual": comp_txt.replace("\n", " ")[:180] or "(未找到)",
    "pass": bool(
        comp
        and "durationInFrames={150}" in comp_txt
        and "width={W}" in comp_txt and "height={H}" in comp_txt and "fps={FPS}" in comp_txt
        and "component={PhotoB}" in comp_txt
    ),
}

# ---------- 2. batch-a 时间线 ----------
seq = [(int(a), int(b)) for a, b in re.findall(r"<Sequence\s+from=\{(\d+)\}\s+durationInFrames=\{(\d+)\}>", ROOTTSX)]
total = sum(d for _, d in seq)
checks["S2-timeline"] = {
    "desc": "batch-a 十段镜头 from/时长与基线一致，总长 1200 帧",
    "expect": str(EXPECT_TIMELINE) + " / total 1200",
    "actual": f"{seq} / total {total}",
    "pass": seq == EXPECT_TIMELINE and total == 1200 and "durationInFrames={1200}" in ROOTTSX,
}

# ---------- 3. 无照片嵌入 ----------
PHOTO_REF = re.compile(r"(\.jpe?g|\.png|\.webp|staticFile\(|<Img\b|Image\s+from|require\()", re.I)
hits = PHOTO_REF.findall(SCENE)
checks["S3-no-photo"] = {
    "desc": "S02 源码不引用任何照片/位图（无 import 图片、无 staticFile、无 <Img>）",
    "expect": "0 处",
    "actual": f"{len(hits)} 处 {hits}" if hits else "0 处",
    "pass": not hits,
}

# ---------- 4. 依赖未变 ----------
dep_bad = []
for p, want in FROZEN.items():
    if p in ("package.json", "package-lock.json"):
        got = sha(ROOT / p)
        if got != want:
            dep_bad.append(f"{p}: {got[:16]} != {want[:16]}")
checks["S4-no-deps"] = {
    "desc": "未安装/升级/删除依赖（package.json 与 lockfile 逐字节未变）",
    "expect": "两份文件 SHA-256 与基线一致",
    "actual": "一致" if not dep_bad else "; ".join(dep_bad),
    "pass": not dep_bad,
}

# ---------- 5. T01 几何未变 ----------
geo_bad = []
for p in ("src/components/gusset-b0.ts", "src/components/Gusset.tsx"):
    got = sha(ROOT / p)
    if got != FROZEN[p]:
        geo_bad.append(f"{p}: {got[:16]}")
checks["S5-t01-geometry"] = {
    "desc": "gusset-b0.ts 与 Gusset.tsx 逐字节未改（Q0 / P1–P4 / B0 相机公式不变）",
    "expect": "两份文件 SHA-256 与开工基线一致",
    "actual": "一致" if not geo_bad else "; ".join(geo_bad),
    "pass": not geo_bad,
}

# ---------- 6. 组件调用方式 ----------
gusset_call = SCENE.split("<GussetB0")[-1].split("/>")[0] if "<GussetB0" in SCENE else ""
checks["S6-markers-off"] = {
    "desc": "GussetB0 以 markers={false} 调用（T01 测试标记不进正式画面），且杆件关闭 members={false}",
    "expect": "markers={false} 且 members={false}",
    "actual": ("markers={false} / members={false}"
               if ("markers={false}" in gusset_call and "members={false}" in gusset_call) else "不匹配"),
    "pass": ("markers={false}" in gusset_call and "members={false}" in gusset_call
             and "markers={true}" not in gusset_call and "members={true}" not in gusset_call),
}

# ---------- 7. 无测量数值 / 不把空槽称作缩略图 ----------
FORBIDDEN = ["28.98", "0.69", "0.81", "0.5 in", "½", "inch", "in."]
found = [s for s in FORBIDDEN if s in SCENE]
WRONG_WORDING = ["缩略图"]     # 槽是空的，不能出现"缩略图"这类让人以为已放置照片的说法
wrong = [s for s in WRONG_WORDING if s in SCENE]
checks["S7-no-numbers"] = {
    "desc": "源码不含任何测量数值（28.98 / 0.69–0.81 / 0.5 in 等），也不把空素材槽称作「缩略图」",
    "expect": "0 命中",
    "actual": (f"数值命中 {found}；措辞命中 {wrong}" if (found or wrong) else "0 命中"),
    "pass": not found and not wrong,
}

# ---------- 8. 事实文字不用 C.dim ----------
texts = re.findall(r"<text\b([\s\S]*?)>([\s\S]*?)</text>", SCENE)
dim_text = [re.sub(r"\s+", " ", re.sub(r"[{}<>]", "", b)).strip()[:18]
            for a, b in texts if "fill={C.dim}" in a]
checks["S8-no-dim-text"] = {
    "desc": "所有文字节点不使用 C.dim 承载",
    "expect": "0 处",
    "actual": f"{len(dim_text)} 处 {dim_text}" if dim_text else "0 处",
    "pass": not dim_text,
}

# ---------- 9. 字号令牌 ----------
SRC_LINES = ["候选照片：左下素材槽", "本画面：项目自绘结构示意", "线条与铆钉不代表照片像素"]
line_ok = all(s in SCENE for s in SRC_LINES)
size_ok = "fontSize={T.minFact}" in SCENE and "fontSize={T.note}" in SCENE
checks["S9-font-tokens"] = {
    "desc": "三类来源说明用 T.minFact(15)，槽标记用 T.note(13)",
    "expect": f"{MIN_FACT} / {NOTE}",
    "actual": f"文字齐全={line_ok}；T.minFact 用量={SCENE.count('fontSize={T.minFact}')}，T.note 用量={SCENE.count('fontSize={T.note}')}",
    "pass": line_ok and size_ok,
}

# ---------- 10. S01 与占位组件未被替换 ----------
checks["S10-s01-intact"] = {
    "desc": "S01 画面未改（PhotoArchive.tsx 哈希不变）；S02 不再使用旧 PhotoPlaceholder",
    "expect": "PhotoArchive SHA 一致 且 Root 不再渲染 PhotoPlaceholder",
    "actual": f"PhotoArchive={sha(SRC / 'scenes' / 'PhotoArchive.tsx')[:16]}；PhotoPlaceholder 引用={ROOTTSX.count('PhotoPlaceholder')}",
    "pass": (sha(SRC / "scenes" / "PhotoArchive.tsx") == FROZEN["src/scenes/PhotoArchive.tsx"]
             and ROOTTSX.count("PhotoPlaceholder") == 0),
}

all_pass = all(v["pass"] for v in checks.values())
res = {"tokens": {"minFact": MIN_FACT, "note": NOTE},
       "checks": checks, "all_pass": all_pass}
(T04 / "t04_static_output.json").write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

md = ["# T04 · S02 静态与代码检查结果", "",
      f"- 令牌：`T.minFact={MIN_FACT}`、`T.note={NOTE}`",
      f"- 结论：**{'全部通过' if all_pass else '存在未通过项'}**", "",
      "| # | 检查项 | 期望 | 实测 | 结论 |", "|---|---|---|---|---|"]
for k, v in checks.items():
    md.append(f"| {k} | {v['desc']} | {v['expect']} | {v['actual']} | {'通过' if v['pass'] else '不通过'} |")
(T04 / "t04_static_output.md").write_text("\n".join(md) + "\n", encoding="utf-8")

print(json.dumps({k: v["pass"] for k, v in checks.items()}, ensure_ascii=False))
print("timeline:", seq, "total:", total, "all_pass:", all_pass)
