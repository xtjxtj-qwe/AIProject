# WPA 第二幕 P06–P10｜实施报告（FIX01）

- **任务编号**：`T131-WPA-ACT2-P06-P10-FIX01`
- **关联任务**：`T131-WPA-ACT2-P06-P10`
- **任务书**：`tasks/inbox/T131_WP-A_第二幕P06-P10_审核补正_FIX01.md`（提交 `a349c8d6f176b0afca2c1597a84d2cc51c1d86c0`）
- **输入基线**：`b24f216c6877e71dd7368aebd78be0736e47713c`
- **状态**：**待 GPT 审核**（不自行宣布通过）
- **日期**：2026-12-07

---

## 1. FIX01 结果摘要

本轮只做两处画面修复，不重做五镜：

1. **P06 末段**：关闭 `GussetB0` 的 `members`，清除节点板上方空心矩形与右下长斜线；将“内侧板”引线移到板下缘外，避免穿过板面。
2. **P10 交接**：把区间图淡出与 4×4 网格建立改为短重叠；最终参数 `chartOut 190–196`、`gridChrome 189–195`、`cellBase 190–195`、`chartLabelsOut 175–190`。目标区间不再触发 `blackdetect`；f195 仍有一层极淡的旧图表色带/轴线，f196 起完全退出，已在证据图中如实保留。

最终预览：

| 文件 | 规格 | 字节 | SHA256 |
|---|---|---:|---|
| `preview/P06.mp4` | 540f / 18.000000 s / 1920×1080 / 30fps / H.264 / 无音轨 | 884,428 | `b14ce56d6d058a5af6bf6cd6cee7c6b58f6bffb559fcb692f7688c6b3851cd29` |
| `preview/P10.mp4` | 600f / 20.000000 s / 1920×1080 / 30fps / H.264 / 无音轨 | 707,353 | `bd9fda7ee6a6f7c3e7635c2923bc98a586b32aea71b51a9474773f938760bedb` |
| `preview/A2_act2_01-26_02-58.mp4` | 2760f / 92.000000 s / 1920×1080 / 30fps / H.264 / 无音轨 | 3,889,313 | `1c4245c467c3940c9f38b3d4a6c4a04c52f2ead882dd5311b44c0b3799f9bfa6` |

P07/P08/P09 未重渲，沿用上一轮已验收单镜；合辑直接复用其现有 mp4。

---

## 2. 两处修复

### 2.1 P06｜节点板末段

源码：`src/scenes/P06StructureLesson.tsx`

- `GussetB0` 调用由默认开启 `members` 改为 `members={false}`，节点板上方空心矩形与下弦长斜线不再绘制。
- 未修改 `src/components/Gusset.tsx`，其他场景不受影响。
- 保留节点板主体、铆钉阵列、左侧“受压斜杆”多边形及标签、`节点板` 标签。
- “内侧板”引线起点从板内 `(810,770)` 移到板下缘外 `(786,812)`，终点 `(722,870)`，避免引线穿过板面主体。
- 镜头时长、标题、脚注、层级文字、其他阶段画面未改。

检查帧：`evidence/keyframes/KF_P06_000/135/500.png`，以及 `evidence/P06修正对照_FIX01.png`。f500 节点板主体干净，空心大矩形与右下长斜线消失；左侧受压斜杆仍可读。

### 2.2 P10｜区间图 → 16 端网格

源码：`src/scenes/P10RangeAndSixteenEnds.tsx`

最终参数：

```text
chartTextIn     62–118
chartCountIn    170–205
chartLabelsOut  175–190
chartText       chartTextIn * chartLabelsOut
chartCount      chartCountIn * chartLabelsOut
chartOut        190–196
gridChrome      189–195
cellBase        190–195
direction       200–240
legendIn        210–255
totalIn         255–315
footerIn        315–380
```

- 网格标题/框架在区间图完全退出前出现；4×4 网格先整体可见，再逐格强调。
- 区间图顶部小标题、`0.69–0.81 in` 数字与“照片测量范围”文字在 175–190 帧提前淡出，避免和网格标题叠字。
- 目标区间 `78.233–78.833 s` 不再出现 `blackdetect` 事件；`blackframe=100:16` 仍为 0 事件。
- 真实残留：f195 仍能看到极淡的旧图表色带/轴线，f196 起完全退出。该状态没有被写成“完全没有重叠”，审核时以 `evidence/P10过渡对照_FIX01.png` 为准。

检查帧：`evidence/P10_transition_FIX01/f186/190/193/194/195/196/200/205/520.png`；对照图：`evidence/P10过渡对照_FIX01.png`。

---

## 3. 工程与基线

- 工程根：`T131：工程事故后，调查人员如何找到真正原因/Phase4/04_WP-A_第二幕P06-P10/`
- 独立 Remotion 工程；17 个 `.ts/.tsx` 文件，6 个 Composition；`public/` 无外部图片、字体或影像资产。
- 未修改 P01–P05、Phase 3、Phase 2 与资产目录；未重渲 75 秒预览；未启动 P11–P16、WP-B/WP-C、旁白、音乐或混音。
- 旧版 P06/P10/合辑、旧关键帧/联络图/核对图已归档到 `evidence/obsolete/`，并写明“仅追溯，不得作为最终审核依据”。

---

## 4. 回归验证

| 项 | 结果 |
|---|---|
| `tsc --noEmit` | 退出码 0；`logs/fix01_tsc.log` |
| `remotion compositions src/index.ts` | 退出码 0；6 个 Composition；`logs/fix01_compositions.log` |
| P06 渲染 | 退出码 0；`logs/fix01_render_P06.log` |
| P10 渲染 | 退出码 0；`logs/fix01_render_P10.log` |
| 92 秒合辑拼接 | 退出码 0；`logs/fix01_concat.log` |
| 全片解码 | 退出码 0；`logs/fix01_decode.log` |
| `blackdetect d=0.04:pix_th=0.10` | 仅 2 段：54.000–56.833 s、72.000–74.100 s；目标 78.233–78.833 s **无事件** |
| `blackframe=100:16` | 0 事件；`logs/fix01_blackframe_100_16.log` |
| 逐帧亮度 | 2760 帧；`YAVG_MIN=13.8887`（f2172 / 72.400 s），`YAVG_MAX=21.1494`（f1047），`YMAX_MIN=255`，`YDIF_MAX=9.98264`（f2171） |
| P10 f186–210 | 25 帧；`YAVG` 14.2984–15.3571，均值 15.0209；没有纯黑空场，但仍是深色视觉，不能仅凭 `blackframe=0` 宣称“亮度完全没问题” |
| 合辑规格 | 2760 帧 / 92.000000 s / 1920×1080 / 30fps / H.264 / 无音轨 |
| P01–P05 保护 | Git 零差异；旧哈希清单 95/99，4 份文档为归档迁移路径改写后的既有滞后，非本轮修改 |

亮度原始数据：`logs/fix01_luma_raw.txt`、`logs/fix01_luma_frames.csv`、`logs/fix01_luma_stats.txt`。P10 过渡的 25 帧明细在同一 stats 文件内。

---

## 5. 新旧哈希

| 文件 | 旧版（FIX01 前） | 新版（FIX01） |
|---|---|---|
| `P06.mp4` | `19ea37999ab54d6268a48c55bc75ad789fafa5dc01bd9e0e51089de53a4db64f` / 889,169 B | `b14ce56d6d058a5af6bf6cd6cee7c6b58f6bffb559fcb692f7688c6b3851cd29` / 884,428 B |
| `P10.mp4` | `c2dad94277e651681b9f730f02e3c155e84cdbba9ca038e61ad16a9c304d8074` / 827,556 B | `bd9fda7ee6a6f7c3e7635c2923bc98a586b32aea71b51a9474773f938760bedb` / 707,353 B |
| `A2_act2_01-26_02-58.mp4` | `ace18a99dfb31669e7aece1532c5e07ae8f40fb3bfd77f3f45fac90d657495f8` / 4,014,257 B | `1c4245c467c3940c9f38b3d4a6c4a04c52f2ead882dd5311b44c0b3799f9bfa6` / 3,889,313 B |

旧版媒体与旧证据在 `evidence/obsolete/`，仅作追溯；最终审核只引用新版。

---

## 6. 证据与交付

- 最终关键帧：`evidence/keyframes/KF_P06_000/135/500.png`、`KF_P10_000/270/570.png`，以及 P07/P08/P09 的 9 张既有最终帧。
- 五镜联络图：`evidence/五镜联络图_P06-P10.png`（由最终 mp4 抽帧重建）。
- P06 前后对照：`evidence/P06修正对照_FIX01.png`。
- P10 过渡抽查：`evidence/P10过渡对照_FIX01.png`；原始帧在 `evidence/P10_transition_FIX01/`。
- P10 统计核对：`evidence/P10统计格数核对图.png`（最终 f520）。
- 切点证据：`evidence/cuts/CUT_00…CUT_05.png` 与 `evidence/cuts/frames/`，P06/P10 相关帧已按最终 mp4 重出。
- 报告：本文件、`WPA_第二幕技术质检报告.md`、`WPA_第二幕事实与画面核对表.md`、`WPA_第二幕变更记录.md`。
- 仓库台账：`tasks/reports/T131-WPA-ACT2-P06-P10-FIX01.md`、`tasks/claimed/T131-WPA-ACT2-P06-P10-FIX01.md`、`tasks/STATUS.md`。
- 工具脚本：`tools/fix01_evidence.ps1`、`tools/fix01_cuts.ps1`，用于从最终帧重建证据图。

---

## 7. 未完成与限制

1. **未连续观看 92 秒全片**。本轮只做自动解码、逐帧亮度、最终关键帧、P10 过渡抽查、联络图与切点静帧检查；不能写成“人工观看通过”。
2. **P10 过渡仍是深色视觉**。目标区间已无 `blackdetect` 事件，f195 网格完整可见；但 `YAVG` 只有约 15，且 f195 仍有极淡旧图色带/轴线。是否接受由 GPT 审核判断。
3. **全片仍有 2 段 `blackdetect`**：54.000–56.833 s（P09 开场）和 72.000–74.100 s（P10 开场），均为深色底；不能写成“全片零报警”。
4. **P09 静音窗口未在混音版验证**：本批无音轨，只做到“不添加新文字/音频、画面保持”。
5. **P07 为示意轮廓**，不是原始照片；后续不得当作档案影像。
6. **未制作 P11–P16、4:48 整片、旁白、音乐、最终混音**；未启动 WP-B/WP-C。

---

## 8. 审核建议

- P06：重点看 f300/f420/f500，确认节点板主体干净、无空心矩形/长斜线、受压斜杆与“内侧板”引线仍指向正确对象。
- P10：重点看 `P10过渡对照_FIX01.png` 的 f190–f196，确认网格在区间图退出前建立、没有可感知空场；同时注意 f195 的极淡残留。
- 事实口径：`0.69–0.81 in` 是照片测量范围；16 端仍为 `7 检出 / 5 未见 / 2 无法判定 / 2 无影像`，`7+5+2+2=16`；`朝西 · 受压侧`；`未见 ≠ 无变形`。
- 保护范围：P01–P05、Phase 3、Phase 2、资产未被修改；P07/P08/P09 未重渲。

状态：**待 GPT 审核**。不自行标记通过。
