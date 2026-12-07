# T131 Phase 4 / WP-B S1 · AI 角色配音短样音

- **任务编号**：`T131-WPB-S1-AI-VOICE-DESIGN`
- **状态**：AI 角色短样音完成，**待 GPT 审核**（不是已验收）
- **角色**：`调查纪录片旁白·01`（`NAR-01`）
- **模型**：`hexgrad/Kokoro-82M-v1.1-zh`，预置中文男声 `zm_010`
- **性质**：原创 AI 合成角色；不克隆真人/名人；不使用真人参考音频
- **费用**：0 元；未调用付费 API；未购买订阅；未使用密钥

## 目录

```text
08_WP-B_S1_AI角色配音短样音/
  README.md
  audio/
    raw/                 # Kokoro 原始输出，24 kHz / PCM_16 / mono
    standardized/        # 48 kHz / PCM_24 / mono，仅重采样/位深承载
  script/
    AI角色声音设定.md
    样音文本与Cue映射.md
    voice_texts.json     # V1.3 三段源文本 + TTS 输入
  report/
    AI配音工具选型与授权核验.md
    S1_AI角色短样音报告.md
    听感评估.md
  config/
    voice_config.json
    生成参数记录.md
  tools/
    generate_ai_voice.py
    verify_voice_texts.py
    standardize_audio.py
    check_audio.py
  logs/
    generate.log
    generation_manifest.json
    standardize.log
    standardize_manifest.json
    technical_check.json
    technical_check.txt
    text_verify.txt
    phonemes.jsonl
    环境与工具盘点.md
  checksums/
    SHA256SUMS.txt
```

## 三段样音

| Cue | 标准化文件 | 时长 | 入点 | 实测末字 |
|---|---|---:|---|---|
| P01 | `audio/standardized/VO_P01_AI.wav` | 7.825 s | `00:00:03:00` | `00:00:10:25` |
| P03 | `audio/standardized/VO_P03_AI.wav` | 9.100 s | `00:00:32:03` | `00:00:41:06` |
| P16 | `audio/standardized/VO_P16_AI.wav` | 21.425 s | `00:04:24:00` | `00:04:45:13` |

## 重要说明

1. **人工听感未执行**。本轮只完成机器参数、文本/音素和完整性检查；不声称“听感通过”。请 GPT 或人工实际试听三段标准化 WAV。
2. 音频文件从 0 开始，只含旁白本身；上表入点是放置位置，不是文件内部静音。
3. P16 04:46–04:48 是设计全轨静音；样音文件不伪造这 2 s。P16 在 04:46 前约 0.567 s 收住。
4. 未修改 288 秒静音视频、P01–P16 视觉源码、Phase 2/Phase 3/资产或 V1.3 正文。
5. 未进入 S2 全片配音；未做音乐/音效/混音。
6. 模型/代码为 Apache-2.0；生成音频的最终商业发行合规由项目方按发行地区确认；建议片尾标注 AI 合成旁白。

## 复跑

```powershell
$py = "$env:TEMP\t131_kokoro312\Scripts\python.exe"
& $py tools\verify_voice_texts.py
& $py tools\generate_ai_voice.py
& $py tools\standardize_audio.py
& $py tools\check_audio.py
```

复跑会覆盖 `audio/raw/` 和 `audio/standardized/` 中同名文件；原始文件已单独保留，重新生成前请先备份。完整版本、模型 SHA256、命令与退出码见 `config/生成参数记录.md` 与 `logs/`。
