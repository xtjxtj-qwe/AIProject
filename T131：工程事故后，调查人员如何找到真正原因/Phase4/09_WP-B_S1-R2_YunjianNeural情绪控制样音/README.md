# WP-B S1-R2：YunjianNeural 情绪控制短样音

> 任务编号：`T131-WPB-S1-R2-YUNJIAN-EMOTION`
> 状态：**BLOCKED_NO_AZURE_RESOURCE_AND_QUOTA_UNCONFIRMED**（阻塞报告，待 GPT 审核）
> 结论：**未生成任何音频；未向 Azure 发送请求；费用 0 元。**

## 这是什么

本目录是 P01、P03、P16 三段 YunjianNeural 短样音的**执行前准备包 + 阻塞报告**。当前机器没有可确认的 Azure Speech 资源、region、F0 配额或凭据，按任务书暂停条件停止，未开通付费、未购买额度。

已完成：

- 从 V1.3 锁定三段原文与 Cue 窗口；
- 9 个 SSML（3 Cue × A/B/C），本地 XML 与文本逐字校验 PASS；
- 字符估算：P01 33、P03 38、P16 93，9 个变体合计 492 字符；
- Azure 公开能力/定价核验、账户资源核验、费用与凭据边界；
- 恢复条件、版本对比与试听指引。

未完成：

- Azure 服务端 style 接受情况：**未测试**；
- P01/P03/P16 音频：**0 个**；
- 时长、采样率、峰值、LUFS、True Peak、削波：**未测**；
- 人工听感：**未执行**；
- S2 全片 44 Cue：**未启动**。

## 基线

| 项目 | 值 |
|---|---|
| 仓库 | `xtjxtj-qwe/AIProject` / `main` |
| 执行起点 HEAD | `37faea5950db640e247987295cf2afa0930eb737` |
| 任务书 | `tasks/inbox/T131_WP-B_S1-R2_YunjianNeural情绪控制短样音任务书.md` |
| 任务书 blob SHA | `a8515caf935eef393d489ae90c98fe463148629a` |
| V1.3 | `Phase4/06_WP-B_声音制作准备/script/正式版旁白稿_V1.3_建议稿.md` |
| 旧 Kokoro 工程 | `Phase4/08_WP-B_S1_AI角色配音短样音/`（保留，未覆盖） |

## 目录

```text
09_WP-B_S1-R2_YunjianNeural情绪控制样音/
  README.md
  audio/raw/                 # 0 个 WAV；见 README
  audio/standardized/        # 0 个 WAV；见 README
  ssml/                      # 9 个 A/B/C SSML
  config/
    voice_design.json
    ssml_variants.json
    azure_resource_requirements.md
  script/
    voice_texts.json
    发音与Cue锁定.md
  tools/
    prepare_texts.py
    build_ssml.py
    azure_preflight.py
    scan_environment.ps1
    build_checksums.py
  logs/
    environment.txt
    azure_preflight.txt
    ssml_validation.txt
    char_counts.json
    blocking_decision.md
  report/
    工具与费用核验.md
    短样音制作报告.md
    版本对比与试听指引.md
  checksums/SHA256SUMS.txt
```

## 复现校验

```powershell
$py = 'C:\Users\lms89\AppData\Local\Doubao\User Data\sandbox_runtime\bases\ca52cca8393ceb2a8741a52854fa7fa0\python\python.exe'
& $py tools\prepare_texts.py
& $py tools\build_ssml.py
& $py tools\azure_preflight.py   # 当前应退出 2：BLOCKED
& $py tools\build_checksums.py
& $py tools\build_checksums.py --verify
```

## 恢复执行

1. 用户确认已有 Azure Speech F0 资源及 region；确认该 region 支持 `zh-CN-YunjianNeural`。
2. 在本机通过环境变量/安全凭据存储注入 `AZURE_SPEECH_KEY`、`AZURE_SPEECH_REGION`；不要发到聊天或提交仓库。
3. 运行预检；先做 1 个 Cue 的 A/B/C 服务端风格探测，记录真实响应。
4. 再完成 9 个短样音；生成 48 kHz/24-bit/mono 工作文件，做技术检测与哈希。
5. 由用户/GPT 试听；未确认前不进入 S2。

## 重要边界

- 公开语音目录列出 `zh-CN-YunjianNeural`，不等于当前账户已有可用 F0 资源。
- 本地 XML 校验通过，不等于 Azure 接受 `documentary-narration` / `serious` / `narration-relaxed`。
- 没有音频，不能写“听感通过”。
- 不覆盖、不删除 `Phase4/08` Kokoro 旧样音。
- 不修改 V1.3、288 秒静音视频、P01–P16 视觉源码、Phase 2/Phase 3/资产。
- 不进入 S2，不录旁白，不做音乐/音效/混音。
