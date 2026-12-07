# 06_WP-B_声音制作准备

T131 WP-B 声音制作准备包（任务编号 `T131-WPB-SOUND-PREP-01`）。

- **状态**：待 GPT 审核；未录制、未生成任何正式音频、未混音。
- **画面基线**：`../05_WP-A_第三幕与结尾P11-P16/preview/full_288s_silent.mp4`（8640 帧 / 288.000 s / 30 fps，无音轨）。
- **核心结论**：真人近讲优先；TTS 仅条件性备选；V1.2 保留，V1.3 五处最小修改待确认；V1.1 的四处静音冲突已修正；SFX-13 不是独立音效。

## 目录

```text
06_WP-B_声音制作准备/
  script/     V1.3 建议稿、逐句时间轴 MD/CSV
  audio/      人声比较、Music Brief、SFX 说明/清单、混音路由与 QC
  report/     总报告、版权与工具风险、下一阶段分批计划
  logs/       输入基线、工具盘点、时间轴校验、SFX 校验、字数差异
  tools/      可复现的时间轴/清单生成脚本（Python 标准库）
  checksums/  SHA256 清单
```

## 先读哪几份

1. `report/声音制作准备总报告.md`——总判断与冲突修正。
2. `script/VO_CueSheet_P01-P16.md`——逐句入出点、停顿、数字读法。
3. `audio/Music_Brief_M1-M5.md`、`audio/SFX_ProductionNotes.md`——音乐/音效可执行参数。
4. `audio/Mix_Routing_and_QC.md`——混音路由与 QC。
5. `report/下一阶段实际声音制作分批计划.md`——S1–S6 与 gate。

## 边界

- 不修改 288 秒静音画面、P01–P16 视觉源码、已验收视频、Phase2/Phase3/资产。
- 不启动 WP-C；不采购、不连接付费服务；不伪造试听/录音/授权。
- 只标记“待 GPT 审核”，不自行宣布通过。
