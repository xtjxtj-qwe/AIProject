# T131 项目状态 · STATUS

- **更新时间**：2026-12-08
- **当前任务编号**：`T131-WPB-S1-R3-LOCAL-TTS-EVALUATION`
- **当前任务书**：`tasks/inbox/T131_WP-B_S1-R3_本地免费TTS模型部署与试听任务书.md`
- **任务书提交 SHA**：`bcf5028ced7269954adf46e47f385a53bdb56827`
- **当前任务状态**：**待 GPT 审核；本地 TTS 样音已生成，未做人工听感验收，未进入 S2**
- **执行起点 HEAD**：`bcf5028ced7269954adf46e47f385a53bdb56827`
- **输入基线 V1.3 blob**：`eadbfd5998060aa012b93e4ad6aa475b14bc2e95`
- **主提交 SHA**：`7843f9772dcd4dd95bb568e89de93bbf922124de`
- **回填提交 SHA**：`7de197b80b8eb20cc4104c04bc1e35e69b5d620f`
- **阶段**：Phase 4 / WP-B 声音制作 / S1-R3 本地免费 TTS 模型评估
- **上一阶段**：S1-R2 Azure YunjianNeural 因无资源/凭据阻塞（0 请求、0 音频、0 元）；S1 Kokoro 因用户否决音色保留为失败路线档案

---

## 当前执行任务

- 任务书：`tasks/inbox/T131_WP-B_S1-R3_本地免费TTS模型部署与试听任务书.md`
- 任务编号：`T131-WPB-S1-R3-LOCAL-TTS-EVALUATION`
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`
- 状态：**待 GPT 审核**；不进入 S2，不自动开始全片配音。

## 一、本轮结果

1. **硬件/软件盘点完成**：Windows 10 19045、i7-7700、GTX 1060 6GB、31.94 GB 内存；开始时 E/F 盘可用 31.61/23.93 GB；网络对 GitHub/Hugging Face/ModelScope/PyPI/PyTorch 均 200。
2. **隔离部署完成**：`E:\t131_r3`（CosyVoice 3 环境 + Qwen3-TTS 环境 + Python + 代码），`F:\t131_r3_models`（Qwen 权重）。模型权重、环境、缓存未进入 Git。
3. **许可证核验完成**：CosyVoice 3 代码/权重 Apache-2.0；Qwen3-TTS 0.6B 代码/权重 Apache-2.0；IndexTTS-2.5 仅文档评估，未下载。
4. **有效样音 6 段**：
   - Qwen3-TTS `Uncle_Fu`：P01 13.84 s、P03 13.28 s、P16 22.72 s；
   - CosyVoice 3（Qwen 合成参考音）：P01 7.56 s、P03 7.52 s、P16 21.68 s。
5. **技术检测完成**：48 kHz/24-bit/mono 标准化；Peak/True Peak/RMS/LUFS/削波/静音/DC/生成耗时/GPU 峰值均已记录；6 段均无数字削波。
6. **Cue 结论**：Qwen 三段均超硬上限；Cosy P01 在窗口内，P03 比目标早 1.92 s，P16 超硬上限 0.08 s。未通过删字、改稿、变速或静音修剪伪装通过。
7. **文本核对**：Whisper small 辅助转写；Qwen P01 最干净；Qwen P16 可辨 `NTSB`/`U10`；Cosy P16 的 `U10` 未被 ASR 识别，不能算通过。
8. **未做/未验证**：人工听感、爆音/截断、Cosy GPU 全链路 HiFiGAN、真实 wetext、Qwen 0.6B instruct、P16 U10 发音、P09“大约两厘米”。
9. **未修改** V1.3、288 秒静音视频、P01–P16 视觉工程、Phase 2/3 资产、Phase4/07、08、09；未进入 S2，未做音乐/音效/混音。

## 二、验证摘要

| 项 | 结果 |
|---|---|
| 硬件/磁盘 | `PASS_TO_DEPLOY`；新增资源约 18.576 GB，低于 20 GB |
| 模型加载 | CosyVoice 3 `LOAD_OK`；Qwen3-TTS `LOAD_OK` |
| 有效 WAV | 6 段（Qwen 3 + Cosy 3）+ 1 段合成参考音 |
| 标准化 | 48 kHz / PCM_24 / mono；原始 24 kHz/PCM_16 保留 |
| 数字削波 | 6 段均为 0 |
| 时长是否进 Cue | Cosy P01 是；Cosy P03 偏快；Cosy P16 超硬 0.08 s；Qwen 3 段均超硬 |
| 人工听感 | **未执行**；不能写“音色通过” |
| 情绪控制 | Cosy 有 instruct 入口但未做 A/B；Qwen 0.6B 不支持 instruct |
| 288 秒基线 | 未修改；SHA256 仍为 `DB1B0AC1E29BCF7B182DAF68BC374DD4DF104BD861D15272EA3CF4E744A61E09` |

## 三、关键交付

- 工程：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`
- 环境：`environment/hardware_raw.txt`
- 许可证/部署：`models/MODEL_LICENSES_AND_SIZES.md`、`models/DEPLOYMENT.md`、`models/licenses/`
- 配置：`config/narration_cues.json`
- 原始音频：`audio/raw/`（6 段 + 1 参考音 + 2 份生成元数据）
- 标准化：`audio/standardized/`（7 个 WAV + manifest）
- 试听：`audio/preview/`（3 个合集 + manifest）
- 检测：`report/qc_all_standardized.json`、`report/qc_all_standardized.csv`、`report/model_comparison.csv`
- ASR：`report/asr_check.json`、`report/04_逐段文本核对.md`
- 报告：`report/01_环境与部署报告.md`、`02_生成参数与技术检测.md`、`03_模型比较与试听说明.md`、`05_用户试听指引.md`、`06_卸载与回滚说明.md`、`07_任务总报告.md`、`08_事实与版权边界.md`
- 哈希：`checksums/SHA256SUMS.txt`、`checksums/file_manifest.csv`
- 任务报告：`tasks/reports/T131-WPB-S1-R3-LOCAL-TTS-EVALUATION.md`

## 四、未完成项 / 风险

1. **人工听感未验收**：自然度、音色、爆音、截断、情绪控制均未由用户确认。
2. **Qwen 三段均超 Cue 硬上限**：P01 +4.84 s、P03 +3.80 s、P16 +1.12 s；不能直接用于正式时间线。
3. **Cosy P16 超硬上限 0.08 s**；P03 比目标早 1.92 s；P16 `U10` 读法未被 ASR 确认。
4. **Cosy GPU 全链路未通过**：HiFiGAN `torch.stft` 在 GTX 1060/cuFFT 上 `0xC0000005`，本轮 HiFiGAN 走 CPU；fp16 产生 NaN，改 fp32。
5. **Cosy wetext 未执行**：ModelScope 403；本轮是直通占位，不是真实文本规范化。
6. **Qwen 0.6B 无 instruct**：不能声称做了情绪控制；reserved 8584 MB 超过标称 6 GB，长文本稳定性未证。
7. **未进入 S2**：没有全片旁白、音乐、音效、混音，也没有替换 288 秒静音视频。

## 五、审核关注

1. “Qwen 合成参考音 → CosyVoice 3”的音色链是否可接受为原创声音设计。
2. Qwen 0.6B 的三段超时是否直接判为不适配；若保留，是否允许后续换模型/版本解决，但不得改 V1.3。
3. Cosy P16 0.08 s 超硬上限、P03 偏快是否必须在 S2 前修正。
4. P16 `NTSB`/`U10` 是否需要专门的发音测试；Cosy P16 的 U10 目前未确认。
5. 是保留两个模型供用户试听，还是先卸载一个释放磁盘。

## 六、下一步

1. 用户试听 `audio/preview/` 三个合集与单段文件；
2. GPT 审核本报告与许可证/音色链边界；
3. 用户明确选择模型或否决两者；
4. 只有用户确认后，才讨论 S2 全片配音；本轮不自动开始。

## 七、历史与目录

- 旧真人准备包：`Phase4/07_WP-B_S1真人旁白试音/`，0 个 WAV，`WAITING_FOR_HUMAN_AUDIO`，保留。
- 旧 Kokoro 工程：`Phase4/08_WP-B_S1_AI角色配音短样音/`，技术检查完成但用户否决音色；保留、不覆盖。
- S1-R2 工程：`Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`，0 请求、0 音频、0 元，阻塞报告保留。
- S1-R3 工程：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`，本轮新增。

```text
仓库根/
  README.md
  tasks/                         # 仓库级任务管理，保持原位
    inbox/
    reports/
    STATUS.md
  T131：工程事故后，调查人员如何找到真正原因/   # 唯一工程根目录
    Phase2/
    Phase3/
    Phase4/
      05_WP-A_第三幕与结尾P11-P16/
      06_WP-B_声音制作准备/
      07_WP-B_S1真人旁白试音/
      08_WP-B_S1_AI角色配音短样音/
      09_WP-B_S1-R2_YunjianNeural情绪控制样音/
      10_WP-B_S1-R3_本地免费TTS模型评估/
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
