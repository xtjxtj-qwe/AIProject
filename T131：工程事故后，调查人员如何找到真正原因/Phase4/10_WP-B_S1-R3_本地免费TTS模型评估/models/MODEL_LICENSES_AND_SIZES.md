# 候选模型许可证与体积核验（R3）

- 核验日期：2026-12-08
- 核验人：WorkBuddy Agent（本机执行）
- 结论适用范围：T131 项目内部纪录片旁白评估；不构成法律意见。
- 重要原则：**代码许可证与权重/模型卡许可证分别核对**；下列结论只针对本轮实际选择的模型与文件。

## 1. 结论摘要

| 候选 | 代码许可证 | 实际权重/模型卡许可证 | 本轮是否下载权重 | 结论 |
|---|---|---|---|---|
| CosyVoice 3 (`Fun-CosyVoice3-0.5B-2512`) | Apache-2.0 | 模型卡标注 `license: apache-2.0` | 是（仅推理必需文件） | 许可证允许本项目使用；但 v3 没有内置说话人，零样本/指令合成需要参考音频，必须避免克隆真实人物 |
| Qwen3-TTS 0.6B CustomVoice (`Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice`) | Apache-2.0 | 模型卡标注 `license: apache-2.0` | 是（完整模型仓库） | 许可证允许本项目使用；自带 9 个预置音色，不需要参考音频，最适合本轮“不克隆真人”的约束 |
| Qwen3-TTS Tokenizer 12Hz (`Qwen/Qwen3-TTS-Tokenizer-12Hz`) | Apache-2.0 | 模型卡标注 `license: apache-2.0` | 否（0.6B CustomVoice 仓库已内含 `speech_tokenizer/`） | 不重复下载；如单独使用需另存许可证 |
| IndexTTS-2.5 | Bilibili Model Use License | 同一许可证覆盖模型与权重（仓库 LICENSE） | 否（仅文档评估） | 需要参考音频；许可含 1 亿 MAU / 10 亿元人民币营收门槛及高风险用途限制；本轮不安装 |

## 2. 官方来源

- CosyVoice 代码与许可证：<https://github.com/FunAudioLLM/CosyVoice>；<https://github.com/FunAudioLLM/CosyVoice/blob/main/LICENSE>
- CosyVoice 3 权重：<https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512>
- CosyVoice 3 模型卡（许可证元数据）：<https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/raw/main/README.md>
- Qwen3-TTS 代码与许可证：<https://github.com/QwenLM/Qwen3-TTS>；<https://github.com/QwenLM/Qwen3-TTS/blob/main/LICENSE>
- Qwen3-TTS 0.6B CustomVoice 权重：<https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice>
- Qwen3-TTS 0.6B 模型卡：<https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice/raw/main/README.md>
- Qwen3-TTS Tokenizer：<https://huggingface.co/Qwen/Qwen3-TTS-Tokenizer-12Hz>
- IndexTTS 代码与许可证：<https://github.com/index-tts/index-tts>；<https://github.com/index-tts/index-tts/blob/main/LICENSE>
- IndexTTS-2.5 权重：<https://huggingface.co/IndexTeam/IndexTTS-2.5>

本地许可证副本保存在 `models/licenses/`：
- `CosyVoice_LICENSE.txt`
- `CosyVoice3_model_card_README.md`
- `Qwen3-TTS_LICENSE.txt`
- `Qwen3-TTS-0.6B-CustomVoice_model_card_README.md`
- `IndexTTS_LICENSE.txt`

## 3. 本轮实际下载体积

### CosyVoice 3 必需文件（不含训练/RL/ONNX 重复文件）

| 文件 | 字节 | MiB |
|---|---:|---:|
| `campplus.onnx` | 28,303,423 | 26.99 |
| `CosyVoice-BlankEN/model.safetensors` | 988,097,824 | 942.32 |
| `CosyVoice-BlankEN/vocab.json` | 2,776,833 | 2.65 |
| `CosyVoice-BlankEN/merges.txt` | 1,402,109 | 1.34 |
| `flow.pt` | 1,329,116,148 | 1,267.54 |
| `hift.pt` | 83,202,622 | 79.35 |
| `llm.pt` | 2,024,669,519 | 1,930.88 |
| `speech_tokenizer_v3.onnx` | 969,451,503 | 924.54 |
| `config.json` / `configuration.json` / `cosyvoice3.yaml` / 其余配置 | 9,171 | 0.01 |
| **合计（推理必需）** | **5,427,029,152** | **5,175.53** |

说明：官方仓库还有 `llm.rl.pt`、`flow.decoder.estimator.fp32.onnx`、`speech_tokenizer_v3.batch.onnx` 等文件；本轮不训练、不使用 TensorRT、不做批量推理，故未下载。完整仓库 API 统计约 9.08 GB，若全部下载会显著挤占预算。

### Qwen3-TTS 0.6B CustomVoice

| 文件 | 字节 | MiB |
|---|---:|---:|
| `model.safetensors` | 1,811,626,576 | 1,727.70 |
| `speech_tokenizer/model.safetensors` | 682,293,092 | 650.69 |
| `vocab.json` + `merges.txt` + tokenizer/config/README 等 | 15,718,724 | 14.99 |
| **合计（完整仓库）** | **2,498,388,392** | **2,382.65** |

Qwen3-TTS Tokenizer 独立仓库另约 0.635 GiB；本轮不单独下载，因为 CustomVoice 仓库已包含 `speech_tokenizer/`。若后续单独使用 Tokenizer，需把其 Apache-2.0 许可证一并保留。

## 4. 许可使用边界

### CosyVoice 3

- 代码与模型卡均为 Apache-2.0；允许复制、修改、分发、商业使用，需保留版权与许可证声明，并在分发时附 NOTICE（如适用）。
- **没有内置说话人**：`CosyVoice3` 的 `inference_zero_shot` / `inference_instruct2` 需要一段参考音频。参考音频的版权、肖像/声音人格权由使用者自行取得授权。
- 本轮禁止克隆真实人物、名人或未授权声音。若必须测试 v3，只能使用：
  1. 明确标注的官方示例参考音（仅技术验证，不作为最终音色）；或
  2. 由另一个 TTS 模型生成的**合成参考音**（并记录链条，不能冒充真人）。
- 本轮不把 CosyVoice 输出当作最终旁白音色；仅作模型能力对照。

### Qwen3-TTS 0.6B CustomVoice

- 代码与权重均为 Apache-2.0；允许商业使用，需保留许可证与版权声明。
- 自带 9 个预置音色：`Vivian`、`Serena`、`Uncle_Fu`、`Dylan`、`Eric`、`Ryan`、`Aiden`、`Ono_Anna`、`Sohee`。
- 本轮优先使用中文男声 `Uncle_Fu`（成熟、低沉），不提供参考音频，不克隆任何真人。
- `instruct` 是自然语言风格指令，不等于“情绪控制一定成功”；报告中必须区分“模型支持 instruct”和“实际听感通过”。

### IndexTTS-2.5

- 仓库与权重使用 **bilibili Model Use License Agreement**，不是 OSI 标准开源许可证。
- 许可允许非商业/一般商业使用，但若使用方或关联方上一自然月月活超过 1 亿，或上一自然年营收超过 10 亿元人民币，必须另行取得书面许可。
- 明确禁止或限制高风险用途（医疗诊断、自动驾驶、军事、关键基础设施控制、大规模生物识别监控、信贷/雇佣自动决策等）。
- 模型需要参考音频做零样本克隆；本轮无法在“不克隆真人”的前提下安全试听，故只做文档评估，不下载、不安装。

## 5. 商业使用与归档结论

1. 本轮优先候选 Qwen3-TTS 0.6B CustomVoice 的代码与权重均为 Apache-2.0，许可证风险最低，且不需要参考音频，符合“不克隆真人”的硬约束。
2. CosyVoice 3 许可证本身允许使用，但 v3 的参考音频机制带来额外的声音人格权风险；本轮只能做技术对照，不能作为最终音色验收依据。
3. IndexTTS-2.5 的 Bilibili 许可证含规模门槛和高风险用途限制；本轮不下载、不安装，避免在未确认项目商业规模前引入许可不确定性。
4. 所有模型权重、虚拟环境、缓存均不提交 Git；Git 只保留本表、许可证副本、安装说明、报告、短样音和校验清单。
