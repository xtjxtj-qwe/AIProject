# WPA 变更记录｜P01–P05

- **任务编号**：`T131-WPA-ACT1-P01-P05`
- **状态**：待 GPT 审核
- **日期**：2026-12-07

---

## 1. 新增文件

### 1.1 工程与源码

| 路径 | 说明 |
|---|---|
| `package.json` / `tsconfig.json` / `remotion.config.ts` | 独立 WP-A Remotion 工程；Chrome、jpeg、concurrency 4 |
| `src/index.ts` / `src/Root.tsx` | 入口与 6 个 Composition |
| `src/theme.ts` | WP-A 色板、字体、22px+ 字号令牌、EASE |
| `src/lib/anim.ts` | `p`、`fade`、`draw`、`pulse`、`noise`、`estimateTextWidth` |
| `src/lib/bridge.ts` | 全桥共享几何 `BR`、`PX_PER_FT`、`DROP_PX`、`panelXs`、`diagonalSegments` |
| `src/components/WpaFrame.tsx` | 页眉/页脚/网格/暗角/四角标记 |
| `src/components/Tag.tsx` | `Tag`、`Leader`、`MicroBadge` |
| `src/components/BridgeElevation.tsx` | 全桥立面、`Bracket`、`VDims`、尘雾、车流 |
| `src/scenes/P01ColdOpen.tsx` | P01 冷开场 |
| `src/scenes/P02BridgeRiver.tsx` | P02 桥与河 |
| `src/scenes/P03Collapse.tsx` | P03 坍塌示意 |
| `src/scenes/P04Camera.tsx` | P04 影像证据 |
| `src/scenes/P05Debris.tsx` | P05 残骸 |
| `src/scenes/Act1.tsx` | 五镜 Sequence，0/360/960/1500/2040/2580 |
| `public/wpa/usgs_2004_bridge.jpg` | 从 Phase 3 `public/t16/usgs_2004_bridge_640x480.jpg` 复制；147,451 B；640×480；M-05 PD |

### 1.2 预览与证据

| 路径 | 说明 |
|---|---|
| `preview/P01.mp4` … `preview/P05.mp4` | 5 段单镜静音预览 |
| `preview/A1_act1_00-00_01-26.mp4` | 86 秒连续合辑 |
| `stills/P01_key_02s/05s/09s/11s.png` | P01 关键帧 |
| `stills/P02_key_08s/15s/19s.png` | P02 关键帧 |
| `stills/P03_key_04s/11s/16s.png` | P03 关键帧 |
| `stills/P04_key_04s/08s/15s.png` | P04 关键帧 |
| `stills/P05_key_04s/11s/15s.png` | P05 关键帧 |
| `stills/contact_sheet_P01-P05.png` | 5 镜联络图 |
| `stills/range_305_vs_139.png` | P02/P03 范围对照图 |
| `stills/readability_P04_P05.png` | P04/P05 信息可读性图 |
| `stills/cut_P01_P02.png` … `cut_P04_P05.png` | 4 组切点对照 |
| `evidence/*.html` | 证据图的 HTML 源，可用 Chrome 无头重截 |
| `stills/_check/*.png` | 设计审查静帧（本地保留，未全部入仓；正式证据以 `stills/` 根目录为准） |

### 1.3 报告与日志

| 路径 | 说明 |
|---|---|
| `report/WPA_第一幕实施报告.md` | 逐镜实现与未完成事项 |
| `report/WPA_事实与画面核对表.md` | 屏幕文字 × F01–F28 |
| `report/WPA_技术质检报告.md` | ffprobe/黑帧/音轨/错误修复 |
| `report/WPA_变更记录.md` | 本文件 |
| `logs/tsc_final.log` | `EXIT=0` |
| `logs/compositions_final.log` | 6 个 Composition |
| `logs/render_wpa-p01.log` … `render_wpa-act1.log` | 各次渲染真实输出 |
| `logs/ffprobe_*.json` | 帧数/时长/编码 |
| `logs/black_*.log` / `black_th004_*.log` | 双阈值黑帧检测 |
| `logs/p01_narration_placeholder.wav` / `p01_narration_duration.log` | P01 占位试读 7.874014 s（未入片） |
| `logs/SHA256SUMS.txt` | 全量哈希清单 |

---

## 2. 复用文件（未修改）

| 文件/目录 | 用途 |
|---|---|
| `Phase3/03_批次A_S01-S10/node_modules/**` | 通过 Junction 复用依赖；未复制、未修改 |
| `Phase3/03_批次A_S01-S10/public/t16/usgs_2004_bridge_640x480.jpg` | 复制为 `public/wpa/usgs_2004_bridge.jpg`；源文件未动 |
| `Phase3/03_批次A_S01-S10/src/theme.ts` | 只读参考；未修改、未被 import |
| `T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/storyboard/正式版3-5分钟分镜时间线_V1.2.md` | P01–P05 镜头卡与时间码 |
| `T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/script/正式版旁白稿_V1.2.md` | P01–P05 旁白与字数 |
| `T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/report/Phase4_事实与叙事核对矩阵_V1.2.md` | F01–F28 |
| `T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/report/Phase4_素材版权登记表_V1.1.md` | M-05 授权状态 |
| `T131：工程事故后，调查人员如何找到真正原因/Phase4/01_整片审核与成片准备/plan/下一阶段制作工作包与验收标准_V1.1.md` | A-3/A-4/A-6 验收标准 |
| `资产/Phase2/A01_全桥空间定位图.svg` | 立面拓扑参考；未直接嵌入，按拓扑重绘 |

---

## 3. 未改动范围

- `Phase3/03_批次A_S01-S10/src/**`、`Root.tsx`、`theme.ts`、`package.json`：**零改动**。
- Phase 3 A/B/C 已验收源码、预览、报告、证据：**未删除、未覆盖、未移动**。
- 75 秒 Phase 3 预览：**未重渲**。
- Phase 4 既有 9 份文档、C-02 补正记录、V1.0/V1.1/V1.2 历史版本：**未改**。
- P06–P16、WP-B/WP-C、旁白、音乐、混音：**未启动**。
- M-11 原始监控、未授权第三方影像、生成式事故影像：**未使用**。

---

## 4. 前后差异（关键修正）

| 项 | 修正前 | 修正后 | 原因 |
|---|---|---|---|
| P02 主跨 | 易与 305 m 混淆 | `主跨约 139 m（456 ft）`；305 m 不在 P02 出现 | F02 三个范围分离 |
| P03 范围 | 305 m 与 139 m 易被读成同一段 | 305 m 琥珀三跨括号；139 m 蓝括号只覆盖主跨；33 m 只绑主跨 | F02 |
| P03 对照面板 | 曾有 46% 衍生百分比 | 删除；改为同一比例两条量尺 | 避免把 139/305 的比值包装成事实 |
| P03 尾帧 | 非括号 UI 12% 残留 | `outroUi` 到 0，只留蓝括号 + 12% 桥体 | 切点干净 |
| P01 压黑 | 318–348 帧（早于占位旁白结束） | 330–352 帧；定位点 336–356 | 旁白结束后再压黑 |
| P04 首帧 | 纯空屏 | 0–30 帧 0.12 桥体残影 | 承接 P03 尾帧 |
| P04 时间轴/画格 | 画格 160 帧才出现，空窗偏长 | 画格 120/150/180 起；时间轴 60 帧起 | 减少空场 |
| P05 起手 | 0–60 帧空板 | 20 帧起弦杆、120 帧起标签 | 消除切点空场 |
| P05 标签 | `L11` 与斜杆错位 | 标签 x=1130、引线 `(1115,520)` | 对准 L11 斜杆 |
| P05 断口文字 | 与 U10 标签拥挤 | 文字移到 `(940,330)` 并加短引线 | 可读性 |

---

## 5. 说明

- `stills/_check/` 是设计审查过程的静帧，保留在本地工程；正式证据以 `stills/` 根目录的 15 张关键帧与 7 张汇总/切点图为准。
- `logs/p01_narration_placeholder.wav` 是时长占位，未进入任何 mp4；正式旁白不在本轮范围。
- 所有预览均为静音；未伪造音轨、播放记录、素材授权或测试结果。
