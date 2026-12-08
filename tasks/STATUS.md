# T131 项目状态 · STATUS

- **更新时间**：2026-12-08
- **当前任务编号**：`T131-WPB-S2-COSYVOICE-FULL-VO`
- **当前任务书**：`tasks/inbox/T131_WP-B_S2_CosyVoice3正式全片旁白制作任务书.md`
- **任务书提交 SHA**：`bd7679d`
- **主提交 SHA**：`92583d626d4f2fb18ac6007f29e9860f60edb1ad`
- **回填提交 SHA**：`7dcec203968e247c8d073e545b4fafa689ed3591`
- **当前任务状态**：**待 GPT 审核、等待用户试听；未进入音乐/音效/混音；未替换 288 秒视频**
- **阶段**：Phase 4 / WP-B 声音制作 / S2 正式全片旁白（44 Cue）
- **上一阶段**：S1-R8 语速与术语验证；用户反馈“差不多没问题了”，同意按 CosyVoice3 + P01 参考音路线继续。

---

## 当前执行任务

- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/11_WP-B_S2_CosyVoice3正式旁白制作/`
- 路线：本机 `Fun-CosyVoice3-0.5B-2512` + `inference_zero_shot`，P01 参考音固定，seed 131，只调 `speed`。

## 一、S2 本轮结果

1. **44 / 44 Cue 完成**：16 段、44 条独立原始 WAV，逐条可追溯；两轮生成共 86 次（44 take1 + 42 take2），未做第三次、未无限抽卡。
2. **权威清单无冲突**：44 条 Cue 拼接逐段等于 V1.3；帧号单调、末帧 8563 < 8640、无重叠；段内间隔等于 `pause_after_frames`。
3. **时间基准修正**：288 s 视频为 30 fps / 8640 帧，全部按 30 fps 换算；R7/R8 的 24 fps 口径已在报告中交代，结论不变但余量更小（P03 9.367 s、P16 21.433 s）。
4. **入窗 39 / 44**；超窗 5 条：P02-S01 +0.02 s、P05-S01 +0.48 s、P05-S03 +0.12 s、P09-S01 +0.29 s、P15-S02 +0.23 s，均保留最接近版本并标记。
5. **288 s 整轨**：13,824,000 样本 / **288.000000 s** / 48 kHz / mono / PCM_24；Peak −2.685 dBFS、TP −2.680 dBTP、LUFS-I −25.446、削波 0、DC 2.0e−05；SHA256 `58b95b6a727905b5f219abd6b1d4ed87b1742a7b40c8cc375d7e4595ef8f08fc`。
6. **重叠 1 处**：P05-S01 尾 0.08 s 进入 P05-S02 起点（3840 样本），如实标记，未挪入点、未覆盖。
7. **技术 QC**：逐 Cue TP 最高 −2.68 dBTP、LUFS −27.86 ~ −23.73、无削波、DC ≤ 4e−5；标准化只做 24k→48k 整数倍重采样与 PCM_16→PCM_24。
8. **ASR 辅助**：平均相似度 0.855，12 条 flagged，均为同音/繁简/数字写法差异；需人耳重点确认 P16-S02、P03-S01、P06-S02、P16-S05、P07-S01、P15-S02。
9. **基线复核**：V1.3、P01 参考音、288 s 视频、R7 五件、R8 四件共 12 个 SHA256 全部匹配；模型目录存在、CosyVoice commit `074ca6dc` 工作区干净。
10. **边界合规**：未改 V1.3、未覆盖 R7/R8、未下载模型、未付费、未上传云端、未做音乐/音效/混音/视频替换。

## 二、验证摘要

| 项 | 结果 |
|---|---|
| 模型/代码 | `Fun-CosyVoice3-0.5B-2512`；commit `074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc` |
| 参考 P01 SHA256 | `7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f` |
| V1.3 SHA256 | `d25902a04b0e0b8217237044eeebd10ba147c222078c5f518d463d9dc8b79beb` |
| 288 s 静音视频 | 未修改，`db1b0ac1e29bcf7b182daf68bc374dd4df104bd861d15272ea3cf4e744a61e09` |
| 整轨 | 288.000000 s / TP −2.680 dBTP / LUFS −25.446 / `58b95b6a…f08fc` |
| 44 Cue 连续试听 | 216.820 s / TP −2.680 dBTP |
| 关键片段 P01-P03-P16 | 40.240 s / TP −3.219 dBTP |
| 生成规模 | 86 次生成，合计 1404.9 s，单次最长 27.32 s，加载 18.61 s |
| 新增文件 | 156 个（含 `checksums/sha256_s2_manifest.json`） |

## 三、关键交付

- 执行报告：`report/01_44Cue正式配音执行报告.md`
- 逐 Cue 验收表：`report/02_逐Cue质量与时长验收表.csv`
- 术语与风险：`report/03_发音术语与风险清单.md`
- 试听指引：`report/04_试听指引.md`
- 台账：`manifest/44Cue_voice_manifest.csv`、`manifest/44Cue_authoritative.json`
- 音频：`audio/raw/`（86）、`audio/standardized/`（44）、`audio/preview/`（3）
- 日志：`logs/01_cue_manifest.log`、`02_baseline_audit_s2.json`、`03_generation_metadata_s2.json`、`04_standardization_manifest.json`、`05_qc_metrics_s2.json`、`06_asr_s2.json`、`07_assembly_log.json`
- 仓库任务报告：`tasks/reports/T131-WPB-S2-COSYVOICE-FULL-VO.md`

## 四、风险与限制

1. **整体偏快**：交付语音密度 4.89 字/秒，设计 4.0–4.56；18 条 speed ≥ 1.40，可能发紧。
2. **5 条超窗**，P05-S01 造成 0.08 s 重叠；需画面侧给 0.1–0.5 s 余量。
3. **术语听感未验收**：ASR 提示项仍需人耳；本轮未做第三次生成。
4. **NTSB 读法**：沿用原样 `NTSB`，ASR 可复现，四个字母是否都听清待用户确认。
5. **技术通过 ≠ 听感通过**：本轮不宣布自然度或整片验收通过。

## 五、下一步

1. 待 GPT 审核：目录结构、Cue 完整性、30 fps 时间轴、哈希、QC、边界合规。
2. 待用户试听：288 s 整轨、44 Cue 连续版、关键片段。
3. 若听感否决：整体降速 5–10% + 放宽画面 Cue，或只重做超窗/高风险 Cue；需新任务书。
4. 未经明确指令不进入 S3（音乐/音效/混音），不替换视频。

## 六、历史与目录

- 旧真人准备包：`Phase4/07_WP-B_S1真人旁白试音/`，`WAITING_FOR_HUMAN_AUDIO`，保留。
- Kokoro：`Phase4/08_WP-B_S1_AI角色配音短样音/`，音色被否决，保留。
- Azure R2：`Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`，0 请求、0 元，保留。
- R3 双模型评估：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`。
- R4 语速测试：`.../audio/speed_test/`。
- R5 音色修复：`.../audio/voice_consistency_r5/`，听感未通过。
- R6 参考音路线评估：`.../audio/reference_audio_r6/`，未下载、未推理。
- R7 CosyVoice3 零样本：`.../audio/cosyvoice_reference_r7/`，GPT 通过、用户确认同一角色。
- R8 语速与术语：`.../audio/cosyvoice_reference_r8/`，用户“差不多没问题了”。
- S2 正式全片旁白：`Phase4/11_WP-B_S2_CosyVoice3正式旁白制作/`。

```text
仓库根/
  README.md
  tasks/
    inbox/
    reports/
    reviews/
    STATUS.md
  T131：工程事故后，调查人员如何找到真正原因/
    Phase2/
    Phase3/
    Phase4/
      05_WP-A_第三幕与结尾P11-P16/
      06_WP-B_声音制作准备/
      07_WP-B_S1真人旁白试音/
      08_WP-B_S1_AI角色配音短样音/
      09_WP-B_S1-R2_YunjianNeural情绪控制样音/
      10_WP-B_S1-R3_本地免费TTS模型评估/
      11_WP-B_S2_CosyVoice3正式旁白制作/
    资产/
    README.MD
```

## 七、协作机制

- 触发方式：手动 / 会话内触发；无后台常驻、无 Webhook、无定时轮询。
- 已打通：GitHub 读任务书 → 基线核对 → 推理 → QC → 时间轴组装 → 证据/报告 → 推送 → 回填 SHA。
- 本轮不自行宣布听感或成片验收通过；等待 GPT 技术审核与用户试听。
