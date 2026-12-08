# T131-WPB-S2-COSYVOICE-FULL-VO｜CosyVoice3 正式全片旁白（44 Cue）

- 任务书：`tasks/inbox/T131_WP-B_S2_CosyVoice3正式全片旁白制作任务书.md`
- 任务书提交：`bd7679d`（远端 `03dd709…` 为 R8 阶段提交，本任务书随 `bd7679d` 入库）
- 执行日期：2026-12-08
- 主提交 SHA：`92583d626d4f2fb18ac6007f29e9860f60edb1ad`
- 回填提交 SHA：`7dcec203968e247c8d073e545b4fafa689ed3591`
- 状态：**待 GPT 审核、等待用户试听**；未进入音乐/音效/混音/视频合成

## 一、结果概览

| 项 | 结果 |
| --- | --- |
| Cue 总数 | 44 / 44 全部生成（16 段） |
| 生成次数 | 86 次（44 take1 + 42 take2），未做第三次 |
| 入窗 | 39 / 44 |
| 超窗 | P02-S01、P05-S01、P05-S03、P09-S01、P15-S02 |
| 288 s 整轨 | 13,824,000 样本 / 288.000000 s / 48 kHz / mono / PCM_24 |
| 整轨峰值 | −2.685 dBFS / −2.680 dBTP / LUFS-I −25.446 / 削波 0 |
| 整轨 SHA256 | `58b95b6a727905b5f219abd6b1d4ed87b1742a7b40c8cc375d7e4595ef8f08fc` |
| 重叠 | 1 处，P05-S01→P05-S02 0.08 s，已标记未挪位 |
| 基线复核 | 12 个只读文件 SHA256 全部匹配；模型/代码 commit 未变 |
| 新增文件 | 156 个（含哈希清单） |

## 二、路线与合规

- 复用本机 `Fun-CosyVoice3-0.5B-2512` + `inference_zero_shot`，P01 参考音与参考文本固定，seed 131，float32，HiFiGAN 在 CPU。
- V1.3 一字未改；TTS 输入与锁定正文逐字一致，无发音替换；未下载模型、未付费、未上传云端。
- 未做 EQ/压缩/降噪/混响/音高变换/后期变速；未剪词尾、未删字、未压句间停顿。
- 只读保护对象（P01–P10、Phase2/3、288 s 视频、R7/R8 资产）全部未修改。

## 三、主要风险（详见工程报告）

1. 交付语音密度 4.89 字/秒（设计 4.0–4.56），18 条 Cue speed ≥ 1.40，整体偏快。
2. 5 条超窗，P05-S01 造成 0.08 s 重叠。
3. ASR 提示 12 条，其中 P16-S02、P03-S01、P06-S02、P16-S05、P07-S01、P15-S02 需人耳确认。
4. NTSB 读法沿用原样 `NTSB`，ASR 可复现，仍需人耳确认四个字母。

## 四、交付位置

工程：`T131：工程事故后，调查人员如何找到真正原因/Phase4/11_WP-B_S2_CosyVoice3正式旁白制作/`

- `report/01_44Cue正式配音执行报告.md`
- `report/02_逐Cue质量与时长验收表.csv`
- `report/03_发音术语与风险清单.md`
- `report/04_试听指引.md`
- `audio/raw/`（86）、`audio/standardized/`（44）、`audio/preview/`（3）
- `manifest/44Cue_voice_manifest.csv`、`manifest/44Cue_authoritative.csv|json`
- `logs/01`–`07`、`checksums/sha256_s2_manifest.json`、`tools/*.py`、`config/`

## 五、等待

- GPT：工程结构、Cue 完整性、30 fps 时间轴、哈希、技术 QC、边界合规。
- 用户：288 s 整轨 + 44 Cue 连续版 + 关键片段试听；重点 P16-S02、P03-S01、P06-S02、P05-S01。
- 未经确认不进入 S3（音乐/音效/混音），不替换 288 秒视频。
