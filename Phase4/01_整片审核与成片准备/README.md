# Phase 4｜75 秒整片审核与正式成片准备

- **现行任务编号**：`T131-P4-CORRECTION-01`（补正；原 `T131-P4-FULL-REVIEW-PREP`）
- **任务书**：`tasks/inbox/T131_Phase4_补正任务_01.md`（提交 `e38afe3`）
- **输入基线**：`e38afe3b8b2b3496c6415fa94dc16c53cc21591c`
- **状态**：待 GPT 复审
- **审核对象**：`Phase3/05_批次C_S13-S15/preview/phase3_75s.mp4`（2250 帧 / 75.000 s / 无音轨 / SHA-256 `DDDD0A40…73B2`）

## 现行版本（先看这些）

```
Phase4/01_整片审核与成片准备/
  report/
    Phase4_交付总报告.md                 V1.1，先看这份
    Phase4_补正变更记录.md               C-01 六项补正的前后对照
    Phase4_整片动态审核报告.md           动态审核：方法、限制、逐镜、P0–P3
    Phase4_事实与叙事核对矩阵_V1.1.md    28 条主张 × 来源 × 等级
    Phase4_素材版权登记表_V1.1.md        20 类素材；卷宗与附件分层
  script/
    正式版旁白稿_V1.1.md                16 段、859 字（P03/P15/P16 已补正）
  storyboard/
    正式版3-5分钟分镜时间线_V1.1.md      16 段、4:48、复用统计已核
  audio/
    正式版声音设计方案_V1.0.md           音乐/音效/混音/响度
  plan/
    下一阶段制作工作包与验收标准_V1.0.md  WP-A/B/C + 24 条验收 + 工具路线
  evidence/
    播放检查记录.md                     指纹、采样、覆盖率、复现命令
    整片关键帧与问题截图/               30 张（联络图 6 + 整帧 20 + 裁剪 4）
    切点条/                             7 张（14 个切点 × ±1 s）
  logs/
    tsc_baseline.log / tsc_correction.log / fact_stats_check.log
  checksums/
    SHA256SUMS.txt                      55 行（不含自身）
```

## 存档版本（不删除，仅历史对照）

- `report/Phase4_事实与叙事核对矩阵.md`（V1.0，27 条）
- `report/Phase4_素材版权登记表.md`（V1.0）
- `script/正式版旁白稿_V1.0.md`
- `storyboard/正式版3-5分钟分镜时间线_V1.0.md`

> V1.0 中的统计与 P03/P15/P16 措辞已被 V1.1 取代；引用时以 V1.1 为准。

## 阅读顺序建议

1. `report/Phase4_交付总报告.md` —— 结论与边界
2. `report/Phase4_补正变更记录.md` —— 这轮改了什么、为什么
3. `report/Phase4_整片动态审核报告.md` —— 为什么是这些结论
4. `storyboard/正式版3-5分钟分镜时间线_V1.1.md` —— 下一步怎么做

## 声明

- 本轮**未改动任何源码**、**未重渲染**、**未删除任何历史档案**。
- 未实时连续播放视频（环境限制），观感结论来自 2 fps 联络图 + 切点 10 fps 序列 + 整帧抽检，详见 `evidence/播放检查记录.md` 的「限制」一节。
- 本目录所有"待复审/待审核"字样均表示等待 GPT 侧独立核查，不代表验收通过。
