# WPA 第二幕 P06–P10｜变更记录

- **任务编号**：`T131-WPA-ACT2-P06-P10`
- **输入基线**：`8dcd35c75459ad54aa098ed4463e8e8a3ab3d759`
- **执行起点 HEAD**：`5db54c6b7666276af8ff76163da67c8b127ab750`
- **主提交**：`1980b61424679e3a8259603b1723d7356d4f963d`
- **回填提交**：`f78d8d1a60c4c73dc93fdc971ca02e68ca3a5410`
- **日期**：2026-12-07

---

## 1. 变更范围

本轮为**新增第二幕独立工程**，不修改已验收内容。

| 范围 | 变更 |
|---|---|
| `Phase4/04_WP-A_第二幕P06-P10/` | 新增独立 Remotion 工程、源码、预览、证据、报告、日志 |
| `tasks/reports/T131-WPA-ACT2-P06-P10.md` | 新增任务报告 |
| `tasks/claimed/T131-WPA-ACT2-P06-P10.md` | 新增领取记录（交付前补记） |
| `tasks/STATUS.md` | 更新本任务、基线、提交 SHA 与状态 |
| `Phase2/`、`Phase3/`、`资产/` | **无变更** |
| `Phase4/02_WP-A_第一幕P01-P05/` | **无变更**；未重渲 |
| 75 秒 Phase 3 预览 | **未重渲** |
| P11–P16、WP-B/WP-C | **未启动** |
| 旁白、音乐、混音 | **未制作** |

---

## 2. 新增工程文件

### 2.1 工程与源码

| 文件 | 说明 |
|---|---|
| `package.json` | 工程名 `t131-wpa-act2-p06-p10`；Remotion/React/TypeScript 版本锁定 |
| `tsconfig.json` | TypeScript 配置 |
| `src/index.ts` | Remotion 入口 |
| `src/Root.tsx` | 6 个 Composition |
| `src/theme.ts` | WPA 色板、字号、缓动令牌 |
| `src/scenes/Act2.tsx` | 五段 Sequence，边界 0/540/1080/1620/2160/2760 |
| `src/scenes/P06StructureLesson.tsx` | P06 结构层级 |
| `src/scenes/P07TwoRecords.tsx` | P07 两次记录示意轮廓 |
| `src/scenes/P08MeasurementMethod.tsx` | P08 测量方法 |
| `src/scenes/P09CalibrationDeflection.tsx` | P09 标定与端部偏移 |
| `src/scenes/P10RangeAndSixteenEnds.tsx` | P10 区间与 16 端 |
| `src/components/WpaFrame.tsx` | 统一画框/标题/脚注 |
| `src/components/Tag.tsx` | 标签 |
| `src/components/BridgeElevation.tsx` | 桥梁立面 |
| `src/components/Truss.tsx` | 单榀桁架 |
| `src/components/Gusset.tsx` | 节点板几何 |
| `src/components/gusset-b0.ts` | 节点板路径数据 |
| `src/lib/anim.ts` | 动画工具 |
| `src/lib/bridge.ts` | 桥梁几何常量 |

- 源码合计 17 个 `.ts/.tsx` 文件，约 1,932 行。
- 组件从 P01–P05/Phase 3 **复制后适配**；Phase 3 原文件未改。
- `public/` 无外部图片、字体或影像资产。
- `node_modules` 为开发期 Junction，未复制、未提交。

### 2.2 预览

| 文件 | 规格 | 字节 |
|---|---|---:|
| `preview/P06.mp4` | 18 s / 540f | 889,169 |
| `preview/P07.mp4` | 18 s / 540f | 607,278 |
| `preview/P08.mp4` | 18 s / 540f | 1,145,304 |
| `preview/P09.mp4` | 18 s / 540f | 549,879 |
| `preview/P10.mp4` | 20 s / 600f | 827,556 |
| `preview/A2_act2_01-26_02-58.mp4` | 92 s / 2760f | 4,014,257 |

### 2.3 证据

- `evidence/keyframes/`：15 张最终关键帧（每镜 3 张）；同目录保留早前迭代静帧，作为过程证据，不替代最终帧。
- `evidence/五镜联络图_P06-P10.png`：2400×1080。
- `evidence/P10统计格数核对图.png`：1920×1080。
- `evidence/cuts/CUT_00_start_P06.png` … `CUT_05_end_P10.png`：6 张切点对照。
- `evidence/cuts/frames/`：10 张切点原始帧。

### 2.4 报告与日志

- `report/WPA_第二幕实施报告.md`
- `report/WPA_第二幕事实与画面核对表.md`
- `report/WPA_第二幕技术质检报告.md`
- `report/WPA_第二幕变更记录.md`（本文件）
- `logs/`：`tsc_final.log`、`compositions_final.log`、`render_P06..P10.log`、`render_exit_codes.txt`、`ffprobe_*.json`、`decode_act2_final.log`、`blackdetect_act2_final.log`、`blackframe_100_16.log`、`blackframe_98_32.log`、`freezedetect_act2_final.log`、`luma_frames_final.txt`、`luma_stats_final.txt`、`protection_check.txt`、`audio_check.txt`、`qa_summary.txt`、`concat_list.txt`、`SHA256SUMS.txt`。

---

## 3. 视觉迭代记录

| 轮次 | 镜头 | 问题 | 处理 | 结果 |
|---|---|---|---|---|
| 1 | P07 | 外鼓曲线画在 `clipPath` 内，被直线轮廓裁掉 | 将曲线并入 `cardPath`，移出裁剪组 | 外鼓明显，与板面边缘一体 |
| 2 | P08 | `标定对象：图纸跨度` 与“未弯基准/错开画”在 f500 重叠 | 移到标尺右侧 `y=edgeTop+96..160`，拆三行短标签 | 无重叠；明确“不是 ½ in” |
| 3 | P06 | 258–326 帧单榀/节点板双曝光；首帧标题未立即可见 | 252–262 帧极短交接；标题首帧可见；层级计数 1/3→3/3 | f300 仅节点板；首帧非空 |
| 4 | P10 | `朝西 · 受压侧` 与网格标题重叠 | 移到标题右侧，箭头指向左侧 | f520 无重叠 |
| 5 | P10 | 79.9–80.9 s 图表已退、网格仅 3 格，出现空场 | 先立 4×4 空网格，再逐格填充；图例提前到 210–255 帧 | 80.5 s 已显示 16 格与四类数字 |
| 6 | P10 | 78.2–78.8 s 图表淡出→网格未起的低亮度交接 | 多轮调整 `chartOut 170–200`、`gridChrome 200–220`、`cellBase 200–206` | 仍有约 0.6 s 低亮度过渡；非纯黑，保留待审核 |

- 每次修正后重新渲染对应单镜，再重新拼接合辑；最终预览哈希见技术质检报告第 10 节。
- 未保留旧 mp4 作为最终交付；旧迭代静帧仅作过程证据。

---

## 4. 未变更/未启动清单

- 未修改 `Phase3/01_工具与Skill评估`、`Phase3/02_…`、`Phase3/03_批次A_S01-S10` 等已验收源码、Root、主题、预览、证据。
- 未修改 `Phase2/`、`资产/`。
- 未修改 `Phase4/01_整片审核与成片准备/` 的 V1.2 文档。
- 未修改 `Phase4/02_WP-A_第一幕P01-P05/` 的任何文件；99 项哈希一致。
- 未重渲 Phase 3 75 秒预览，未重渲 P01–P05。
- 未启动 P11–P16、WP-B/WP-C。
- 未录制旁白、未制作音乐/音效、未混音。

---

## 5. Git 交付说明

- 本轮所有新增文件位于 `T131：工程事故后，调查人员如何找到真正原因/Phase4/04_WP-A_第二幕P06-P10/`。
- 仓库根 `tasks/` 保持原位；未在仓库根新建 `Phase4/` 或第二个 T131 目录。
- 主提交与回填提交 SHA 在提交后回填；本文件不以占位符冒充实际 SHA。
- 交付状态：**待 GPT 审核**。

状态：**待 GPT 审核**。


