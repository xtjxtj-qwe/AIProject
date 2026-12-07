# R3 隔离部署与复现说明

本文件记录 R3 实际使用的官方仓库、模型仓库、环境路径、关键安装命令和已保存的版本清单。模型权重、虚拟环境、缓存不进入 Git。

## 1. 目录与环境

| 项目 | 值 |
|---|---|
| 隔离根 | `E:\t131_r3` |
| uv / bootstrap | `E:\t131_r3\bootstrap\Scripts\uv.exe`，uv 0.13.13 |
| Python 3.10.22 | `E:\t131_r3\python\cpython-3.10.22-windows-x86_64-none\python.exe` |
| Python 3.12.16 | `E:\t131_r3\python\cpython-3.12.16-windows-x86_64-none\python.exe` |
| CosyVoice 环境 | `E:\t131_r3\envs\cosyvoice` |
| Qwen3-TTS 环境 | `E:\t131_r3\envs\qwen3tts` |
| 包版本清单 | `logs/cosyvoice_pip_freeze.txt`、`logs/qwen3tts_pip_freeze.txt`（本目录内副本） |

## 2. CosyVoice 3

- 代码仓库：`https://github.com/FunAudioLLM/CosyVoice`，检出/记录 HEAD `074ca6d`。
- 权重仓库：`https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512`。
- 权重目录：`E:\t131_r3\models\Fun-CosyVoice3-0.5B-2512`。
- 必需文件 14 个，合计 `5,427,029,152` bytes（约 5.43 GB），逐文件字节见 `download_manifest.json` 与 `models/MODEL_LICENSES_AND_SIZES.md`。

关键步骤（在隔离环境中执行，未改系统 PATH）：

```powershell
$uv = "E:\t131_r3\bootstrap\Scripts\uv.exe"
& $uv python install 3.10.22
& $uv venv --python 3.10.22 E:\t131_r3\envs\cosyvoice
& $uv pip install --python E:\t131_r3\envs\cosyvoice\Scripts\python.exe `
  torch==2.3.1+cu121 torchaudio==2.3.1+cu121 `
  --index-url https://download.pytorch.org/whl/cu121
& $uv pip install --python E:\t131_r3\envs\cosyvoice\Scripts\python.exe `
  -r E:\t131_r3\config\cosyvoice_requirements_min.txt
& $uv pip install --python E:\t131_r3\envs\cosyvoice\Scripts\python.exe `
  openai-whisper==20231117 --no-build-isolation
& $uv pip install --python E:\t131_r3\envs\cosyvoice\Scripts\python.exe `
  setuptools==75.8.0 onnxruntime==1.18.0
```

实际版本：torch 2.3.1+cu121、torchaudio 2.3.1+cu121、transformers 4.51.3、onnxruntime 1.18.0、openai-whisper 20231117、setuptools 75.8.0。

### 运行限制

1. `wetext` 资源从 ModelScope 拉取时返回 403（`Authentication token does not exist`）。本轮使用 `tools/wetext_stub/wetext/__init__.py` 的**直通占位**，只阻止下载重试，不做任何规范化；`text_frontend=False` 亦在调用中显式传入。真实 wetext 未验证。
2. GTX 1060 + cuFFT 下，HiFiGAN 的 `torch.stft`/`istft` 会以 `0xC0000005` 退出。生成脚本把 HiFiGAN 移到 CPU，LLM 与 flow 仍在 CUDA；该运行时 workaround 已写入 `cosyvoice3_synthprompt_generation_metadata.json` 的 `vocoder_device` 字段。
3. fp16 在 flow 阶段会产出 NaN/全 -1.0 波形；本轮改用 **fp32**。GPU 峰值 allocated 3889 MB / reserved 4202 MB（P16）。
4. 合成脚本：`tools/generate_cosy_samples.py`；参数 `--speed 1.0 --fp16` 不启用，实际使用默认 fp32。

## 3. Qwen3-TTS 0.6B CustomVoice

- 代码仓库：`https://github.com/QwenLM/Qwen3-TTS`；使用 `qwen-tts 0.1.1`。
- 权重仓库：`https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice`。
- 权重目录：`F:\t131_r3_models\Qwen3-TTS-12Hz-0.6B-CustomVoice`。
- 完整仓库 13 个文件，合计 `2,498,388,392` bytes（约 2.50 GB）。

关键步骤：

```powershell
$uv = "E:\t131_r3\bootstrap\Scripts\uv.exe"
& $uv python install 3.12.16
& $uv venv --python 3.12.16 E:\t131_r3\envs\qwen3tts
& $uv pip install --python E:\t131_r3\envs\qwen3tts\Scripts\python.exe `
  torch==2.6.0+cu124 torchaudio==2.6.0+cu124 `
  --index-url https://download.pytorch.org/whl/cu124
& $uv pip install --python E:\t131_r3\envs\qwen3tts\Scripts\python.exe `
  qwen-tts==0.1.1 transformers==4.57.3 accelerate==1.12.0 `
  soundfile==0.14.0 onnxruntime==1.32.0 pyloudnorm
```

实际版本：torch 2.6.0+cu124、torchaudio 2.6.0+cu124、qwen-tts 0.1.1、transformers 4.57.3、accelerate 1.12.0、numpy 2.5.5、soundfile 0.14.0、onnxruntime 1.32.0。

### 运行限制

1. fp16 采样在 GTX 1060 上触发 `CUDA error: device-side assert triggered`（`torch.multinomial`）；生成脚本固定使用 **fp32 + eager attention**。
2. `qwen-tts 0.1.1` 对 `tts_model_size == "0b6"` 明确设置 `instruct = None`；本轮没有做情绪指令控制，不能把文件名/提示词当作情绪控制成功。
3. 未安装 flash-attn；使用 PyTorch SDPA/eager。SoX 未安装，生成时出现 `'sox' is not recognized` 警告，但 WAV 写入正常。
4. 生成脚本：`tools/generate_qwen_samples.py`；说话人 `Uncle_Fu`，语言 `Chinese`，`do_sample=True`，`top_k=50`，`top_p=0.90`，`temperature=0.75`，`repetition_penalty=1.05`，`max_new_tokens=8192`，fp32/eager。

## 4. 权重下载与文件清单

两个模型均用 `tools/download_hf_files.py` 按白名单下载，不使用 Hugging Face 默认 cache；每个模型目录内的 `download_manifest.json` 记录文件路径、字节数和状态。CosyVoice 未下载训练/RL/TensorRT 冗余文件；Qwen 未额外下载独立 Tokenizer（0.6B 仓库已包含 `speech_tokenizer/`）。

## 5. 复现边界

- 可复现的是：隔离环境、官方权重、生成脚本、参数、时长、哈希和检测数据。
- 不可复现/未完成的是：真实 wetext 规范化、GPU 全链路 HiFiGAN（cuFFT 崩溃）、Qwen 0.6B 的情绪指令、人工听感验收。
- 不把“技术检测通过”写成“音色验收通过”。
