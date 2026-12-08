# ASSET-01 技能筛选与工具调研

> 任务：`tasks/ANIM-COUNTDOWN-ASSET-01_统一角色与声音资产制作.md` 第 1、2 条。
> 目的：记录本轮“优先从 GitHub 读取技能库”的筛选过程，以及本机免费/本地 TTS 与音频工具的实测结果。
> 结论先行：**采用 Windows SAPI 5 + Python 标准库合成 + FFmpeg 测量**；没有安装新 skill、没有引入付费 API、没有使用视频生成模型。

## 1. GitHub 技能库读取记录

读取对象（只读）：

- 仓库：`xtjxtj-qwe/AIProject`
- 路径：`Tool/ai-animation-skills-library/`
- 基线：`40ba870`（ASSET-01 任务书提交）
- 已读：
  - `Tool/ai-animation-skills-library/SKILL.md`
  - `Tool/ai-animation-skills-library/references/decision-guide.md`
  - `Tool/ai-animation-skills-library/references/catalog.md` 的相关条目（#5、#7、#8、#11、#15、#44）

该库本身只做分析与选型，不安装外部 skill；本轮遵守这一点。

## 2. 适用技能筛选

| 技能 | 技能库条目 | 为什么相关 | 本轮决策 |
|---|---|---|---|
| Remotion Skills（`remotion-dev/skills`） | #7 | 工程本身就是 Remotion；音频接入、静帧/视频渲染、测试都受其工程约束 | **采用其工程约束**，不安装新子技能：`staticFile` + `<Audio>`、帧为唯一时间基准、渲染后用 ffprobe 复核 |
| Motion Design Skill | #8 | 节奏、缓动、编排原则；本轮角色动作/声音切点已有锁定表 | **只引用原则**，不安装、不改帧表 |
| 2d-character-rig-animation | #44 | 角色分层、枢轴、姿态库、确定性交接 | **只引用契约**：`root/chest/neck/head` 语义、冻结姿态差异化；本轮是 3D 几何占位，不做 2D 绑定 |
| ffmpeg-skill | #15 | 本地剪辑/响度/ASR 工具集 | **未安装**：工程已有 FFmpeg 9.1，直接用 ffmpeg/ffprobe 更轻 |
| ElevenLabs Skills | #11 | 高质量 TTS / 音效 | **不采用**：需 API key、按字符计费，违反“不引入未经批准付费 API” |
| MG Styles 15 | #5 | 代码合成配乐/音效的参考 | **只读参考**：不复制其采样；本轮 BGM/AMB/SFX 全部自写代码合成 |
| OpenMotion / HyperFrames / AI Video Generation | #1 / #6 / #30 | 端到端出片或云端视频模型 | **不采用**：本轮只做 Remotion 基准，不需要第二套引擎；视频生成模型明确禁用 |

### 2.1 为什么没有安装技能

- 本机已有 Remotion 工程与依赖，缺的是音频资产与角色接口，不是“再装一个出片引擎”。
- 技能库明确提示：Remotion Skills 必须先有工程；Motion Design Skill 不产出完整视频；2D 绑定不负责 3D/配音/合成。
- 安装外部 skill 会引入新的许可、网络与版本风险，与“本轮只做基础资产、可复现”的目标不一致。

## 3. 本机工具实测

| 工具 | 状态 | 用途 | 新依赖 |
|---|---|---|---|
| FFmpeg 9.1 full build / ffprobe | 可用 | PCM 封装、响度/真峰值、波形图、MP3 预览、MP4 复核 | 否 |
| Python 3.13.16 + 标准库 | 可用 | BGM/AMB/SFX/stems/master 合成与测量 | 否 |
| Windows SAPI 5（`System.Speech`） | 可用 | 两句中文 VO 的离线合成 | 否（系统自带） |
| Node v22.23.2 / npm 10.9.8 | 可用 | Remotion 渲染、测试 | 否 |
| numpy / scipy / sox | **未安装** | 未使用 | 否 |
| edge-tts / piper / espeak-ng | **未安装** | 未使用 | 否 |
| ElevenLabs / 其他云端 TTS | 未使用 | 需 API key / 付费 | 否 |
| Seedance / 任何视频生成模型 | 未使用 | 全项目禁用 | 否 |

### 3.1 可用中文音色

| 音色 | 语言/性别 | 用途 | 结论 |
|---|---|---|---|
| `Microsoft Kangkang` | zh-CN / 男 | VO-01 主角 | **采用**，Rate=−2 |
| `Microsoft Huihui` | zh-CN / 女 | VO-02 神秘声音 | **采用**，Rate=−3 |
| `Microsoft Yaoyao` | zh-CN / 女 | VO-02 备选 | 否决：ASR 误识别为「闻到你了」 |
| `Microsoft Zira` | en-US / 女 | 未使用 | 语言不符 |
| `MS-2052-80-DESK` | zh-CN ASR | 自动复核 | 只作辅助，不作听感依据 |

## 4. 结论与限制

- **采用**：SAPI 5 本地 TTS + Python 标准库代码合成 + FFmpeg 测量/封装。零网络、零 API Key、零付费。
- **未采用**：ElevenLabs、任何云端 TTS、任何视频生成模型、任何许可不明的采样库。
- **限制**：SAPI 是规则合成，音色偏机械；本轮只做 ASR/时长/响度/波形检查，没有做人耳主观试听。候选音色已保留，供审核者试听后决定是否替换。
- **可复现**：`scripts/generate-voice.ps1`、`scripts/generate-audio.py`、`reports/audio/measurements.json` 均在工程内；不需要安装额外依赖。
