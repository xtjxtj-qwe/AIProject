# T131 WP-B S1-R7：CosyVoice3 以 P01 参考音频生成 P03/P16 试听｜任务报告

- 任务编号：`T131-WPB-S1-R7-COSYVOICE-REFERENCE-AUDIO`
- 执行日期：2026-12-08
- 任务书：`tasks/inbox/T131_WP-B_S1-R7_CosyVoice3_P01参考音频生成P03-P16试听任务书.md`
- 任务书提交 SHA：`36908edc666aa8029017ffa9c0df8dbe69d20962`
- 主提交 SHA：`171fa66040157fe8fdce483ea50c04312a45e693`
- 回填提交 SHA：`e2a7ec12f8e264ee8a6b86eafc698e32a5c9b798`
- 状态：**待 GPT 技术审核、等待用户试听；未宣布音色通过；未进入 S2**

## 1. 本轮目标与边界

按 R7 任务书，使用本机已有 CosyVoice3 zero-shot / prompt audio 接口，以同一份 P01 AI 合成参考音频和 V1.3 P01 参考文本生成 P03、P16 各一条小样，制作 P01→P03→P16 连续试听，完成技术检测、日志、哈希清单与归档。

本轮遵守：

- 未下载新模型权重、未调用付费 API、未上传云端、未新增大型依赖；
- P01、V1.3、288 秒静音视频与已验收视觉工程只读；
- 未生成新的 P01 样音，未做全片配音、音乐、音效、混音；
- 所有新增文件位于现有 T131 中文全名目录内；
- 未用 EQ、音高变换、混响、降噪、压缩或音色塑形伪造相似；
- 未进入 S2。

## 2. 执行结果

### 2.1 路线与模型

- 接口：`CosyVoice3.inference_zero_shot(tts_text, prompt_text, prompt_wav, stream=False, speed=1.0, text_frontend=False)`。
- 模型：`E:\t131_r3\models\Fun-CosyVoice3-0.5B-2512`；代码仓库 `E:\t131_r3\repos\CosyVoice`，commit `074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc`。
- 许可证：仓库 LICENSE Apache-2.0；R3 已记录模型卡 Apache-2.0；本轮复用本地既有权重，无远程拉取。
- 环境：Windows 10，Python 3.10.22，torch 2.3.1+cu121，CUDA 可用，GTX 1060 6GB；float32，seed 131，speed 1.0。

### 2.2 参考音频

用户通过的 R4 具体倍率未从历史记录定位；按任务书使用 R3 标准化 P01（48kHz/PCM_24/mono）：

- 路径：`audio/standardized/qwen3tts_unclefu_P01_48k24.wav`（相对 R3 评估目录）
- SHA256：`7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f`
- 参考文本：`2007 年 8 月 1 日，明尼阿波利斯。一座每天都有车流经过的桥，塌了。`，SHA256 `267cb86df8081684eabb5ecb258eea6f0c5f025a602c358c2fe7363a33569904`。
- 该 P01 为 Qwen3-TTS 合成音，非真人录音；选用版本不代表倍率已被用户确认通过。

### 2.3 生成样音

| 片段 | 原始文件 | 时长(s) | Peak dBFS | True Peak dBTP | LUFS | 削波 |
|---|---|---:|---:|---:|---:|---:|
| P03 | `audio/raw/P03_CosyVoice3_P01ref_raw.wav` | 10.160 | −5.473 | −5.438 | −23.787 | 0 |
| P16 | `audio/raw/P16_CosyVoice3_P01ref_raw.wav` | 25.240 | −4.735 | −4.575 | −24.628 | 0 |

- 标准化副本（48k24 mono，仅采样率转换与量化，无响度处理）位于 `audio/standardized/`。
- 连续试听：`audio/preview/R7_连续试听_P01-P03-P16.wav`，51.240 s，顺序 P01→P03→P16，段间 1.0 s 静音，True Peak −4.217 dBTP，无削波。

### 2.4 Cue 时长

| 片段 | 目标(s) | 硬上限(s) | 实际(s) | 判定 |
|---|---:|---:|---:|---|
| P03 | 9.458 | 9.500 | 10.160 | 超硬上限 +0.660 s |
| P16 | 21.542 | 21.625 | 25.240 | 超硬上限 +3.615 s |

本轮未裁剪、未变速、未压缩静音去凑时长；超窗如实记录，留待 S2 结合语速与画面 Cue 评估。

### 2.5 文本与术语复核

- P03/P16 文本 SHA256 与 V1.3 锁定值一致，QC `text_hash_verified=true`。
- Whisper `small` 本地缓存辅助复核（不替代听感）：P03 可疑点“桁架/主跨”；P16 可疑点“节点板/荷载/评级”，`U10` 基本可辨；`NTSB` 是否逐字母读需人耳确认。详见 `logs/03_asr_spotcheck.json`。

## 3. 只读基线复核

| 基线 | 结果 |
|---|---|
| P01 五个候选 | 5/5 存在，SHA256 与记录值一致（`logs/04_environment_audit.json`） |
| V1.3 旁白稿 | blob `eadbfd5998060aa012b93e4ad6aa475b14bc2e95` 一致，未改字 |
| 288 秒静音视频 | SHA256 `db1b0ac1e29bcf7b182daf68bc374dd4df104bd861d15272ea3cf4e744a61e09` 一致，未修改 |
| R3/R4/R5 历史样音与报告 | 未覆盖、未重渲 |

## 4. 交付物

工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/cosyvoice_reference_r7/`

- 报告：`report/01_执行结果与路线结论.md`、`02_参考音频选择与来源.md`、`03_模型环境与推理参数.md`、`04_音频技术检测与Cue时长.md`、`05_试听指引与限制.md`
- 参考清单：`reference/P01_reference_manifest.md`
- 音频：`audio/raw/`、`audio/standardized/`、`audio/preview/`
- 日志：`logs/01_generate_r7.log`、`02_qc_metrics.json/.csv`、`03_asr_spotcheck.json`、`04_environment_audit.json`、`05_preview_qc.json`、`06_cosy_pip_freeze.txt`、`07_run_commands.txt`、`08_checksums.log`、`r7_generation_metadata.json`
- 脚本：`tools/generate_r7.py`、`standardize_r7.py`、`qc_r7.py`、`qc_preview_r7.py`、`make_preview_r7.py`、`checksums_r7.py`、`audit_env_r7.py`
- 哈希清单：`checksums/audio_sha256.json`、`audio_sha256.csv`

## 5. 音频 SHA256（摘选）

| 阶段 | 文件 | SHA256 |
|---|---|---|
| 参考 P01 | `audio/standardized/qwen3tts_unclefu_P01_48k24.wav` | `7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f` |
| raw P03 | `audio/raw/P03_CosyVoice3_P01ref_raw.wav` | `fb2486783761054647aaf7681322058a7f0a049a9c6a89ee125b75a47627d50b` |
| raw P16 | `audio/raw/P16_CosyVoice3_P01ref_raw.wav` | `bd0e70455bcca835ea0dada36da782270cbea728b5c61bfc2b4c9b93052cbf15` |
| std P03 | `audio/standardized/P03_CosyVoice3_P01ref_48k24.wav` | `0a4f640c3065b8924d22a834be8d92299e43a3ea6351063b50dbde9e37e0f8e2` |
| std P16 | `audio/standardized/P16_CosyVoice3_P01ref_48k24.wav` | `675604b3ffb65311a9ff6a7a04af4cc16c669714fdd0052416aef4962bfd8343` |
| 试听合集 | `audio/preview/R7_连续试听_P01-P03-P16.wav` | `20120321e51079d9c97200e9a2150e6390363aed9bff4fe260d7a293a9faf67b` |

## 6. 异常与限制

1. 首次调用缺少 CosyVoice3 必需的 `<|endofprompt|>` 控制标记，触发接口断言；按官方示例补前缀后成功出音。该问题属调用格式修正，非批量抽卡，详见 `logs/00_initial_api_assertion.txt`。
2. 本机 wetext 资源不可用（ModelScope 403，R3 已记录），`text_frontend=False`，未执行真正文本归一化；数字/缩写读法可能受影响。
3. GTX 1060 6GB 显存偏紧，HiFiGAN vocoder 移至 CPU 规避 cuFFT 崩溃；LLM/flow 仍在 CUDA。
4. 音色一致性、术语可懂度最终由用户试听判定；本轮技术指标与 ASR 均不作为通过依据。

## 7. 等待事项

- GPT 技术审核：路线、基线保护、哈希、日志与边界合规；
- 用户试听 P01→P03→P16 合集，判断是否为同一旁白角色；
- 审核与试听通过前，不进入 S2 全片配音；不启动音乐、音效、混音。
