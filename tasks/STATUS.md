# T131 项目状态 · STATUS

- **更新时间**：2026-12-08
- **当前任务编号**：`T131-WPB-S1-R3-QWEN-SPEED-TEST`
- **当前任务书**：`tasks/inbox/T131_WP-B_S1-R3-Qwen3语速优化试听任务书.md`
- **任务书提交 SHA**：`d8afb770b5504f6aa581390afa6c1d807bf264f2`（`T131 WP-B：新增Qwen3 Uncle_Fu语速优化试听任务书`）
- **当前任务状态**：**待 GPT 审核 / 等待用户试听；已完成语速对照，未选最终倍率，未进入 S2**
- **执行起点 HEAD**：`d8afb770b5504f6aa581390afa6c1d807bf264f2`
- **输入基线 V1.3 blob**：`eadbfd5998060aa012b93e4ad6aa475b14bc2e95`
- **主提交 SHA**：`0a3ad88ffd8c71ee9b581bc69ff8fb8586cd8d70`（`T131 WP-B S1-R3: 完成Qwen3 Uncle_Fu语速对照试听`）
- **回填提交 SHA**：`0b0d9fb8ac52808a0f8c40f69ce6dda1ec5ebe2d`（`T131 WP-B S1-R3: 回填主提交SHA并重算清单`；本 SHA 字段由其后一次纯台账记录提交写入）
- **阶段**：Phase 4 / WP-B 声音制作 / S1-R3 后续 Qwen3 Uncle_Fu 语速优化
- **上一阶段**：用户已选定 Qwen3-TTS 0.6B `Uncle_Fu` 音色，希望语速更快；R3 双模型对比保留，不再生成 CosyVoice 对照

---

## 当前执行任务

- 任务书：`tasks/inbox/T131_WP-B_S1-R3-Qwen3语速优化试听任务书.md`
- 任务编号：`T131-WPB-S1-R3-QWEN-SPEED-TEST`
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/speed_test/`
- 状态：**待 GPT 审核 / 等待用户试听**；不选最终倍率，不进入 S2。

## 一、本轮结果

1. **保留原版**：R3 Qwen3-TTS `Uncle_Fu` P01/P03/P16 原始与标准化 WAV 未覆盖、未删除。
2. **生成 10 个变速 WAV**：P01/P03/P16 × 1.08x/1.15x/1.22x，P03 额外 1.30x 压力测试；全部 48 kHz/PCM_24/mono。
3. **方法**：librosa 1.0.1 `effects.time_stretch` 相位声码器，`n_fft=2048`、`hop=512`；不是重采样变速，不主动改变音高；未安装 FFmpeg/SoX/Rubber Band。
4. **技术检测**：10 个主文件均无数字削波；Peak/True Peak/RMS/LUFS/静音/DC 已记录；实际时长与预期误差在 `1e-5 s` 级。
5. **音高辅助**：median F0 偏移在 ±60 cent 内，无整段八度漂移；P16 1.22x 的 +60 cent 与 p90 异常需人耳确认，不能写“完全无音高变化”。
6. **ASR 辅助**：P01 三个倍率稳定；P03 1.15x 起连接词/术语退化，1.30x 更明显；P16 的 `NTSB/U10` 可辨，但“节点板/荷载/评级”仍有 ASR 误差。
7. **试听合集**：3 个倍率分组、P03 1.30x 压力测试、3 个按段 A/B；预览做了 +2.533~+4.005 dB 的公平比较增益，主 WAV 未加增益。
8. **Cue 结论**：没有任何版本被宣布为 Cue 通过。P01 1.22x 仍超硬上限 2.344 s；P03 1.30x 仍超硬 0.735 s；P16 1.08x 比目标短 0.483 s，1.22x 短 2.977 s。
9. **未修改**：V1.3、R3 原始/标准化样音、CosyVoice 文件、模型权重/环境、P01–P16 视觉工程、Phase 2/3 资产、288 秒视频；未进入 S2，未做音乐/音效/混音。

## 二、验证摘要

| 项 | 结果 |
|---|---|
| 原速基准 | R3 Qwen Uncle_Fu：P01 13.840 s / P03 13.280 s / P16 22.720 s |
| 变速文件 | 10 个；1.08x/1.15x/1.22x，P03 1.30x |
| 格式 | 48 kHz / PCM_24 / mono |
| 数字削波 | 10 个主文件均为 0 |
| 音高辅助 | median F0 在 ±60 cent 内；非听感验收 |
| 试听合集 | 7 个；最高 True Peak −1.652 dBTP |
| 人工听感 | **未执行**；不能写“音色/自然度通过” |
| Cue 达标 | **无**；P01/P03 超硬，P16 过短 |
| 288 秒基线 | 未修改；SHA256 仍为 `DB1B0AC1E29BCF7B182DAF68BC374DD4DF104BD861D15272EA3CF4E744A61E09` |

## 三、关键交付

- 工程：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/speed_test/`
- 主 WAV：`audio/speed_test/wav/`（10 个）
- 试听：`audio/speed_test/preview/`（7 个）
- 处理说明：`audio/speed_test/report/01_处理方法与参数.md`
- Cue 核验：`audio/speed_test/report/02_时长与Cue核验.md`
- 技术检测：`audio/speed_test/report/03_技术检测与音高辅助.md`
- 试听指引：`audio/speed_test/report/04_试听指引.md`
- 任务报告：`audio/speed_test/report/05_任务报告.md`
- 哈希：`audio/speed_test/checksums/SHA256SUMS.txt`
- 任务报告：`tasks/reports/T131-WPB-S1-R3-QWEN-SPEED-TEST.md`

## 四、未完成项 / 风险

1. **人工听感未验收**：自然度、瞬态、齿音、金属感、拖影、P16 稳重感均未由用户确认。
2. **没有 Cue 达标版本**：P01/P03 仍超硬上限；P16 又短于目标。不能把“更快”写成“Cue 通过”。
3. **没有做头尾剪切**：头尾静音只检测并报告；未交付去头尾版本，避免掩盖真实时长。
4. **P03 1.30x 明显退化**：ASR 已出现“若竟合理/若差”等错误；只作上限压力测试，不默认推荐。
5. **P16 1.22x 过短**：18.623 s，比目标 21.52 s 短 2.977 s；不能靠继续加速修复，需要重排停顿/尾白。
6. **没有选最终倍率**：1.08/1.15/1.22 均保留，等待用户试听和 GPT 审核。
7. **未进入 S2**：没有全片旁白、音乐、音效、混音，也没有替换 288 秒视频。

## 五、审核关注

1. P01/P03/P16 是否使用同一倍率，还是按段分别选择。
2. 1.22x 是否已开始赶促；P03 1.30x 是否仅保留为压力测试。
3. 是否需要下一步单独制作“去头尾填充”版本；本轮没有做，也不会自动做。
4. P16 的时间线是否必须重新设计停顿/尾白，而不是继续加速。
5. 用户试听前，不选最终倍率、不进入 S2。

## 六、下一步

1. 用户按 `report/04_试听指引.md` 试听 A/B 与按倍率合集；
2. GPT 审核本轮报告、Cue 结论和音高辅助边界；
3. 用户明确选择倍率，或要求重新处理；
4. 只有用户确认后，才讨论 S2 或正式配音。本轮完成即停止。

## 七、历史与目录

- 旧真人准备包：`Phase4/07_WP-B_S1真人旁白试音/`，0 个 WAV，`WAITING_FOR_HUMAN_AUDIO`，保留。
- 旧 Kokoro 工程：`Phase4/08_WP-B_S1_AI角色配音短样音/`，用户否决音色；保留、不覆盖。
- R2 Azure 工程：`Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`，0 请求、0 音频、0 元，阻塞报告保留。
- R3 双模型评估：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`；已生成 Qwen/Cosy 各三段；用户选择 Qwen `Uncle_Fu`，Cosy 文件保留不覆盖。
- R4 语速测试：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/speed_test/`。

```text
仓库根/
  README.md
  tasks/
    inbox/
    reports/
    STATUS.md
  T131：工程事故后，调查人员如何找到真正原因/
    Phase2/
    Phase3/
    Phase4/
      05_WP-A_第三幕与结尾P11-P16/
      06_WP-B_声音制作准备/
      07_WP-B_S1真人旁白试音/
      08_WP-B_S1_AI角色配音短样音/
      09_WP-B_S1-R2_YunjianNeural情绪控制样音/
      10_WP-B_S1-R3_本地免费TTS模型评估/
        audio/speed_test/
    资产/
    README.MD
```

- 不在仓库根目录新增 T131 工程文件；
- `tasks/` 保持仓库根原位；
- 本轮不修改 Phase 3 A/B/C 源码，不重渲，不启动正式片制作。

## 八、协作机制

- 触发方式：手动 / 会话内触发；无后台常驻、无 Webhook、无定时轮询。
- 已打通：GitHub 读任务书 → 基线核对 → 执行 → 证据/报告 → 推送 → 更新 STATUS。
- 本轮不得自行宣布验收通过；等待 GPT 审核与用户试听决定。
