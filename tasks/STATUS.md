# T131 项目状态 · STATUS

- **更新时间**：2026-12-08
- **当前任务编号**：`T131-WPB-S1-R8-COSYVOICE-CUE-FIT`
- **当前任务书**：`tasks/inbox/T131_WP-B_S1-R8_CosyVoice3语速适配与术语验证任务书.md`
- **任务书提交 SHA**：`56a9f2ee03abc272a9f46cac861546befe115789`
- **主提交 SHA**：`f9c19e07f541f59884080a619751b0310f7445ee`
- **回填提交 SHA**：`89d121cc81aca41a63294ca58797bd4c2ac4091a`
- **当前任务状态**：**待 GPT 审核、等待用户试听；不宣布自然度通过；未进入 S2**
- **执行起点 HEAD**：`56a9f2ee03abc272a9f46cac861546befe115789`
- **输入基线 V1.3 blob**：`eadbfd5998060aa012b93e4ad6aa475b14bc2e95`
- **阶段**：Phase 4 / WP-B 声音制作 / S1-R8 CosyVoice3 语速、Cue 与术语验证
- **上一阶段**：R7 CosyVoice3 zero-shot 试听；GPT 技术审核通过，用户确认 P01/P03/P16 为同一旁白角色，**音色一致性通过**；Cue 超窗与术语读法留待 R8。

---

## 当前执行任务

- 任务书：`tasks/inbox/T131_WP-B_S1-R8_CosyVoice3语速适配与术语验证任务书.md`
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r8/`
- 路线：本机 `Fun-CosyVoice3-0.5B-2512` + `inference_zero_shot`，P01 参考音与 P01 参考文本不变，只改 `speed`。

## 一、R8 本轮结果

1. **speed 语义已核验（源码级）**：`CosyVoice3Model.token2wav` 在非流式 finalize 分支对 `tts_mel` 做 `F.interpolate(int(帧数/speed), mode='linear')`，是 mel 帧轴压缩：保音高、不换音色，压停顿与瞬态；帧栅格 20 ms。未凭参数名推断，未改第三方代码。
2. **P03 达标**：`speed=1.10` 实测 **9.220 s**，Cue 目标 9.458 s / 硬上限 9.500 s，`within_target`，硬上限余量 0.280 s。
3. **P16 达标**：`speed=1.20` 实测 **21.020 s**，Cue 目标 21.542 s / 硬上限 21.625 s，`within_target`，硬上限余量 0.605 s。
4. **未凑时长**：正文一字未改，未裁剪、未切尾字、未压停顿；只有 `speed` 变化。最低所需倍率 1.0695 / 1.1672，实际 1.10 / 1.20。
5. **技术指标**：P03 TP −5.351 dBTP、LUFS −24.206；P16 TP −4.998 dBTP、LUFS −25.439；均无削波、DC ~3e−05，远低于 −1.5 dBTP 上限。
6. **音高保持（辅助）**：F0 中位数变化 P03 +0.419 半音、P16 +0.628 半音；真实移调应为 +1.65 / +3.16 半音，实测远小。
7. **NTSB**：探针 literal `NTSB` 1.64 s / 4 个音节核，与逐字母读法一致；`N-T-S-B`、`N T S B` 更慢且分隔版本出现不自然长停顿。倾向“原样写法已逐字母读出、不需要改稿”，**待人耳确认**。
8. **术语**：ASR 仍误识“桁架→横架、节点板→节点版、荷载→核载、评级→平极”，与 R7 同型，属 Whisper 专业词弱项，不作为判错依据。
9. **对照试听**：`R8_对照试听_P01-R7-P03-R8-P03-R7-P16-R8-P16.wav`（84.280 s，TP −4.217 dBTP）；`R8_NTSB发音探针_三种输入对照.wav`（8.720 s，TP −2.827 dBTP）。
10. **边界合规**：未下载模型、未付费调用、未上传云端、未装大型依赖；P01 五候选、V1.3、288 秒视频、R7 全部哈希复核一致；未改 P01–P05/Phase2/3/4 已验收工程；未进 S2。

## 二、验证摘要

| 项 | 结果 |
|---|---|
| 模型/代码 | `Fun-CosyVoice3-0.5B-2512`；CosyVoice commit `074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc` |
| 参考 P01 SHA256 | `7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f` |
| P03 候选 | 9.220 s / 48k24 / TP −5.351 dBTP / SHA256 `a5e6e3258f05d539e28b6f9805fd02315b19c9b67da645857faca6a1151e9139` |
| P16 候选 | 21.020 s / 48k24 / TP −4.998 dBTP / SHA256 `10d9b4eb0f507d7ba6e51990a17251b615979423a07d4dfe5c5326a14e4e6be7` |
| 主对照试听 | 84.280 s / TP −4.217 dBTP / SHA256 `7dd0088ed51245030964e558b0c65eed8b5a3a4f6305e810ea2412960ef1cc64` |
| NTSB 探针试听 | 8.720 s / TP −2.827 dBTP / SHA256 `0dc587506a61bb5597f4446d302d9f24237f792e510d63feee5b487fc76cc4b3` |
| 288 秒基线 | 未修改；SHA256 `db1b0ac1e29bcf7b182daf68bc374dd4df104bd861d15272ea3cf4e744a61e09` |
| 模型下载 | 0 字节新增权重；无付费调用、无云端上传 |

## 三、关键交付

- 工程：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r8/`
- 结论：`report/01_R8执行结果与正式配音可行性结论.md`
- 参数与候选：`report/02_speed参数验证与候选对照.md`
- 术语与 NTSB：`report/03_NTSB及专业术语验证.md`
- 试听指引：`report/04_试听指引.md`
- 证据：`logs/00_speed_semantics.md`、`logs/00_baseline_audit.json`、`logs/02_qc_metrics_r8.json`、`logs/04_asr_candidates_r8.json`、`logs/05_probe_nuclei_r8.json`、`logs/07_pitch_check_r8.json`、`checksums/audio_sha256_r8.json`
- 仓库任务报告：`tasks/reports/T131-WPB-S1-R8-COSYVOICE-CUE-FIT.md`

## 四、风险与限制

1. **自然度未验收**：speed 走 mel 线性插值，瞬态会被平滑；1.20 在 P16 长句是否“发闷/赶”只能人耳判定。
2. **P03 余量偏薄**：0.280 s ≈ 14 帧，正式批量需保留“超窗重生成”流程。
3. **P16 距目标上限 0.522 s**：安全但无冗余做额外层间停顿。
4. **术语无本地强制手段**：只能靠重生成或人工录制兜底。
5. **参考音为合成音色**：P01 来自 Qwen3-TTS `Uncle_Fu`，非真人。
6. **未进入 S2**：无全片配音、音乐、音效、混音，未替换 288 秒视频。

## 五、当前结论与下一步

1. **工作包E 结论：A（有条件）** —— 语速可进 Cue、音高保持、NTSB 可控、术语无需改稿，具备进入正式全片配音准备的技术条件。
2. 待 GPT 审核：speed 语义判断、Cue 判定、边界合规、哈希与日志完整性。
3. 待用户试听：P03 1.10 / P16 1.20 自然度；NTSB 是否四个字母都读出；术语是否清楚。
4. 若试听否决自然度：转 B 路线（分段录制 + 单句重生成），不得用后期变速或音高处理伪造。
5. **未经明确指令不进入 S2**，不得把 R8 小样当作正式母版。

## 六、历史与目录

- 旧真人准备包：`Phase4/07_WP-B_S1真人旁白试音/`，0 个 WAV，`WAITING_FOR_HUMAN_AUDIO`，保留。
- 旧 Kokoro 工程：`Phase4/08_WP-B_S1_AI角色配音短样音/`，用户否决音色；保留、不覆盖。
- R2 Azure 工程：`Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`，0 请求、0 音频、0 元，阻塞报告保留。
- R3 双模型评估：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`；用户选择 Qwen `Uncle_Fu`。
- R4 语速测试：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/speed_test/`。
- R5 音色修复：`.../audio/voice_consistency_r5/`；用户听感未通过。
- R6 可行性评估：`.../audio/reference_audio_r6/`；未下载、未推理。
- R7 CosyVoice3 零样本试听：`.../audio/cosyvoice_reference_r7/`；GPT 审核通过、用户确认音色一致。
- R8 语速与术语：`.../audio/cosyvoice_reference_r8/`。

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
        audio/speed_test/
        audio/voice_consistency_r5/
        audio/reference_audio_r6/
        audio/cosyvoice_reference_r7/
        audio/cosyvoice_reference_r8/
    资产/
    README.MD
```

- 不在仓库根目录新增 T131 工程文件；
- `tasks/` 保持仓库根原位；
- 本轮不修改 Phase 2/3 源码，不重渲，不启动正式片制作。

## 七、协作机制

- 触发方式：手动 / 会话内触发；无后台常驻、无 Webhook、无定时轮询。
- 已打通：GitHub 读任务书 → 基线核对 → 推理/测量 → 证据/报告 → 推送 → 更新 STATUS。
- 本轮不得自行宣布自然度或正式配音验收通过；等待 GPT 技术审核与用户试听。
