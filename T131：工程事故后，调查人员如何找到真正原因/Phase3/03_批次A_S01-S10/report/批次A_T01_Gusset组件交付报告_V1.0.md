# T131 · Phase 3 · 批次 A
# T01 交付报告：统一板件组件（B0 坐标系）

- 报告版本：V1.0
- 编写日期：2026-12-05
- 对应任务单：《T131 · Phase 3 · 批次 A T01：建立统一板件组件（B0 坐标系）》
- 实施前基线：`a87914a315b9bcb9f30ebd5bcea1b3bdda13eb29`（已 `git ls-remote` 复核）
- 代码与证据提交：`86fd3a8e342dc29f762239693c1643b5aed4b94c`
- 本报告随其后的报告提交一并入库，对应 SHA 见文末 §10
- 当前状态：**T01 实施完成，等待用户审核。未进入 T02，未启动批次 B / C，未重渲任何正式镜头。**

---

## 1. 修改文件清单及修改目的

| 文件 | 类型 | 增/删行 | 目的 |
|---|---|---|---|
| `src/components/gusset-b0.ts` | 新增 | +144 / 0 | B0 基准坐标与相机变换的唯一真源。纯几何模块，无 React 依赖，可被组件、校验脚本、后续镜头共同引用 |
| `src/components/Gusset.tsx` | 修改 | +172 / **0** | 新增 `GussetB0` 组件。**删除行数 0**，既有 `GussetEnd` 逐字未动，S05–S09 现有输出零改动 |
| `src/t01/GussetTestCard.tsx` | 新增 | +48 / 0 | 组件级测试卡：接收 `scale` / `bow` / `markers` 三个测试 props，把相机、挠度、标记层分别暴露为可切换项 |
| `src/Root.tsx` | 修改 | +11 / **0** | 注册 Composition `t01-gusset`（60 帧、1920×1080、30 fps、`defaultProps {scale:1,bow:0,markers:true}`）。仅新增，未改动 `batch-a` 与 `01-photo-a`…`10-grid` 任何既有 Composition |
| `test-evidence/t01/**` | 新增 | 18 文件 | 静帧、props、渲染日志、几何校验、像素校验及其输出 |

差异复核方式（可在工作副本复算）：

```
git diff --no-index --numstat <基线 Gusset.tsx> <现 Gusset.tsx>   → 172  0
git diff --no-index --numstat <基线 Root.tsx>   <现 Root.tsx>     →  11  0
```

`test-evidence/t01/` 内容：`stills/`（8 张 PNG）、`props/`（3 个 JSON）、`render.log`、`t01_geometry.ts` + `_output.json` + `_stderr.txt`、`t01_verify.py` + `_output.json` + `_output.md`。

---

## 2. `Gusset` 组件接口与参数说明

### 2.1 `GussetB0`（新增，B0 坐标系）

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `camera` | `Camera` | `CAMERA_B0` | 相机状态。`{ scale, anchorB0?, anchorScreen }`，`anchorB0` 省略时取 P2 |
| `bow` | `number` | `0` | 自由边挠度（px）。只改自由边描边的二次曲线控制点，**不改 Q0 顶点**，端点不动 |
| `opacity` | `number` | `1` | 板件整体不透明度（S06 的 0.55 由调用方传） |
| `rivets` | `boolean` | `true` | 铆钉阵列开关 |
| `edgeColor` | `string` | `C.text` | 自由边描边色。默认中性白，测量态由调用方传琥珀 |
| `members` | `boolean` | `true` | 上弦横置块 + 下弦斜杆开关 |
| `markers` | `boolean` | **`false`** | 测试标记层：包围盒虚线、Q0 四顶点 A–D、P1–P4 十字与标签。**默认关，正式画面不得开启** |

### 2.2 `gusset-b0.ts` 导出

- 常量：`B0_ORIGIN`、`BBOX`、`Q0`、`FREE_EDGE`、`ANCHORS`、`ANCHOR_KEYS`、`CAMERA_B0`
- 函数：`projectB0(p, cam)`（B0→屏幕）、`b0ToLocal(p)` / `localToB0(p)`、`cameraTransform(cam)`（局部坐标上的 SVG transform 串）、`q0Ring()`、`insideQ0(p)`（射线法）、`rivetPoints()`（确定性铆钉阵列）

### 2.3 与既有 `GussetEnd` 的关系

`GussetEnd` 是 420×420 局部图形（`EDGE_X=300`、`EDGE_TOP=130`、`EDGE_BOT=392`），被 `MeasureSteps.tsx`、`RangeResult.tsx` 调用。**本轮不迁移 S05–S09 到 `GussetB0`**：迁移会改变已验收画面，属 D-05 第二步 B 的范围，且与任务单 §七"不得正式重渲"冲突。新组件只新增能力，旧组件输出零改动。

---

## 3. B0 坐标与 Q0 结构实现说明

**坐标口径**：B0 坐标 = 默认相机下的画布坐标；局部坐标 = B0 − (300,150)。任意相机投影 `X = ax + (x−760)·s`、`Y = ay + (y−430)·s`，等价 SVG `translate(ax−760s, ay−430s) scale(s)`；再叠加局部原点得到 `cameraTransform`。默认相机代入即得 `translate(300 150) scale(1)`，与任务单 §四"初始相机 `translate(300,150)`、缩放 1.00×"及连续性 V1.2 §2.1 公式一致（G6 断言输出串逐字相等）。

**包围盒与轮廓严格分离**：`BBOX` 680×620（x=300–980、y=150–770）只用于构造参考与标记层虚线框，注释与标记文字均写明"含杆件伸出段，非板面轮廓"；板面本体只画 `Q0`（A(420,288) → B(760,280) → C(760,580) → D(404,636)）闭合路径。G1 断言：Q0 不含包围盒任一角点，两者不重合。

**自由边**：`FREE_EDGE` 取 Q0 的 B→C 边，`x=760, y=280–580`，高 300，竖直；挠度只作用于 B→C 之间的二次曲线控制点 `(760+bow, 430)`，两端点坐标固定。G3 断言竖直性。

**铆钉**：`rivetPoints()` 以 `x0=330,y0=190,dx=44,dy=34` 网格生成，仅保留落在 Q0 内、距包围盒下缘 >24px、且 `x ≤ 742`（离自由边 ≥18px）的点，得 61 个。G9 断言数量与边界。

**锚点语义**：P1(620,300) 上弦接入、P2(760,430) 自由边中点、P3(760,580) 自由边下端最外点、P4(700,640) 下弦接入。G4 断言 P1/P2/P4 均非 Q0 顶点；**P3 与 Q0.C 是同一几何点**（见 §7 已知问题 2）。

---

## 4. 五帧一致性测试结果（测试 A）

同一组 props（`scale=1, bow=0, markers=true`），帧 0 / 15 / 30 / 45 / 59：

| 帧 | SHA-256 |
|---|---|
| f00.png | `2297bab2300dc62ff5f30453213bfdb561df4a31406d08fae7c9092f81445fbb` |
| f15.png | `2297bab2300dc62ff5f30453213bfdb561df4a31406d08fae7c9092f81445fbb` |
| f30.png | `2297bab2300dc62ff5f30453213bfdb561df4a31406d08fae7c9092f81445fbb` |
| f45.png | `2297bab2300dc62ff5f30453213bfdb561df4a31406d08fae7c9092f81445fbb` |
| f59.png | `2297bab2300dc62ff5f30453213bfdb561df4a31406d08fae7c9092f81445fbb` |

**唯一值 1 个**，逐字节相同 → 无形状漂移、无锚点漂移。结果为测试帧，不作为正式镜头交付。

---

## 5. P1–P4 四锚点定位误差表（测试 B）

测量方法：锚点标记中心是一个 **5×5 实心琥珀方块**，在期望坐标 ±4px 窗口内取琥珀像素质心，与期望坐标求欧氏距离。阈值 ≤2px。

### 5.1 默认相机（`translate(300 150) scale(1)`）

| 锚点 | 期望 (B0) | 实测 (px) | 误差 (px) | 判定 |
|---|---|---|---|---|
| P1 | (620, 300) | (619.5, 299.5) | 0.71 | 通过 |
| P2 | (760, 430) | (759.5, 429.5) | 0.71 | 通过 |
| P3 | (760, 580) | (759.1, 579.29) | 1.15 | 通过 |
| P4 | (700, 640) | (699.5, 639.5) | 0.71 | 通过 |

### 5.2 1.9× 相机（`anchorScreen` 取 P3 (760,715)，验证等比缩放不改变锚点关系）

| 锚点 | 期望 (投影) | 实测 (px) | 误差 (px) | 判定 |
|---|---|---|---|---|
| P1 | (494.0, 183.0) | (493.63, 182.63) | 0.52 | 通过 |
| P2 | (760.0, 430.0) | (759.62, 429.88) | 0.40 | 通过 |
| P3 | (760.0, 715.0) | (759.63, 714.63) | 0.52 | 通过 |
| P4 | (646.0, 829.0) | (645.82, 828.73) | 0.32 | 通过 |

### 5.3 测试 C：标记层可关闭

`markers=false` 的 `layer-off.png` **全图**琥珀像素 **0 个**（按琥珀容差逐像素扫描，非仅四个锚点窗口）→ 测试标记层与正式视觉层已分离。

---

## 6. 测试静帧与路径

目录：`Phase3\03_批次A_S01-S10\test-evidence\t01\stills\`

| 文件 | props | 用途 |
|---|---|---|
| `f00.png` / `f15.png` / `f30.png` / `f45.png` / `f59.png` | `scale=1, bow=0, markers=true` | 测试 A 五帧一致性 |
| `cam190.png` | `scale=1.9, bow=0, markers=true` | 等比缩放下的投影与锚点（锚点屏幕位置取 P3 (760,715)） |
| `bow44.png` | `scale=1, bow=44, markers=false` | 自由边挠度只作用于该边、端点不动、Q0 不变 |
| `layer-off.png` | `scale=1, bow=0, markers=false` | 标记层关闭后无琥珀标记 |

props 文件：`test-evidence\t01\props\{cam190,bow44,layer-off}.json`。

---

## 7. 测试命令、运行日志与退出码

工作目录：`Phase3\03_批次A_S01-S10\`。全量命令与输出见 `test-evidence\t01\render.log`（已重建为干净日志，含命令、props 内容、输出与退出码）。

```powershell
# 五帧一致性静帧
.\node_modules\.bin\remotion.cmd still src/index.ts t01-gusset test-evidence/t01/stills/f00.png --frame=0
# … f15 / f30 / f45 / f59 同式，--frame=15/30/45/59
# 变体静帧（props 必须走文件，见下）
.\node_modules\.bin\remotion.cmd still src/index.ts t01-gusset test-evidence/t01/stills/cam190.png --frame=30 --props=<绝对路径>\cam190.json
# 几何校验
node --experimental-strip-types test-evidence/t01/t01_geometry.ts
# 像素校验
python test-evidence/t01/t01_verify.py
# 类型检查
npx tsc --noEmit
```

| 步骤 | 结果 | 退出码 |
|---|---|---|
| 8 次 `remotion still`（5 帧 + 3 变体） | 8/8 成功，每张 `Rendered 1/1` | 0 |
| `t01_geometry.ts` | 10 项全过（G1–G10） | 0 |
| `t01_verify.py` | 4 项全过（A / B / B2 / C） | 0 |
| `npx tsc --noEmit` | 无类型错误 | 0 |

几何校验 10 项：G1 包围盒与 Q0 区分、G2 Q0 四顶点、G3 自由边竖直 300px、G4 锚点与顶点关系、G5 P2/P3 语义、G6 默认相机变换串、G7 相机投影、G8 B0/局部往返、G9 铆钉边界、G10 等比缩放。输出见 `t01_geometry_output.json`（`passed: 10, failed: 0`）。

**一个已踩的环境坑（保留说明，避免复现）**：`remotion still --props='{json}'` 在 PowerShell 下引号会被吞，`--props=(Join-Path …)` 形式会被解析为空值，均报 `neither valid JSON nor a file path`；必须先把 props 写成 JSON 文件，再用变量拼接 `"--props=$pf"` 传入。本轮即按此方式执行。

---

## 8. 已知问题与未解决风险

1. **P3 默认相机误差 1.15px，仍高于同组其他三项的 0.71px**（阈值 2px 内）。原因已查清并可复算：P3 与自由边重合，5×5 方块右半列压在白色 3px 自由边描边上，抗锯齿后该列像素值（约 `(155,118,48)`）超出琥珀匹配容差被剔除，剩余像素质心右移量不足 → 测量值偏左约 0.9px。这是**测量取色问题，不是几何偏差**：1.9× 下同一锚点误差 0.52px，G4/G7 断言 P3 投影精确等于 (760,715)。若审核要求四项等值，可改测量口径（例如取方块四边中点拟合中心），但会改动校验脚本，本轮未擅自更改。
2. **P3 与 Q0.C 是同一几何点**（P3=(760,580)=C）。任务单 §四"四个锚点不能被误认为 Q0 的四个顶点"对 P3 不成立，P3 本身就是自由边下端即顶点 C。本轮按真实几何实现，并在 G4 断言中显式记录"P1/P2/P4 非顶点、P3≡C"，未擅自改动任务单措辞，待用户裁定是否回改文本。
3. **S05–S09 未迁移到 `GussetB0`**。任务单 §五.6"不允许在 S05–S09 中重新绘制不同版本的板件主体"若被读作"现在就统一迁移"，则与本轮"不得重渲正式镜头"冲突。本轮取后者：新增能力、旧组件零改动。该口径需用户确认，确认后才在 D-05 第二步 B 统一替换。
4. **`checksums\SHA256_批次A结构版_V1.4.md`（57 项）未包含 T01 源码与证据**。是否出新版校验和清单未决，本轮未擅自追加。
5. **铆钉阵列与杆件为 T01 组件级构造**，遵循 B0 与 Q0 约束（铆钉 61 个、距自由边 ≥18px），但其点位不是 Phase 2 冻结资产的实测值；后续正式镜头若需与照片对位，仍需按 S06/S07 的素材与标注另行核对，不得把本轮阵列当作事实。
6. `t01-gusset` Composition 常驻 `Root.tsx`，60 帧、不进 `batch-a`。它是开发/验收用测试卡，正式交付前是否需要移除或加开关，待用户决定。

---

## 9. 未执行事项（对照任务单 §七）

- 未重渲 S04、S05、S06、S08、S09，未输出 D-05 第一步 A 的正式镜头。
- 未修改 S01、S07、S10 正式镜头与 `batch-a` 时间线（`Root.tsx` 仅 +11 行新增，0 删行）。
- 未启动 T02–T15，未启动批次 B / C。
- 未改动 Phase 2 的 A01–A08 冻结资料，未升级依赖，未重构无关组件。

---

## 10. 提交与 SHA

| 内容 | SHA |
|---|---|
| 实施前基线 | `a87914a315b9bcb9f30ebd5bcea1b3bdda13eb29` |
| T01 代码 + 测试证据提交 | `86fd3a8e342dc29f762239693c1643b5aed4b94c`（22 文件，+1240 行） |
| 本报告提交 | `db9316b2c53f023d04bc351a9c70126cad8865c3`（1 文件，+213 行）；本行 SHA 回填为其后一次仅改本行的提交 |

已 `git push origin HEAD:main`，并以 `git ls-remote` 复核远端 `refs/heads/main` 指向 `86fd3a8`。

---

## 11. Skills / 工具调用声明

| 工具 / Skill | 用途 | 结果 |
|---|---|---|
| Remotion 4.0.548 CLI（`remotion still`） | 渲染 8 张组件级静帧 | 全部 `Rendered 1/1`，exit 0 |
| `npx tsc --noEmit` | 类型检查 | exit 0，无错误 |
| `node --experimental-strip-types`（v22.23.2） | 直接运行 `t01_geometry.ts` | 10/10 通过，exit 0 |
| Python 3.13.18 + Pillow 13.0.0 + numpy 2.5.5 | `t01_verify.py` 像素测量 | 4/4 通过，exit 0 |
| git + GCM | 提交与推送 | `a87914a..86fd3a8` 推送成功 |
| 本地 Skill `remotion-markup` | Remotion 写法约束（`useCurrentFrame` 只在叶子、只用 `interpolate` + `Easing.bezier`、禁 CSS 过渡） | 沿用既有组件写法，未引入新依赖 |

本轮**未调用**任何云端媒体处理 Skill、未调用 GitHub 连接器写文件（二进制与大批量文本仍走本地 git），未新增依赖。

---

## 12. 状态

**T01 实施完成，等待用户审核。** 审核通过前不进入 T02，不启动批次 B / C，不重渲任何正式镜头。
