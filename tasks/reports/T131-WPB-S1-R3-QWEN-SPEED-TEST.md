# T131-WPB-S1-R3-QWEN-SPEED-TEST · 任务报告

- 任务书：`tasks/inbox/T131_WP-B_S1-R3-Qwen3语速优化试听任务书.md`
- 任务编号：`T131-WPB-S1-R3-QWEN-SPEED-TEST`（R4 语速测试）
- 输入基线：`d8afb77`
- 输入：R3 Qwen3-TTS `Uncle_Fu` P01/P03/P16 标准化 WAV
- 状态：**待 GPT 审核 / 等待用户试听**
- 主提交 SHA：`0a3ad88ffd8c71ee9b581bc69ff8fb8586cd8d70`
- 回填提交 SHA：`0b0d9fb8ac52808a0f8c40f69ce6dda1ec5ebe2d`
- 校验口径：`audio/speed_test/checksums/SHA256SUMS.txt` 覆盖 `speed_test/` 下 46 个文件（不含清单自身），验证 0 不一致；清单在 LF 工作区计算，若克隆时发生 CRLF 转换，文本类文件哈希会变化，二进制 WAV 不受影响。

## 结果

已生成 10 个 pitch-preserving 变速 WAV（P01/P03/P16 × 1.08/1.15/1.22x，P03 额外 1.30x），全部 48 kHz/PCM_24/mono、无数字削波。完成 10 个主文件技术检测、median F0 辅助检查、Whisper 辅助核对、3 个倍率分组预览、P03 1.30x 压力测试、3 个按段 A/B 预览和 SHA256 清单。

## 关键结论

- P01 1.22x 仍 11.344 s，超硬上限 2.344 s；只有去头尾才可能进硬窗，未交付。
- P03 1.30x 仍 10.215 s，超硬 0.735 s；ASR 已明显退化，只作压力测试。
- P16 1.08x 比目标短 0.483 s；1.22x 短 2.977 s，不能用加速修复 Cue。
- **没有任何版本被宣布为 Cue 通过**；没有选最终倍率；没有人工听感验收。
- 未修改 V1.3、R3 原文件、模型环境、P01–P16 视觉工程、Phase 3 和 288 秒视频；未进入 S2。

## 交付

- 工程：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/speed_test/`
- 报告：`audio/speed_test/report/01_处理方法与参数.md`、`02_时长与Cue核验.md`、`03_技术检测与音高辅助.md`、`04_试听指引.md`、`05_任务报告.md`
- 主 WAV：`audio/speed_test/wav/`（10 个）
- 试听：`audio/speed_test/preview/`（7 个）
- 哈希：`audio/speed_test/checksums/SHA256SUMS.txt`

## 待审核

1. 用户试听后选择 1.08x / 1.15x / 1.22x，或按段分别选择；
2. P03 1.30x 是否保留为压力测试；
3. 是否需要下一步单独制作去头尾填充版本（本轮未做）；
4. P16 是否需要重新设计停顿/尾白，而不是继续加速。

本轮完成即停止，等待 GPT 审核和用户试听；不自动进入 S2。
