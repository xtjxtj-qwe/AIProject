# T131 Phase 3｜批次 B（S11–S12）变更记录 V1.0

- **任务编号**：`T131-P3-B-IMPLEMENT`
- **输入基线**：`d71c26763af2761564e16dafcaa42a5e70fc5f09`
- **变更日期**：2026-12-07
- **变更性质**：纯新增镜头；批次 A 零改动

---

## 一、新增文件

| 文件 | 说明 |
| --- | --- |
| `Phase3/03_批次A_S01-S10/src/scenes/BowInput.tsx` | S11 场景组件，197 行 |
| `Phase3/03_批次A_S01-S10/src/scenes/MeasuredVsSet.tsx` | S12 场景组件，188 行（含 `MiniPlate` 子组件） |
| `Phase3/04_批次B_S11-S12/src/scenes/*.tsx` | 上述两份源码的**同提交快照**（与共享工程逐字节一致） |
| `Phase3/04_批次B_S11-S12/src/Root.tsx` | Root.tsx 同提交快照 |
| `Phase3/04_批次B_S11-S12/preview/*.mp4` | S11、S12、批次 B 三段预览 |
| `Phase3/04_批次B_S11-S12/stills/*.png` | 联络图、切点对照、变形序列、13 张关键帧 |
| `Phase3/04_批次B_S11-S12/report/*.md` | 实施报告、事实核对表、技术质检报告、本变更记录 |
| `Phase3/04_批次B_S11-S12/logs/*` | tsc、渲染、ffprobe、黑帧/静止帧、逐帧差分、Root 差异原始日志 |
| `Phase3/04_批次B_S11-S12/checksums/SHA256SUMS.txt` | 交付文件哈希清单 |
| `tasks/claimed/T131-P3-B-IMPLEMENT.md` | 领取记录 |
| `tasks/reports/T131-P3-B-IMPLEMENT.md` | 交付报告 |

---

## 二、修改文件（唯一一处）

`Phase3/03_批次A_S01-S10/src/Root.tsx`

- 差异规模：**21 insertions(+), 0 deletions(-)**（`logs/root_tsx_diff.txt` 为原始 `git diff --no-index` 输出）。
- 修改内容：

```diff
+import { BowInput } from "./scenes/BowInput";
+import { MeasuredVsSet } from "./scenes/MeasuredVsSet";
...
+const BatchB: React.FC = () => (
+  <>
+    <Sequence from={0} durationInFrames={180}><BowInput /></Sequence>
+    <Sequence from={180} durationInFrames={240}><MeasuredVsSet /></Sequence>
+  </>
+);
...
+<Composition id="11-bow-input" component={BowInput} durationInFrames={180} fps={FPS} width={W} height={H} />
+<Composition id="12-measured-vs-set" component={MeasuredVsSet} durationInFrames={240} fps={FPS} width={W} height={H} />
+<Composition id="batch-b" component={BatchB} durationInFrames={420} fps={FPS} width={W} height={H} />
```

- 无任何删除行，无任何既有 Composition 的参数被改写。

---

## 三、Composition 参数对照（变更前 → 变更后）

| id | 变更前 | 变更后 |
| --- | --- | --- |
| `01-photo-a` … `09-range` | 存在，参数不变 | 不变 |
| `10-grid` | 180 帧 | 不变 |
| `batch-a` | 1200 帧 | 不变 |
| `t01-gusset` | 存在，参数不变 | 不变 |
| `11-bow-input` | — | **新增 180 帧** |
| `12-measured-vs-set` | — | **新增 240 帧** |
| `batch-b` | — | **新增 420 帧** |

---

## 四、未改动清单（已逐文件哈希验证）

- `src/components/**`（Sheet、Gusset、gusset-b0、Truss、Minimap 等）：全部哈希一致。
- `src/scenes/**` 除两个新文件外的 8 个场景：全部哈希一致。
- `src/theme.ts`、`src/index.ts`、`src/t01/**`：哈希一致。
- `资产/Phase2/A07_照片参数进入模型图.svg` / `.png`：未触碰。
- `preview/batchA_final_1200f_40s.mp4`（旧版 40 秒测试预览合集）：未重渲、未覆盖。
- `package.json`、`package-lock.json`：未修改；全程 `npx --no-install`，未安装任何依赖。
- 批次 A 全部 `report/**`、`test-evidence/**`：未修改、未删除。

验证方法：以仓库 `03_批次A_S01-S10/src` 为基准遍历全部文件，与当前工程逐文件 SHA-256 比对，输出仅三项——`CHANGED Root.tsx`、`NEW scenes/BowInput.tsx`、`NEW scenes/MeasuredVsSet.tsx`。

---

## 五、版本与回滚

- 本批次为**新增**，不涉及旧版本替换；`report/` 内四份文档均为 V1.0 首版。
- 回滚方式：删除两份场景文件与 `04_批次B_S11-S12/`，并将 `Root.tsx` 回退到基线提交 `d71c267` 的版本；批次 A 不受影响。

---

## 六、时间线口径

```
S01 0/90    S02 90/156   S03 240/120  S04 360/150  S05 510/90
S06 600/90  S07 690/90   S08 780/90   S09 870/150  S10 1020/180
batch-a 0/1200
S11 1200/180（batch-b 局部 0–179）
S12 1380/240（batch-b 局部 180–419）
batch-b 0/420
```

批次 B 未接入 `batch-a`，也未创建 40–54s 以外的任何时间线；全片总时长（75s）未在本任务中拼接。

