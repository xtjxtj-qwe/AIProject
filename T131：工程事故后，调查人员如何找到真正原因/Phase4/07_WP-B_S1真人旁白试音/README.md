# T131｜WP-B S1 真人口播短样音试音

- **任务编号**：`T131-WPB-S1-VOICE-AUDITION`
- **任务书**：`tasks/inbox/T131_WP-B_S1_真人旁白短样音试音任务书.md`
- **当前状态**：`WAITING_FOR_HUMAN_AUDIO`（录音准备包完成；尚无可试听的真人 WAV）
- **不构成**：试音通过、V1.3 锁定、S2 全片录音开始。

## 为什么停在这里

当前 Windows 环境只暴露耳机/S/PDIF **输出**端点，没有可用的麦克风采集端点；也没有已确认的 DAW/录音前端。项目内 FFmpeg 虽带 `dshow`，但枚举不到音频采集设备。Agent 不能替真人发声，也不能用 TTS/AI 合成音冒充真人。

因此本轮没有生成任何样音。按任务书分支，交付录音准备包、设备记录、录音指南、回收规范和校验工具，等待用户提供真人录音。

## 目录

```text
07_WP-B_S1真人旁白试音/
├── README.md
├── audio/raw/                 # 当前为空，仅 README；等待真人 WAV
├── script/
│   ├── S1_试音文本与Cue表.md
│   ├── S1_试音Cue表.csv
│   ├── S1_空白Cue表.csv
│   └── S1_空白Take表.csv
├── guide/
│   └── 录音指南.md
├── report/
│   ├── S1_试音报告.md
│   ├── 录音环境与设备记录.md
│   ├── 真人授权状态.md
│   └── 回收与验收规范.md
├── logs/
│   ├── audio_probe.txt
│   ├── 峰值与削波检查.txt
│   ├── S1执行日志.md
│   └── Git提交与推送记录.md
├── tools/
│   ├── check_audition_audio.py
│   ├── verify_s1_text.py
│   └── build_checksums.py
└── checksums/
    └── SHA256SUMS.txt
```

## 先读哪几份

1. `script/S1_试音文本与Cue表.md`：三段逐字文本、硬边界、读法。
2. `guide/录音指南.md`：设备、房间、距离、take 数、交付。
3. `report/回收与验收规范.md`：命名、格式、峰值、听审门槛。
4. `report/S1_试音报告.md`：本轮八问与真实状态。
5. `report/真人授权状态.md`：本人/第三方授权边界。

## 真人录音到位后的命令

```powershell
python "Phase4\07_WP-B_S1真人旁白试音\tools\check_audition_audio.py"
```

- 无文件：`STATUS=WAITING_FOR_HUMAN_AUDIO`，退出码 0。
- 有文件：逐条输出格式、时长、峰值、削波；技术通过也不等于听审通过。
- 结果写入 `logs/峰值与削波检查.txt`。

## 边界

- 只做 P01、P03、P16 三段试音；不录完整 16 段。
- 不制作音乐、音效、混音；不进入 S2。
- 不修改、不重渲、不替换 288 秒静音版。
- 不修改 Phase 3 已验收源码与证据。
- 不使用 TTS/AI 语音；不伪造授权、试听或测试数据。
