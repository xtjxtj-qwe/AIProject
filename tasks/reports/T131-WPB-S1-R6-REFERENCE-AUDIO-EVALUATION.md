# T131 WP-B S1-R6：P01 参考音频条件生成路线可行性评估｜任务报告

- 任务编号：`T131-WPB-S1-R6-REFERENCE-AUDIO-EVALUATION`
- 执行日期：2026-12-08
- 任务书：`tasks/inbox/T131_WP-B_S1-R6_P01参考音频条件生成路线可行性评估任务书.md`
- 主提交 SHA：`63c57b0eefa9e8f9880fde3ace00757c2919d759`
- 状态：**待 GPT 审核；等待用户批准是否下载 Base 0.6B；未进入 S2**

## 1. 本轮目标与边界

评估“以已认可的 P01 AI 合成音频作为 reference audio，重新生成 P03/P16”的本地免费路线，核实官方能力、许可证、本地缓存、依赖与资源需求，完成最小可行性评估并归档。

本轮严格遵守：

- 未授权下载任何新模型权重；未下载约 2.3GB Base 模型；
- 未加载 Base 模型、未做实际推理、未生成样音或试听合集；
- 未调用付费 API、云端服务或订阅；
- P01、V1.3、288 秒静音视频与已验收视觉工程只读；
- 所有新增文件位于现有 T131 中文全名工程目录内；
- 未启动 P11–P16 视觉、WP-B 全片配音、音乐、音效或混音。

## 2. 前置背景

R5 同模型、同 `Uncle_Fu` speaker、固定 seed 重筛 P03/P16 后，听感仍未被接受：P03 残余约 −115/−160/−190 cent，P16 约 −30/−70/+10 cent；F0 收敛不等于音色一致。R5 路线 B（参考音克隆）当时因本地缺 Base 权重与 speaker encoder、任务书禁止下载而未执行。R6 对该路线做正式留痕评估。

## 3. 核查结论

### 3.1 官方能力

- `Qwen/Qwen3-TTS-12Hz-0.6B-Base` 官方模型卡：Apache-2.0，0.9B 参数，BF16，定位为用户音频输入快速语音克隆；示例调用 `generate_voice_clone(text, language, ref_audio, ref_text)`。
- GitHub `QwenLM/Qwen3-TTS` Voice Clone 章节：Base 1.7B/0.6B 支持 `ref_audio + ref_text`；`ref_audio` 支持本地路径、URL、base64、`(numpy, sr)`；`x_vector_only_mode=True` 可省略 `ref_text` 但质量可能下降；可用 `create_voice_clone_prompt` 构建可复用提示项供多条生成共享。
- 本地包 `qwen-tts 0.1.1` 已包含上述两个克隆入口，但源码门禁要求 `tts_model_type == "base"`。

### 3.2 本地阻塞点

- 本地仅有 `F:\t131_r3_models\Qwen3-TTS-12Hz-0.6B-CustomVoice`；`config.json` 为 `tts_model_type=custom_voice`，无 `speaker_encoder_config`。
- 权重 402 键全部为 `talker.*`，无 encoder/xvec/spk 键；建模代码在非 base 类型将 `speaker_encoder` 置 `None`。
- HF Hub、`E:\t131_r3\models`、`F:\t131_r3_models` 均未发现 Base 权重目录。
- 因此现有缓存不能运行参考音频克隆；不能从 CustomVoice 合成成功推断 Base 可用。

### 3.3 资源与下载成本（HEAD 实测，未下载）

| 文件 | 字节 | 体积 |
|---|---:|---:|
| Base `model.safetensors` | 1,829,344,272 | ≈ 1.74 GiB |
| Base `speech_tokenizer/model.safetensors` | 682,293,092 | ≈ 0.65 GiB |
| 完整合计 | 2,511,637,364 | ≈ 2.34 GiB（约 2.51 GB 十进制） |

本地现有 12Hz tokenizer 体积 650.69 MB，下载后须哈希/配置比对一致才可复用；若复用，增量约 1.74 GiB。

本机：GTX 1060 6GB（空闲 5.45 GB）、内存 31.9 GB（空闲 12.2 GB）；`C:` 仅 4.1 GB 空闲，建议落地 `E:` 或 `F:`。6GB 显存偏紧，Pascal 无 BF16 硬件，实际 dtype 与 OOM 风险需批准后实测。

### 3.4 替代路线初筛

- `Fun-CosyVoice3-0.5B-2512` 本地已在，Apache-2.0，源码含 `inference_zero_shot(tts_text, prompt_text, prompt_wav, ...)`；作为备选登记，未启动样音。
- Kokoro 预置 speaker，不具备参考音频条件生成接口，不纳入克隆候选。

## 4. 只读基线复核

| 基线 | 状态 |
|---|---|
| P01 五个候选 | 5/5 存在，SHA256 与 R5 锁定值一致，mono，格式/时长已记录于 `logs/r6_environment_audit.json` |
| V1.3 旁白稿 | blob `eadbfd5998060aa012b93e4ad6aa475b14bc2e95` 存在，本轮未改字 |
| 288 秒静音视频 | SHA256 `db1b0ac1e29bcf7b182daf68bc374dd4df104bd861d15272ea3cf4e744a61e09`，未修改 |

## 5. 交付物

工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/reference_audio_r6/`

- `report/01_路线结论.md`
- `report/02_官方资料与许可证核查.md`
- `report/03_本机环境与资源评估.md`
- `report/04_参考音频输入规范.md`
- `report/05_最小验证结果.md`
- `report/06_下一步决策建议.md`
- `reference/P01_reference_manifest.md`
- `tools/audit_r6_readonly.py`（只读审计脚本）
- `logs/r6_environment_audit.json`（环境与 P01 复核证据）

## 6. 明确未做的事

- 未生成 P03/P16 样音；无模拟/示例冒充实际生成；
- 未生成连续试听 WAV；
- 未下载 Base 主权重、tokenizer 或新依赖；
- 未做 EQ、音高变换、响度伪装等后期音色处理；
- 未进入 S2，未做全片配音、音乐、音效、混音。

## 7. 等待决策

1. 是否批准下载 Qwen Base 0.6B（主权重，必要时含 tokenizer，约 1.74–2.34 GiB）；
2. 若批准，P01 参考音频使用哪一个版本（原始 / 标准化 / 1.08x / 1.15x / 1.22x）；
3. 若不批准 Qwen Base，是否同意评估 CosyVoice3 零样本克隆备选；
4. 决策前保持冻结：不下载、不推理、不进入 S2。
