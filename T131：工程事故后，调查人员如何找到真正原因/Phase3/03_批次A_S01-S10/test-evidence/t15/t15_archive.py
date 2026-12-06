#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T15 · 归档分层：
  candidates/  —— 24 条候选的独立副本（命名带编号，便于对照 CSV），原始抽取件一律不动
  approved/    —— 正式可用；当前为空，只放 README 说明为什么空
另输出 _sources_t15.md：三份卷宗的来源网址、下载日期、体积、SHA256
"""

import hashlib
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
SRC = ROOT / "资产" / "Phase3" / "源照片"
CAN = SRC / "candidates"
APV = SRC / "approved"

HOLDER = {
    "University of Minnesota": "UMN",
    "URS Corporation": "URS",
    "NTSB": "NTSB",
    "MnDOT": "MnDOT",
}


def node_tag(node: str) -> str:
    if node.startswith("U10 East"):
        return "U10East"
    if node.startswith("U10 West"):
        return "U10West"
    return "FullBridge"


def holder_tag(holder: str) -> str:
    for k, v in HOLDER.items():
        if k in holder:
            return v
    return "NA"


def year_tag(date: str) -> str:
    import re
    m = re.match(r"(\d{4})(?:-(\d{2}))?", date)
    if not m:
        return "NA"
    return m.group(1) + (m.group(2) or "")

rows = json.loads((SRC / "_candidates_t15.json").read_text(encoding="utf-8"))["rows"]

CAN.mkdir(exist_ok=True)
APV.mkdir(exist_ok=True)

copied, skipped = [], []
for r in rows:
    src = Path(r["f"])
    if not src.exists():
        skipped.append(r["id"])
        continue
    yr = r["date"][:4]
    mon = r["date"][5:7]
    when = year_tag(r["date"])
    holder = holder_tag(r["holder"])
    node = node_tag(r["node"])
    name = f'T15-{r["id"]}_{node}_{when}_{holder}_{r["w"]}x{r["h"]}{src.suffix.lower()}'
    dst = CAN / name
    shutil.copy2(src, dst)
    copied.append((r["id"], name, dst.stat().st_size))

(APV / "README.md").write_text(
    "# approved —— 当前为空\n\n"
    "本目录只存放**已确认可用**或**已获得书面授权**的档案图片，供 S01 / S02 素材槽直接取用。\n\n"
    "截至 2026-12-06（T15 归档时）：**0 张**。24 条候选全部为「待确认」，无任何一份许可文件，"
    "因此本目录刻意保持空白；`src/scenes/PhotoArchive.tsx`、`src/scenes/PhotoStructure.tsx` 的素材槽也仍然留空。\n\n"
    "取得下列任一证据后，才可把文件放进本目录，并在 `_candidates_t15.csv` 的「授权状态」列改为对应档位：\n\n"
    "1. 版权方（University of Minnesota / URS Corporation（现 AECOM）/ MnDOT / NTSB）出具的书面许可；\n"
    "2. 版权方公开声明该作品为公有领域或采用可用许可（须附声明原文与链接）；\n"
    "3. 美国联邦政府雇员职务作品的确认（17 U.S.C. §105(a)）——**仅**对确证为联邦雇员拍摄、且不含第三方投稿内容的图片成立。\n\n"
    "禁止把项目自行绘制的结构图、矢量板件截图放进本目录。\n",
    encoding="utf-8")

pdfs = [
    ("NTSB_39_PreCollapse_Images_U10_L11.pdf", "#39",
     "https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=.PDF&FileName=Pre-Collapse+Images+-+Nodes+U10+and+L11-Master.PDF&ID=40295468",
     "2026-12-05 前（项目既有，T15 复核）"),
    ("NTSB_38_GussetPlate_PhotoMeasurements.pdf", "#38",
     "https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=.PDF&FileName=Specialist%27s+Study+Report+Gusset+Plate+Photograph+Measurements-Master.PDF&ID=40300198",
     "2026-12-05 前（项目既有，T15 复核）"),
    ("NTSB_40290162_Photos_of_I35W_Bridge.pdf", "40290162",
     "https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=.PDF&FileName=Photos+of+I-35W+bridge-Master.PDF&ID=40290162",
     "2026-12-06"),
]
lines = ["# T15 素材来源登记（原始档案）", "",
         "下载日期按项目实际落盘时间记录；SHA256 为本次复算值。", "",
         "| 卷宗 | 文件名 | 体积 (B) | 页数 | SHA256 | 来源 URL | 下载日期 |",
         "|---|---|---|---|---|---|---|"]
for fn, tag, url, dl in pdfs:
    p = SRC / fn
    if not p.exists():
        lines.append(f"| {tag} | {fn} | 缺失 | - | - | {url} | {dl} |")
        continue
    h = hashlib.sha256(p.read_bytes()).hexdigest().upper()
    pages = {"#39": 21, "#38": 38, "40290162": 26}[tag]
    lines.append(f"| {tag} | {fn} | {p.stat().st_size:,} | {pages} | `{h}` | {url} | {dl} |")
lines += ["",
          "内嵌图抽取件目录：`_extract39_full/`（#39，41 图）、`_extract/`（#38，逐页）、`_extract_40290162/`（40290162，45 图）；",
          "各目录内 `_manifest.json` 记录文件、像素尺寸与字节数，`_pages_text.json` 记录逐页文本（图注原文可查）。",
          "图注与图片的配对结果：`_catalog_pairing.json`。",
          "重算校验：`python -X utf8 test-evidence/t15/t15_survey.py`（下载）、`t15_extract39.py`（抽取）、`t15_pair.py`（配对）、`15_catalog.py`（清单）。",
          ""]
(SRC / "_sources_t15.md").write_text("\n".join(lines), encoding="utf-8")

print(f"candidates: {len(copied)} 个")
for c in copied:
    print("  ", c[0], c[1], c[2])
print("skipped:", skipped)
print("approved/README.md 已写")
print("_sources_t15.md 已写")
