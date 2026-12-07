# Phase 4｜75 秒整片审核与正式成片准备

- **现行任务编号**：`T131-P4-CORRECTION-02`（承接 `T131-P4-CORRECTION-01`；原 `T131-P4-FULL-REVIEW-PREP`）
- **任务书**：`tasks/inbox/T131_Phase4_C-02补正任务.md`（提交 `9bf7798`）
- **输入基线**：`6c7d69fe2aa039de0ac06d2c9d8920c7e818b520`
- **状态**：待 GPT 复审
- **审核对象**：`Phase3/05_批次C_S13-S15/preview/phase3_75s.mp4`（2250 帧 / 75.000 s / 无音轨 / SHA-256 `DDDD0A40…73B2`）

## 现行版本（先看这些）

```
Phase4/01_整片审核与成片准备/
  report/
    Phase4_交付总报告.md                 V1.2，先看这份
    Phase4_C-02补正变更记录.md           C-02 五项补正的前后对照
    Phase4_补正变更记录.md               C-01 六项补正的前后对照
    Phase4_整片动态审核报告.md           动态审核：方法、限制、逐镜、P0–P3
    Phase4_事实与叙事核对矩阵_V1.2.md    28 条主张 × 来源 × 等级；F02 三范围
    Phase4_素材版权登记表_V1.1.md        20 类素材；卷宗与附件分层
  script/
    正式版旁白稿_V1.2.md                16 段、877 字（P03 拆分两个范围）
  storyboard/
    正式版3-5分钟分镜时间线_V1.2.md      16 段、4:48、P02 139 m、静音同步
  audio/
    正式版声音设计方案_V1.1.md           音乐/音效/混音/响度；静音窗口重算
  plan/
    下一阶段制作工作包与验收标准_V1.1.md  WP-A/B/C + 23 条验收 + 工具路线
  evidence/
    播放检查记录.md                     指纹、采样、覆盖率、复现命令
    整片关键帧与问题截图/               30 张（联络图 6 + 整帧 20 + 裁剪 4）
    切点条/                             7 张（14 个切点 × ±1 s）
  logs/
    tsc_baseline.log / tsc_correction.log / tsc_c02.log
    fact_stats_check.log / fact_stats_c02.log / doc_check_c02.log
  checksums/
    SHA256SUMS.txt                      64 行（不含自身）
```

**本目录共 65 个文件**：21 份 Markdown + 37 张证据图 + 6 份日志 + 1 份校验清单。

## 存档版本（不删除，仅历史对照）

- `report/Phase4_事实与叙事核对矩阵.md`（V1.0，27 条）
- `report/Phase4_事实与叙事核对矩阵_V1.1.md`（28 条，C-01）
- `report/Phase4_素材版权登记表.md`（V1.0）
- `report/Phase4_素材版权登记表_V1.1.md`（C-01）
- `script/正式版旁白稿_V1.0.md`
- `script/正式版旁白稿_V1.1.md`（859 字，C-01）
- `storyboard/正式版3-5分钟分镜时间线_V1.0.md`
- `storyboard/正式版3-5分钟分镜时间线_V1.1.md`（C-01）
- `audio/正式版声音设计方案_V1.0.md`
- `plan/下一阶段制作工作包与验收标准_V1.0.md`

> V1.0 / V1.1 中的统计、P03/P02 范围与静音窗口已被 V1.2 / V1.1 取代；引用时以现行版为准。

## 阅读顺序建议

1. `report/Phase4_交付总报告.md` —— 结论与边界
2. `report/Phase4_C-02补正变更记录.md` —— 这轮改了什么、为什么
3. `report/Phase4_事实与叙事核对矩阵_V1.2.md` —— 28 条事实与三个长度范围
4. `storyboard/正式版3-5分钟分镜时间线_V1.2.md` —— 下一步怎么做

## 声明

- 本轮**未改动任何源码**、**未重渲染**、**未制作音频**、**未删除任何历史档案**。
- 未实时连续播放视频（环境限制），观感结论来自 2 fps 联络图 + 切点 10 fps 序列 + 整帧抽检，详见 `evidence/播放检查记录.md` 的「限制」一节。
- 本目录所有"待复审/待审核"字样均表示等待 GPT 侧独立核查，不代表验收通过。
