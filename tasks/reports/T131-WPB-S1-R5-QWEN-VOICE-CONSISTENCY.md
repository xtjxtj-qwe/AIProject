# T131-WPB-S1-R5-QWEN-VOICE-CONSISTENCY 任务报告

- 任务书：`tasks/inbox/T131_WP-B_S1-R5_Qwen3_P03-P16音色一致性修复任务书.md`
- 任务书提交：`a6b6197`
- 执行日期：2026-12-08
- 状态：**待 GPT 审核 / 等待用户连续试听；未进入 S2**
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/voice_consistency_r5/`

## 结果摘要

1. **P01 未改动**，五个文件保持只读；任务记录没有用户通过的精确倍率，本轮以 R3 原始 P01 作为音色身份基准，并在 `reference/01_P01音色基准锁定.md` 登记缺口，未替用户选倍率。
2. **根因**：R3 对每条样音使用不同 seed（P01=131、P03=132、P16=133），同一 `Uncle_Fu` 预置 speaker 发生整段音高寄存器漂移；P03 旧版 −630 cent、P16 旧版 +260 cent。P01 原文 + seed131 可逐字节复现 P01，证明生成确定性；R4 1.22x 对照排除变速；MFCC 0.99 无区分力。
3. **路线 A 执行**：同模型、同 speaker、同参数（temperature 0.75 / top_p 0.90 / top_k 50 / repetition_penalty 1.05）、固定 seed。P03 27 个候选，P16 7 个候选。
4. **选定**：
   - P03 `seed154`：自然 11.920 s，121.4 Hz，−160 cent；全时长 1.26x → 9.460 s，119.3 Hz，−190 cent；去头尾 1.1208x → 9.440 s，124.6 Hz，−115 cent；
   - P16 `seed131`：自然 24.320 s，127.9 Hz，−70 cent；全时长 1.13x → 21.522 s，133.9 Hz，+10 cent；去头尾 1.0762x → 21.520 s，130.9 Hz，−30 cent。
5. **路线 B 未执行**：本地只有 CustomVoice 权重，无 speaker encoder；Base 0.6B 约 2.3 GB，任务书禁止擅自下载，停在报告层。
6. **技术检查**：6 个主 WAV 均 48 kHz/PCM_24/mono、削波 0；文本与 V1.3 逐字一致；P03 全时长 1.26x 进 9.44–9.48 s 硬窗，P16 1.13x 命中 21.52 s；P03/P16 去头尾轻变速均精确命中目标（9.440/21.520 s），F0 分别为 −115/−30 cent；F0、ASR、哈希、7 个试听合集均完成。
7. **未完成**：人工听感未执行；P03 残余 −115/−160/−190 cent、P16 为 −30/−70/+10 cent；P16 的 `U10` 与 P03 的“桁架塌了”需人耳复核；未进入 S2。

## 交付

- 主 WAV：`audio/voice_consistency_r5/wav/standardized/`（自然 2 个）、`wav/speed/`（全时长 Cue 2 个 + 去头尾轻变速 2 个）
- 试听：`preview/`（连续 Cue 轻变速、连续 Cue 全时长、连续自然、P03/P16 新旧 A/B、P03/P16 Cue 版 A/B）
- 报告：`report/01_根因分析.md` ~ `05_任务报告.md`，`03_技术检测.md` 含完整表格
- 证据：`report/*.json`、`report/cue_duration_table.*`、`logs/`、`tools/`
- 哈希：`checksums/SHA256SUMS.txt`、`checksums/file_manifest.csv`
- 状态：`tasks/STATUS.md`

## 审核关注

1. P01 倍率缺口：若用户通过的其实是 1.15x/1.22x，需以该版本再比一次；本轮未猜。
2. P03 两版取舍：自然版音色最优但超硬 2.44 s；1.26x 进窗但偏快，且再低 30 cent。
3. 音色一致性只能由用户连续试听判定；F0/ASR/MFCC/speaker_id 均不得单独作为通过依据。
4. 不进入 S2，不选最终倍率，不做全片。
