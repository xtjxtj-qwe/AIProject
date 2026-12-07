# T131 Phase 3｜批次 C（S13–S15）变更记录 V1.0

- 任务编号：`T131-P3-C-IMPLEMENT`
- 输入基线：`9d16123287064e6dbc93fccf4c6841b644f84502`
- 变更性质：**纯新增**（`Root.tsx` +46 / −0），无删除、无重命名、无覆盖

---

## 一、新增文件

| 文件 | 行数 | 作用 |
|---|---|---|
| `src/components/ModelPanel.tsx` | 228 | S13/S14/S15 共用的单列图形组件；导出 `HERO` 变换、`GREEN`、`ModelPanel` |
| `src/scenes/FlatModel.tsx` | 49 | S13 平板模型（180 帧） |
| `src/scenes/BowedModel.tsx` | 48 | S14 含弯曲模型（210 帧） |
| `src/scenes/DirectionCompare.tsx` | 114 | S15 三列方向对照（240 帧） |

---

## 二、修改文件（唯一一处）

`src/Root.tsx`：`+46 / −0`

| 变更 | 内容 |
|---|---|
| import | 新增 `FlatModel`、`BowedModel`、`DirectionCompare` 三行 |
| 组件 | 新增 `BatchC`（0/180、180/210、390/240）与 `Phase3All`（0/1200、1200/420、1620/630） |
| Composition | 新增 5 条：`13-flat-model` 180、`14-bowed-model` 210、`15-direction-compare` 240、`batch-c` 630、`phase3` 2250 |

---

## 三、Composition 参数对照

| id | 变更前 | 变更后 | 说明 |
|---|---|---|---|
| `01-photo-a` … `10-grid` | 90/150/120/150/90/90/90/90/150/180 | **未变** | 批次 A 十镜 |
| `batch-a` | 1200 | **未变** | 批次 A 合集 |
| `11-bow-input` | 180 | **未变** | 批次 B |
| `12-measured-vs-set` | 240 | **未变** | 批次 B |
| `batch-b` | 420 | **未变** | 批次 B 合集 |
| `t01-gusset` | 60 | **未变** | 测试镜 |
| `13-flat-model` | — | **180** | 新增 |
| `14-bowed-model` | — | **210** | 新增 |
| `15-direction-compare` | — | **240** | 新增 |
| `batch-c` | — | **630** | 新增（180+210+240） |
| `phase3` | — | **2250** | 新增（1200+420+630） |

---

## 四、未改动清单（逐文件哈希验证）

- 批次 A/B 全部场景与组件：`Gusset.tsx`、`Minimap.tsx`、`PhotoPlaceholder.tsx`、`Sheet.tsx`、`Truss.tsx`、`gusset-b0.ts`、`BowInput.tsx`、`MeasuredVsSet.tsx`、`BridgeOverview.tsx`、`NodeLayers.tsx`、`PhotoArchive.tsx`、`PhotoStructure.tsx`、`MeasureSteps.tsx`、`ScaleCalibration.tsx`、`RangeResult.tsx`、`EndGrid.tsx`、`t01/GussetTestCard.tsx`、`theme.ts`、`index.ts`——与 HEAD **逐字节一致**。
- 批次 A/B 的 `preview/`、`stills/`、`report/`、`logs/`、`checksums/`：未进入本次提交，未修改。
- Phase 2 冻结资产（`资产/Phase2/*.svg/png`）：未修改。
- 原生报告与底层来源文件：未修改。

---

## 五、版本与回滚

- 回滚方式：`git revert <本任务提交>` 即可整体撤销（新增文件会被移除，`Root.tsx` 回到 46 行之前）。
- 无数据库、无外部依赖、无 lockfile 变更。
- 未执行 `npm install`，`node_modules` 保持符号链接。

---

## 六、时间线口径

| 段 | 帧区间 | 时长 |
|---|---|---|
| 批次 A | 0–1199 | 40.000s |
| 批次 B | 1200–1619 | 14.000s |
| 批次 C | 1620–2249 | 21.000s |
| **合计** | **0–2249（2250 帧）** | **75.000s** |

- S13：1620–1799（54–60s）
- S14：1800–2009（60–67s）
- S15：2010–2249（67–75s）
