#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T15 · 候选清单生成（24 条）

输入：三份卷宗已抽取的内嵌影像 + 既有 pdf-embedded 文件
输出：
  资产/Phase3/源照片/_candidates_t15.csv      逐张 13 列核查表
  资产/Phase3/源照片/_candidates_t15.json     同上 + 实测尺寸/日期戳判定/重复对差值
  test-evidence/t15/t15_candidates_sheet.png  24 格缩略图合集（带判定色标）

日期戳判定：右下 45%×22% 区域内橙红高饱和像素（R>140, G 在 60–130, B<90）计数，
>150 px 记为"疑似橙红日期戳"，再人工复核。这只是筛查，不改原图。
"""

import csv
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
SRC = ROOT / "资产" / "Phase3" / "源照片"
E39 = SRC / "_extract39_full"
E40 = SRC / "_extract_40290162"
E38 = SRC / "pdf-embedded"
EV = ROOT / "Phase3" / "03_批次A_S01-S10" / "test-evidence" / "t15"
EV.mkdir(parents=True, exist_ok=True)

P38 = "NTSB #38《照片测量研究报告》HWY07MH024 / 38 页"
P39 = "NTSB #39《Pre-Collapse Images - Nodes U10 and L11》/ 21 页"
P40 = "NTSB《Photos of I-35W bridge》ID 40290162 / 26 页"

# 字段：编号, 文件, 原始文件名, 来源与拍摄机构, 拍摄时间, 节点, 档案页码,
#       适合S01, 适合S02, 版权持有人, 授权状态, 依据, 备注
ROWS = [
    # ---- 40290162 事故前部分 ----
    dict(id="A01", f=E40 / "p02_x3_768x518.jpeg", orig="（卷宗未给文件名）",
         src="NTSB 调查人员拍摄（卷宗 40290162 Precollapse 部分）", date="未标注（图注仅记坍塌前）",
         node="全桥外观（西侧）/ 非节点", page=f"{P40} p2 左", s01="备选（非 1999，需改文案）", s02="不适合",
         holder="NTSB（推定联邦雇员职务作品）", status="待确认",
         basis="卷宗未附版权声明；§105 只覆盖联邦雇员职务作品，需 NTSB 书面确认拍摄者身份",
         note="768×518，比 640 系列多 20% 像素；桥体完整，但日期与 S01 的 1999 年设定冲突"),
    dict(id="A02", f=E40 / "p02_x4_768x518.jpeg", orig="（卷宗未给文件名）",
         src="NTSB 调查人员拍摄（40290162 Precollapse）", date="未标注（图注仅记坍塌前）",
         node="全桥外观（东侧）/ 非节点", page=f"{P40} p2 右", s01="备选（非 1999，需改文案）", s02="不适合",
         holder="NTSB（推定）", status="待确认", basis="同上",
         note="东侧视角，中跨与边跨完整"),
    dict(id="A03", f=E40 / "p03_x7_900x675.jpeg", orig="（卷宗未给文件名）",
         src="NTSB 调查人员拍摄", date="2007-08-01（事故当天）", node="全桥俯视（东北向）",
         page=f"{P40} p3 左", s01="不可用（已坍塌）", s02="不适合",
         holder="NTSB（推定）", status="待确认", basis="同上", note="事故后当天航拍，叙事阶段在后段"),
    dict(id="A04", f=E40 / "p03_x8_900x675.jpeg", orig="（卷宗未给文件名）",
         src="NTSB 调查人员拍摄", date="2007-08-01（事故当天）", node="全桥俯视（东向）",
         page=f"{P40} p3 右", s01="不可用（已坍塌）", s02="不适合",
         holder="NTSB（推定）", status="待确认", basis="同上", note="同上，东向"),
    dict(id="A05", f=E40 / "p04_x11_900x675.jpeg", orig="（卷宗未给文件名）",
         src="NTSB 调查人员拍摄（自船闸内）", date="2007-07-31", node="中跨桁架（东向）",
         page=f"{P40} p4 左", s01="备选（仅作整桥空镜）", s02="不适合",
         holder="NTSB（推定）", status="待确认", basis="同上",
         note="坍塌前一天拍摄，画面里桥仍完整；900×675 是本次最高分辨率整桥图"),
    dict(id="A06", f=E40 / "p04_x12_640x480.jpeg", orig="（图注未给文件名；与 #39 的 MVC-030F 同画面）",
         src="NTSB 卷宗收录（原始拍摄方：University of Minnesota，1999-08）", date="1999-08（画面无日期戳）",
         node="U10 East（自外侧向西北看）", page=f"{P40} p4 右", s01="候选", s02="候选（外侧视角）",
         holder="University of Minnesota（推定，依 #39 图注 Source）", status="待确认",
         basis="第三方投稿，刊登在联邦卷宗不改变其版权（§105 只豁免政府作品）",
         note="无烧入日期戳；与 #39 p10 的 MVC-030F 为同一画面，两处可互校"),
    dict(id="A07", f=E40 / "p05_x15_640x480.jpeg", orig="（图注未给文件名）",
         src="URS（2003-06 巡检）", date="2003-06-10（日期戳）", node="U10 West（内侧，西北向）",
         page=f"{P40} p5 左", s01="不可用（节点不符）", s02="不适合（节点不符）",
         holder="URS Corporation（现 AECOM）", status="待确认", basis="第三方投稿，卷宗标注 Source URS (June 2003)",
         note="带 JUN 10 2003 烧入日期戳；板件为西节点，与 S02 的 U10 East 不符"),
    dict(id="A08", f=E40 / "p05_x16_640x480.jpeg", orig="（图注未给文件名）",
         src="URS（2003-06 巡检）", date="2003-06-12（日期戳）", node="U10 East（内侧，东北向）",
         page=f"{P40} p5 右", s01="备选（需保留日期戳）", s02="备选（需保留日期戳）",
         holder="URS Corporation（现 AECOM）", status="待确认", basis="同上",
         note="带 JUN 12 2003 日期戳；节点正确，但年份与 S01 的 1999 不符"),
    # ---- 40290162 事故后 ----
    dict(id="A09", f=E40 / "p16_x57_1049x787.jpeg", orig="（卷宗未给文件名）",
         src="NTSB 调查人员拍摄", date="未标注（图注仅记坍塌后）", node="U10 East（部分浸水）",
         page=f"{P40} p16", s01="不可用（事故后）", s02="不可用（事故后）",
         holder="NTSB（推定）", status="待确认", basis="同上",
         note="1049×787，事故后 U10 East 露出水面的状态，可作后续镜头的事实旁证"),
    dict(id="A10", f=E40 / "p17_x60_899x676.jpeg", orig="（卷宗未给文件名）",
         src="NTSB 调查人员拍摄", date="未标注（图注记打捞后）", node="U10 East（回收后整体）",
         page=f"{P40} p17 左", s01="不可用", s02="不可用",
         holder="NTSB（推定）", status="待确认", basis="同上", note="回收后节点全貌，构件标注清晰"),
    dict(id="A11", f=E40 / "p17_x61_899x675.jpeg", orig="（卷宗未给文件名）",
         src="NTSB 调查人员拍摄", date="未标注（图注记打捞后）", node="U10 East（回收后整体，另一角度）",
         page=f"{P40} p17 右", s01="不可用", s02="不可用",
         holder="NTSB（推定）", status="待确认", basis="同上", note="同上"),
    # ---- #39 UMN 1999 ----
    dict(id="B01", f=E39 / "p10_x38_640x480.jpeg", orig="MVC-030F.JPG",
         src="University of Minnesota", date="1999-08", node="U10 East",
         page=f"{P39} p10 右", s01="候选", s02="候选（外侧视角）",
         holder="University of Minnesota（摄影者未具名）", status="待确认",
         basis="#39 图注原文 `U10East , Source University of Minnesota (August 1999), MVC-030F.JPG`；卷宗未附许可",
         note="无日期戳；与 A06 同画面"),
    dict(id="B02", f=E39 / "p11_x42_640x480.jpeg", orig="MVC-011F.JPG",
         src="University of Minnesota", date="1999-08", node="U10 East",
         page=f"{P39} p11 左", s01="候选", s02="备选",
         holder="University of Minnesota", status="待确认", basis="同上（图注 Source University of Minnesota, Aug 1999）",
         note="无日期戳；视角偏节点整体"),
    dict(id="B03", f=E39 / "p11_x43_640x480.jpeg", orig="MVC-006F.JPG",
         src="University of Minnesota", date="1999-08", node="U10 East",
         page=f"{P39} p11 右", s01="候选", s02="备选",
         holder="University of Minnesota", status="待确认", basis="同上",
         note="无日期戳"),
    dict(id="B04", f=E39 / "p12_x48_640x480.jpeg", orig="MVC-010F.JPG",
         src="University of Minnesota", date="1999-08", node="U10 East（内侧，板面正对）",
         page=f"{P39} p12 右", s01="候选（同 C1 画面，另一份拷贝）", s02="主候选（同 C1 画面）",
         holder="University of Minnesota", status="待确认", basis="同上",
         note="与 #38 Figure 3（C1）同画面；#39 这份边缘更完整、未被 Fig3 的裁切去掉左边条"),
    dict(id="B05", f=E39 / "p14_x57_640x480.jpeg", orig="MVC-019F.JPG",
         src="University of Minnesota", date="1999-08", node="U10 East",
         page=f"{P39} p14 左", s01="候选", s02="备选",
         holder="University of Minnesota", status="待确认", basis="同上", note="无日期戳"),
    # ---- #39 URS 2003 ----
    dict(id="B06", f=E39 / "p12_x47_640x480.jpeg", orig="DSK9-26S.JPG",
         src="URS", date="2003-06-12（日期戳）", node="U10 East",
         page=f"{P39} p12 左", s01="备选（需保留日期戳）", s02="备选",
         holder="URS Corporation（现 AECOM）", status="待确认", basis="图注 `Source URS (June 2003)`；卷宗未附许可",
         note="板面正对、铆钉阵列清楚，但带 JUN 12 2003 戳"),
    dict(id="B07", f=E39 / "p13_x52_640x480.jpeg", orig="DSK9-29S.JPG",
         src="URS", date="2003-06-12（日期戳）", node="U10 East",
         page=f"{P39} p13 左", s01="备选（需保留日期戳）", s02="备选",
         holder="URS Corporation（现 AECOM）", status="待确认", basis="同上",
         note="#38 Figure 4 用的就是这张；同一文件在 #38 另有拷贝（C4）"),
    dict(id="B08", f=E39 / "p13_x53_640x480.jpeg", orig="DSK9-25S.JPG",
         src="URS", date="2003-06-12（日期戳）", node="U10 East",
         page=f"{P39} p13 右", s01="备选（需保留日期戳）", s02="备选",
         holder="URS Corporation（现 AECOM）", status="待确认", basis="同上", note="带日期戳"),
    # ---- #38 ----
    dict(id="C1", f=E38 / "MVC-010F_Figure3_640x480.jpg", orig="MVC-010F.JPG（Figure 3）",
         src="University of Minnesota", date="1999-08", node="U10 East（内侧，板面正对）",
         page=f"{P38} p4 左", s01="主候选", s02="主候选",
         holder="University of Minnesota", status="待确认",
         basis="#38 正文：`The photograph in Figure 3 was taken by University of Minnesota staff in August 1999`；卷宗未附许可",
         note="唯一「干净且无标注」的既有入库件，项目内编号 C1"),
    dict(id="C2", f=SRC / "_extract" / "p02_x4_640x480.png", orig="MVC-010F.JPG（Figure 1）",
         src="University of Minnesota（NTSB 加注）", date="1999-08", node="U10 East",
         page=f"{P38} p2", s01="不可用（烧入箭头与英文标注）", s02="不可用",
         holder="University of Minnesota + NTSB 注记", status="待确认",
         basis="同上；注记本身为 NTSB 作品", note="黄色箭头与 `Inner (Western) Gusset Plate` 等字样烧在像素里"),
    dict(id="C3", f=E38 / "MVC-010F_Figure2_whiteline_640x480.jpg", orig="MVC-010F.JPG（Figure 2）",
         src="University of Minnesota（NTSB 叠线）", date="1999-08", node="U10 East",
         page=f"{P38} p3", s01="不可用（叠了白色参考线）", s02="不可用（仅作表达参考）",
         holder="University of Minnesota + NTSB 叠线", status="待确认", basis="同上",
         note="白线是 NTSB 判读痕迹，入画会被误读为实测基准"),
    dict(id="C4", f=E38 / "DSK9-29S_Figure4_640x480.jpg", orig="DSK9-29S.jpg（Figure 4）",
         src="URS", date="2003-06-12（日期戳）", node="U10 East",
         page=f"{P38} p4 右", s01="备选（需保留日期戳）", s02="备选",
         holder="URS Corporation（现 AECOM）", status="待确认", basis="图注 `Figure 4 (image DSK9-29S.jpg)`",
         note="日期戳不得去除（篡改证据外观）"),
    dict(id="C5", f=E38 / "Figure13_end_enlarged_968x535.jpg", orig="（Figure 13，放大图）",
         src="NTSB（在 MVC-010F 上放大并画参考线）", date="1999-08 原照 / 2008 处理",
         node="U10 East 板端", page=f"{P38} p11", s01="不可用", s02="不可用（仅作事实引用）",
         holder="NTSB", status="待确认", basis="NTSB 自绘分析图",
         note="红/黄/白三线为判读痕迹；同一 640 源放大约 6 倍，边缘已不可定位"),
]

# ---- 实测：尺寸 / 字节 / 日期戳 ----
def stamp_score(im):
    a = np.asarray(im.convert("RGB"), dtype=np.int16)
    h, w = a.shape[:2]
    sub = a[int(h * 0.78):, int(w * 0.55):]
    r, g, b = sub[:, :, 0], sub[:, :, 1], sub[:, :, 2]
    m = (r > 140) & (g > 55) & (g < 135) & (b < 95)
    return int(m.sum())


# 右下角日期戳：自动检测只做初筛（橙色钢梁/黄色箭头会误报），
# 下表是逐张看 `t15_stampcheck.png`（每张裁右下角）后的目视复核结果。
VERIFIED_STAMP = {
    "A07": "有（JUN 10 2003）", "A08": "有（JUN 12 2003）",
    "B06": "有（JUN 12 2003）", "B07": "有（JUN 12 2003）", "B08": "有（JUN 12 2003）",
    "C4": "有（JUN 12 2003）",
}

recs = []
for r in ROWS:
    p = Path(r["f"])
    if not p.exists():
        r["exists"] = False
        recs.append(r)
        continue
    im = Image.open(p)
    w, h = im.size
    r.update({
        "exists": True, "w": w, "h": h, "bytes": p.stat().st_size,
        "aspect": round(w / h, 4), "stamp_px_auto": stamp_score(im) if w > 200 else 0,
        "path": str(p.relative_to(SRC)),
    })
    r["date_stamp"] = VERIFIED_STAMP.get(r["id"], "无")
    r["megapixel"] = round(w * h / 1e6, 3)
    r["embed"] = "PDF 内嵌流（非相机原件）"
    r["commercial"] = "未获授权：商业使用 / 剪辑 / 裁切 / 公开发布均不可，待版权方书面许可后按许可范围"
    recs.append(r)

# ---- 同画面互校：C1 vs B04，A06 vs B01 ----
def mae(pa, pb):
    a = np.asarray(Image.open(pa).convert("RGB"), dtype=np.float64)
    b = np.asarray(Image.open(pb).convert("RGB"), dtype=np.float64)
    if a.shape != b.shape:
        b = np.asarray(Image.open(pb).convert("RGB").resize((a.shape[1], a.shape[0])), dtype=np.float64)
    return round(float(np.abs(a - b).mean()), 3)


pairs = {}
try:
    pairs["C1_vs_B04（MVC-010F 两份拷贝）"] = mae(E38 / "MVC-010F_Figure3_640x480.jpg", E39 / "p12_x48_640x480.jpeg")
    pairs["A06_vs_B01（U10 East 外侧图两份）"] = mae(E40 / "p04_x12_640x480.jpeg", E39 / "p10_x38_640x480.jpeg")
    pairs["C4_vs_B07（DSK9-29S 两份拷贝）"] = mae(E38 / "DSK9-29S_Figure4_640x480.jpg", E39 / "p13_x52_640x480.jpeg")
except Exception as e:                                            # noqa
    pairs["error"] = str(e)

# ---- CSV ----
cols = ["id", "orig", "src", "date", "node", "page", "w", "h", "megapixel", "bytes", "embed",
        "date_stamp", "s01", "s02", "holder", "status", "basis", "commercial", "note", "path"]
with open(SRC / "_candidates_t15.csv", "w", newline="", encoding="utf-8-sig") as fh:
    wr = csv.DictWriter(fh, fieldnames=cols, extrasaction="ignore")
    wr.writeheader()
    for r in recs:
        wr.writerow({k: r.get(k, "") for k in cols})

(SRC / "_candidates_t15.json").write_text(json.dumps(
    {"rows": [{k: (str(v) if isinstance(v, Path) else v) for k, v in r.items()} for r in recs],
     "duplicate_pairs_mae": pairs,
     "note": "MAE 为逐通道平均绝对差（0–255），<3 说明是同一画面的不同拷贝/压缩"}, ensure_ascii=False, indent=1),
    encoding="utf-8")

# ---- 缩略图合集 ----
COLS, TW, TH, LAB = 6, 300, 225, 58
rows_n = (len(recs) + COLS - 1) // COLS
sheet = Image.new("RGB", (TW * COLS, (TH + LAB) * rows_n + 46), (13, 14, 18))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype(r"C:\Windows\Fonts\msyh.ttc", 13)
    font_b = ImageFont.truetype(r"C:\Windows\Fonts\msyh.ttc", 16)
except Exception:
    font = font_b = ImageFont.load_default()

d.text((8, 8), "T15 · 候选档案照片合集（24 张；绿=可用于 S01/S02 候选，黄=备选或需保留日期戳，红=不可入画）",
       fill=(230, 220, 190), font=font_b)

for i, r in enumerate(recs):
    cx, cy = (i % COLS) * TW, (i // COLS) * (TH + LAB) + 46
    if not r.get("exists"):
        d.text((cx + 6, cy + 40), f"{r['id']}\n文件缺失", fill=(220, 90, 90), font=font)
        continue
    im = Image.open(Path(r["f"])).convert("RGB")
    im.thumbnail((TW - 8, TH - 8), Image.LANCZOS)
    sheet.paste(im, (cx + 4, cy + TH - im.size[1] - 4))
    verdict = "候选" if r["s01"].startswith(("候选", "主候选")) else ("备选" if "备选" in r["s01"] or "备选" in r["s02"] else "不可用")
    color = {"候选": (110, 200, 140), "备选": (225, 185, 90), "不可用": (215, 95, 95)}[verdict]
    d.rectangle([cx, cy, cx + TW - 1, cy + TH], outline=color, width=2)
    d.text((cx + 4, cy + TH + 2), f"{r['id']}  {r['orig'][:22]}", fill=(235, 235, 235), font=font)
    d.text((cx + 4, cy + TH + 18), f"{r['w']}×{r['h']}  {r['date_stamp']}", fill=color, font=font)
    d.text((cx + 4, cy + TH + 34), f"{r['node'][:24]}", fill=(150, 155, 165), font=font)

sheet.save(EV / "t15_candidates_sheet.png")
print("csv/json/sheet 已生成")
for r in recs:
    print(f"  {r['id']} {r.get('w')}x{r.get('h')} {r.get('bytes',0):>8} {r.get('date_stamp','-'):>10} {r['status']} {r['s01'][:12]:<12} {r['s02'][:16]}")
print("重复对 MAE:", json.dumps(pairs, ensure_ascii=False))
