# T131｜Phase 3 批次 A 正式验收准备记录 V1.0

- 日期：2026-12-05
- 依据：《T131｜Phase 3 批次 A 正式验收准备与未决镜头方案》
- 性质：**验收材料补齐 + 方案对照 + 建议**，不构成验收通过结论
- 未做：未改 Phase 2 资产、未改 A06 口径、未锁定 S01/S02 参数、未定 S07 数值、未渲染、未进批次 B/C、未删除任何旧文件

---

## 1. 补齐批次 A 正式验收材料

### 1.1 源码（新入仓）

`Phase3/03_批次A_S01-S10/` 下新增：

| 路径 | 说明 |
|---|---|
| `src/index.ts` | `registerRoot` 入口 |
| `src/Root.tsx` | 10 个单镜头 Composition + `batch-a`（1200 帧）注册与串联 |
| `src/theme.ts` | 画幅、安全区、八色板、字体、缓动常量 |
| `src/components/Sheet.tsx` | 版式骨架（kicker / title / subtitle / footnote） |
| `src/components/Truss.tsx` | 程序化桁架侧立面 |
| `src/components/Gusset.tsx` | 节点板端部（`bow` 控制弯曲），导出 `EDGE_X / EDGE_TOP / EDGE_BOT` |
| `src/components/Minimap.tsx` | 全桥缩略 + 蓝色当前区域框 |
| `src/components/PhotoPlaceholder.tsx` | S01/S02 占位组件 |
| `src/scenes/BridgeOverview.tsx` | S03 |
| `src/scenes/NodeLayers.tsx` | S04 |
| `src/scenes/MeasureSteps.tsx` | S05–S08（导出 `RefLine / Perspective / ScaleBar / Deflection`） |
| `src/scenes/RangeResult.tsx` | S09 |
| `src/scenes/EndGrid.tsx` | S10 |
| `package.json` / `tsconfig.json` / `remotion.config.ts` | 依赖与渲染配置 |

**未上传**：`node_modules`（以 Junction 指向 `002-如果记忆可以被删除\motion\node_modules`，非本工程独立安装）、`preview` 中间静帧、其他项目源码。

**版本与复用方式**：Remotion 4.0.548、React 19.3.1、Node v22.23.2；依赖通过 Junction 复用 `002` 工程已安装包，未执行 `npm install`，未升级任何版本。`remotion.config.ts` 内 `setBrowserExecutable` 指向本机 Chrome，`setConcurrency(4)`。

**不存在的文件**：`src/components` 与 `src/scenes` 下无未使用的占位组件；未创建空文件凑数。

### 1.2 原始技术测试证据（新入仓）

| 路径 | 内容 |
|---|---|
| `test-evidence/ffprobe/*.json` | 11 个 mp4 的 ffprobe 完整输出（原始 JSON） |
| `test-evidence/logs/blackdetect_*.log` | 11 份，头部含命令、执行时间、文件名 |
| `test-evidence/logs/freezedetect_*.log` | 11 份，同上 |
| `test-evidence/frames/` | 10 个单镜头中段抽帧（文件名含帧号）、40 s 联系表（1 fps，8×5）、6 个定点抽帧 |
| `test-evidence/测试执行说明.md` | 执行命令、日期、环境、日志实测汇总、方法学坑 |
| `checksums/SHA256_批次A结构版.md` / `.csv` | 27 项：11 视频 + 13 源码 + 3 配置 |

**日志实测值**（从原始日志统计）：黑场 11 个文件全部 0 段（`pix_th=0.020`、`d=0.05`）；静止段 batch-a 14 段、S01 1、S02 1、S03 0、S04 3、S05 1、S06 1、S07 1、S08 1、S09 2、S10 3，全部落在设计的"落点停顿"上。

---

## 2. 问题清单更新

新增 `report/批次A_结构版_问题清单_V1.1.md`（V1.0 保留，未覆盖）：

- **Q1** 改写为「S01/S02 照片构图与倍率待确认」：原始 JPEG 未取得、C1 已取得、C1 不能承担高倍率端部测量、构图/画幅/倍率待确认；不再写"没有可用照片"。
- **Q2** 改写为「S07 比例标定尺寸待定」：½ in 是板端窄边宽度不是标尺；标定对象为 28.98 in；当前不展示错误数字是正确的；正式版用数字还是无数字示意待定。
- **Q3–Q13** 编号不变，只更新状态与处置指向，未删除任何一条。

另出 `report/批次A_结构版_其他问题整改建议_V1.0.md`，覆盖 Q3、Q4、Q5、Q6、Q7、Q12，每条含 2–3 条路线、风险与建议；**未动画面**。

---

## 3. 方案对照静帧

`proposals/` 下 6 张 1920×1080：

| 文件 | 方案要点 |
|---|---|
| `S01_方案A.png` | C1 居中 960×720（2.0×），占画幅 50%×66.7%，无裁切，来源三行置于图下 |
| `S01_方案B.png` | C1 640×480 的 1:1 呈现（33.3% 宽），右侧档案表 |
| `S02_方案A.png` | C1 铺满高度后 1.6× 推近（合计约 3.6×），叠自绘白色参考线并标注非 NTSB 原有 |
| `S02_方案B.png` | 矢量板端为主画面，C1 320×240 缩略于左下，三类内容明示 |
| `S07_方案A.png` | 28.98 in 标在板边竖向跨度上，四问四答排除"当弯曲量"与"用 ½ in 当尺"两种误读 |
| `S07_方案B.png` | 同位置标尺但无任何数字，注明"标定对象已确认：节点板边缘竖向跨度／画面暂不展示数值"（2026-12-05 修订，原"标定对象未定"表述已废止） |

生成脚本 `proposals/build_proposals.py`、参数说明 `proposals/方案对照说明_V1.0.md` 一并入仓。**均为静帧，未进入渲染流程。**

---

## 4. 边界与遗留

- 批次 A 的 11 个视频**仍不视为正式验收通过**；本轮只是把源码与原始证据补齐到可独立核验的程度。
- S01/S02 的构图、画幅、推近倍率未锁定；S07 是否采用 28.98 in 未定。
- 4K、音轨、批次 B/C 均未开始。
- Phase 2 的 A01–A08 与总览板未触碰。
