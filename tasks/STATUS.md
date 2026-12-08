# T131 项目状态 · STATUS

- **更新时间**：2026-12-08
- **当前任务编号**：`T131-WPB-S1-R7-COSYVOICE-REFERENCE-AUDIO`
- **当前任务书**：`tasks/inbox/T131_WP-B_S1-R7_CosyVoice3_P01参考音频生成P03-P16试听任务书.md`
- **任务书提交 SHA**：`36908edc666aa8029017ffa9c0df8dbe69d20962`
- **主提交 SHA**：`171fa66040157fe8fdce483ea50c04312a45e693`
- **回填提交 SHA**：`e2a7ec12f8e264ee8a6b86eafc698e32a5c9b798`
- **当前任务状态**：**GPT技术审核通过；用户已确认P01/P03/P16为同一旁白角色；音色一致性通过，Cue时长与术语读法待后续处理；未进入S2**
- **执行起点 HEAD**：`36908edc666aa8029017ffa9c0df8dbe69d20962`
- **输入基线 V1.3 blob**：`eadbfd5998060aa012b93e4ad6aa475b14bc2e95`
- **阶段**：Phase 4 / WP-B 声音制作 / S1-R7 CosyVoice3 零样本参考音频试听
- **上一阶段**：R6 评估 Qwen Base 参考音频克隆路线，本地缺 Base 权重与 speaker encoder，未获下载授权，未推理；R5 同模型同 speaker 重筛 P03/P16，用户听感判定仍不像同一人，**音色一致性验收未通过**。

---

## 当前执行任务

- 任务书：`tasks/inbox/T131_WP-B_S1-R7_CosyVoice3_P01参考音频生成P03-P16试听任务书.md`
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/`
- 路线：本机已有 `Fun-CosyVoice3-0.5B-2512`，官方 `inference_zero_shot`，以 R3 标准化 P01 合成音为 prompt audio、V1.3 P01 文本为 prompt text，共享同一参考生成 P03/P16。

## 一、R7 本轮结果

1. **真实生成两段小样**：P03、P16 各一条 CosyVoice3 zero-shot 输出；P01 未重新生成。
2. **连续试听已制作**：`audio/preview/R7_连续试听_P01-P03-P16.wav`，顺序 P01→P03→P16，段间 1.0 s 静音。
3. **技术检测完成**：两段无削波，True Peak 分别 −5.438 / −4.575 dBTP（raw），低于 −1.5 dBTP 上限；DC offset 约 3e-05。
4. **Cue 时长超窗**：P03 10.160 s（硬上限 9.500 s，超 0.660 s）；P16 25.240 s（硬上限 21.625 s，超 3.615 s）。未裁剪、未变速、未压缩静音凑时长。
5. **文本锁定未改**：P03/P16 文本 SHA256 与 V1.3 一致，QC `text_hash_verified=true`。
6. **ASR 辅助复核**：P03 可疑“桁架/主跨”，P16 可疑“节点板/荷载/评级”；ASR 仅作提示，不替代人耳听感。
7. **只读基线复核通过**：P01 五候选 5/5 哈希一致；V1.3 blob 未改；288 秒静音视频哈希未变；R3/R4/R5 历史样音与报告未覆盖。
8. **无下载/付费/云端**：未下载新模型权重，未调用付费 API，未上传云端，未新增大型依赖。

## 二、验证摘要

| 项 | 结果 |
|---|---|
| 模型/代码 | `Fun-CosyVoice3-0.5B-2512`；CosyVoice 仓库 commit `074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc` |
| 参考 P01 SHA256 | `7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f`（R3 标准化；非已确认通过倍率） |
| raw P03 SHA256 | `fb2486783761054647aaf7681322058a7f0a049a9c6a89ee125b75a47627d50b` |
| raw P16 SHA256 | `bd0e70455bcca835ea0dada36da782270cbea728b5c61bfc2b4c9b93052cbf15` |
| 试听合集 SHA256 | `20120321e51079d9c97200e9a2150e6390363aed9bff4fe260d7a293a9faf67b` |
| 环境 | Windows 10 / Python 3.10.22 / torch 2.3.1+cu121 / GTX 1060 6GB；float32、seed 131、speed 1.0 |
| 288 秒基线 | 未修改；SHA256 `db1b0ac1e29bcf7b182daf68bc374dd4df104bd861d15272ea3cf4e744a61e09` |
| 实际样音 | P03、P16 各 1 条；另含标准化副本与连续试听合集 |
| 模型下载 | 0 字节新增权重；无付费调用、无云端上传 |

## 三、关键交付

- 工程：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/`
- 结论报告：`report/01_执行结果与路线结论.md`
- 参考来源：`report/02_参考音频选择与来源.md`、`reference/P01_reference_manifest.md`
- 环境参数：`report/03_模型环境与推理参数.md`
- 技术检测：`report/04_音频技术检测与Cue时长.md`
- 试听指引：`report/05_试听指引与限制.md`
- 审计证据：`logs/04_environment_audit.json`、`logs/02_qc_metrics.json`、`logs/03_asr_spotcheck.json`、`checksums/audio_sha256.json`
- 仓库任务报告：`tasks/reports/T131-WPB-S1-R7-COSYVOICE-REFERENCE-AUDIO.md`

## 四、风险与限制

1. **音色一致性已由用户人耳确认通过**：用户明确反馈P01、P03、P16是同一个人；这一结论仅适用于本轮样音及当前参考配置。
2. **时长超窗未修补**：P03/P16 均超 Cue 硬上限；S2 阶段需结合语速、停顿与画面 Cue 重新评估，本轮不做激进后处理。
3. **文本归一化受限**：wetext 资源 403，`text_frontend=False`，本地直通占位不做真正归一化；数字/缩写读法需人耳复核。
4. **参考音为合成音色**：P01 来自 Qwen3-TTS `Uncle_Fu`，非真人；声音人格权与最终可用性待确认。
5. **硬件偏紧**：GTX 1060 6GB，vocoder 移 CPU 规避 cuFFT 崩溃；该 workaround 不构成音色后期处理。
6. **未进入 S2**：无全片配音、音乐、音效、混音，未替换 288 秒视频。

## 五、当前结论与下一步

1. GPT技术审核：R7本地CosyVoice3 zero-shot链路、文件交付、哈希保护与执行边界通过。
2. **用户已试听确认：P01、P03、P16听起来是同一个人；R7音色一致性正式通过。**
3. 后续旁白统一路线：以P01作为固定参考音频，使用本机CosyVoice3 zero-shot生成其余片段；P01保持只读，不再把Qwen3 CustomVoice作为分段主生成路线。
4. 仍需处理：P03超Cue硬上限0.660秒；P16超Cue硬上限3.615秒；NTSB逐字母读法及ASR提示的术语需要复核。
5. **当前仍不进入S2**：先安排一轮正式配音可行性/时长与术语优化任务，再根据结果决定后续全片配音。不得直接将R7两段小样当作最终母版。

## 六、历史与目录

- 旧真人准备包：`Phase4/07_WP-B_S1真人旁白试音/`，0 个 WAV，`WAITING_FOR_HUMAN_AUDIO`，保留。
- 旧 Kokoro 工程：`Phase4/08_WP-B_S1_AI角色配音短样音/`，用户否决音色；保留、不覆盖。
- R2 Azure 工程：`Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`，0 请求、0 音频、0 元，阻塞报告保留。
- R3 双模型评估：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`；Qwen/Cosy 各三段；用户选择 Qwen `Uncle_Fu`，Cosy 保留不覆盖。
- R4 语速测试：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/speed_test/`。
- R5 音色修复：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/voice_consistency_r5/`；工程候选通过，用户听感未通过。
- R6 可行性评估：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/reference_audio_r6/`；未下载、未推理。
- R7 CosyVoice3 零样本试听：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/`。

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
    资产/
    README.MD
```

- 不在仓库根目录新增 T131 工程文件；
- `tasks/` 保持仓库根原位；
- 本轮不修改 Phase 2/3 源码，不重渲，不启动正式片制作。

## 七、协作机制

- 触发方式：手动 / 会话内触发；无后台常驻、无 Webhook、无定时轮询。
- 已打通：GitHub 读任务书 → 基线核对 → 推理/测量 → 证据/报告 → 推送 → 更新 STATUS。
- 本轮不得自行宣布验收通过；等待 GPT 技术审核与用户试听。
