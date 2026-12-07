# T131-WPB-S1-R3-LOCAL-TTS-EVALUATION · 任务报告

- 任务书：`tasks/inbox/T131_WP-B_S1-R3_本地免费TTS模型部署与试听任务书.md`
- 任务书基线：`bcf5028ced7269954adf46e47f385a53bdb56827`
- 主提交 SHA：`7843f9772dcd4dd95bb568e89de93bbf922124de`
- 回填提交 SHA：`7de197b80b8eb20cc4104c04bc1e35e69b5d620f`
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`
- 状态：**待 GPT 审核**
- 结论：CosyVoice 3 与 Qwen3-TTS 0.6B 均已隔离部署并生成 P01/P03/P16；Qwen 三段均超 Cue，Cosy P01 在窗口内、P03 偏快、P16 超硬上限 0.08 s；未做人工听感，不进入 S2。

## 1. 已完成

- 硬件/软件盘点、网络检查、资源上限核算。
- CosyVoice 3、Qwen3-TTS 0.6B、IndexTTS-2.5 许可证核验。
- 两个独立 Python 环境、两个模型目录、官方权重下载与最小加载。
- Qwen 3 段 + Cosy 3 段样音；48 kHz/24-bit/mono 标准化；原始 WAV 保留。
- Peak/True Peak/RMS/LUFS/削波/静音/DC/耗时/GPU 检测。
- Whisper small 辅助文本核对；ASR 记录与不确定项标注。
- 对比表、试听合集、用户试听指引、卸载/回滚说明、SHA256 清单。
- STATUS 更新与 GitHub 提交（SHA 见回填记录）。

## 2. 关键结果

| 模型 | P01 | P03 | P16 | 备注 |
|---|---:|---:|---:|---|
| Qwen3-TTS 0.6B | 13.84 s | 13.28 s | 22.72 s | 三段均超硬上限；0.6B 无 instruct |
| CosyVoice 3 | 7.56 s | 7.52 s | 21.68 s | P01 在窗口内；P03 偏快；P16 超硬 0.08 s |

- 6 段均无数字削波。
- Cosy P03 True Peak −0.582 dBTP，混音需留余量。
- Qwen fp16 触发 CUDA assert，改 fp32/eager；Cosy fp16 产生 NaN，改 fp32，HiFiGAN 走 CPU。
- wetext 403，使用直通占位；真实文本规范化未执行。

## 3. 未完成 / 未验证

- 人工听感、爆音、截断、情绪控制均未验收。
- Cosy P16 的 U10 读法未被 ASR 识别；Qwen P16 可辨 NTSB/U10，但仍需人耳确认。
- Qwen 三段均超 Cue；Cosy P16 超硬上限 0.08 s。
- 未进入 S2；未生成全片旁白、音乐、音效或混音。
- 未修改 V1.3、288 秒视频、P01–P16 工程、Phase4/07–09。

## 4. 交付索引

详见 `Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/report/07_任务总报告.md` 与 `checksums/SHA256SUMS.txt`。

关键文件：

- `report/01_环境与部署报告.md`
- `report/02_生成参数与技术检测.md`
- `report/03_模型比较与试听说明.md`
- `report/04_逐段文本核对.md`
- `report/05_用户试听指引.md`
- `report/06_卸载与回滚说明.md`
- `report/07_任务总报告.md`
- `report/08_事实与版权边界.md`
- `audio/preview/` 三个试听合集
- `checksums/SHA256SUMS.txt`

## 5. 审核请求

请 GPT 审核：音色链边界、Cosy/Qwen 的 Cue 适配结论、P16 NTSB/U10 发音风险、是否保留两个模型。审核前不进入 S2。
