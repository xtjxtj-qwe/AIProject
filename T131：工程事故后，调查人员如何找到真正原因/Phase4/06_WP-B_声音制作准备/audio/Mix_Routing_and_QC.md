# 混音路由与 QC 方案

- **任务编号**：`T131-WPB-SOUND-PREP-01`（FIX01 统一母版 True Peak）
- **母版目标**：-16 LUFS integrated；**True Peak ≤ -1.5 dBTP**（全文件统一）；平台版另行核对，不在准备阶段预设。
- **对应画面**：`full_288s_silent.mp4`（8640 帧 / 288.000 s / 30 fps）
- **性质**：可执行的混音工程配置；**本轮不建正式工程、不混音、不生成任何音频**。
- **工具现状**：本机未确认可用 DAW（见 `logs/工具盘点日志.md`）；因此不伪造 `.rpp/.aup` 工程模板，只提交可移植的路由/命名/导出/QC 规范。

---

## 1. 工程总图

```text
VO_P01..P16 (mono, 48/24)
        │
        ├── VO bus ──────────────┐
        │       │                │
        │       └── sidechain key│
        │                        │
MUS_M1..M5 (stereo) ── MUS bus ──┤
        │                        │
SFX_01..12 (mono/stereo) ─ SFX bus ── MASTER ── MIX_stereo
        │                        │
AMB_ROOM (optional) ── AMB bus ──┘
```

- 采样率/位深：**48 kHz / 24 bit**。
- 母线：**立体声**；旁白居中；音乐/音效立体声或单声道居中。
- 所有轨道 0 起算，时间线与 288 s 画面**同帧**；不做采样级偏移，除非对拍记录。
- 全轨静音 5 处、音乐静音 1 处必须在**源轨 + 母线自动化**同时实现，不能只靠 Master 静音。

---

## 2. 轨道与命名

### 2.1 旁白

| 轨道 | 内容 | 声道 | 路由 | 备注 |
|---|---|---|---|---|
| `VO_P01`…`VO_P16` | 16 段旁白 | 单声道 | VO bus → Master | 每段独立；保留原始 take/comp |
| `VO_full` | 整轨参考 | 单声道 | 仅参考，不直接混 | 用于对拍，不替代分段 |
| `VO_room` | 10 s 房间底噪 | 单声道 | 仅参考 | 不持续铺底；需要时极轻 |
| `VO_bus` | 旁白总线 | 单声道→立体声居中 | Master + sidechain key | 轻压缩/去齿音 |

命名：`VO_P01_take1.wav`、`VO_P01_comp.wav`；正式导出 `VO_P01.wav`…`VO_P16.wav`、`VO_full.wav`。

### 2.2 音乐

| 轨道 | 内容 | 声道 | 路由 | 备注 |
|---|---|---|---|---|
| `MUS_M1` | 00:03–00:42（含 32–34 停） | 立体声 | MUS bus | 0–3 静音；42–48 静音 |
| `MUS_M2` | 00:50–01:44 | 立体声 | MUS bus | 无全轨静音 |
| `MUS_M3a` | 01:44–02:29 | 立体声 | MUS bus | 02:29 前收完 |
| `MUS_M3b` | 02:35–02:58 | 立体声 | MUS bus | 静音后 6–12 帧淡入 |
| `MUS_M4a` | 02:58–03:44 | 立体声 | MUS bus | 03:44 前收完 |
| `MUS_M4b` | 03:50–04:24 | 立体声 | MUS bus | 静音后 6–12 帧淡入 |
| `MUS_M5` | 04:24–04:46 | 立体声 | MUS bus | 04:45.5 前收完；46–48 静音 |
| `MUS_bus` | 音乐总线 | 立体声 | Master（经 duck） | 旁白期间 -8 至 -10 dB |

命名：`MUS_M1_bed.wav`、`MUS_M3a_bed.wav`…；分轨 `MUS_pulse`、`MUS_piano`、`MUS_pad`、`MUS_texture`。

### 2.3 音效

| 轨道 | 内容 | 声道 | 路由 | 备注 |
|---|---|---|---|---|
| `SFX_01`…`SFX_12` | 12 个独立音效 | 单声道/立体声 | SFX bus | 每个点位一轨；保留原始合成工程 |
| `SFX_verb` | 混响返回 | 立体声 | SFX bus | 静音窗口内必须 mute，不能留尾 |
| `SFX_bus` | 音效总线 | 立体声 | Master | 不压旁白字头/数字 |
| `MUS_M5_tail` | M5 尾音（SFX-13 归属） | 立体声 | MUS bus | 不是独立 SFX；不建 `SFX_13.wav` |

命名：`SFX_01_metal_stress.wav`…`SFX_12_three_note.wav`；`MUS_M5_tail.wav`。

### 2.4 环境/房间

| 轨道 | 内容 | 声道 | 路由 | 备注 |
|---|---|---|---|---|
| `AMB_room` | 仅必要时极轻室内底 | 立体声 | AMB bus → Master | 不得填满全轨静音；默认不用 |
| `AMB_bus` | 环境总线 | 立体声 | Master | 若用，必须在静音窗口归零 |

---

## 3. 电平与动态

### 3.1 静态目标

| 层 | 目标 | 说明 |
|---|---|---|
| 旁白 | 峰值 ≤ -6 dBFS；短时约 -18 LUFS | 绝对优先；轻压缩 2:1、阈值 -18 dBFS、攻击 10 ms、释放 120 ms；去齿音 |
| 音乐 | 旁白下 -30 至 -26 LUFS 短时；比旁白低 8–10 dB | 不做重压缩；只做音量自动化 |
| 音效 | -34 至 -28 LUFS 短时；冲击类按点位 | 不压旁白字头/数字；不连续铺底 |
| 母线 | -16 LUFS integrated；TP ≤ -1.5 dBTP；LRA 6–9 LU | 平台版另出 -14，不盲目统一 |

### 3.2 旁白优先/侧链

- **首选**：手动音量自动化（可审计、可回退）。
- **备选**：`MUS_bus` 以 `VO_bus` 为 sidechain key；阈值 -30 dBFS、比率 2:1、攻击 5 ms、释放 250 ms；增益衰减 6–8 dB。
- 旁白字头前 80–120 ms 开始压低，字尾后 250–400 ms 恢复；数字句前后再额外 -2 dB。
- 音效不参与 sidechain；但音效事件不得落在旁白字头/数字上。

### 3.3 静音窗口（30 fps 帧）

| 窗口 | 帧 | 类型 | 处理 |
|---|---:|---|---|
| SIL-01 | 0–90 | 全轨静音 | 所有源轨 + 母线归零；M1 从 90 帧起 |
| MUS-01 | 960–1020 | 音乐静音，旁白保留 | 只 mute `MUS_bus` 与混响返回；VO/SFX-03 保留 |
| SIL-02 | 1260–1440 | 全轨静音 | M1/SFX-04 在 1260 前收完；不得留 reverb |
| SIL-03 | 4470–4650 | 全轨静音 | M3a 在 4470 前收完；M3b 4650 后起 |
| SIL-04 | 6720–6900 | 全轨静音 | M4a 在 6720 前收完；M4b 6900 后起 |
| SIL-05 | 8580–8640 | 全轨静音 | M5 在 8580 前收完；最后 2 s 绝对静音 |

**小计**：全轨静音 5 处 = 23 s；音乐静音（旁白保留）1 处 = 2 s。不得混写。

---

## 4. 母带与导出

### 4.1 母带链（建议）

1. 校正 EQ：高通 30 Hz（音乐/总线）；VO 高通 70–80 Hz。
2. VO 轻压缩/去齿音；音乐不压缩；SFX 轻 peak 控制。
3. 总线 glue compression 可选（1.5:1，1–2 dB），不做“响度战争”。
4. Limiter：True Peak 上限 -1.5 dBTP；不要用多段限幅硬推。
5. 响度：`loudnorm` 两遍法或专用表；目标 -16 LUFS integrated，LRA 6–9 LU。

### 4.2 导出

| 文件 | 规格 | 用途 |
|---|---|---|
| `MIX_stereo_-16LUFS.wav` | 48 kHz/24 bit 立体声 WAV | 母版/审核 |
| `MIX_stereo_-14LUFS.wav` | 48 kHz/24 bit 立体声 WAV | 仅平台要求 -14 时另出 |
| `M&E.wav` | 48 kHz/24 bit 立体声，无 VO | 多语言/素材备份 |
| `VO_stems/VO_P01.wav`… | 48 kHz/24 bit 单声道 | 分段旁白 |
| `MIX_stems/` | MUS/SFX 分轨 | 返修/平台版 |
| `SFX_list.csv` | 清单 | 点位/素材/授权 |
| `loudness_report.txt` | 实测 | 响度/峰值/LRA/静音 |
| `MIX_review.aac` | AAC 320 kbps | 快速审听，不替代 WAV |

命名不要用“final_final”；版本用 `v01`、`v02`，并写 `session_notes.md`。

---

## 5. QC 清单

### 5.1 技术 QC

- [ ] 采样率 48 kHz、位深 24 bit、立体声母线；VO 单声道居中。
- [ ] 集成响度 -16 ±0.5 LUFS；True Peak ≤ -1.5 dBTP；LRA 6–9 LU。
- [ ] 无样本削波；无 > -1.5 dBTP 的瞬时峰。
- [ ] 5 处全轨静音残差 ≤ -60 dBFS（或数字静音）；1 处音乐静音只停音乐，VO 仍在。
- [ ] 静音窗口内无 reverb tail、无 fade 残留、无底噪突变。
- [ ] 旁白起点误差 ≤1 帧（33 ms）；P16 末字 ≤ 04:45.5；04:46–04:48 无 VO。
- [ ] 单声道兼容：VO 不因 L/R 相加抵消；音乐/音效无严重相位问题。
- [ ] 相位：VO 居中；立体声母线相关度不异常；必要时用 `aphasemeter` 检查。
- [ ] 底噪 ≤ -60 dBFS；无空调/风扇/鼠标/手机振动。
- [ ] `M&E` 无 VO 泄漏；静音窗口与主混一致。

### 5.2 内容 QC

- [ ] P03 两个范围没有连读成“主跨三百米”。
- [ ] P09/P12 数字读法正确；0.5 in 读“半英寸”；0.69–0.81 不读“至”。
- [ ] P11 没有把“并不完整/没有被充分”读成“完全没有”。
- [ ] P13/P14 内侧/外侧方向清楚，不读成完整坍塌。
- [ ] P15 不读成“证明”；P16 三层不合并。
- [ ] 所有音效不盖旁白字头/数字；SFX-12 只响一次。
- [ ] 无爆炸/玻璃/警报/心跳/婴儿哭/riser。

### 5.3 可用的 ffmpeg 检查命令（下一阶段）

> 以下为模板，路径/文件名按实际替换；本轮不执行、不生成音频。

```powershell
$ff = "C:\Users\lms89\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"

# 1) 积分响度/真峰值/LRA
& $ff -hide_banner -i MIX_stereo_-16LUFS.wav -filter_complex "ebur128=peak=true" -f null -

# 2) loudnorm 两遍法（第一遍测量，第二遍按 measured_* 回填）
& $ff -hide_banner -i MIX_stereo.wav -af "loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json" -f null -

# 3) 静音窗口（-60 dBFS 阈值，0.5 s 最小）
& $ff -hide_banner -i MIX_stereo_-16LUFS.wav -af "silencedetect=noise=-60dB:d=0.5" -f null -

# 4) 时域统计/峰值
& $ff -hide_banner -i MIX_stereo_-16LUFS.wav -af "astats=metadata=1:reset=1" -f null -

# 5) 相位表（输出视频，需另存或 null）
& $ff -hide_banner -i MIX_stereo_-16LUFS.wav -filter_complex "aphasemeter=video=0" -f null -

# 6) 单声道兼容试听（仅检查，不交付）
& $ff -hide_banner -i MIX_stereo_-16LUFS.wav -ac 1 -c:a pcm_s24le MONO_check.wav
```

### 5.4 验收记录

- `loudness_report.txt` 必须记录：测量日期、文件 SHA256、integrated LUFS、TP、LRA、各静音窗口残差、检查人。
- 不伪造“已试听/已通过”；未连续试听就写“未连续试听”。

---

## 6. 交付边界

- 本轮：**只有方案/路由/QC 规范**，没有 `MIX_*.wav`、没有 `M&E.wav`、没有 `VO_stems/` 实际文件。
- 下一阶段：先录 VO，锁定实际时长，再生成音乐/SFX，最后混音；不要先做满配音乐再硬贴旁白。
- 不在本轮创建“空白 DAW 工程”冒充模板；DAW 未确认前，以本文件的路由/命名/导出规范为准。
