# 批次 A · Q3 最终补证与统计勘误 · 执行报告 V1.3

- 基线提交：`121b6ee2179dea7c10efedb445e57307cfc033a6`
- 执行日期：2026-12-05
- 依据：《T131 · 批次 A · Q3 最终补证与统计勘误》
- 关系：V1.0 / V1.1 / V1.2 **均未覆盖**；本文件为补正版
- 范围：像素格式补证、FFmpeg 版本锁定说明、分类子统计勘误

---

## 1. 修改前后对照

| 项 | 修改前（V1.2 及更早） | 修改后（V1.3） |
|---|---|---|
| 复算解码输出格式 | `yuv420p`，并**推定**"样本值相同、仅 range 标记不同" | **直接输出 `yuvj420p`**，与滤镜输入一致；另做字节级实测：11 个文件前 5 帧两种格式 rawvideo **SHA-256 完全相同**（`format-check.log`） |
| 像素一致性证据 | 仅凭平面尺寸相同推定 | 逐文件字节比对，11/11 一致，有日志 |
| 复算范围 | 11 个文件（已跑） | 11 个文件**以 yuvj420p 重跑**，JSON 全量更新（含 `source_pix_fmt`、`decoded_pix_fmt`、`decode_command`、`ffmpeg_version`、`libavfilter_version`） |
| FFmpeg 版本 | 只写"ffmpeg 9.1" | 完整版本行、构建链、`libavfilter 12.8.100`、`-h filter=freezedetect` 自述全部留档；**明确声明二进制无法对应到 git commit**，不声称源码版本已锁定 |
| 区间比对 | 人工对照表格 | 脚本全量比对 11 文件 **28 段**，容差 0.002 s，结果全部一致（`interval-match.log`） |
| B 子统计 | "B 7 段，其中 **5** 段含误报成分" | "B 7 段，其中 **6** 段含误报成分"（5、6、8、9、11、14；第 7 段纯 B） |

> V1.2 报告文件本身按"不覆盖历史"的要求**未改动**，其中的子统计错误由本文件勘误，并在《测试执行说明》中同步更正。

## 2. 像素格式补证（任务第一节）

**源流实测**：`h264 / yuvj420p（8 bit 4:2:0）/ color_range=pc / bt470bg / 1920×1080 / 30fps`。

**改法**：`recheck_freezedetect.py` 的解码命令改为
`ffmpeg -v error -i <file> -f rawvideo -pix_fmt yuvj420p -`
——直接保留滤镜输入端对应的 YUV 样本，不做隐式转换。每个 JSON 内记录 `decoded_pix_fmt=yuvj420p` 与该命令原文。

**等价性实测**（不是推定）：`verify_pixfmt.py` 对 11 个文件各取前 5 帧，分别以两种 pix_fmt 输出 rawvideo 比对：

- 字节数：两路均为 15,552,000 字节（5 帧 × 3,110,400）；
- SHA-256：11/11 完全相同；
- 记录：`freeze-recheck/format-check.log`。

**重跑结果**：区间与 MAFD 与上一版完全一致——这符合预期，因为样本本就相同；现在这一点有实测支撑，而不是靠"平面尺寸一致"推断。

## 3. FFmpeg 版本锁定（任务第二节）

| 项 | 值 |
|---|---|
| 版本行 | `ffmpeg version 9.1-full_build-www.gyan.dev Copyright (c) 2000-2026` |
| 构建 | gcc 16.2.0 (Rev6, MSYS2)，静态构建 |
| libavfilter | `12. 8.100` |
| 滤镜参数自述 | `n/noise` double 0–1 默认 0.001；`d/duration` 默认 2 s（`freezedetect-help.txt`） |

**锁定程度**：确认"行为一致"，**不确认**"源码版本精确锁定"。原因：gyan.dev 构建包不含 commit 元数据，`ffmpeg -version` 也不输出 `N-xxxxx` 或 commit hash，无法把二进制映射到具体提交。因此报告中一律表述为"实现依据为官方 `libavfilter/vf_freezedetect.c`，运行版本行为与之一致"。

## 4. 分类子统计勘误（任务第三节）

表格中标注 `B＋〔误报〕` 的段为 5、6、8、9、11、14，共 **6 段**；再加纯 B 的第 7 段（S06 透视校正，`t=anim(6,24)` 完成后停顿），B 共 **7 段**。

**更正后**：A 2（1、3）｜B 7（其中 **6** 段含误报成分）｜C 0｜纯〔误报〕4（4、10、12、13）｜待核实 1（2），合计 14。

主分类未因本次像素补证改变——重跑后区间与 MAFD 均未变，S02 仍标待核实。

## 5. 复算与比对结果（任务第一节 5–6 条）

- **区间一致性**：11 文件、28 段，起点与可比对终点**全部一致**（`interval-match.log`，容差 0.002 s）。
- **段内 MAFD**：14 段段内全部 ≤ 0.0005，端点全部 > 0.0005；贴近阈值的三段为第 10（0.000498）、12（0.000398）、13（0.000500，恰在 `<=` 边界）。
- **单镜头**：10 个文件区间与日志一致（`freeze-recheck/README.md` 第 7 节）。

## 6. 本轮变更文件

**修改**

1. `test-evidence/freeze-recheck/recheck_freezedetect.py`（yuvj420p 直出 + 元数据字段）
2. `test-evidence/freeze-recheck/README.md`（版本锁定、格式补证、比对结果重写）
3. `test-evidence/freeze-recheck/summary2.py`、`summary.py`（沿用）
4. `test-evidence/测试执行说明.md`（格式与版本说明、B 子统计更正、修订记录）
5. `test-evidence/freeze-recheck/results/*.recheck.json`（11 个，全部重算）

**新增**

6. `test-evidence/freeze-recheck/verify_pixfmt.py`
7. `test-evidence/freeze-recheck/compare_intervals.py`
8. `test-evidence/freeze-recheck/format-check.log`
9. `test-evidence/freeze-recheck/interval-match.log`
10. `test-evidence/freeze-recheck/ffmpeg-version.txt`、`ffprobe-version.txt`
11. `test-evidence/freeze-recheck/freezedetect-help.txt`
12. `T131_Phase3_批次A四项整改执行报告_V1.3.md`（本文件）
13. `checksums/SHA256_批次A结构版_V1.4.md`（本次起把 `测试执行说明.md` 纳入清单）

**未触碰**：全部 MP4、Remotion 源码与动画、Phase 2 A01–A08、A06、S01/S02/S07 方案图。

## 7. 阶段状态

**批次 A 等待人工最终复核。**

- 不宣布验收通过；
- 不进入批次 B/C。
