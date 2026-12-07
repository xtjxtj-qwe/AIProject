# T131 WP-B S1 AI 角色短样音报告

- 任务编号：`T131-WPB-S1-AI-VOICE-DESIGN`
- 状态：**AI 角色短样音完成，待 GPT 审核**
- 报告日期：2026-12-08（Asia/Shanghai）
- 任务书：`tasks/inbox/T131_WP-B_S1_AI角色配音短样音任务书.md`
- 输入基线：`b576641b91927c8cad7818ed411490cf7ad69451`
- 准备包审核基线：`7689fd23f386230eea2bb28f667c20f0be6c834e`
- 执行起点 HEAD：`aeb682537f62e9b351239dc7e43d5ca86919da71`
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/08_WP-B_S1_AI角色配音短样音/`

## 1. 结论

1. 已选用**本地 Kokoro-82M-v1.1-zh**，预置中文男声 `zm_010`，在 CPU 上完成 P01、P03、P16 三段真实生成。
2. 三段原始输出均为 **24 kHz / PCM_16 / mono WAV**；标准化为 **48 kHz / PCM_24 / mono WAV**。只做重采样/位深承载，没有降噪、压缩、EQ、混响、响度归一化或时间拉伸。
3. P01/P03/P16 文本与 V1.3 **逐字一致**；TTS 输入只删除排版空白，P16 的 `NTSB` 由 `en_callable` 逐字母读、`U10` 由本地 G2P 读“U 十”。
4. P01 实测 7.825 s，放在 `00:00:03:00` 后末字约 `00:00:10:25`；P03 实测 9.100 s，末字约 `00:00:41:06`；P16 实测 21.425 s，末字约 `00:04:45:13`，04:46 前约 0.567 s 可听尾音，04:46–04:48 保持设计静音（本样音不伪造这 2 s）。
5. **人工听感未执行**；本轮不宣布“听感通过”。状态是 `待 GPT 审核`，不是 `已验收`。

## 2. 交付物

### 2.1 音频

| Cue | 原始输出 | 标准化 | 时长 |
|---|---|---|---:|
| P01 | `audio/raw/P01_source.wav` | `audio/standardized/VO_P01_AI.wav` | 7.825 s |
| P03 | `audio/raw/P03_source.wav` | `audio/standardized/VO_P03_AI.wav` | 9.100 s |
| P16 | `audio/raw/P16_source.wav` | `audio/standardized/VO_P16_AI.wav` | 21.425 s |

### 2.2 文档与证据

- `script/AI角色声音设定.md`
- `script/样音文本与Cue映射.md`
- `script/voice_texts.json`
- `report/AI配音工具选型与授权核验.md`
- `report/听感评估.md`
- `config/voice_config.json`
- `config/生成参数记录.md`
- `logs/环境与工具盘点.md`
- `logs/generate.log`、`logs/generation_manifest.json`
- `logs/standardize.log`、`logs/standardize_manifest.json`
- `logs/technical_check.json`、`logs/technical_check.txt`
- `logs/text_verify.txt`、`logs/phonemes.jsonl`
- `tools/generate_ai_voice.py`、`tools/verify_voice_texts.py`、`tools/standardize_audio.py`、`tools/check_audio.py`
- `checksums/SHA256SUMS.txt`

## 3. 文本与发音核验

`tools/verify_voice_texts.py` 实际退出码 **0**：

| Cue | 源文本 | TTS 输入 | 结果 |
|---|---|---|---|
| P01 | 与 V1.3 第 32 行逐字一致 | 仅删除排版空格 | `SOURCE=PASS` / `TTS_WHITESPACE=PASS` |
| P03 | 与 V1.3 第 50 行逐字一致 | 无差异 | `SOURCE=PASS` / `TTS_WHITESPACE=PASS` |
| P16 | 与 V1.3 第 158 行逐字一致 | 仅删除排版空格 | `SOURCE=PASS` / `TTS_WHITESPACE=PASS` |

- `NTSB`：`en_callable` 将字母逐个返回；`logs/phonemes.jsonl` 中可见 `N T S B`。
- `U10`：本地 G2P 将 `10` 读作“十”；音素为 `U` + “十”。
- P03 两个长度：源文没有改词；音频只按分号停顿。305 m / 139 m / 33 m 的事实边界仍按 V1.3 与 C-02 口径。
- P16 三层：源文没有改词；没有“根本原因/唯一原因/直接原因”。

## 4. 技术测量

数据来自 `logs/technical_check.json`；True Peak 用 FFmpeg 9.1 `ebur128=peak=true` 测得，FFmpeg 输出标签为 dBFS，下表按读数记录，不把它改写成别的工具结果。

| Cue | 格式 | 时长 | 峰值 | RMS | True Peak（FFmpeg 标签） | Integrated | LRA | 削波 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| P01 raw | 24 kHz / PCM_16 / mono | 7.825 s | −9.025 dBFS | −27.855 dBFS | −9.0 dBFS | −28.1 LUFS | 2.3 LU | 0 |
| P01 std | 48 kHz / PCM_24 / mono | 7.825 s | −9.025 dBFS | −27.855 dBFS | −9.0 dBFS | −28.1 LUFS | 2.3 LU | 0 |
| P03 raw | 24 kHz / PCM_16 / mono | 9.100 s | −8.025 dBFS | −27.594 dBFS | −8.0 dBFS | −27.7 LUFS | 2.6 LU | 0 |
| P03 std | 48 kHz / PCM_24 / mono | 9.100 s | −8.025 dBFS | −27.594 dBFS | −8.0 dBFS | −27.7 LUFS | 2.6 LU | 0 |
| P16 raw | 24 kHz / PCM_16 / mono | 21.425 s | −6.377 dBFS | −27.255 dBFS | −6.4 dBFS | −27.4 LUFS | 2.8 LU | 0 |
| P16 std | 48 kHz / PCM_24 / mono | 21.425 s | −6.369 dBFS | −27.255 dBFS | −6.4 dBFS | −27.5 LUFS | 2.8 LU | 0 |

- 没有做响度归一化；上表 LUFS 是原始/标准化文件的测量值，不是目标混音值。
- 16-bit 源转 24-bit 只是工作流位深承载；不声称原始录音有 24-bit 动态范围。
- 标准化文件峰值与原始文件几乎一致（P16 差 0.008 dB，来自重采样）；没有削波。

## 5. 时间轴

| Cue | 入点 | 目标末字 | 硬上限 | 实测末字 | 放置结论 |
|---|---|---|---|---|---|
| P01 | `00:00:03:00` | `00:00:10:27` | `00:00:12:00` | `00:00:10:25` | 目标前 2 帧；12 s 前留约 1.175 s |
| P03 | `00:00:32:03` | `00:00:41:14` | `00:00:41:15` | `00:00:41:06` | 硬上限前 9 帧；不进入 42 s 静音 |
| P16 | `00:04:24:00` | `00:04:45:13` | `00:04:45:15` | `00:04:45:13` | 04:46 前约 0.567 s 可听尾音；04:46–04:48 设计静音 |

P16 的 0.567 s 是按 30 fps 帧位 `04:46:00 − 04:45:13` 计算；按 WAV 采样时长 21.425 s 计算为 0.575 s。两个口径都表明没有覆盖 04:46–04:48 的设计静音。

## 6. 授权与费用

- 模型 `hexgrad/Kokoro-82M-v1.1-zh` 模型卡标注 **Apache-2.0**；`kokoro`、`misaki` 包元数据为 Apache-2.0；`zm_010` 是模型仓库预置 voicepack。
- 未克隆真人/名人；无 reference audio；无真人声音上传。
- 未调用付费 API、未购买订阅、未充值、未创建计费资源、未要求密钥。
- 未使用 `text_to_audio_plus` / `audio_to_audio_plus` 生成正式样音。
- 费用：**0 元**。
- 详细条款与边界见 `report/AI配音工具选型与授权核验.md`。该文档不是法律意见；正式商业发行前仍需项目方做最终合规确认。

## 7. 未完成 / 风险

1. **人工听感未执行**：Agent 无法把音频作为可听声音进行主观试听；不能写“自然/清楚/通过”。请 GPT 或人工听三段标准化 WAV。
2. **预置音色质量限制**：`zm_010` 是 82M 模型的中文预置 voicepack，模型卡对中文音色的目标质量/训练时长评级不高；可能存在音色偏薄、句尾生硬、韵律不够专业的问题。
3. **P03 语速**：为落在 41:15 前，使用 0.84；是否机械拖慢需听辨。
4. **P16 尾音**：04:45:13 收字、04:46 前约 0.567 s；实际尾音是否自然需听辨。
5. **未做 A/B**：没有真人样音对比，不能声称“接近真人”。
6. **未进入 S2**：没有制作全片 16 段旁白、音乐、音效、混音；没有修改 288 秒静音视频或任何已验收视觉工程。

## 8. 基线保护

- 288 秒静音视频未修改；SHA256 仍为 `DB1B0AC1E29BCF7B182DAF68BC374DD4DF104BD861D15272EA3CF4E744A61E09`。
- Phase 2 / Phase 3 / 资产 / P01–P16 视觉源码未修改；本轮只在 `Phase4/08_WP-B_S1_AI角色配音短样音/` 新增文件。
- V1.3 正文未修改；`voice_texts.json` 是读取副本，不是替代源稿。

## 9. 审核关注点

1. 三段是否保持同一角色音色；P01/P03/P16 是否像同一个“调查纪录片旁白·01”。
2. P03 的“三百米 / 一百四十米 / 三十多米”是否清楚分开。
3. P16 的 `N T S B` 是否逐字母、`U10` 是否读“U 十”；三层结论是否有自然停顿。
4. P01 的“塌了”是否克制；整段是否没有新闻播报/广告/灾难片腔。
5. 是否接受当前“机器检查完成、人工听感未执行”的状态；如不接受，请指出具体段落和问题，不要直接进入 S2。
6. 是否接受 Apache-2.0 本地模型路径与“片尾 AI 合成披露”建议。
