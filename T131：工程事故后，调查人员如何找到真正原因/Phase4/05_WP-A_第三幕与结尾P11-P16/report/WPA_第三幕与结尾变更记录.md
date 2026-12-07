# WPA 第三幕与结尾｜变更记录

- 任务：`T131-WPA-ACT3-END-P11-P16`
- 日期：2026-12-07
- 状态：**待 GPT 审核**

## 1. 工程建立

- 新建独立 Remotion 工程：`Phase4/05_WP-A_第三幕与结尾P11-P16/`。
- 从已验收第二幕工程复制并保持不变的工程底座：`package.json`、`tsconfig.json`、`remotion.config.ts`、`src/theme.ts`、`src/lib/anim.ts`、`src/components/WpaFrame.tsx`、`src/index.ts`。
- `node_modules` 使用指向第二幕工程的 Junction，仅本机构建；交付排除。
- `package.json` 的 name/description 改为第三幕工程。

## 2. 新建源码

| 文件 | 作用 |
|---|---|
| `src/components/ModelPanelWpa.tsx` | P13/P14/P15 共用 560×480 斜杆—节点板示意；固定 `HERO = {x:414,y:58,k:1.95}` 与几何常量 |
| `src/scenes/ConditionShot.tsx` | P13/P14 唯一实现；唯一几何变量 `bowed` |
| `src/scenes/P13FlatCondition.tsx` | 条件 A：平板 → 桥内侧 |
| `src/scenes/P14BowedCondition.tsx` | 条件 B：含弯曲 → 桥外侧 |
| `src/scenes/P11DesignDocuments.tsx` | 图纸桌、节点详图、计算书、红框、局部放大；不复制 #59 |
| `src/scenes/P12MeasuredVsSet.tsx` | 照片测量 0.69–0.81 in vs 模型设定 0.5 in |
| `src/scenes/P15DirectionCompare.tsx` | 三列方向对照 + 边界行 |
| `src/scenes/P16Conclusion.tsx` | NTSB 三层结论、片名、来源页、最后 24 帧黑场 |
| `src/scenes/Act3.tsx` | A3/A3+A4 组合；A3 2580 帧 |
| `src/Root.tsx` | 8 个 Composition |

## 3. 视觉迭代

1. **P12**：删除右栏底部与结论条重复的说明，避免文字拥挤；最终保留“不同节点，不可互相代入”结论条。
2. **P15**：结论条由贴近三列改为下移到 `y=736`，列面板高度改为 500，增加分隔；边界行保留在 `y=884` 以下。
3. **P16 时间线映射**：任务书给出的是 120 帧量级的分段提示（0–48 / 48–72 / 72–96 / 96–120），P16 实际 720 帧；按 720/120 = 6 倍展开：
   - 三层：0–60 / 60–120 / 120–180 帧依次出现，180–288 帧保持；
   - 压暗：288–330 帧；
   - 片名：312–348 帧淡入（与压暗末段交叠），558–576 帧淡出；
   - 来源页：576–612 帧淡入，持续到 696；
   - 最后 24 帧：696–720 全黑。
   该映射作为实现解释写入报告，未声称与任务书原始帧号逐字一致。
4. **P16 压暗后空场修复（22:14）**：
   - 首轮按 6 倍映射把片名放在 432 帧，288–330 压暗结束后出现 330–431 约 3.4 秒纯黑空场；f340 关键帧全黑，`blackframe` 在 327 帧起跳。
   - 改为片名 **312–348 帧**淡入，与压暗末段交叠：f340 片名已可见；P16 `blackframe` 由 133 帧降到 **26 帧**（576–577 来源页转场 2 帧 + 696–719 设计黑场 24 帧），压暗后空场消失。
   - 只改 P16 片名进入时点，未改三层结论、来源页、最后 24 帧黑场、其他五镜或 A1/A2。
   - 重渲 P16，重建 A4、完整 288 秒合辑，重跑规格、解码、黑场/黑帧、逐帧亮度与哈希。
5. **切点首帧黑闪修复（21:43–21:48）**：
   - 技术检查发现 P11–P15 每段 f0 的面板/图纸透明度从 0 起，硬切时形成 1 帧黑场（A3 `blackdetect` 5 个 0.0667 s 事件）。
   - 将各段首个可见层初始透明度改为 **0.7**：P11/P12/P13/P14/P15 在 18–30 帧内到 1；P16 第一层在 0–60 帧内到 1。
   - 重渲 P11–P16；P13/P14 的 `HERO`、面板、箭头时序、唯一变量 `bowed` 均未改。
   - 该修复不改变镜头时长、时间线、事实文字或 P01–P10。

## 4. 合辑

- A3：`wpa-act3-p11-p15`，86 s / 2580 帧。
- A4：P16 原样封装，24 s / 720 帧；与 P16 字节相同。
- 完整 288 秒：A1 + A2 + A3 + A4，ffmpeg concat **`-c copy`**；A1/A2 不重编码、不重渲。
- A1/A2 合成前后 SHA256 均保持不变（见技术质检报告）。

## 5. 证据与报告

- 关键帧：`evidence/keyframes/`（每镜至少 3 张；P16 5 张，含 f340 空场修复对照）。
- 联络图：`evidence/contact_sheet_P11_P16.png`。
- 同尺度对照：`evidence/P13_P14_same_scale.png`。
- 三层核对：`evidence/P16_three_layer_check.png`。
- 切点：`evidence/cut_points/P11_cut.png` … `P16_cut.png`。
- 全片边界：`evidence/full_288_boundaries.png`。
- 报告：实施、技术质检、事实与画面核对、变更记录、F23/F24/F25 来源回读。
- 日志：`logs/act3_tsc.log`、`logs/act3_compositions.log`、`logs/render_P11.log` … `render_P16.log`、`logs/render_A3.log`、`logs/ffprobe_specs.txt`、`logs/decode_exit_codes.txt`、`logs/blackdetect_summary.txt`、`logs/blackframe_summary.txt`、`logs/luma_full.csv`、`logs/SHA256SUMS.txt`。

## 6. 未修改 / 未启动

- 未修改 P01–P10、Phase 2、Phase 3 S01–S15、资产、75 秒 Phase 3 预览。
- 未重渲 P01–P10 或 A1/A2。
- 未录旁白、未制作音乐/音效、未混音、未加字幕。
- 未启动 WP-B/WP-C。
- 未做完整 288 秒连续人工观看；审核边界见技术质检报告。

## 7. 待审核点

1. P16 的 720 帧时间线映射是否接受。
2. 片名“一块板，一座桥”为当前自拟工作片名，任务书未指定。
3. F23“斜杆/竖杆剪切”仍是 F23 矩阵转述口径；NTSB 专题材料未逐项列出该两项。
4. P16 `blackdetect` 仍会把片名/来源页的深色背景整体报为黑场（10.633–23.967 s）；`blackframe` 仅 26 帧，其中 24 帧为设计结尾黑场、2 帧为来源页转场；已用逐帧亮度与 f340/f500/f640 关键帧区分，未调阈值掩盖。
5. 未连续观看完整 288 秒。
