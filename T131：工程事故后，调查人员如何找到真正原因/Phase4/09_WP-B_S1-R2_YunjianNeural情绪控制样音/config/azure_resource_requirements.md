# Azure Speech 资源与免费额度核验要求

> 任务：`T131-WPB-S1-R2-YUNJIAN-EMOTION`
> 结论：**当前本机没有可确认的 Azure Speech 资源、区域、F0 配额状态或凭据，云端合成已停止。**

## 1. 需要确认的资源事实

| 项目 | 当前状态 | 说明 |
|---|---|---|
| Azure 订阅 / 资源组 | 未确认 | 本机没有 Azure CLI、Azure 配置目录或可用凭据 |
| Speech 资源名称 | 未确认 | 不能仅凭公开语音目录推断账户已有资源 |
| 服务区域（region） | 未确认 | YunjianNeural 的区域可用性必须用该资源的 voices/list 或真实合成响应确认 |
| 计费层级 | 未确认 | 必须确认是 **F0 免费层**；不能假定 |
| F0 本月剩余字符 | 未确认 | 需在 Azure 门户/用量 API 查看；本机无法读取 |
| 密钥 / 端点 | 未发现 | 只允许从本机环境变量或安全凭据存储读取，不得写入仓库 |
| YunjianNeural 可用性 | 公开目录列出，账户/区域未确认 | 公开目录列出 ≠ 该资源区域已开通 |

## 2. 允许的凭据注入方式

只允许在当前机器上通过以下方式提供，不得把值发到聊天、任务书、Markdown 或 Git：

- 环境变量：`AZURE_SPEECH_KEY`、`AZURE_SPEECH_REGION`；
- 或等价的本机安全凭据存储；
- 不得提交 `.env`、`*.key`、`*.json` 中的 secret、连接字符串或 Token。

## 3. 公开定价与配额事实

- Azure Speech 定价页列出 Free (F0) Text to Speech Neural：**0.5 million characters free per month**。
- 超出后按量付费价格为 **$15 / 1M characters**（Neural / Neural HD Flash，实时与批量）；本任务**不得**进入付费。
- 本轮 9 个变体合计 **492 字符**：P01 33×3 + P03 38×3 + P16 93×3；即使再加 3 个 neutral 基线也只有 656 字符，理论上远低于 0.5M F0 月额度。但“理论额度”不等于“该账户可用额度”。

来源：
- <https://azure.microsoft.com/zh-cn/pricing/details/speech/>
- <https://learn.microsoft.com/zh-cn/azure/ai-services/speech-service/language-support>
- <https://learn.microsoft.com/zh-cn/azure/ai-services/speech-service/speech-synthesis-markup-voice>

## 4. 恢复执行的前置条件

1. 用户确认一个**已有**的 Azure Speech 资源，且计费层级为 F0（或明确书面批准的费用上限）。
2. 用户确认该资源 region 支持 `zh-CN-YunjianNeural`。
3. 通过本机环境变量/安全凭据存储注入 key 与 region，不写入仓库。
4. 先运行 `tools/azure_preflight.py`，确认凭据存在、9 个 SSML 本地有效；预检不发起合成。
5. 再以逐条请求方式测试 A/B/C；记录真实 HTTP/SDK 响应、错误、字符计数和耗时。
6. 若任一风格被拒绝：记录错误并回退到 neutral 或服务端接受的风格，不伪造成功。

## 5. 当前决策

`BLOCKED_NO_AZURE_RESOURCE_AND_QUOTA_UNCONFIRMED`

不创建资源、不升级套餐、不购买额度、不调用付费接口、不生成音频。
