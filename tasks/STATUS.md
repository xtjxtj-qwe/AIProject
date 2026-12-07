# T131 项目状态 · STATUS

- **更新时间**：2026-12-08
- **当前任务编号**：`T131-WPB-S1-R3-LOCAL-TTS-EVALUATION`
- **当前任务书**：`tasks/inbox/T131_WP-B_S1-R3_本地免费TTS模型部署与试听任务书.md`
- **任务书提交 SHA**：`3c8268b8b4c784961c5510f118d2647b20271b36`
- **当前任务状态**：**READY：等待 WorkBuddy Agent 执行本地免费 TTS 模型部署与短样音评估**
- **执行起点 HEAD**：`37faea5950db640e247987295cf2afa0930eb737`
- **输入基线 V1.3 blob**：`eadbfd5998060aa012b93e4ad6aa475b14bc2e95`
- **主提交 SHA**：`3cdba3b350d50f69dea15c853fd029c7a3e6db15`
- **回填提交 SHA**：`00a4de88806ee777a2112d24eee3c6b80074b7d4`
- **阶段**：Phase 4 / WP-B 声音制作 / S1-R2 YunjianNeural 情绪控制短样音
- **上一阶段**：S1 Kokoro AI 角色短样音技术检查完成，但用户试听明确否决音色；Kokoro 仅作失败路线档案保留

---

## 当前执行任务

- 任务书：`tasks/inbox/T131_WP-B_S1-R3_本地免费TTS模型部署与试听任务书.md`
- 任务编号：`T131-WPB-S1-R3-LOCAL-TTS-EVALUATION`
- 目标：盘点本机硬件，在隔离环境评估 CosyVoice 3 与 Qwen3-TTS，生成 P01/P03/P16 短样音；用户试听前不进入 S2。
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/10_WP-B_S1-R3_本地免费TTS模型评估/`
- 状态：**READY，等待 Agent 执行**。

### 上一任务 S1-R2 结论

Azure Speech 资源与凭据未配置，0 次合成请求、0 个 WAV、费用 0 元；SSML 准备与阻塞报告已归档。S1-R2 不进入音频验收。
- 任务编号：`T131-WPB-S1-R2-YUNJIAN-EMOTION`
- 目标：用 Azure Speech `zh-CN-YunjianNeural` 制作 P01/P03/P16 三段短样音，A/B/C 三种风格对照。
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`
- 状态：**阻塞，待 GPT 审核**；不是“验收通过”，也不是“音频完成”。

## 一、本轮结果

1. **未生成任何音频**：`audio/raw/` 与 `audio/standardized/` 均为 0 个 WAV；没有占位音频、静音音频或旧 Kokoro 冒充文件。
2. **未向 Azure 发送请求**：服务请求 **0**，费用 **0 元**；未创建资源、未升级套餐、未购买额度。
3. **已完成 V1.3 文本锁定**：P01 33 字、P03 38 字、P16 93 字（去排版空白）；`SOURCE=PASS TTS_WHITESPACE=PASS`。
4. **已完成 9 个 SSML**：3 Cue × A/B/C；A `documentary-narration` 0.95、B `serious` 0.90、C `narration-relaxed` 0.85；本地 XML 与文本校验 `SSML_ERRORS=0`。
5. **已完成资源/费用核验**：本机无 Azure CLI/SDK/配置/环境变量/凭据目标；无法确认资源、region、SKU、F0 配额或 YunjianNeural 区域可用性。
6. **已完成阻塞报告、恢复条件和试听指引**；未伪造服务端 style 接受、HTTP 状态、时长、哈希或听感。
7. **未修改** V1.3、288 秒静音视频、P01–P16 视觉源码、Phase 2/Phase 3/资产；**未覆盖** Kokoro 旧样音。
8. **未进入 S2** 全片配音；未录音、未做音乐/音效/混音。

---

## 二、验证摘要

| 项 | 结果 |
|---|---|
| 文本逐字校验 | `CUES=3 FAIL=0`；P01/P03/P16 全部 `SOURCE=PASS TTS_WHITESPACE=PASS` |
| SSML 本地校验 | 9/9 可解析；`SSML_VARIANTS=9 SSML_ERRORS=0` |
| Azure 预检 | `KEY_PRESENT=NO REGION_PRESENT=NO`；`BLOCKED=NO_AZURE_SPEECH_KEY_OR_REGION` |
| 音频清单 | `WAV_COUNT=0`；`TECHNICAL_CHECK=NOT_EXECUTED_NO_AUDIO` |
| 服务端 style 接受 | **未测试**；0 请求 |
| 字符估算 | 9 个变体合计 492 字符；公开 F0 0.5M/月，但账户额度未确认 |
| 费用 | **0 元** |
| 人工听感 | **未执行**；不能写“听感通过” |
| 288 秒基线 | 未修改；SHA256 仍为 `DB1B0AC1E29BCF7B182DAF68BC374DD4DF104BD861D15272EA3CF4E744A61E09` |

---

## 三、关键交付

- 工程：`Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`
- 说明：`README.md`
- SSML：`ssml/`（9 个）
- 文本：`script/voice_texts.json`、`script/发音与Cue锁定.md`
- 配置：`config/voice_design.json`、`config/ssml_variants.json`、`config/azure_resource_requirements.md`
- 工具：`tools/prepare_texts.py`、`build_ssml.py`、`verify_texts.py`、`azure_preflight.py`、`scan_environment.ps1`、`check_audio.py`、`build_checksums.py`
- 日志：`logs/environment.txt`、`logs/azure_preflight.txt`、`logs/ssml_validation.txt`、`logs/text_verify.txt`、`logs/audio_check.txt`、`logs/char_counts.json`、`logs/blocking_decision.md`
- 报告：`report/工具与费用核验.md`、`report/短样音制作报告.md`、`report/版本对比与试听指引.md`
- 哈希：`checksums/SHA256SUMS.txt`
- 任务报告：`tasks/reports/T131-WPB-S1-R2-YUNJIAN-EMOTION.md`

---

## 四、未完成项 / 风险

1. **Azure 资源未确认**：不能确定用户是否已有 Speech 资源，也不知道 region、SKU 和本月 F0 剩余额度。
2. **YunjianNeural 区域可用性未确认**：公开语音目录列出该声音，不等于该账户/区域已开通。
3. **服务端 style 未验证**：`documentary-narration` / `serious` / `narration-relaxed` 及 styledegree 是否被接受，必须用真实响应确认；可能被忽略并回退中性。
4. **P01 数字读法未验证**：`2007`/`8 月 1 日` 依赖 Azure 中文数字读法，未试听。
5. **P16 NTSB/U10 读法未验证**：`say-as characters` 与 `cardinal` 是设计策略，未获服务端音频确认。
6. **无音频指标**：时长、采样率、位深、峰值、LUFS、True Peak、削波均未测。
7. **无人工听感**：不能声称自然、清楚、接近真人或“通过”。
8. **旧 Kokoro 已被用户否决**：只能作为失败路线档案，不得用于 S2。

---

## 五、审核关注

1. 是否接受“无资源/F0 不可确认即停止”的阻塞处理，而不是尝试公共端点、Edge TTS 或非 Azure 服务。
2. 是否确认下一步先做 1 个 Cue 的 A/B/C 服务端风格探测，再批量 9 个变体。
3. 是否确认 `serious` 的“较僵硬”描述适合本片；若不适合，B 版本可只作对照、不进入主方案。
4. 资源恢复后，是否要求用户书面确认 F0 或费用上限，再发起任何请求。

---

## 六、下一步

1. 用户确认已有 Azure Speech F0 资源及 region；确认该 region 支持 `zh-CN-YunjianNeural`。
2. 在本机通过环境变量/安全凭据存储注入 `AZURE_SPEECH_KEY`、`AZURE_SPEECH_REGION`，不写入仓库/聊天。
3. 运行 `tools/azure_preflight.py`；先做 1 个 Cue 的 A/B/C 风格探测，记录真实 HTTP/SDK 响应。
4. 再完成 9 个短样音；生成 48 kHz/24-bit/mono 工作文件，技术检测、哈希、试听。
5. GPT/用户试听确认前不进入 S2；确认后才创建 S2 全片配音任务。

---

## 七、历史与目录

- 旧真人准备包：`Phase4/07_WP-B_S1真人旁白试音/`，0 个 WAV，`WAITING_FOR_HUMAN_AUDIO`，保留。
- 旧 Kokoro 工程：`Phase4/08_WP-B_S1_AI角色配音短样音/`，技术检查完成但用户否决音色；保留、不覆盖。
- S1-R2 工程：`Phase4/09_WP-B_S1-R2_YunjianNeural情绪控制样音/`。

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
      06_WP-B_声音制作准备/
      07_WP-B_S1真人旁白试音/
      08_WP-B_S1_AI角色配音短样音/
      09_WP-B_S1-R2_YunjianNeural情绪控制样音/
    资产/
    README.MD
```

- 不在仓库根目录新增 T131 工程文件；
- `tasks/` 保持仓库根原位；
- 本轮不修改 Phase 3 A/B/C 源码，不重渲，不启动正式片制作。

---

## 八、协作机制

- 触发方式：手动 / 会话内触发；无后台常驻、无 Webhook、无定时轮询。
- 已打通：GitHub 读任务书 → 基线核对 → 执行/阻塞 → 证据/报告 → 推送 → 更新 STATUS。
- 本轮不得自行宣布验收通过；等待 GPT 审核与用户决定资源。
