# T131 WP-B S1-R8｜CosyVoice3 语速适配、术语与正式配音可行性验证｜任务报告

- 任务编号：`T131-WPB-S1-R8-COSYVOICE-CUE-FIT`
- 执行日期：2026-12-08
- 任务书：`tasks/inbox/T131_WP-B_S1-R8_CosyVoice3语速适配与术语验证任务书.md`
- 任务书提交 SHA：`56a9f2e`（`T131 WP-B S1-R8：创建CosyVoice3语速与术语验证任务书`，完整 SHA 见 git log）
- 主提交 SHA：`f9c19e07f541f59884080a619751b0310f7445ee`
- 回填提交 SHA：`89d121cc81aca41a63294ca58797bd4c2ac4091a`
- 状态：**待 GPT 审核、等待用户试听；不宣布自然度通过；未进入 S2**

## 1. 目标与边界

用本机已有 `Fun-CosyVoice3-0.5B-2512`，验证 `speed` 参数能否把 P03/P16 自然压进 Cue，并确认 NTSB 与专业术语读法，为正式全片配音给出 A/B/C 结论。

遵守：

- 未下载模型、未调用付费 API、未上传云端、未安装大型依赖；
- P01 五候选、V1.3、288 秒静音视频、R7 raw/std/preview 只读，全部哈希复核一致；
- 未改 P01–P05、Phase2/3/4 已验收工程；未进 S2、未做全片配音/音乐/音效/混音；
- 所有新增文件在 `Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r8/`。

## 2. 结果

### 2.1 speed 真实语义（源码核验，非参数名推断）

`CosyVoice3Model.token2wav`（`cosyvoice/cli/model.py:425`）在非流式 finalize 分支执行：

```python
tts_mel = F.interpolate(tts_mel, size=int(tts_mel.shape[2] / speed), mode='linear')
```

即 flow 之后、HiFiGAN 之前的 mel 帧轴线性压缩：保音高、不换音色，压停顿与瞬态；帧栅格 20 ms（24 kHz / hop 480 / token_mel_ratio 2），时长按 `int(帧数/speed)` 取整。详见 `logs/00_speed_semantics.md`。

### 2.2 候选与 Cue

| 片段 | R7 | R8 | speed | 目标/硬 | 判定 | 余量 |
|---|---:|---:|---:|---|---|---:|
| P03 | 10.160 s | **9.220 s** | 1.10 | 9.458 / 9.500 | `within_target` | 0.280 s |
| P16 | 25.240 s | **21.020 s** | 1.20 | 21.542 / 21.625 | `within_target` | 0.605 s |

最低所需倍率 1.0695 / 1.1672；实际 1.10 / 1.20。达到压缩比 1.1019 / 1.2008。两段首次生成即达标，按“最多两条、不得抽卡”的约束**未再生成相邻倍率**。

### 2.3 技术指标

P03：Peak −5.384 dBFS，TP −5.351 dBTP，LUFS −24.206，削波 0，DC 3.02e−05。
P16：Peak −5.070 dBFS，TP −4.998 dBTP，LUFS −25.439，削波 0，DC 2.88e−05。
均远低于 −1.5 dBTP 上限；未做 EQ/压缩/降噪/混响/音高变换/响度归一。

### 2.4 音高保持（辅助）

F0 中位数：P03 127.66→130.79 Hz（+0.419 半音）；P16 131.51→136.36 Hz（+0.628 半音）。真实移调应为 +1.65/+3.16 半音，实测远小，支持“保音高”。

### 2.5 NTSB 与术语

- 探针：literal `NTSB` 1.64 s / 4 个音节核；`N-T-S-B` 2.64 s / 5 个；`N T S B` 2.44 s / 4 个。原样写法最自然且呈逐字母特征 → **无需改稿、无需发音提示**，待用户人耳确认。
- ASR 仍把“桁架/节点板/荷载/评级”误识为“横架/节点版/核载/平极”，与 R7 完全同型，属 Whisper 专业词弱项，不作为判错依据；术语准确度待人耳。

### 2.6 对照试听

- 主对照：`audio/preview/R8_对照试听_P01-R7-P03-R8-P03-R7-P16-R8-P16.wav`，84.280 s，TP −4.217 dBTP，SHA256 `7dd0088e…cc64`
- NTSB 探针：`audio/preview/R8_NTSB发音探针_三种输入对照.wav`，8.720 s，TP −2.827 dBTP，SHA256 `0dc58750…c4b3`

## 3. 可行性结论

**A（有条件）**：语速可自然进入 Cue、音高保持、NTSB 可控、术语无需改稿，具备进入正式全片配音准备的技术条件。

条件与剩余风险：

1. 自然度必须由用户试听确认；1.20 在 P16 长句上若明显发闷，转 B（分段录制 + 单句重生成）。
2. P03 余量 0.280 s（14 帧），正式批量需保留“超窗重生成”流程。
3. P16 距目标上限 0.522 s，若要加强层间停顿需重算倍率。
4. 术语发音无本地强制手段，只能靠重生成或人工兜底。

## 4. 交付与验证

- 工程目录：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r8/`
- 报告：`report/01` 执行与结论、`report/02` speed 与候选、`report/03` 术语与 NTSB、`report/04` 试听指引
- 音频：`audio/raw`、`audio/standardized`、`audio/probes/{raw,standardized}`、`audio/preview`
- 日志：`logs/00_speed_semantics.md`、`00_baseline_audit.json`、`01_generate_r8.log`、`02_standardize_r8.log`、`02_qc_metrics_r8.{json,csv}`、`03_qc_r8.log`、`04_asr_candidates_r8.json`、`04_asr_probes_r8.json`、`05_probe_nuclei_r8.json`、`06_preview_r8.log`、`07_pitch_check_r8.json`、`08_preview_qc_r8.json`、`09_checksums_r8.log`、`10_run_commands_r8.md`、`r8_generation_metadata.json`
- 哈希：`checksums/audio_sha256_r8.json` / `.csv`
- 脚本：`tools/generate_r8.py`、`standardize_r8.py`、`qc_r8.py`、`probe_analysis_r8.py`、`pitch_check_r8.py`、`make_preview_r8.py`、`qc_preview_r8.py`、`checksums_r8.py`、`audit_baseline_r8.py`、`fix_metadata_paths_r8.py`

## 5. 过程记录（不隐瞒）

- 生成脚本按 jobs 的 `out_subdir` 把探针写到 `audio/probes_raw/`；随后字节不变移动到 `audio/probes/raw/`，config 改为 `probes/raw`，元数据路径回写并留痕（`logs/r8_generation_metadata.json` 的 `record_fix`）。音频未重生成、未修改。
- 质检脚本 `pitch_check_r8.py` 初版把 pairs 误当列表，报 `TypeError`；修正后重跑成功，未改任何音频。
- 删除 R7 目录下一批为方便试听临时转的 MP3 副本（`audio/preview_mp3/`），该目录从未纳入 R7 提交，删除不影响任何已登记音频。

## 6. 未做与待办

- 未做全片配音、未做音乐/音效/混音、未进入 S2。
- 待 GPT 审核：speed 语义判断、Cue 判定、边界合规、哈希与日志完整性。
- 待用户试听：P03 1.10 / P16 1.20 自然度；NTSB 是否四个字母都读出；术语是否清楚。
