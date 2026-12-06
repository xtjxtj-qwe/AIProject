# T15 素材来源登记（原始档案）

下载日期按项目实际落盘时间记录；SHA256 为本次复算值。

| 卷宗 | 文件名 | 体积 (B) | 页数 | SHA256 | 来源 URL | 下载日期 |
|---|---|---|---|---|---|---|
| #39 | NTSB_39_PreCollapse_Images_U10_L11.pdf | 2,737,886 | 21 | `65C1446C6EA2C63F8693EB78B2A1090FD806FF7476ED2883114EC5450766BC60` | https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=.PDF&FileName=Pre-Collapse+Images+-+Nodes+U10+and+L11-Master.PDF&ID=40295468 | 2026-12-05 前（项目既有，T15 复核） |
| #38 | NTSB_38_GussetPlate_PhotoMeasurements.pdf | 1,039,166 | 38 | `E9D4F12E7D3C0C3D6C1EC80B7D72B0575543507568A672DCA6AB32EDC2FFB906` | https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=.PDF&FileName=Specialist%27s+Study+Report+Gusset+Plate+Photograph+Measurements-Master.PDF&ID=40300198 | 2026-12-05 前（项目既有，T15 复核） |
| 40290162 | NTSB_40290162_Photos_of_I35W_Bridge.pdf | 4,513,060 | 26 | `3E76E0FD77D0911D69585F14D74BED7B143C79E8AC5C058F6BBC1DEA4F49E8F2` | https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=.PDF&FileName=Photos+of+I-35W+bridge-Master.PDF&ID=40290162 | 2026-12-06 |

内嵌图抽取件目录：`_extract39_full/`（#39，41 图）、`_extract/`（#38，逐页）、`_extract_40290162/`（40290162，45 图）；
各目录内 `_manifest.json` 记录文件、像素尺寸与字节数，`_pages_text.json` 记录逐页文本（图注原文可查）。
图注与图片的配对结果：`_catalog_pairing.json`。
重算校验：`python -X utf8 test-evidence/t15/t15_survey.py`（下载）、`t15_extract39.py`（抽取）、`t15_pair.py`（配对）、`15_catalog.py`（清单）。
