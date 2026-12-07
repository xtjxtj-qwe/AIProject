# audio/raw｜真人原始录音投放目录

本目录当前**没有任何 WAV**。不要用静音、正弦波、TTS、AI 语音或其它合成音频占位。

## 必交文件

```text
VO_P01_take1.wav
VO_P01_take2.wav
VO_P03_take1.wav
VO_P03_take2.wav
VO_P03_take3_alt.wav
VO_P16_take1.wav
VO_P16_take2.wav
VO_P16_take3_alt.wav
room_tone.wav
```

## 规则

- 原始干声；不降噪、不压缩、不 EQ、不混响、不响度归一化。
- 目标 WAV / 48 kHz / 24 bit / 单声道；若设备只能出其它格式，如实记录，不冒充达标。
- 峰值建议 ≤ -6 dBFS；不得削波。
- 每段独立文件；文件名必须与上表一致。
- 录制前读 `../guide/录音指南.md`；文本以 `../script/S1_试音文本与Cue表.md` 为准。
- 本目录不放音乐、音效、混音成品或正式全片旁白。

## 当前状态

`WAITING_FOR_HUMAN_AUDIO`：等待真人录制并放入本目录。
