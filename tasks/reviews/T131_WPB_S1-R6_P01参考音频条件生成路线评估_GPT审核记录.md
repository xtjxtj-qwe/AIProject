# T131 WP-B S1-R6 参考音频条件生成路线评估｜GPT审核记录

- 审核日期：2026-12-08
- 任务编号：`T131-WPB-S1-R6-REFERENCE-AUDIO-EVALUATION`
- 审核范围：主提交、回填提交、六份评估报告、环境只读审计 JSON、P01 参考清单、STATUS。
- 审核结论：**评估交付通过；技术路线有条件成立；未完成实际克隆试听；等待用户决定下一步。不得进入 S2。**

## 1. 实际提交核查

- 主提交：`63c57b0eefa9e8f9880fde3ace00757c2919d759`
- 回填提交：`fa8556920632a00bfaf7a6e4108d14ac56eaa2ea`
- 台账回填：`3171576082ef5911167ee7534907b41e0cb9611d`
- 任务书：`cd44e086e267bb97b85630124cdde12b67be16a3`

核对的主要交付位于：
`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/audio/reference_audio_r6/`

已读取：
- `report/01_路线结论.md`
- `report/02_官方资料与许可证核查.md`
- `report/03_本机环境与资源评估.md`
- `report/04_参考音频输入规范.md`
- `report/05_最小验证结果.md`
- `report/06_下一步决策建议.md`
- `logs/r6_environment_audit.json`
- `reference/P01_reference_manifest.md`
- `tasks/STATUS.md`

## 2. 通过项

1. **遵守未授权下载限制**：本轮没有下载 Base 权重、没有加载模型、没有生成样音、没有调用付费 API；报告与审计 JSON 对此明确记录。
2. **CustomVoice 与 Base 能力边界区分正确**：当前本机仅有 `tts_model_type=custom_voice` 的 CustomVoice；本地克隆 API 对非 base 类型有门禁，且没有 speaker encoder 权重。因此不能在当前 CustomVoice 上直接实现 reference audio cloning。
3. **路线判断清楚**：报告将 Qwen3-TTS Base 0.6B 的 `ref_audio + ref_text` 作为可行候选，并区分 ICL 与 x-vector-only；建议复用同一 voice clone prompt 生成 P03/P16。
4. **本机环境审计有具体证据**：Windows、Python 包版本、GPU、内存、磁盘和模型缓存有结构化 JSON 记录；P01 五个候选文件均登记 SHA256、采样率、声道、时长。
5. **成本披露透明**：Base 主权重约 1.74 GiB，tokenizer 约 0.65 GiB，完整下载约 2.34 GiB；也明确 tokenizer 不能仅凭体积相同就直接复用，须比对配置与哈希。
6. **风险说明充分**：GTX 1060 6GB、Pascal 无 BF16 硬件，存在显存、dtype 与推理速度风险；报告没有把“官方支持”夸大成“本机已能跑”。
7. **P01 与已验收资产保护**：五个 P01 版本哈希未变；V1.3 和 288 秒静音视频只读；未修改视觉工程。
8. **目录符合约定**：R6 评估材料放在既有 T131 工程目录；任务管理记录仍位于仓库根目录 tasks。

## 3. 需保留的限制与风险

1. **没有实际克隆样音**：R6 只是官方能力、源码门禁和环境核查；不能证明 Base 在本机能加载，也不能证明生成后会与 P01 听感一致。
2. **官方能力引用属于 Agent 报告转述**：本轮审核读取了报告中列出的官方 URL 和源码定位，但未在 Agent 本机独立运行模型或逐行复核全部源码。后续若下载，必须以实际加载和生成日志为准。
3. **GTX 1060 6GB 是显著风险**：Base 参数规模、speaker encoder、codec/tokenizer 与推理中间张量会增加显存压力；float32/float16/offload 的可行性尚未实测。不要承诺下载后必然运行成功。
4. **P01 精确通过倍率未知**：R6 如实列出原始、标准化、1.08x、1.15x、1.22x 五个版本，但没有证据说明用户当时认可的是哪一个。不得自行选定。
5. **CosyVoice3 是已存在的本地备选**：R6 记录其 `inference_zero_shot(prompt_text, prompt_wav)` 路径与 Apache-2.0，但本轮未验证它能否在本机以 P01 参考生成成功，也未生成试听。它可以作为避免新增下载的备选评估路线，不应直接视为已通过。
6. **许可证与参考音频使用边界**：当前计划是以本项目 AI 合成的 P01 作为项目内声音参考，不涉及真人身份克隆；仍应保留模型许可证声明与音频来源记录。

## 4. GPT建议

**R6评估交付通过，但我不建议现在立即下载 Qwen Base。**

理由：
- 新增下载至少约 1.74 GiB，完整可能约 2.34 GiB；
- 当前 GPU 为 GTX 1060 6GB，Base 在本机的加载、dtype 回退、推理速度与 OOM 风险都未验证；
- 本机已经有 CosyVoice3 权重，且它有 prompt audio + prompt text 的 zero-shot 接口。先对这条已存在的本地路线做一次严格的只读接口/资源检查，若可直接使用现有权重且无需下载，可考虑先做 P03/P16 各一条小样，与 P01 连续试听。若用户坚持 Qwen Base，再批准下载并做最小验证。

这只是路线建议，不代表已获得用户切换模型的授权；不得擅自启动 CosyVoice 生成任务或下载 Qwen Base。

## 5. 当前状态与用户决策

- R6工程评估：**通过**
- Qwen Base 官方参考音频能力：**报告证据支持**
- 本地 Base 权重：**不存在**
- 实际推理/试听：**未执行**
- 是否下载 Qwen Base：**等待用户明确批准**
- P01 参考倍率：**待用户指认**
- CosyVoice3 零样本路线：**可进一步评估，尚未试听验证**
- S2：**冻结，不得启动**

审核记录提交后，STATUS 应保持“等待用户决策”，不得将其标记为 Base 模型或音色验收通过。
