---
name: ai-animation-skills-library
description: "本地 AI 动画 / 运动设计 / 代码化视频 / 设计工具链 Skills 知识库。当用户询问做动画视频或设计界面该用哪个 skill、对比 OpenMotion、OpenMontage、Lemo-Opuscar、Animate、video-shotcraft、ffmpeg-skill、anything2explainer、chengfeng-videocut、herk-edit-kit、Vibe Knowledge Film、MG Styles 15、HyperFrames、Remotion Skills、Motion Design Skill、Manim Skill、Three.js Skills、threejs.cc、ElevenLabs、Captions、Blender MCP、Lottie、rembg、Real-ESRGAN、EffectCraft、Meng To Skills、unslop、ComfyUI、Impeccable、Taste Skill、Hallmark、ai-video-generation、ai-avatar-video、hyperframes-cli、media-use、hyperframes-registry、hyperframes-animation、video-use、onetake、gbro-collage-broll、motionmaxxing、motion-graphics、motion-video-kit、SeeCut、seedance-camera、seedance-motion、seedance-sequence、seedance-continuation、film-director-ai、2d-character-rig-animation，或需要配音、字幕对齐、本地剪辑、生产线搭建、3D 场景、抠图超分、特效合成、B-roll 生成、动效校正、商业广告接单、网感口播精剪、AI 视频生成、数字人口播、AI 运镜/动作/多镜序列/续写、分镜导演、2D 角色绑定、界面去 AI 味、按「定位/核心优势/适合场景/使用提醒/结论」快速选型时使用。本库只保存分析与选型知识，不自动安装任何外部 skill。"
agent_created: true
---

# AI 动画 Skills 技能库

> **主目录（2026-12-08 起）**：`G:\mywork\AI\Motion\tools\ai-animation-skills-library\`。所有新增 / 更新技能直接在此目录操作。WorkBuddy 调用路径 `~/.workbuddy/skills/ai-animation-skills-library` 是指向主目录的 junction，写入自动同步，不要再往旧路径单独复制文件。

维护者自建的知识库。收录 44 个条目：10 个热门动画技能 + ElevenLabs（配音）+ Captions（字幕专题）+ 6 个生产/剪辑工程技能 + 11 个「场景/特效/工作流/输出」工具链技能 + 2 个 AI 视频生成技能 + 7 个按点评图片补录的剪辑 / B-roll / 动效校正 / 商业广告技能（第 32–38 条）+ 6 个本机已装的 Seedance 运镜/动作/序列/续写与分镜导演、2D 绑定技能（第 39–44 条）。**每个条目均附统一五字段速览：定位、核心优势、适合场景、使用提醒、结论。**含核实分析、分类矩阵与选型路线。**只做分析与调用索引，不安装、不改动被分析的技能。**

资料核实时间：2026-12-05，最后一次补录 2026-12-07。来源均为各仓库官方文档、GitHub API 与项目官网。原始链接见 `references/catalog.md` 每项末尾。补录条目标注日期。

2026-12-07 补充四：新增第 39–44 条（本机已装）：seedance-camera / seedance-motion / seedance-sequence / seedance-continuation（四者内嵌在 `seedance-20/skills/` 下，非顶层独立 skill）、film-director-ai、2d-character-rig-animation。全部按统一五字段建档。
2026-12-07 补充一：第 10 条 Three.js Skills 增加外部案例/源码补充层 `threejs.cc`（1,278 个 Demo/游戏/开源案例）。它是案例目录站，不是 skill、不是教程站，按「案例 → 源码 → r186 校准 → 渲染出片」链路配合本库使用。
2026-12-07 补充三：按 5 张技能点评图片整理 10 项。新增第 32–38 条（video-use / onetake / gbro-collage-broll / motionmaxxing / motion-graphics / motion-video-kit / SeeCut）；video-shotcraft（第 14 条）、remotion-dev/skills（第 7 条）、animate（第 3 条）已收录，只补图片数据不新建。同时为全部 38 个条目补齐「定位 / 核心优势 / 适合场景 / 使用提醒 / 结论」五字段速览。

2026-12-07 补充二：按 skills.sh 累计安装榜图片整理 8 项。其中 5 项同属 HyperFrames 官方技能家族（`hyperframes` / `hyperframes-cli` / `media-use` / `hyperframes-registry` / `hyperframes-animation`），在第 6 条下设专题详述，不另建条目；`remotion-best-practices` 已在第 7 条且本机已装；新增第 30 条 `ai-video-generation` 与第 31 条 `ai-avatar-video`（inference.sh `belt` CLI 云端模型路由）。

重复项处理：HyperFrames（第 6 条）、Remotion / Remotion Skills（第 7 条）、Three.js（第 10 条 Three.js Skills）、FFmpeg（第 15 条 ffmpeg-skill）已收录，第三批按重复跳过，不另建档；Captions 对应 `remotion-captions`，已作为独立专题条目详述。Lottie 与第 8 条 Motion Design Skill 互补（播放器/格式 vs 设计方法论），单独建档。

## 何时使用

- 用户要「做一条 XX 动画」，需要先判断该用哪套 skill。
- 用户要求对比 / 分类 / 评价这些 skill。
- 用户想知道某个 skill 的依赖、产出物、局限或许可风险。
- 用户想组合多个 skill 搭一条生产流水线。
- 用户要 AI 配音（音色 / 语速 / 停顿）或字幕自动对齐、关键词高亮。
- 用户要搭视频生产线、做电影感产品片、本地保密剪辑、中文口播剪辑或竖屏短视频批量生产。
- 用户要连接 Blender 3D 场景、Lottie 矢量动效、抠图（rembg）、图像放大修复（Real-ESRGAN）或特效合成（EffectCraft）。
- 用户要用 ComfyUI 连接生成节点、给界面去 AI 味（unslop / Impeccable / Hallmark）、确认美术方向（Taste Skill）或复用设计方法（Meng To Skills）。
- 用户想找 Three.js 案例 / 效果参考 / 可学习源码，或问 threejs.cc 上某个 Demo 怎么实现。
- 用户按安装排行榜或点评图片来问某个 skill（如 hyperframes-cli、media-use、video-use、onetake、motionmaxxing、SeeCut），或要 AI 生成视频 / 数字人口播。
- 用户要剪辑长素材去停顿、做一镜到底产品片、生成纸拼贴 B-roll、给动效去 AI 味、给商单做发布广告或把口播精剪出「网感」。
- 用户要按「定位 / 核心优势 / 适合场景 / 使用提醒 / 结论」五字段快速比较任意技能。

## 如何使用本库

1. 读 `references/decision-guide.md`：分类框架、快速选型、组合配方、原描述纠错、本机已装状态。
2. 读 `references/catalog.md`：单个 skill 的深度分析（五字段速览 + 机制 / 产出 / 依赖 / 优劣 / 命令 / 许可）。每条末尾的「五字段速览」可直接引用给用户。
3. 若用户给出具体任务，先按决策指南给出 1 个主选 + 1 个备选，再引用目录中的关键事实说明理由。
4. 只在用户明确要求时才给出安装命令；本库默认不安装任何东西。

不要凭印象回答这些 skill 的能力。参数、风格数量、依赖版本、许可证都以 references 中的核实结果为准。

## 44 个条目总索引

| # | Skill | 仓库 | 核心类别 | 一句话定位 | 本机状态 |
|---:|---|---|---|---|---|
| 1 | OpenMotion | `nexu-io/openmotion` | 全栈复刻 / Studio | 参考视频复刻成可编辑 HTML 工程，再导出 MP4 | 已装 7 个 openmotion-* 子技能 |
| 2 | Lemo-Opuscar | `lemomo-ai/lemo-opuscar` | 风格库 / 代码导演 | 99 种电影风格，一句话让 agent 写码出完整短片 | 未安装 |
| 3 | Animate | `cth9191/animate` | 代码动画 / 质量流程 | 7 种内置画风 + 参考图克隆风格，带审批式分镜流程 | 未安装 |
| 4 | Vibe Knowledge Film | `HeyChengC/vibe-knowledge-film` | 科普短片 / 垂直应用 | 文案 → 夜曲/寓言两种画风的抖音式知识短片 | 未安装 |
| 5 | MG Styles 15 | `Vincentwei1021/mg-styles-15` | 风格模板 / 源码资产 | 15 套商业 MG 风格的提示词 + 全源码 + 代码合成配乐 | 未安装 |
| 6 | HyperFrames（含 5 个官方子技能专题） | `heygen-com/hyperframes` | 渲染引擎 / 编辑器 | HTML 写视频，确定性渲染；含 cli / 主入口 / media-use / registry / animation 专题 | 未安装 |
| 7 | Remotion Skills | `remotion-dev/skills` | 框架最佳实践 | 14 个 Remotion 项目技能，覆盖 React 视频全流程（含字幕，见第 12 条）；`remotion-best-practices` 累计约 100 万安装 | 已装 4 个 remotion-* 子技能 |
| 8 | Motion Design Skill | `LottieFiles/motion-design-skill` | 设计原则 / 通用 | 教 agent 节奏、缓动、编排手感，与实现框架无关 | 未安装 |
| 9 | Manim Skill | `vumichien/manim-skill` | 学科动画 / 多角色流水线 | 论文/数学题 → 四角色 agent → Manim 推导动画 | 未安装 |
| 10 | Three.js Skills | `CloudAI-X/threejs-skills` + 案例层 `threejs.cc` | 领域 API 知识 | 13 个 r186 编码技能；附 1,278 个案例/源码的灵感库入口（见 catalog.md） | 未安装 |
| 11 | ElevenLabs Skills | `elevenlabs/skills` | 配音 / 音频层 | 12 个官方 skill；TTS 配音、音色、语速、停顿、音乐、音效、配音翻译 | 未安装（需 API key） |
| 12 | Captions 字幕专题 | `remotion-dev/skills` → `remotion-captions` | 字幕 / 对齐层 | Whisper WebGPU 本地转写、时间轴对齐、Caption JSON、逐词高亮显示 | 随 Remotion Skills 收录，不重复安装 |
| 13 | OpenMontage | `OpenMontageInc/OpenMontage` | 生产系统 / 流水线 | 12 条流水线 + 100+ 工具 + 700+ 知识文件，脚本到成片全包 | 未安装（AGPLv3） |
| 14 | video-shotcraft | `Vincentwei1021/video-shotcraft` | 镜头库 / 产品片 | 124 张镜头配方卡 + 150 动效预览，Remotion 电影感产品片 | 未安装 |
| 15 | ffmpeg-skill | `kajisho5/ffmpeg-skill` | 本地剪辑工具集 | 41 个 FFmpeg 工具 + MCP server，全本地无云端无 key | 未安装 |
| 16 | anything2explainer | `Vincentwei1021/anything2explainer` | 科普解说 / 垂直出片 | 主题 → 调研/脚本/TTS/分镜/并行构建/QC 的讲解片 | 未安装（Noncommercial） |
| 17 | chengfeng-videocut | `Agentchengfeng/chengfeng-videocut-skills` | 中文口播剪辑台 | Codex Plugin + Studio + Runtime，说话剪辑、断句字幕、导出 | 未安装 |
| 18 | herk-edit-kit | `nateherkai/herk-edit-kit` | 短视频剪辑工具包 | 15 skills + 406 动效卡 + HyperFrames 模板，Reels/Shorts 专用 | 未安装 |
| 19 | Blender MCP | `ahujasid/mcp-for-blender` | 3D 场景连接 | MCP 把 Blender 接到 LLM，自然语言建模/场景/灯光 | 未安装 |
| 20 | Lottie 矢量动效 | `airbnb/lottie-web` + `LottieFiles/dotlottie-web` | 动效格式 / 播放 | AE 导出的矢量动效 JSON，Web/iOS/Android/RN 播放 | 未安装（前端依赖） |
| 21 | rembg | `danielgatis/rembg` | 抠图 / 素材准备 | 本地 DL 抠图，主体与背景分离，CLI/库/HTTP/Docker | 未安装 |
| 22 | Real-ESRGAN | `xinntao/Real-ESRGAN` | 超分 / 修复 | 图像与视频 4 倍放大、去模糊与压缩伪影，含动漫模型 | 未安装 |
| 23 | EffectCraft | `storytold/effectcraft` | 特效合成 | 纯 Rust 开源 AE 类合成器，308 特效 + MCP + Lottie 互转 | 未安装（alpha） |
| 24 | Meng To Skills | `MengTo/Skills` | 设计方法 / 提示词库 | 视频转超提示词、整页捕获、14 种 SVG 插画、8 个电影技能 | 未安装 |
| 25 | unslop | `heydamir/unslop` | 界面重设计 | 先诊断 AI 味再逐屏修，先确认方向再编辑 | 未安装（CC-BY-4.0） |
| 26 | ComfyUI | `Comfy-Org/ComfyUI` | 生成节点编排 | 节点图编排图像/视频/3D/音频生成，有官方 MCP/CLI | 未安装（GPL-3.0） |
| 27 | Impeccable | `pbakaus/impeccable` | 界面审查 / 细节 | 24 个风格命令 + critique/audit + 62 条 slop 规则 | 未安装 |
| 28 | Taste Skill | `Leonxlnx/taste-skill` | 美术方向 / 官网生产 | 发牌配色字体布局，浏览器多宽度门禁验收 | 未安装 |
| 29 | Hallmark | `Nutlope/hallmark` | 界面风格打磨 | 50 套材料主题 + 分层门禁 + redesign/audit | 未安装 |
| 30 | AI Video Generation | `101-skills/superpowers` → `tools/video/ai-video-generation` | AI 素材生成 / 模型路由 | belt CLI 一个入口调 40+ 托管视频模型（Veo、Seedance、Kling 等） | 未安装（需 belt + 账号） |
| 31 | AI Avatar Video | `101-skills/superpowers` → `tools/video/ai-avatar-video` | 数字人口播 | 图片 + 文本/音频 → lipsync 视频，P-Video-Avatar 等模型 | 未安装（需 belt + 账号） |
| 32 | video-use | `browser-use/video-use` | 真素材剪辑 | 词级转写 + 画面摘要驱动的长素材剪辑，自评最多 3 轮出成片 | 未安装（需 ElevenLabs Key） |
| 33 | onetake | `feitangyuan/onetake` | 一镜到底 | 每拍从上一拍长出来，连续性由 oracle 逐边界测量 | 未安装（PolyForm 非商用） |
| 34 | gbro-collage-broll | `pyang5166/gbro-collage-broll` | B-roll 生成 | 三闸门审批 + Gemini 首尾帧，5 秒半调纸拼贴动画 | 未安装（按秒计费） |
| 35 | motionmaxxing | `Tejashmakwana/motionmaxxing` | 动效校正 | 53 个专业动效逐帧量化 + G0–G5 门禁，给 AI 味动效纠偏 | 未安装（早期版本） |
| 36 | motion-graphics | `Barty-Bart/motion-graphics` | 动效 B-roll 包 | 6 个 skill 一组：转写配镜头 / 抠像 / 三种 explainer / 音效 | 未安装（根目录许可待核） |
| 37 | motion-video-kit | `echris6/motion-video-kit` | 商业广告套件 | 28 支发布片经验 + 独立评审 Gauntlet + 修改台账 | 未安装（不自带渲染） |
| 38 | SeeCut | `YeJe-cpu/SeeCut` | 口播精剪 | Gemini 直接看片 + 两两对比自迭代 3 版，出网感竖屏短片 | 未安装（仅 macOS 实测） |
| 39 | seedance-camera | `seedance-20/skills/seedance-camera` | Seedance 运镜 | 景别/角度/推拉跟拍环绕升降/速度/主体关系/终点六要素镜头契约 | **已装（父技能内嵌）** |
| 40 | seedance-motion | `seedance-20/skills/seedance-motion` | Seedance 动作 | 角色与物体运动、物理因果、时序分段、参考动作映射 | **已装（父技能内嵌）** |
| 41 | seedance-sequence | `seedance-20/skills/seedance-sequence` | 多镜序列 | 全局规划 + 局部编译，场景重锚与链式深度上限 | **已装（父技能内嵌）** |
| 42 | seedance-continuation | `seedance-20/skills/seedance-continuation` | 续镜 | 从已接受末帧承接机位/运动相位，拒绝凭空续写 | **已装（父技能内嵌）** |
| 43 | film-director-ai | 本机 `film-director-ai` | 分镜导演 | 7 输出模式 + 5 交付模块 + 14 项自检 + 生成诊断闭环 | **已装（顶层 skill）** |
| 44 | 2d-character-rig-animation | 本机 `2d-character-rig-animation` | 2D 绑定 | 层级/枢轴/约束/FK-IK/姿态与 viseme 库/确定性交接/QA | **已装（顶层 skill）** |

> 上表「一句话定位」是速览；完整五字段见 `references/catalog.md` 每个条目末尾的「五字段速览」小节。

## 九类分组（速查）

- **A 直接出片型**：Lemo-Opuscar、Animate、Vibe Knowledge Film、OpenMotion、Manim Skill、AI Video Generation（云端模型片段）、AI Avatar Video（数字人片段）
- **B 资产 / 风格参考型**：MG Styles 15、Motion Design Skill
- **C 引擎 / 框架型**：HyperFrames（含官方 5 子技能：主入口、cli、media-use、registry、animation）、Remotion Skills、OpenMotion（兼具）
- **D 领域知识型**：Three.js Skills（外挂 `threejs.cc` 案例/源码层）、Motion Design Skill（兼具）
- **E 音频 / 字幕层**：ElevenLabs Skills（配音）、Captions 字幕专题（对齐与高亮）
- **F 生产 / 剪辑工程型**：OpenMontage（全流程生产系统）、video-shotcraft（镜头库）、ffmpeg-skill（本地后期）、anything2explainer（解说流水线）、chengfeng-videocut（中文口播剪辑台）、herk-edit-kit（短视频剪辑包）
- **G 场景 / 特效 / 工作流 / 输出型**（用户第三批工具链）：
  - 场景层：Blender MCP（真实 3D 场景）、HyperFrames / Remotion（引擎，见 C 类）、Three.js Skills（见 D 类）
  - 特效层：Lottie（矢量动效播放）、rembg（抠图）、Real-ESRGAN（超分修复）、EffectCraft（特效合成）
  - 工作流层：Meng To Skills（设计方法沉淀）、unslop（界面重设计）、ComfyUI（生成节点编排）、Remotion Skills（见 C 类）
  - 输出层：Impeccable（审查细节）、Taste Skill（美术方向）、Hallmark（风格打磨）、ffmpeg-skill / FFmpeg（编码导出，见 F 类）
- **H 素材精剪 / 动效校正型**（2026-12-07 图片补录）：video-use（长素材剪辑）、onetake（一镜到底）、gbro-collage-broll + motion-graphics（B-roll）、motionmaxxing（动效纠偏）、motion-video-kit（商业广告）、SeeCut（网感口播精剪）

- **I 导演 / 镜头 / 绑定型**（2026-12-07 补录，本机已装）：film-director-ai（故事到分镜与诊断）、seedance-sequence（序列状态）、seedance-continuation（续接）、seedance-camera（单镜运镜）、seedance-motion（单镜动作）、2d-character-rig-animation（2D 角色绑定，非摄像机）。

> 注意：G 类里的 Impeccable / Taste Skill / Hallmark / unslop 高度同类，**一次只选一个**，不要叠加。H 类的两个 B-roll 技能（gbro-collage-broll 偏风格化、motion-graphics 偏成片级组包）按片型二选一。

## 维护规则

- **存放位置**：唯一主目录是 `G:\mywork\AI\Motion\tools\ai-animation-skills-library\`。用户说「以后新增的技能整理到 tools 目录」时，一律写入此处，不要新建第二份库。`~/.workbuddy/skills/ai-animation-skills-library` 只是 junction，供 WorkBuddy 发现技能。
- 新增 / 更新技能时：同步修改本文件的总索引，以及 `references/catalog.md` 和 `references/decision-guide.md` 的对应段落。
- **每个条目必须写「五字段速览」**：定位、核心优势、适合场景、使用提醒、结论。结论用一句话给可执行建议，使用提醒必须包含依赖、许可或计费中的关键风险。
- 每条结论保留仓库链接与核实日期，避免把二手推荐当成事实。
- 用户原始描述与核实结果不一致时，写入决策指南的「原描述纠错」小节，不要默默改掉。
- 本机已装技能也按同一标准建档：以 `SKILL.md` 源文件为准，标注版本号、更新日期与是否已装；父技能内嵌子技能写明「非顶层独立 skill」。
- 外部案例站 / 灵感库（如 `threejs.cc`）不新建条目，挂到对应 skill 的档案下作为「案例与源码补充层」，并写明它不是官方教程、源码许可需逐仓核对。
