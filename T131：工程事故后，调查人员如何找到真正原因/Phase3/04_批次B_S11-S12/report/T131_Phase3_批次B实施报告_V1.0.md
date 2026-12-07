# T131 Phase 3｜批次 B（S11–S12）完整实施报告 V1.0

- **任务编号**：`T131-P3-B-IMPLEMENT`
- **任务书**：`tasks/inbox/T131_Phase3_B批次_S11-S12完整实施与验收.md`（提交 `68578dbd742d97fae7cafa9ac0ad0ad41017c3d3`）
- **输入基线**：`d71c26763af2761564e16dafcaa42a5e70fc5f09`
- **实施日期**：2026-12-07
- **任务状态**：**待审核**（本文件不构成"审核通过"，审核结论由 GPT 侧给出）
- **范围**：仅 S11（180 帧）+ S12（240 帧）= 420 帧 / 30fps / 14s；批次 C 未启动

---

## 一、交付摘要

| 项 | 结果 |
| --- | --- |
| S11 实现 | `src/scenes/BowInput.tsx`（197 行），Composition `11-bow-input` |
| S12 实现 | `src/scenes/MeasuredVsSet.tsx`（188 行），Composition `12-measured-vs-set` |
| 批次 B 时间线 | `src/Root.tsx` 新增 `BatchB` 与 `batch-b`（420 帧），**纯新增 21 行、0 行删除** |
| 完整预览 | `preview/batchB_S11-S12_420f_14s.mp4`：1920×1080 / 30fps / 420 帧 / 14.000s / H.264 / 405,214 B / 无音轨 |
| 单镜预览 | `preview/s11_bow_input_180f.mp4`（175,427 B）、`preview/s12_measured_vs_set_240f.mp4`（229,021 B） |
| TypeScript | `npx --no-install tsc --noEmit -p tsconfig.json`，**退出码 0**，无输出 |
| 批次 A 影响 | 已验收镜头源码零改动（除 Root.tsx 新增行），A07 资产零改动，未重渲 40 秒合集 |
| 遗留阻塞 | 无阻塞项；有 3 条待审核方确认的口径/流程事项（见第七节） |

---

## 二、S11｜照片弯曲形态进入模型（1200–1379，40–46s，180 帧）

### 2.1 画面结构

- 页眉：`参数传递 ｜ PARAMETER HANDOFF` + 标题「照片里的弯曲，成为模型的初始形状」。
- 左区（琥珀 `#D8A23B`）：①「照片中的弯曲形态」+ 示意剖面曲线（水平基准面 → 端部起弯）+「基准面」注记，取自 A07 左栏语义。
- 中区：`形态 →` 箭头，表达"形态进入模型"的单向传递。
- 右区：梯形板件 + 8×6 网格；自由边为蓝色 `#2E6FA8` 3px；虚线为未弯位置；右侧注释「② 模型初始几何缺陷：形状、方位：取自照片／幅度：分析设定／不是实测值」。
- 底部屏幕文字：「照片中的弯曲形态 → 模型初始几何缺陷」（分镜第 251 行原文）。
- 脚注：「解释性示意：弯曲形态与方位取自照片，幅度为分析设定（非实测值）；本镜不表现现场真实变形记录。」

### 2.2 动态时序（30fps）

| 帧 | 内容 |
| --- | --- |
| 0–14 | 板件轮廓与网格淡入（此时为平直形态） |
| 8–22 | 左侧照片形态标签与剖面曲线入 |
| 10–24 | 未弯位置虚线入 |
| 22–34 | `形态 →` 箭头入 |
| **52–76** | **平直 → 弯曲，24 帧（0.8s）完成**；`bow = 46px × ease(f)`，网格列随自由边弯曲，行保持水平 |
| 80–96 | 右侧「模型初始几何缺陷」注释块入 |
| 98–114 | 底部屏幕文字入 |
| 114–179 | 静止保持（f114 与 f179 静帧 SHA-256 完全一致，见质检报告） |

### 2.3 事实与表达边界

- 弯曲被明确标注为**分析设定**，"不是实测值"直接写在画面右侧；脚注再次声明"不表现现场真实变形记录"，对应分镜 L254–257 的风险提醒。
- 不使用照片级写实有限元画面，不出现任何具体数值，避免暗示"模型参数等于照片测量值"。

---

## 三、S12｜实测 vs 设定（1380–1619，46–54s，240 帧）

### 3.1 双栏结构

| | 左栏（琥珀） | 右栏（蓝） |
| --- | --- | --- |
| 栏头 | 照片实测 | 参数研究设定 |
| 节点 | U10 East · 西侧（内侧）板 | U10W · 局部精细模型 |
| 主数字 | `0.69–0.81 in` | `0.5 in` + 描边徽章「设定值」 |
| 说明 | 朝西 · 端部最大偏移点 | 初始最大面外偏移（分析设定） |
| 图形 | 示意剖面曲线（向上 = 朝西（桥外侧）／板端／基准面） | 小模型板（网格 + 蓝色弯曲自由边 + 虚线未弯位置） |
| 出处 | #38 · 照片测量 | #20 §3.2.1 / §10 |

- 底部结论：「两个数字属于两个不同的节点，不能互相代入。」+「0.69–0.81 in 是照片测量；0.5 in 是模型初始偏移设定。」
- 脚注：「依据：NTSB #38（U10 East 测量值 0.69–0.81 in）；#20 Modeling Group Chairman Final Report 08-119 §3.2.1 与 §10。0.5 in 为模型设定值，不是实测值。」

### 3.2 动态时序

| 帧 | 内容 |
| --- | --- |
| 0–15 | 左栏整组 15 帧入场 |
| 15–30 | 右栏整组 15 帧入场 |
| 30–128 | 双栏静态，供观众读数字 |
| 128–144 | 底部结论入场（与旁白尾句「它不是前面照片的实测值」对齐） |
| 144–194 | 静态保持 |
| **195–239** | **末 45 帧同帧定格**：`frame = Math.min(raw, 194)` 冻结全部随时间变化的量 |

- 无数字滚动、无数字变形（符合分镜 L267「不做数字滚动或数字变形」）。
- 未核实的第二方案数值（核验表 P-07）在源码、画面、脚注中**均未出现**；字面量扫描命中 0。

---

## 四、时间线与批次隔离

`src/Root.tsx` 新增（git diff：**21 insertions(+), 0 deletions(-)**）：

- import `BowInput`、`MeasuredVsSet`；
- `BatchB` 组件：`Sequence from=0 duration=180` + `Sequence from=180 duration=240`；
- 3 个 Composition：`11-bow-input`(180)、`12-measured-vs-set`(240)、`batch-b`(420)，均 1920×1080 / 30fps。

批次 A 的 11 个既有 Composition（`01-photo-a`…`10-grid`、`batch-a`、`t01-gusset`）帧范围与参数**一字未动**；`BatchA` 组件内部无任何改动。全局时间线口径：

```
S01 0/90  S02 90/156  S03 240/120  S04 360/150  S05 510/90
S06 600/90  S07 690/90  S08 780/90  S09 870/150  S10 1020/180
batch-a 0/1200
S11 1200/180（局部 0–179）  S12 1380/240（局部 0–239）  batch-b 0/420
```

---

## 五、验证结果（全部为实际执行）

| 项目 | 命令 | 退出码 | 耗时 |
| --- | --- | --- | --- |
| TypeScript | `npx --no-install tsc --noEmit -p tsconfig.json` | 0 | < 10s |
| S11 预览 | `npx --no-install remotion render src/index.ts 11-bow-input …` | 0 | 33s |
| S12 预览 | `npx --no-install remotion render src/index.ts 12-measured-vs-set …` | 0 | 40s |
| 批次 B 预览 | `npx --no-install remotion render src/index.ts batch-b …` | 0 | 58s |
| ffprobe | 见 `logs/ffprobe_batchB.json` | 0 | — |
| 黑帧检测 | `blackdetect=d=0.1:pix_th=0.02` | 0 | 0.3s |
| 静止检测 | `freezedetect` 默认与低阈值两轮 | 0 | 各 <1s |

- 完整预览实际参数：`h264 / 1920×1080 / yuvj420p / 30-1 fps / 420 帧 / 14.000000s / 405,214 B / 231,550 bps / 无音轨`。
- 无音轨，因此"音画时长对齐"不适用（本批次预览为静音技术预览）。
- 详细的元信息、黑帧/静止帧判读、逐帧差分与定格哈希见 `report/T131_Phase3_批次B技术质检报告_V1.0.md`。

---

## 六、批次 A 未被破坏的证明

1. **Root.tsx 差异**：对仓库上一版与当前版做 `git diff --no-index`，结果为 `1 file changed, 21 insertions(+)`，无删除行（原始输出 `logs/root_tsx_diff.txt`）。
2. **src 树逐文件哈希比对**：以仓库 `03_批次A_S01-S10/src` 为基准遍历全部文件，结果只有三项差异——`CHANGED Root.tsx`、`NEW scenes/BowInput.tsx`、`NEW scenes/MeasuredVsSet.tsx`；其余组件、场景、主题、index 文件哈希完全一致。
3. **未重渲 40 秒合集**：`preview/batchA_final_1200f_40s.mp4` 未触碰。
4. **未改资产**：`资产/Phase2/A07_照片参数进入模型图.svg/.png` 未改动。
5. **未安装依赖**：全程使用 `npx --no-install`，未执行 npm install/upgrade。

---

## 七、遗留与待确认（不阻塞交付）

1. **批次 A 关闭记录缺失**：任务书前置条件写明"批次 A 已由 GPT 审核通过并正式关闭"，但仓库 `tasks/STATUS.md`（上一版）与 `tasks/reviews/` 中没有该关闭记录，`68578db` 相对 `d71c267` 只新增任务书一个文件。本次按任务书声明执行，未擅自改写批次 A 台账状态；是否需要补一份关闭记录，请审核方决定。
2. **`0.5 in` 的适用范围**：#20 §3.2.1 原句为 "in both gusset plates"，本镜画面只讲 U10W 单块板。当前处理是"画面只说 U10W、脚注保留原句出处"，未把结论推广到两块板。若审核方要求在画面补一句"两块板同值"，属于口径扩写，需单独授权。
3. **freezedetect 默认阈值对本风格不适用**：默认 `n=0.003` 会把大量真实动画判为静止（详见质检报告）。本次以"逐帧差分 + 定格帧哈希"作为主证据，freezedetect 仅作参考，未据其修改画面。

---

## 八、复现方式

```
cd T131：工程事故后，调查人员如何找到真正原因/Phase3/03_批次A_S01-S10
npx --no-install tsc --noEmit -p tsconfig.json
npx --no-install remotion render src/index.ts 11-bow-input out/s11.mp4 --codec=h264 --crf=18
npx --no-install remotion render src/index.ts 12-measured-vs-set out/s12.mp4 --codec=h264 --crf=18
npx --no-install remotion render src/index.ts batch-b out/batchB.mp4 --codec=h264 --crf=18
```

单帧：`npx --no-install remotion still src/index.ts <composition> <out.png> --frame=N`

---

## 九、结论

S11 与 S12 已完整实现并可播放检查；事实口径与 A07 / #38 / #20 对齐；批次 A 未被改动；批次 B 预览、切点证据、质检日志、源码与哈希清单齐备。

**任务状态：待审核。** 未启动批次 C，未重渲合集，未删除任何历史档案。

