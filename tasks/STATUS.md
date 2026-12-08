# T131 项目状态 · STATUS

- **更新时间**：2026-12-08
- **当前任务编号**：`T131-WPB-S1-R5-QWEN-VOICE-CONSISTENCY`
- **当前任务书**：`tasks/inbox/T131_WP-B_S1-R5_Qwen3_P03-P16音色一致性修复任务书.md`
- **任务书提交 SHA**：`a6b6197`（`T131 WP-B：新增Qwen3 P03/P16音色一致性修复任务书`）
- **当前任务状态**：**待 GPT 审核 / 等待用户连续试听；技术候选完成，未宣布音色一致，未进入 S2**
- **执行起点 HEAD**：`a6b6197`
- **输入基线 V1.3 blob**：`eadbfd5998060aa012b93e4ad6aa475b14bc2e95`
- **主提交 SHA**：`39e4af61651edf4c75949a49bcb6f022b6f557ae`（`T131 WP-B S1-R5: 完成P03/P16音色一致性修复候选与试听材料`）
- **回填提交 SHA**：`4a5b91acc425ab2319db9a710901f8e65b83eaa4`（`T131 WP-B S1-R5: 回填主提交SHA并重算清单`）
- **补充提交 SHA**：`6a9bff7bebbd4ed766a6a8aa89a47795b77d831f`（`T131 WP-B S1-R5: 补充P03/P16去头尾轻变速Cue备选与试听对照`）
- **阶段**：Phase 4 / WP-B 声音制作 / S1-R5 音色一致性修复
- **上一阶段**：R3 选定 Qwen3-TTS 0.6B `Uncle_Fu`；R4 完成 1.08/1.15/1.22x 语速对照，未选最终倍率；用户否决 P03/P16，理由是“与 P01 不是同一个声音”

---

## 当前执行任务

- 任务书：`tasks/inbox/T131_WP-B_S1-R5_Qwen3_P03-P16音色一致性修复任务书.md`
- 任务编号：`T131-WPB-S1-R5-QWEN-VOICE-CONSISTENCY`
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/voice_consistency_r5/`
- 状态：**待 GPT 审核 / 等待用户试听**；不选最终倍率，不进入 S2。

## 一、本轮结果

1. **P01 只读锁定**：R3 原始、R3 标准化、R4 1.08/1.15/1.22x 共 5 个文件核对哈希，未覆盖、未重生成、未删除。任务记录未留用户通过的精确倍率，本轮以 R3 原始 P01 为**音色身份基准**，并在 `reference/01_P01音色基准锁定.md` 登记缺口，**不替用户选倍率**。
2. **根因定位**：R3 对每条样音使用不同 seed（P01=131、P03=132、P16=133），同一 `Uncle_Fu` speaker 发生整段音高寄存器漂移。P03 旧版 −630 cent、P16 旧版 +260 cent；P01 原文 + seed131 可逐字节复现 P01；R4 1.22x 对照排除变速；MFCC 0.99 无区分力，不作证据。
3. **路线 A 执行**：同模型、同 speaker、同参数、固定 seed；P03 生成 27 个候选，P16 生成 7 个候选。路线 B（Base 参考音克隆）因本地只有 CustomVoice、无 speaker encoder、需下载约 2.3 GB 且任务书禁止，**未执行**。
4. **选定结果**：
   - P03 `seed154`：自然 11.920 s，121.39 Hz，−160.1 cent；全时长 1.26x → 9.460 s，119.31 Hz，−190.0 cent；去头尾 1.1208x → 9.440 s，124.59 Hz，−115.0 cent；
   - P16 `seed131`：自然 24.320 s，127.87 Hz，−70.0 cent；全时长 1.13x → 21.522 s，133.92 Hz，+10.0 cent；去头尾 1.0762x → 21.520 s，130.86 Hz，−30.0 cent。
5. **技术检测**：6 个主 WAV 均 48 kHz/PCM_24/mono、削波 0；文本与 V1.3 逐字一致；P03 全时长 1.26x 进 9.44–9.48 s 硬窗（−0.020 s），P16 1.13x 命中 21.52 s（+0.002 s）；去头尾轻变速两版均精确命中 9.440/21.520 s；F0、谱质心、ASR 辅助、哈希、试听合集均完成。
6. **试听材料**：7 个合集——连续 Cue 轻变速版 46.4 s（首选）、连续 Cue 全时长版 46.4 s、连续自然版 51.7 s、P03 新旧 A/B 23.2 s、P16 新旧 A/B 44.7 s、P03 Cue 版 A/B 19.4 s、P16 Cue 版 A/B 43.5 s；统一 −23.8 LUFS 试听副本，最高 True Peak −3.963 dBTP，无限幅；主 WAV 未加增益。
7. **未完成**：人工听感未执行；P03 残余 −115/−160/−190 cent、P16 为 −30/−70/+10 cent；P16 `U10` 与 P03“桁架塌了”需人耳复核；未进入 S2。

## 二、验证摘要

| 项 | 结果 |
|---|---|
| P01 原始 SHA256 | `bcffe3a7d18ca632c2a9ecaad8d7c58d1182fd082a0e6e0c742c3615a283ab4f`（未改动） |
| P01 标准化 SHA256 | `7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f`（未改动） |
| P03 自然 | 11.920 s / 121.39 Hz / −160.1 cent / LUFS −21.97 / Peak −6.135 dBFS |
| P03 1.26x | 9.460 s / 119.31 Hz / −190.0 cent / LUFS −25.82 / Peak −9.655 dBFS |
| P16 自然 | 24.320 s / 127.87 Hz / −70.0 cent / LUFS −22.92 / Peak −3.634 dBFS |
| P16 1.13x | 21.522 s / 133.92 Hz / +10.0 cent / LUFS −26.26 / Peak −7.034 dBFS |
| P03 trim 1.1208x | 9.440 s / 124.59 Hz / −115.0 cent / LUFS −25.21 / Peak −8.200 dBFS |
| P16 trim 1.0762x | 21.520 s / 130.86 Hz / −30.0 cent / LUFS −26.45 / Peak −6.615 dBFS |
| 格式 | 6 个主文件均 48 kHz / PCM_24 / mono |
| 数字削波 | 6 个主文件均为 0 |
| 文本 | 三段与 V1.3 逐字一致，`verbatim_in_v13=true` |
| Cue | P03 全时长 1.26x 在硬窗内；P16 1.13x 命中目标；去头尾 1.1208x/1.0762x 精确命中；自然版均超硬 |
| 人工听感 | **未执行**；不能写“音色一致通过” |
| 288 秒基线 | 未修改；SHA256 仍为 `DB1B0AC1E29BCF7B182DAF68BC374DD4DF104BD861D15272EA3CF4E744A61E09` |

## 三、关键交付

- 工程：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/voice_consistency_r5/`
- 主 WAV：`wav/standardized/P03_seed154_t0.75_base3_48k24.wav`、`wav/speed/P03_seed154_1.26x_phase_vocoder_48k24.wav`、`wav/standardized/P16_seed131_t0.75_base_48k24.wav`、`wav/speed/P16_seed131_1.13x_phase_vocoder_48k24.wav`、`wav/speed/P03_seed154_trim_1.1208x_phase_vocoder_48k24.wav`、`wav/speed/P16_seed131_trim_1.0762x_phase_vocoder_48k24.wav`
- 试听：`preview/R5_连续试听_Cue轻变速版_P01-P03-P16.wav`（首选）、`preview/R5_连续试听_Cue版_P01-P03-P16.wav`、`preview/R5_连续试听_自然语速_P01-P03-P16.wav`、`preview/R5_AB_P03_旧版vs新版1.26x.wav`、`preview/R5_AB_P16_旧版vs新版1.13x.wav`、`preview/R5_AB_P03_Cue版_1.26x_vs_1.12x.wav`、`preview/R5_AB_P16_Cue版_1.13x_vs_1.08x.wav`
- 根因：`report/01_根因分析.md`
- 路线与参数：`report/02_路线与参数.md`
- 技术检测：`report/03_技术检测.md`
- 试听指引：`report/04_试听指引.md`
- 任务报告：`report/05_任务报告.md`
- P01 基准：`reference/01_P01音色基准锁定.md`
- 配置：`config/r5_generation_config.json`
- 哈希：`checksums/SHA256SUMS.txt`、`checksums/file_manifest.csv`
- 仓库任务报告：`tasks/reports/T131-WPB-S1-R5-QWEN-VOICE-CONSISTENCY.md`

## 四、未完成项 / 风险

1. **人工听感未验收**：三段连续是否像同一人，只能由用户判定；F0/ASR/MFCC/speaker_id 均不得单独作为通过依据。
2. **P01 倍率未定位**：任务记录无留痕；本轮没有猜。若用户通过的其实是 1.15x/1.22x，需以该版本再比一次。
3. **P03 三版均有代价**：自然版音色最优但超硬 2.44 s；全时长 1.26x 进窗但偏快；去头尾 1.1208x 进窗且更自然，但头尾静音被剪、首尾有 10 ms 淡入淡出。
4. **P03 残余音高差**：自然 −160 cent、全时长 1.26x −190 cent、去头尾 1.1208x −115 cent；约 1.2–1.9 半音，仍是可听差距，不能保证“同一角色”。
5. **P16 两版 Cue**：全时长 1.13x 为 +10 cent、去头尾 1.0762x 为 −30 cent；数值都接近 P01，但“接近”不等于音色验收。1.13x 的 +60 cent 是变速副作用，不是重新生成。
6. **ASR 同音误识**：P03“桁架塌了”被转成“即駕它了/擠架它了”；P16 `U10` 被转成“優实”，节点板/荷载/评级有同音字错误；已登记为人耳复核点，未写成发音正确。
7. **未进入 S2**：没有全片配音、音乐、音效、混音，也没有替换 288 秒视频。

## 五、审核关注

1. P01 倍率缺口：用户指认实际通过的文件后，是否需要用同倍率再跑一次 A/B。
2. P03 主版本：自然版（音色优先、超窗）、全时长 1.26x（进窗、偏快）还是去头尾 1.1208x（进窗、更自然，推荐）。
3. P03 残余 −115/−160/−190 cent 是否可接受为“同一旁白角色”。
4. P16 `U10`、P03“桁架塌了”是否需要换 seed 重做；换 seed 会牺牲寄存器接近度。
5. 若 P03 仍被否决，是否批准评估 Base 0.6B 参考音克隆（仅评估，不下载）。

## 六、下一步

1. 用户按 `report/04_试听指引.md` 连续试听，给出 A/B/C 判定；
2. GPT 审核根因链、参数、证据边界与 Cue 结论；
3. 用户明确 P01 实际倍率与 P03 主版本；
4. 只有用户确认后，才讨论 S2 或正式配音。本轮完成即停止。

## 七、历史与目录

- 旧真人准备包：`Phase4/07_WP-B_S1真人旁白试音/`，0 个 WAV，`WAITING_FOR_HUMAN_AUDIO`，保留。
- 旧 Kokoro 工程：`Phase4/08_WP-B_S1_AI角色配音短样音/`，用户否决音色；保留、不覆盖。
- R2 Azure 工程：`Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`，0 请求、0 音频、0 元，阻塞报告保留。
- R3 双模型评估：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`；Qwen/Cosy 各三段；用户选择 Qwen `Uncle_Fu`，Cosy 保留不覆盖。
- R4 语速测试：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/speed_test/`。
- R5 音色修复：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/voice_consistency_r5/`。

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
        audio/voice_consistency_r5/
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
