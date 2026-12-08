# T131 项目状态 · STATUS

- **更新时间**：2026-12-08
- **当前任务编号**：`T131-WPB-S1-R6-REFERENCE-AUDIO-EVALUATION`
- **当前任务书**：`tasks/inbox/T131_WP-B_S1-R6_P01参考音频条件生成路线可行性评估任务书.md`
- **任务书提交 SHA**：`cd44e08`（`T131 WP-B S1-R6：新增P01参考音频条件生成路线评估任务书`）
- **主提交 SHA**：`63c57b0eefa9e8f9880fde3ace00757c2919d759`（`T131 WP-B S1-R6: 完成P01参考音频条件生成路线可行性评估`）
- **回填提交 SHA**：`fa8556920632a00bfaf7a6e4108d14ac56eaa2ea`（`T131 WP-B S1-R6: 回填主提交SHA并更新台账`）
- **当前任务状态**：**待 GPT 审核；等待用户批准是否下载 Qwen Base 0.6B；本轮未下载、未推理、未出样音；未进入 S2**
- **执行起点 HEAD**：`cd44e08`
- **输入基线 V1.3 blob**：`eadbfd5998060aa012b93e4ad6aa475b14bc2e95`
- **阶段**：Phase 4 / WP-B 声音制作 / S1-R6 参考音频条件生成可行性评估
- **上一阶段**：R5 同模型同 speaker 重筛 P03/P16；工程候选整理通过，但用户听感判定 P01/P03/P16 仍明显不像同一人，**音色一致性验收未通过**；R5 未宣布音色一致，未进入 S2。

---

## 当前执行任务

- 任务书：`tasks/inbox/T131_WP-B_S1-R6_P01参考音频条件生成路线可行性评估任务书.md`
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/reference_audio_r6/`
- 评估主路线：Qwen3-TTS-12Hz-0.6B-Base，以 P01 AI 合成音频为 `ref_audio`、V1.3 P01 文本为 `ref_text`，ICL 模式优先，复用同一提示项生成 P03/P16。

## 一、R6 本轮结果

1. **官方能力已核实**：Base 0.6B 模型卡与 GitHub README 均支持参考音频克隆；`generate_voice_clone(ref_audio, ref_text)` 与 `create_voice_clone_prompt(...)` 在本地包 `qwen-tts 0.1.1` 中存在；Apache-2.0。
2. **本地不具备克隆条件**：本地仅有 CustomVoice 0.6B，`tts_model_type=custom_voice`，`speaker_encoder=None`，402 个权重键无 encoder/xvec/spk；克隆入口在非 base 类型直接抛错；HF Hub、`E:`、`F:` 缓存均无 Base 权重。
3. **未运行推理**：未加载 Base 模型、未生成 P03/P16 样音、未生成试听合集；不存在模拟示例冒充实际生成。
4. **下载成本预评估**：Base 主权重 1,829,344,272 B（≈1.74 GiB），tokenizer 682,293,092 B（≈0.65 GiB），完整 ≈2.34 GiB（约 2.51 GB 十进制）；本地 12Hz tokenizer 需下载后哈希/配置比对一致才可复用，复用时增量 ≈1.74 GiB。
5. **替代路线登记**：本地 `Fun-CosyVoice3-0.5B-2512`（Apache-2.0）支持 zero-shot `prompt_text + prompt_wav`，仅作备选；未启动样音。Kokoro 无参考音频克隆接口，不纳入。
6. **只读基线复核**：P01 五个候选 5/5 哈希一致；V1.3 blob 存在未改；288 秒静音视频哈希未变。

## 二、验证摘要

| 项 | 结果 |
|---|---|
| P01 原始 SHA256 | `bcffe3a7d18ca632c2a9ecaad8d7c58d1182fd082a0e6e0c742c3615a283ab4f`（未改动） |
| P01 标准化 SHA256 | `7901f8845921723fbae2026c0805486ef6284b5dcb1177b6bd076f610eb8169f`（未改动） |
| P01 1.08x / 1.15x / 1.22x | 哈希与 R5 锁定值一致，未改动 |
| 本地 Qwen 权重 | CustomVoice 0.6B；无 Base 主权重、无 speaker encoder |
| 包版本 | `qwen-tts 0.1.1`；torch 2.6.0+cu124；CUDA 可用；librosa 1.0.1；numpy 2.5.5 |
| GPU / 内存 | GTX 1060 6GB（空闲 5.45 GB）；内存 31.9 GB（空闲 12.2 GB） |
| 288 秒基线 | 未修改；SHA256 `db1b0ac1e29bcf7b182daf68bc374dd4df104bd861d15272ea3cf4e744a61e09` |
| 实际样音 | **0 条**；未生成任何 WAV |
| 模型下载 | **0 字节新增权重**；无付费调用、无云端上传 |

## 三、关键交付

- 工程：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/reference_audio_r6/`
- 路线结论：`report/01_路线结论.md`
- 官方资料与许可证：`report/02_官方资料与许可证核查.md`
- 环境与资源：`report/03_本机环境与资源评估.md`
- 参考音频规范：`report/04_参考音频输入规范.md`
- 最小验证结果：`report/05_最小验证结果.md`
- 决策建议：`report/06_下一步决策建议.md`
- P01 清单：`reference/P01_reference_manifest.md`
- 审计脚本：`tools/audit_r6_readonly.py`
- 审计证据：`logs/r6_environment_audit.json`
- 仓库任务报告：`tasks/reports/T131-WPB-S1-R6-REFERENCE-AUDIO-EVALUATION.md`

## 四、风险与阻塞

1. **等待下载授权**：Base 主权重与说话人编码器本地缺失；任务书未授权下载，必须用户明确批准后才可落地。
2. **6GB 显存偏紧**：1060 Pascal 无 BF16 硬件；Base 0.9B 参数 + codec 在本机可能 OOM，需批准后实测 dtype 回退与 offload。
3. **P01 参考版本未指认**：用户通过的精确倍率无记录；未猜测、未替用户选择。批准验证前需指认使用原始/标准化/1.08x/1.15x/1.22x 哪一版。
4. **克隆相似度未知**：官方基准不等于本项目素材效果；P16 含 `U10`、节点板/荷载/评级等术语，需人耳复核可懂度。
5. **音色一致只能人工试听判定**：F0、MFCC、speaker_id、ASR 均不能替代听感验收。
6. **未进入 S2**：无全片配音、音乐、音效、混音，未替换 288 秒视频。

## 五、下一步（等待决策，不自动执行）

1. 用户/GPT 审核 R6 官方来源、许可证、本地阻塞证据与资源评估；
2. 用户决定是否批准下载 Qwen Base 0.6B；
3. 若批准：指认 P01 参考版本，落地权重并记录哈希/许可，隔离环境做 P03/P16 各一条最小样音与连续试听；
4. 若不批准 Qwen Base：再决定是否评估 CosyVoice3 零样本克隆备选；
5. 决策前保持冻结：不下载、不推理、不进入 S2。

## 六、历史与目录

- 旧真人准备包：`Phase4/07_WP-B_S1真人旁白试音/`，0 个 WAV，`WAITING_FOR_HUMAN_AUDIO`，保留。
- 旧 Kokoro 工程：`Phase4/08_WP-B_S1_AI角色配音短样音/`，用户否决音色；保留、不覆盖。
- R2 Azure 工程：`Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`，0 请求、0 音频、0 元，阻塞报告保留。
- R3 双模型评估：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`；Qwen/Cosy 各三段；用户选择 Qwen `Uncle_Fu`，Cosy 保留不覆盖。
- R4 语速测试：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/speed_test/`。
- R5 音色修复：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/voice_consistency_r5/`；工程候选通过，用户听感未通过。
- R6 可行性评估：`Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/reference_audio_r6/`。

```text
仓库根/
  README.md
  tasks/
    inbox/
    reports/
    reviews/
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
        audio/reference_audio_r6/
    资产/
    README.MD
```

- 不在仓库根目录新增 T131 工程文件；
- `tasks/` 保持仓库根原位；
- 本轮不修改 Phase 2/3 源码，不重渲，不启动正式片制作。

## 七、协作机制

- 触发方式：手动 / 会话内触发；无后台常驻、无 Webhook、无定时轮询。
- 已打通：GitHub 读任务书 → 基线核对 → 只读核查 → 证据/报告 → 推送 → 更新 STATUS。
- 本轮不得自行宣布验收通过；等待 GPT 审核与用户下载授权。
