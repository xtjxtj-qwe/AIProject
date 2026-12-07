# T131 项目状态 · STATUS

- **更新时间**：2026-12-08
- **当前任务编号**：`T131-WPB-S1-AI-VOICE-DESIGN`
- **当前任务书**：`tasks/inbox/T131_WP-B_S1_AI角色配音短样音任务书.md`
- **任务书提交**：`d85ef48ea3a178aebaca4bb066f733868251a30f`
- **任务书 blob SHA**：`0e274efda0a14f63648f8357ff264ed83bcd2519`
- **当前任务状态**：**AI 角色短样音完成，待 GPT 审核**
- **输入基线**：`b576641b91927c8cad7818ed411490cf7ad69451`
- **准备包审核基线**：`7689fd23f386230eea2bb28f667c20f0be6c834e`
- **执行起点 HEAD**：`aeb682537f62e9b351239dc7e43d5ca86919da71`
- **主提交 SHA**：`94227b39b8c07c465d810477fe55647a21ffa801`
- **回填提交 SHA**：`6bbdb11b7db75117f0d008b41e40c439d7240264`
- **阶段**：Phase 4 / WP-B 声音制作 / S1 AI 角色短样音
- **上一阶段**：WP-B 声音制作准备包（含 FIX01）已通过 GPT 复审；V1.3 为试音指定稿，未锁定

---

## 当前执行任务

- 任务书：`tasks/inbox/T131_WP-B_S1_AI角色配音短样音任务书.md`
- 任务编号：`T131-WPB-S1-AI-VOICE-DESIGN`
- 目标：用原创 AI 合成角色完成 P01、P03、P16 三段短样音；不克隆真人/名人，不调用收费 API，不购买订阅。
- 工程目录：`T131：工程事故后，调查人员如何找到真正原因/Phase4/08_WP-B_S1_AI角色配音短样音/`
- 状态：**待 GPT 审核**；不是“验收通过”。

## 一、本轮结果

1. **已完成方案选型**：本地 `Kokoro-82M-v1.1-zh` + 预置中文男声 `zm_010`；Apache-2.0；CPU 本地推理；0 元。
2. **已完成三段真实生成**：
   - P01：7.825 s，末字 `00:00:10:25`（目标 10:27，硬上限 12:00）
   - P03：9.100 s，末字 `00:00:41:06`（目标 41:14，硬上限 41:15）
   - P16：21.425 s，末字 `00:04:45:13`（硬上限 45:15；04:46 前约 0.567 s 尾音）
3. **已完成文本逐字校验**：P01/P03/P16 与 V1.3 第 32/50/158 行一致；TTS 输入只删除排版空白。
4. **已完成发音控制**：`NTSB` 逐字母 `N T S B`；`U10` 读“U 十”；P03 两个长度不合并；P16 三层不改写。
5. **已完成标准化**：raw 24 kHz / PCM_16 / mono；standardized 48 kHz / PCM_24 / mono；只做重采样/位深承载，无降噪/压缩/EQ/混响/响度归一化。
6. **已完成技术检查**：三段均无削波；P16 峰值最高 −6.369 dBFS（std）。
7. **已完成证据归档**：脚本、配置、日志、音素日志、生成/标准化清单、SHA256 清单。
8. **未修改** 288 秒静音视频、P01–P16 视觉源码、Phase 2/Phase 3/资产或 V1.3 正文。
9. **未进入** S2 全片配音；未做音乐/音效/混音。

---

## 二、验证摘要

| 项 | 结果 |
|---|---|
| 文本逐字校验 | 退出码 **0**；P01/P03/P16 全部 `SOURCE=PASS TTS_WHITESPACE=PASS` |
| 生成 | 退出码 **0**；3 个 raw WAV |
| 标准化 | 退出码 **0**；3 个 48 kHz / PCM_24 / mono WAV |
| 技术检查 | 退出码 **0**；0 个削波样本 |
| SHA256 清单 | 31 个文件；逐行复算 `OK=31 BAD=0` |
| 288 秒基线 | 未修改；SHA256 仍为 `DB1B0AC1E29BCF7B182DAF68BC374DD4DF104BD861D15272EA3CF4E744A61E09` |
| 人工听感 | **未执行**；不能写“听感通过” |

关键测量（标准化文件）：

| Cue | 峰值 | True Peak（FFmpeg 标签） | Integrated | 削波 |
|---|---:|---:|---:|---:|
| P01 | −9.025 dBFS | −9.0 dBFS | −28.1 LUFS | 0 |
| P03 | −8.025 dBFS | −8.0 dBFS | −27.7 LUFS | 0 |
| P16 | −6.369 dBFS | −6.4 dBFS | −27.5 LUFS | 0 |

---

## 三、关键交付

- 工程：`Phase4/08_WP-B_S1_AI角色配音短样音/`
- 音频：`audio/raw/P01_source.wav`、`P03_source.wav`、`P16_source.wav`
- 标准化：`audio/standardized/VO_P01_AI.wav`、`VO_P03_AI.wav`、`VO_P16_AI.wav`
- 角色设定：`script/AI角色声音设定.md`
- 文本/Cue：`script/样音文本与Cue映射.md`、`script/voice_texts.json`
- 选型与授权：`report/AI配音工具选型与授权核验.md`
- 试音报告：`report/S1_AI角色短样音报告.md`
- 听感：`report/听感评估.md`（明确未执行）
- 参数：`config/voice_config.json`、`config/生成参数记录.md`
- 日志：`logs/环境与工具盘点.md`、`logs/S1执行日志.md`、`logs/generate.log`、`logs/standardize.log`、`logs/technical_check.json`、`logs/phonemes.jsonl`
- 工具：`tools/generate_ai_voice.py`、`verify_voice_texts.py`、`standardize_audio.py`、`check_audio.py`、`build_checksums.py`
- 哈希：`checksums/SHA256SUMS.txt`
- 任务报告：`tasks/reports/T131-WPB-S1-AI-VOICE-DESIGN.md`

---

## 四、未完成项 / 风险

1. **人工听感未执行**：Agent 无法对音频做主观试听；不能写“自然/清楚/通过”。
2. `zm_010` 是 82M 模型预置中文男声；可能有音色偏薄、句尾生硬、韵律不够专业的问题；模型卡对中文音色评级不高。
3. P03 的 0.84 语速是为落在 41:15 前；是否机械拖慢需听辨。
4. P16 04:45:13 后约 0.567 s 尾音；实际是否自然需听辨。
5. 未做真人 A/B；不能声称“接近真人”。
6. 未进入 S2；音乐、音效、混音均未开始。
7. 生成音频建议正式成片标注“AI 合成旁白”；最终商业发行合规由项目方按发行地区确认。

---

## 五、审核关注点

1. 三段是否保持同一角色音色；是否有明显合成器感。
2. P03 “三百米 / 一百四十米 / 三十多米”是否清楚分开。
3. P16 `N T S B` 是否逐字母、`U10` 是否读“U 十”、三层结论是否有自然停顿。
4. P01 “塌了”是否克制，不煽情。
5. 是否接受 Apache-2.0 本地模型路径与 AI 合成披露建议。
6. 只有 GPT 审核通过后，才创建 S2 全片 AI 配音任务。

---

## 六、下一步

1. GPT 试听三段标准化 WAV，按 `report/听感评估.md` 的检查项逐项给结论。
2. 若任一段不通过：优先调整该段 `speed` 或同 voicepack 重新生成；不要用时间拉伸/变调修，不要未审核换 voicepack。
3. 通过后再锁定 V1.3、创建 S2 全片 AI 配音任务；之后才是音乐/音效/混音。
4. 回填主提交 SHA 与回填提交 SHA 到本 STATUS 和任务报告。

---

## 七、历史 S1 真人试音（已转路线）

- 原任务：`T131-WPB-S1-VOICE-AUDITION`；准备包已完成，但因无麦克风采集端点、无可用 DAW，未产生真人 WAV，状态为 `WAITING_FOR_HUMAN_AUDIO`。
- 用户已确认改走原创 AI 合成角色路线；旧准备包保留在 `Phase4/07_WP-B_S1真人旁白试音/`，不删除、不改写。
- 旧真人任务报告：`tasks/reports/T131-WPB-S1-VOICE-AUDITION.md`。

---

## 八、目录规则

```text
仓库根/
  README.md
  tasks/                         # 仓库级任务管理，保持原位
    inbox/
    claimed/
    reports/
    reviews/
    STATUS.md
  T131：工程事故后，调查人员如何找到真正原因/   # T131 唯一工程根目录
    Phase2/
    Phase3/
    Phase4/
      07_WP-B_S1真人旁白试音/
      08_WP-B_S1_AI角色配音短样音/
    资产/
    README.MD
```

- 不在仓库根目录新增 T131 工程文件；
- S1 AI 所有工程交付归入 `Phase4/08_WP-B_S1_AI角色配音短样音/`；
- `tasks/` 保持仓库根原位。

---

## 九、协作机制

- 触发方式：手动 / 会话内触发；无后台常驻、无 Webhook、无定时轮询。
- 已打通：GitHub 读任务书 → 基线核对 → 执行 → 验证 → 证据/报告 → 推送 → 更新 STATUS。
- 本轮不得自行宣布验收通过；等待 GPT 审核。
