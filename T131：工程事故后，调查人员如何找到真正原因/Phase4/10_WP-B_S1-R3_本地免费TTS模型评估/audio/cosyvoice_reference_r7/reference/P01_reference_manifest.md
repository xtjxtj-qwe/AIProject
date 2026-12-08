# P01 参考音频清单（R7）

## 选用参考音频

| 项 | 值 |
|---|---|
| 标签 | R3 标准化 P01（R7 zero-shot 提示音） |
| 仓库内相对路径 | `T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/standardized/qwen3tts_unclefu_P01_48k24.wav` |
| 采样率 | 48000 Hz |
| 位深 / 声道 | PCM_24 / mono |
| 帧数 | 664320 |
| 时长(s) | 13.840 |
| SHA256 | `7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f` |
| 来源 | Qwen3-TTS 0.6B CustomVoice `Uncle_Fu` AI 合成音；非真人录音 |
| 加工 | 本轮未做音高/EQ/混响/降噪/压缩/裁剪/变速；原文件只读复用 |

## 对应参考文本（V1.3 锁定 P01）

```
2007 年 8 月 1 日，明尼阿波利斯。一座每天都有车流经过的桥，塌了。
```

- 文本 SHA256：`267cb86df8081684eabb5ecb258eea6f0c5f025a602c358c2fe7363a33569904`
- 模型实际提示另加官方控制前缀 `You are a helpful assistant.<|endofprompt|>`；该前缀不是旁白正文。

## 未选用的 P01 候选（只读复核，哈希一致）

| 版本 | 相对路径（相对 R3 评估目录） | SHA256 |
|---|---|---|
| R3 原始生成 | `audio/raw/qwen3tts_unclefu_P01_raw.wav` | `bcffe3a7d18ca632c2a9ecaad8d7c58d1182fd082a0e6e0c742c3615a283ab4f` |
| R4 1.08x | `audio/speed_test/wav/P01_1.08x_phase_vocoder.wav` | `d9391d0e1ef303eda026836301a2e283ac29b6dc943063af38a8943876708961` |
| R4 1.15x | `audio/speed_test/wav/P01_1.15x_phase_vocoder.wav` | `5cbd6d22fb78c65c3e825a60d6beabfd1ddf8609e7e123ef46590e6da6f4ad82` |
| R4 1.22x | `audio/speed_test/wav/P01_1.22x_phase_vocoder.wav` | `a5359958676c2101ae98e156a1580aac073d430e5da28558008c7c115257ca56` |

> 用户明确通过的 R4 倍率尚未从历史记录定位；本轮选用 R3 标准化版本，**不代表该倍率已被用户确认通过**。
