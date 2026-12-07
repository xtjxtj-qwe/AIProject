# R2 阻塞决定记录

- 任务：`T131-WPB-S1-R2-YUNJIAN-EMOTION`
- 时间：2026-12-08 00:57（UTC+8）
- 决定：`BLOCKED_NO_AZURE_RESOURCE_AND_QUOTA_UNCONFIRMED`
- 云端合成：**未执行**
- 服务请求数：**0**
- 生成的音频文件：**0**
- 费用：**0 元**

## 依据

1. `az`、`azd`、`func` 均未找到。
2. Python 环境中 `azure`、`azure.cognitiveservices.speech`、`azure.identity` 均不可导入。
3. `%USERPROFILE%\.azure`、`%USERPROFILE%\.config\azure`、`%APPDATA%\Microsoft\Azure`、`%LOCALAPPDATA%\Microsoft\Azure` 均不存在。
4. 当前进程没有 `AZURE*`、`SPEECH*`、`COGNITIVE*`、`TTS*`、`VOICE*`、`SUBSCRIPTION*`、`TENANT*`、`CLIENT*` 环境变量名。
5. Windows 凭据管理器没有 Azure/Speech/Cognitive/TTS/Voice 目标。
6. 因此无法确认：资源是否存在、region、SKU 是否 F0、F0 本月剩余字符、YunjianNeural 在该 region 是否可用。

## 为什么不能继续

任务书第 29、97 条要求：没有可用资源、免费额度不可确认、需要用户提供凭据时立即停止；不得开通付费资源、升级套餐、购买额度或产生费用。公开目录列出 `zh-CN-YunjianNeural` 与公开 F0 定价，只证明“服务产品存在”，不证明“当前账户有可用 F0 资源”。

## 已完成的替代工作

- 锁定 V1.3 三段原文与 Cue 窗口；
- 生成 9 个 SSML（3 Cue × A/B/C），本地 XML 与文本逐字校验 PASS；
- 字符估算 492 字符；
- 资源核验、费用核验、恢复条件、试听指引；
- 没有伪造任何音频、时长、哈希、HTTP 状态或听感结论。

## 恢复所需

用户在本机提供**已有 F0 Speech 资源**的 region 与 key（通过环境变量/安全凭据存储，不写入仓库），并确认 YunjianNeural 在该 region 可用；随后运行 `tools/azure_preflight.py` 预检，再进行 9 次短样音合成。
