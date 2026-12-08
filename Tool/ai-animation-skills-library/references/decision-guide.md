# 分类、选型与组合决策指南

核实日期：2026-12-05，最后一次补录 2026-12-07。配合 `catalog.md` 使用。第 39–44 条来自本机已装技能的 SKILL.md 源文件，均已安装。

2026-12-07 补充一：为第 10 条 Three.js Skills 挂接外部案例/源码站 `threejs.cc`（1,278 个 Demo / 游戏 / 开源案例）。不新增条目，作为「案例灵感 → 源码 → r186 校准 → 渲染出片」链路的入口。
2026-12-07 补充二：按 skills.sh 累计安装榜图片整理 8 项。5 项 HyperFrames 官方子技能归入第 6 条专题；`remotion-best-practices` 见第 7 条（已装）；新增第 30 条 AI Video Generation 与第 31 条 AI Avatar Video。

2026-12-07 补充三：按 5 张技能点评图片整理 10 项。新增第 32–38 条（video-use / onetake / gbro-collage-broll / motionmaxxing / motion-graphics / motion-video-kit / SeeCut）；video-shotcraft（#14）、remotion-dev/skills（#7）、animate（#3）重复只补数据。图片采用统一描述格式：**定位 / 核心优势 / 适合场景 / 使用提醒 / 结论**，本库已为全部 38 个条目补齐该五字段速览（见 `catalog.md` 每条末尾）。

2026-12-07 补充四：新增第 39–44 条（本机已装）：seedance-camera / seedance-motion / seedance-sequence / seedance-continuation（四者内嵌于 `seedance-20/skills/`）、film-director-ai、2d-character-rig-animation；按统一五字段建档，并新增「导演 / 镜头 / 绑定层」分类。

补录历史：HyperFrames、Remotion 与原有条目重复，跳过新建；ElevenLabs、Captions 为第 11、12 条；2026-12-06 新增 OpenMontage、video-shotcraft、ffmpeg-skill、anything2explainer、chengfeng-videocut、herk-edit-kit 为第 13–18 条；同日再按「场景/特效/工作流/输出」工具链新增 Blender MCP、Lottie、rembg、Real-ESRGAN、EffectCraft、Meng To Skills、unslop、ComfyUI、Impeccable、Taste Skill、Hallmark 为第 19–29 条，HyperFrames / Remotion / Remotion Skills / Three.js / FFmpeg 判为重复跳过。

---

## 一、四套分类框架

### 框架 A：按生产范式（最重要）

| 范式 | 技能 | 本质 | 用户给什么 |
|---|---|---|---|
| 参考复刻 | OpenMotion | 逆向拆片 → HTML 重建 → 导出 | 参考视频 + 品牌素材 |
| 风格库导演 | Lemo-Opuscar、Animate | 选风格 → 写码逐帧画 → 配乐旁白 | 主题/文案 + 风格 |
| 垂直模板 | Vibe Knowledge Film、MG Styles 15 | 固定画风/固定格式套用 | 文案 或 提示词 |
| 引擎框架 | HyperFrames（含 5 个官方子技能：主入口 / cli / media-use / registry / animation）、Remotion Skills | 提供确定性渲染/项目规范 | 需求描述 + 代码 |
| AI 云端素材 | AI Video Generation（40+ 模型路由）、AI Avatar Video（数字人口播） | belt CLI 调托管模型出视频片段 | 提示词 / 肖像 + 文案，联网 + 账号 |
| 方法原则 | Motion Design Skill | 只管节奏/缓动/编排质量 | 现有动画代码 |
| 领域知识 | Three.js Skills、Manim Skill | 版本正确的 API / 学科推导规范 | 3D / 数学需求 |
| 配音音频 | ElevenLabs Skills | 文字 → 语音/音乐/音效/翻译配音 | 文案 + 声音要求 |
| 字幕对齐 | Captions（remotion-captions） | 转写 → 时间戳 → 显示/高亮 | 音视频源文件 |
| 全链生产系统 | OpenMontage | 研究/脚本/素材/剪辑/质检的流水线与审批门 | 一句话需求 + 审批 |
| 本地后期 | ffmpeg-skill、chengfeng-videocut | FFmpeg 工具链 / 逐字稿审片剪辑台 | 已有视频素材 |
| 垂直剪辑包 | video-shotcraft、herk-edit-kit、anything2explainer | 镜头库 / 短视频预设 / 解说流水线 | 产品或原始素材、主题 |
| 导演 / 镜头 / 绑定层 | film-director-ai、seedance-sequence、seedance-continuation、seedance-camera、seedance-motion、2d-character-rig-animation | 分镜方案 / 跨镜状态 / 续接 / 单镜运镜与动作契约 / 2D 绑定规范 | 故事或已接受素材、角色设计稿 |
| 3D 场景连接 | Blender MCP | LLM 通过 MCP 驱动 Blender 建模与场景 | 自然语言 + Blender |
| 特效素材处理 | Lottie、rembg、Real-ESRGAN | 矢量动效 / 抠图 / 超分修复 | 图片、AE 导出、低清素材 |
| 特效合成 | EffectCraft | 开源 AE 类合成器，308 特效 + MCP | 图层、关键帧、JSON 规格 |
| 设计方法沉淀 | Meng To Skills | 把参考视频/页面变成可复用 prompt 与设计流程 | 录屏、截图、参考页 |
| 生成节点编排 | ComfyUI | 节点图连接图像/视频/3D/音频生成模型 | 模型与工作流 JSON |
| 界面打磨 / 去 AI 味 | unslop、Impeccable、Taste Skill、Hallmark | 重设计、审查、定美术方向、风格主题 | 现有页面或建站需求 |
| 真素材精剪 | video-use、SeeCut | 转写与画面摘要驱动剪辑 / AI 看片自迭代 | 原始素材文件夹 |
| 一镜到底 | onetake | 每拍承接上一拍，连续性量化验收 | 产品 brief + 截图 |
| B-roll 生成 | gbro-collage-broll、motion-graphics | 风格化纸拼贴 / 按转写配成片级镜头组 | 一句文稿 或 视频 + 转写 |
| 动效校正 | motionmaxxing | 逐帧量化规则 + 门禁自检去 AI 味 | 已有动效片或网站 |
| 商业广告接单 | motion-video-kit | 评审循环 + 质量门槛 + 价格锚点 | 客户 brief，配外部渲染器 |

### 框架 A2：按视频工具链分层（用户第三批分类）

| 层 | 技能 | 作用 |
|---|---|---|
| 场景 | HyperFrames（#6）、Remotion（#7）、Blender MCP（#19）、Three.js Skills（#10，含 `threejs.cc` 案例层） | 生成或承载场景：网页渲染引擎 / React 编排 / 真实 3D / 3D 代码知识与案例源码 |
| 特效 | Lottie（#20）、rembg（#21）、Real-ESRGAN（#22）、EffectCraft（#23） | 矢量动效、抠图、超分修复、合成特效 |
| 工作流 | Meng To Skills（#24）、unslop（#25）、ComfyUI（#26）、Remotion Skills（#7） | 设计方法、界面重设计、生成节点编排、成片步骤 |
| 输出 | Impeccable（#27）、Taste Skill（#28）、Hallmark（#29）、FFmpeg / ffmpeg-skill（#15） | 界面细节审查、美术方向、风格打磨、编码导出 MP4 |

> 表中 HyperFrames / Remotion / Remotion Skills / Three.js / FFmpeg 是用户点名的重复项，均已归入前面条目，不另建档。

### 框架 B：按产出物

| 产出物 | 技能 |
|---|---|
| 成片 MP4（端到端） | OpenMotion、Lemo-Opuscar、Animate、Vibe Knowledge Film、Manim Skill |
| AI 视频片段（云端） | AI Video Generation、AI Avatar Video |
| 可编辑工程 / 源码 | OpenMotion、Animate、HyperFrames、Remotion Skills |
| 提示词 / 风格资产 | MG Styles 15、Lemo-Opuscar |
| 规范 / 知识 / 检查清单 | Motion Design Skill、Three.js Skills、Remotion Skills、Meng To Skills |
| 3D 场景资产 | Blender MCP |
| 图片资产（抠图 / 超分） | rembg、Real-ESRGAN |
| 矢量动效文件 | Lottie |
| 特效合成工程 | EffectCraft |
| 生成工作流 JSON | ComfyUI |
| 精剪成片（真素材） | video-use、SeeCut、chengfeng-videocut |
| 风格化 B-roll / 一镜到底 | gbro-collage-broll、motion-graphics、onetake |
| 网页界面 / 设计系统 | unslop、Impeccable、Taste Skill、Hallmark |

### 框架 C：按门槛与耗时（低 → 高）

1. **低**：Motion Design Skill、Three.js Skills（只读文档类，无渲染链路）；Captions 需 GPU 但无额外账号
2. **中低**：MG Styles 15（复制提示词）、Vibe Knowledge Film（Python + Chrome + ffmpeg）
3. **中**：Animate（Node 18 + Playwright + ffmpeg）、Remotion Skills（需 React 工程）
4. **中高**：HyperFrames（Node 22.19 + Chrome + ffmpeg）、Lemo-Opuscar（Node 20 + ffmpeg 7 + Python 3.11，单片 30–60 分钟）
5. **高**：OpenMotion（Node 26.11.1 + MCP/OAuth + 多模态 key）、Manim Skill（Windows 优先 + venv + LaTeX + pycairo）
6. **本机已装、无额外 CLI**：film-director-ai、2d-character-rig-animation、seedance-camera / motion / sequence / continuation（后四者随 `seedance-20` 内嵌，需通过父技能相对链接加载）。
6. **按量计费**：AI Video Generation、AI Avatar Video（belt CLI + inference.sh 账号登录，云端按秒/次计费；P-Video-Avatar 约 $0.025/秒）。无本地 GPU 门槛，但有网络、账号与肖像授权风险。
7. **按量计费**：ElevenLabs Skills（需 API key，按字符消耗计费，网络依赖）；gbro-collage-broll（Gemini Omni Flash 按秒计费）；SeeCut（Antigravity CLI 额度 + HeyGen 数字人 AV5 约 $0.12/秒）。
7. **重**：OpenMontage（Python + Node + FFmpeg + 流水线 + 审批 + 预算治理，扩展需理解 YAML/Markdown/Python 契约）；chengfeng-videocut（Plugin / Runtime / Studio 版本分层严格）
9. **新增工具链分层**：
   - 低：Lottie（前端库，无生成链路）、Meng To Skills / Impeccable（知识型，Impeccable 检测无需 LLM/API key）
   - 中低：rembg（Python + 模型，CPU 可用）、Real-ESRGAN（Python/PyTorch 或便携 exe）、unslop（Claude 插件，故事视频需 Playwright+ffmpeg）
   - 中：Taste Skill（Node 22 + Chrome，不装依赖无 key）、Hallmark（Node 18 + Chrome；浏览器检查需 puppeteer-core）、EffectCraft（安装包开箱，源码编译需 Rust 1.95+）
   - 中高：Blender MCP（uv + Blender + MCP 客户端 + addon）
   - 高：ComfyUI（GPL-3.0 + GPU + 节点/模型生态，最低 4GB VRAM + 8GB RAM）
10. **精剪 / B-roll 分层**：
   - 中：motionmaxxing（Node 22 + Chrome + ffmpeg，早期版本）、motion-graphics（六个 skill 组包，成品需回剪辑器）
   - 中高：video-use（FFmpeg + uv + ElevenLabs Key，长素材自评最多 3 轮）、motion-video-kit（不自带渲染，需配 HyperFrames）、gbro-collage-broll（Gemini 按秒计费 + 三闸门）
   - 高：onetake（PolyForm 非商用，Python 渲染 + oracle 验证，商用 $79）、SeeCut（macOS 实测 + Antigravity 额度 + HyperFrames，25 秒样片约 1 小时）

### 框架 D：按内容类型

| 内容 | 首选 | 备选 |
|---|---|---|
| 品牌广告 / 产品发布 | Animate | OpenMotion、HyperFrames |
| 参考视频同款复刻 | OpenMotion | HyperFrames |
| 抖音知识科普 | Vibe Knowledge Film | Animate(math) |
| 数学/物理/论文推导 | Manim Skill | Animate(math) |
| 年度数据 / 榜单 / 数字动效 | Remotion Skills | HyperFrames |
| 多种美术风格尝试 | Lemo-Opuscar | MG Styles 15 |
| 学商业 MG 风格怎么做 | MG Styles 15 | Animate |
| UI 微交互 / 动效手感 | Motion Design Skill | — |
| 3D 粒子 / 着色器 / 后期 | Three.js Skills + 渲染框架 | — |
| AI 配音 / 旁白 / 多语言 | ElevenLabs Skills（text-to-speech / dubbing） | Lemo-Opuscar、Animate 内置 TTS |
| 自动字幕 / 逐词同步 | Captions（remotion-captions） | Animate 的字幕系统 |
| 视频生产线 / 批量工厂 | OpenMontage | ffmpeg-skill + Remotion |
| 电影感产品广告 | video-shotcraft | Animate、HyperFrames |
| 本地保密剪辑 / 客户片 | ffmpeg-skill | chengfeng-videocut |
| 中文口播 / 访谈剪辑 | chengfeng-videocut | herk-edit-kit |
| 竖屏 Reels / Shorts 批量 | herk-edit-kit | Vibe Knowledge Film、MG Styles 15(综艺花字) |
| 主题转解说视频（不露脸） | anything2explainer | Vibe Knowledge Film |
| 发布会质感商业片 | HyperFrames | Animate、OpenMotion |
| 真实 3D 场景 / 建模 | Blender MCP | Three.js Skills（写代码路线） |
| 产品/人物抠图 | rembg | ffmpeg-skill（合成） |
| 低清素材放大修复 | Real-ESRGAN | — |
| UI 矢量动效交付 | Lottie | Motion Design Skill（设计原则） |
| 复杂特效合成 / Lottie 互转 | EffectCraft（当前 alpha） | HyperFrames + Three.js Skills |
| 连接生成节点批量出素材 | ComfyUI | OpenMontage（整条生产线） |
| 把参考视频/页面转成 prompt | Meng To Skills | OpenMotion（直接复刻成片） |
| 界面去 AI 味 / 重设计 | unslop / Impeccable / Hallmark（三选一） | Taste Skill |
| 确定美术方向 / 做公司官网 | Taste Skill | Hallmark |
| 几十分钟口播/访谈去停顿出成片 | video-use | chengfeng-videocut、ffmpeg-skill |
| 发布会片头 / 一镜到底产品演示 | onetake | HyperFrames + Motion Design Skill |
| 口播插质感比喻镜头 | gbro-collage-broll | motion-graphics(motion-broll) |
| 成片级 B-roll 成组生产 | motion-graphics | gbro-collage-broll（偏风格化） |
| 动效总差点意思 / 去 AI 味 | motionmaxxing | Motion Design Skill（方法论） |
| 接商单 30 秒发布广告 | motion-video-kit | video-shotcraft、HyperFrames |
| 20–30 秒竖屏口播精剪要网感 | SeeCut | herk-edit-kit、ffmpeg-skill |

---

## 二、总览矩阵

| Skill | 端到端出片 | 可编辑源码 | 风格预设 | 参考图/视频输入 | 音频生成 | 关键依赖 | 许可 |
|---|:---:|:---:|:---:|:---:|:---:|---|---|
| OpenMotion | ✅ | ✅ | 模板库 | ✅ 视频/链接 | ✅ 图/视/乐/TTS | Node 26 + MCP + FFmpeg | Apache-2.0 |
| Lemo-Opuscar | ✅ | ✅ | 99 种 | ❌（3 风格需生图） | ✅ 乐 + TTS | Node 20 + ffmpeg 7 + Py3.11 | 混合，商业需授权 |
| Animate | ✅ | ✅ | 7 + 自定义 | ✅ 图片/视频/网页 | ✅ 乐 + 旁白 | Node 18 + Playwright + ffmpeg | MIT |
| Vibe Knowledge Film | ✅ | ✅ | 2 种 | ❌ | ✅ 音效，BGM 自选 | Chrome + ffmpeg + Python | MIT* |
| MG Styles 15 | ❌（样板） | ✅ | 15 套 | ❌ | ✅ 代码合成 | Node 22 + Blender(3D) | MIT |
| HyperFrames | ✅ | ✅ | Catalog 块 | ✅ 自带素材 | 需自备/接模型 | Node 22.19 + Chrome + ffmpeg | Apache-2.0 |
| Remotion Skills | ✅（需框架） | ✅ | ❌ | ✅ 媒体 | 需自接 | React + Remotion | 见仓库 |
| Motion Design Skill | ❌ | ❌ | ❌ | ❌ | ❌ | 无 | MIT |
| Manim Skill | ✅ | ✅ | ❌ | ❌（论文/PDF） | ✅ TTS | Win + venv + LaTeX | Apache-2.0 |
| Three.js Skills | ❌ | ❌ | ❌ | ❌ | ❌ | three r186 | MIT |
| ElevenLabs Skills | ❌（仅音频） | ❌ | 音色库 | 文本/音频 | ✅ 语音/音乐/音效 | API key + 网络 | MIT |
| Captions（remotion-captions） | ❌ | ✅ Caption JSON | ❌ | ✅ 音视频 | ❌ | Remotion + GPU | 随 Remotion |
| OpenMontage | ✅ | ✅ 工程+审计 | 模板/素材库 | ✅ 视频/链接 | ✅ 多 provider | Python 3.10+ / Node / FFmpeg | AGPLv3 |
| video-shotcraft | ✅ | ✅ Remotion 工程 | 124 卡 / 150 预览 | 产品信息 | ✅ SFX/节拍 | Remotion / Node / FFmpeg | Apache-2.0* |
| ffmpeg-skill | ✅ 剪辑 | ❌ | ❌ | ✅ 本地素材 | ✅ 响度/ASR | FFmpeg 6.1+ / Python 3.10+ | MIT |
| anything2explainer | ✅ | ✅ Remotion 源码 | 单一风格×2 背景 | 主题/文档 | ✅ edge-tts / kokoro | Node 18 / FFmpeg / Python / ≥5GB | PolyForm Noncommercial |
| chengfeng-videocut | ✅ | ✅ Studio 工程 | ❌ | ✅ 口播素材 | 需自接 | Node 18+/Bun / Codex / Runtime | Apache-2.0* |
| herk-edit-kit | ✅ | ✅ HyperFrames 工程 | 406 卡 / 2 模板 | ✅ 自有素材 | ✅ 音乐/SFX 规则 | Node / HyperFrames / GSAP | MIT* |
| Blender MCP | ❌（出 .blend） | ✅ 3D 场景 | ❌ | ❌（自然语言） | ❌ | uv / Blender / MCP 客户端 | GPL-3.0 |
| Lottie 矢量动效 | ❌（播放器） | ✅ JSON/.lottie | ❌ | ✅ AE 导出 | ❌ | 前端项目 | MIT |
| rembg | ❌（抠图） | ✅ 透明 PNG | ❌ | ✅ 图片 | ❌ | Python 3.11–3.13 / 模型 | MIT |
| Real-ESRGAN | ❌（修复） | ✅ 放大图/帧 | ❌ | ✅ 低清素材 | ❌ | PyTorch 或便携 exe | BSD-3-Clause |
| EffectCraft | ✅ | ✅ .ecproj | 308 特效 | ✅ 图层/关键帧 | ✅ 音频导出 | 安装包 / Rust 1.95+（编译） | Apache-2.0 / MIT* |
| Meng To Skills | ❌ | ✅ prompt/规范 | 14 种 SVG 插画 | ✅ 录屏/截图 | ❌ | Codex / Claude / Aura Build | MIT |
| unslop | ❌（改界面） | ✅ 改后页面 | ❌ | ✅ 页面/网址 | ❌ | Claude 插件 / Playwright（可选） | CC-BY-4.0 |
| ComfyUI | ✅（生成素材） | ✅ 工作流 JSON | 模型生态 | ✅ 图/视/音/3D | ✅ 音频模型 | GPU / 4GB VRAM+ | GPL-3.0 |
| Impeccable | ❌（改界面） | ✅ 改后页面 | ❌ | ✅ 现有页面 | ❌ | npx / 多 agent | Apache-2.0 |
| Taste Skill | ❌（建网页） | ✅ 网站工程 | 配色/字体/11 hero | ✅ 客户 brief | ❌ | Node 22+ / Chrome | MIT |
| Hallmark | ❌（建网页） | ✅ HTML/CSS | 50 套材料主题 | ✅ URL/开发服务器 | ❌ | Node 18+ / Chrome | MIT |
| video-use | ✅ 剪辑成片 | ✅ EDL / project.md | ❌ | ✅ 原始素材 | ✅ 转写+字幕 | FFmpeg / uv / ElevenLabs Key | MIT |
| onetake | ✅ | ❌（源码在 Pro） | ✅ 动作库 1.2 | ✅ 产品截图 | ✅ Foley / 音乐 | Python + oracle 验证 | PolyForm 非商用 |
| gbro-collage-broll | ✅ 5 秒 B-roll | ❌ | ✅ 纸拼贴 | 文稿 | ❌ 无声 | Gemini Key / Python 3.10+ | MIT |
| motionmaxxing | ✅ | ✅ HTML | ❌ | ✅ 网站 | 需 ElevenLabs | Node 22+ / Chrome / ffmpeg | Apache-2.0 |
| motion-graphics | ✅ 片段 | ❌ | 6 类预设 | ✅ 视频 + 转写 | ✅ SFX skill | 本地渲染链 | README MIT（根目录无 LICENSE） |
| motion-video-kit | ❌（需渲染器） | ✅ 脚本/台账 | 16 个机制 | ✅ brief / 素材 | ✅ 音乐 + SFX 规则 | ffmpeg + HyperFrames | MIT |
| SeeCut | ✅ | ✅ 分层工程包 | 风格规范 | ✅ 口播素材 | ✅ 豆包 / HeyGen | macOS + agy + HyperFrames | PolyForm 非商用 |

\* 第三方素材/字体/引擎保留各自许可；详见 catalog.md。

\* Vibe Knowledge Film 部分参考文档与示例含第三方版权内容。

---

## 三、快速选型决策树

1. **要参考视频同款？** → OpenMotion。要确定性、可 CI 渲染的商业工程？→ HyperFrames。
2. **内容是数学/论文推导？** → Manim Skill。
3. **内容是抖音知识科普文案？** → Vibe Knowledge Film。
4. **要多种美术风格里挑一种？** → Lemo-Opuscar（99 种）；想抄成熟商业风格模板与提示词 → MG Styles 15。
5. **要风格一致 + 逐镜头审批 + 多格式交付？** → Animate。
6. **数据是主角（数字/榜单/年报）？** → Remotion Skills。
7. **只是动画生硬、缓动不对？** → Motion Design Skill。
8. **要 3D 粒子/着色器且怕 API 过时？** → Three.js Skills；想先看同类效果怎么实现 / 找源码 → 在其档案里查 `threejs.cc` 案例层，再叠渲染框架出片。
9. **要 AI 配音？** → ElevenLabs Skills。要精确 `speed` 数值就选 v2/v3；v4 用 audio tags 与标点控制停顿。
10. **要自动字幕 / 逐词同步？** → Captions（remotion-captions）。关键词高亮需基于时间戳自行实现。
11. **要搭生产线 / 批量视频工厂？** → OpenMontage（挑 2–3 条流水线用即可）。
12. **要电影感产品广告 / 查镜头配方？** → video-shotcraft。
13. **素材保密、只要本地剪辑？** → ffmpeg-skill；中文口播逐字稿审片 → chengfeng-videocut。
14. **只发竖屏短视频？** → herk-edit-kit；主题转不露脸解说 → anything2explainer（先审脚本，注意非商用许可）。
15. **要真实 3D 场景？** → Blender MCP；只是要写对 Three.js 代码 → Three.js Skills；要找可抄的 Demo / 开源案例 → `threejs.cc`（非官方、非教程，源码许可逐仓核对）。
16. **素材要抠图？** → rembg。低清要放大修复？→ Real-ESRGAN。要 UI 矢量动效？→ Lottie。
17. **要复杂特效合成或 Lottie 互转？** → EffectCraft（注意仍是 alpha，不建议生产客户片）。
18. **要连接生成节点批量出素材？** → ComfyUI（GPL-3.0 + GPU）。
19. **要把参考视频/页面转成可复用 prompt？** → Meng To Skills。
20. **界面一眼 AI 味？** → unslop / Impeccable / Hallmark 三选一；要确定美术方向并做官网 → Taste Skill。**这四者不要同时启用。**
21. **要 AI 直接出视频素材、横向试多家模型？** → AI Video Generation（belt CLI 调 40+ 模型）；要数字人口播不露脸 → AI Avatar Video（P-Video-Avatar）。两者都需联网 + 账号 + 按量付费，产出是片段不是成片。
22. **看到 HyperFrames 高安装量技能不知道用哪个？** → 先读 `hyperframes`（总契约），再按任务路由：`hyperframes-cli`（命令/时间线/渲染）、`hyperframes-registry`（找现成块与组件）、`media-use`（找素材/配音/数字人）、`hyperframes-animation`（动效规则）。注意 `hyperframes-animation` 在 main 分支已 404，先确认可用性。
23. **手上是一堆真实素材要剪？** → video-use（长素材按转写剪 + 自评）；只要 20–30 秒竖屏网感口播 → SeeCut（先跑样片，约 1 小时）。
24. **要一镜到底不切页的产品片？** → onetake（先看 PolyForm 非商用协议，接单需 Pro）。
25. **缺 B-roll？** → 风格化比喻镜头用 gbro-collage-broll（三闸门、按秒计费）；成片级整组镜头用 motion-graphics（先计划表再动手）。
26. **动效总差点意思？** → motionmaxxing 逐帧量化 + G0–G5 自检；只是方法论缺失 → Motion Design Skill。
27. **要接商单做 30 秒发布广告？** → motion-video-kit（评审循环 + 台账），但需另配 HyperFrames 渲染；镜头配方查 video-shotcraft。
28. **拿不准？** → 主选 1 个端到端工具（Animate 或 OpenMotion）+ 叠加 Motion Design Skill 控手感；音频/字幕按需叠加。

> 五字段用法：任何条目先用 `catalog.md` 末尾的「定位 / 核心优势 / 适合场景 / 使用提醒 / 结论」快速判定是否匹配，匹配后再读上方深度档案确认依赖、许可与命令。

---

## 四、组合配方

| 目标 | 组合 | 分工 |
|---|---|---|
| 品牌短片全流程 | OpenMotion + Motion Design Skill + Three.js Skills | 复刻结构 / 控节奏 / 写 3D 特效代码 |
| 高质量风格短片 | Animate + Motion Design Skill | Animate 出片，Motion Design 校准缓动 |
| 商业 MG 快速起稿 | MG Styles 15 + Motion Design Skill | 抄提示词与源码，按原则微调手感 |
| 3D 发布会广告 | HyperFrames + Three.js Skills | HyperFrames 确定性渲染，Three.js 提供 r186 正确代码 |
| 数据年报视频 | Remotion Skills + Motion Design Skill | Remotion 数据动画，原则库优化编排 |
| 论文讲解 | Manim Skill + Motion Design Skill | Manim 推导，原则库优化转场节奏 |
| 知识账号批量生产 | Vibe Knowledge Film + Lemo-Opuscar | 固定科普格式 + 风格轮换 |
| 完整配音短片流水线 | HyperFrames（骨架/分镜）+ ElevenLabs（旁白）+ Remotion（画面/转场）+ Captions（字幕高亮） | 四层各司其职；用统一 cue 表对齐时间 |
| 多语言数字人解说 | Remotion Skills + ElevenLabs（dubbing / TTS）+ Captions | 配音翻译 + 时间轴字幕 + 数据画面 |
| 产品广告工业化 | OpenMontage（研究/审批/预算）+ video-shotcraft（镜头）+ ElevenLabs（旁白）+ ffmpeg-skill（平台导出） | 流水线治理 + 镜头库 + 配音 + 合规导出 |
| 中文口播批量分发 | chengfeng-videocut（逐字稿审剪）+ ffmpeg-skill（切片/响度）+ herk-edit-kit（Shorts 模板） | 先审后剪，再按平台切条 |
| 不露脸知识号 | anything2explainer（调研/脚本/画面）+ ElevenLabs（备选音色）+ Captions（字幕） | 先审脚本，再出片；商用需授权 |
| 3D 产品短片 | Blender MCP（真实 3D 资产）+ Three.js Skills（代码正确性）+ HyperFrames（渲染） | 先建资产，再写场景代码，最后确定性渲染 |
| Seedance 连续短片 | film-director-ai（故事→分镜与模型适配）→ seedance-sequence（场景/片段状态）→ seedance-continuation（从已接受末帧承接）→ seedance-camera + seedance-motion（单镜契约）→ seedance-video（Ark API 出片） | 分镜先定；只编译下一镜；无真实末帧不续写 |
| 2D 角色解说片 | 2d-character-rig-animation（rig/manifest/姿态库/QA）→ HyperFrames 或 Remotion（确定性渲染）→ ElevenLabs + Captions（配音字幕） | 角色设计先批准；绑定只管层级与表演，不清音与合成 |
| 案例驱动 3D 特效 | threejs.cc（挑效果/拿源码）+ Three.js Skills（r186 校准）+ HyperFrames 或 Remotion（出片） | 先找同类 Demo 读实现，只提取关键代码；旧 API 必须校准；源码许可逐仓核对 |
| 老素材修复再发布 | rembg（抠主体）+ Real-ESRGAN（放大修复）+ ffmpeg-skill（编码导出） | 素材层三件套，本地闭环 |
| 生成素材工业化 | ComfyUI（批量图像/视频素材）+ OpenMontage（流水线治理）+ ffmpeg-skill（导出） | 节点生成 + 审批预算 + 平台编码 |
| 落地页/官网生产 | Taste Skill（定美术方向建站）→ Impeccable 或 Hallmark（审查与风格复核） | 选一个审查器，不要四个界面 skill 叠加 |
| 视频转提示词复用 | Meng To Skills（video-to-superprompt / 整页捕获）+ Motion Design Skill（手感） | 把参考转成可复用 prompt 库，再控节奏 |
| HyperFrames 工业化 | `hyperframes`（契约）→ `hyperframes-registry`（现成块）→ `media-use`（素材/配音）→ `hyperframes-cli`（检查/时间线/渲染） | 四层分工；先找现成组件再手写；预览批准后才渲染 |
| AI 素材试模型 | AI Video Generation（40+ 模型横向比）+ HyperFrames 或 Remotion（合成） | 用 belt 出片段，再进确定性工程剪辑；素材授权自行核对 |
| 不露脸数字人口播 | AI Avatar Video（P-Video-Avatar 出人像）+ ElevenLabs（备选音色）+ Captions（字幕） | 与 `media-use` 的内置数字人二选一；肖像授权与 Snyk Warn 需复核 |
| 长素材口播成片 | video-use（转写/剪辑/自评）+ ElevenLabs（Scribe 转写已含）+ ffmpeg-skill（平台导出） | 素材进文件夹即出片；每切点自评最多 3 轮，仍要人工终审 |
| 发布片一镜到底 | onetake（连续镜头）+ motionmaxxing（动效数值自检）+ ElevenLabs（旁白） | 先确认非商用许可；用 carry score 验连续性，商用需 Pro |
| 商单广告交付 | motion-video-kit（评审/台账/报价锚点）+ video-shotcraft（镜头卡）+ HyperFrames（渲染）+ Captions（字幕） | 客户可见稿必须过 Gauntlet；价格锚点需重核，AI 画面必须标注 |
| 口播网感精剪 | SeeCut（看片自迭代）+ gbro-collage-broll（风格化 B-roll）+ ffmpeg-skill（导出） | 先 20–30 秒样片试方向；SeeCut 仅 macOS 实测、样片约 1 小时 |

原则：**一个端到端引擎 + 一个方法原则库 + 一个领域知识库**。不要同时上两个端到端引擎；界面打磨类（unslop / Impeccable / Taste Skill / Hallmark）一次只选一个。

---

## 五、用户原始描述纠错

用户提供的是传播型简介，以下为核实后的必要修正：

| # | 原描述 | 核实结果 |
|---|---|---|
| 1 | OpenMotion「丢进参考视频照着做同款，还能改字调节奏」 | 基本准确。补充：核心是 Video as Code + Studio 可编辑工程 + Motion.md；需 Node 26.11.1、Chromium、FFmpeg，可用 BYOA/BYOK。 |
| 2 | Lemo-Opuscar「99 种电影画风，说一句话出完整短片」 | 准确。补充：99 种分 15 类；不用生图/生视频，逐帧代码渲染；单片 30–60 分钟；文档 CC BY-NC，商业产品使用需许可。 |
| 3 | Animate「剪纸、像素、素描 7 种画风 + 参考图克隆」 | 准确。7 种为 cut paper / crosshatch / riso / sketchbook / math / pixel / isometric，第 8 槽为参考图克隆；另有五步审批与量化验收。 |
| 4 | Vibe Knowledge Film「极简科普动画，丢文案自动配齐画风、分镜、音效」 | 需修正：只有 2 种画风（夜曲 C / 寓言 B）；先出 30 秒样片确认才做全片；部分示例文案有第三方版权。 |
| 5 | MG Styles 15「15 套商业动效模板源码开源，配乐音效也由代码合成」 | 准确。补充：本质是提示词 + 源码样板库，不是自动出片 skill；3D 那支用 Blender；配乐用 103 个真实乐器采样。 |
| 6 | HyperFrames「写普通网页一键渲染成发布会质感商业广告片」 | 方向对但不完整。它是 HeyGen 开源 AI 视频编辑器 + 确定性渲染框架，9 个 skills、CLI/Desktop/Lambda、Catalog 组件；风格需自己写或套 catalog。 |
| 7 | Remotion Skills「数字跳动、动态榜单、年度数据回顾」 | 只是其中一类。官方共 14 个 skills，含 create/markup/render/maps/captions/saas/license/upgrade 等全流程。 |
| 8 | Motion Design Skill「教 AI 动画节奏和缓动手感」 | 准确。补充：与框架无关，主要用于 UI 微交互与动效质量；要导出视频需另接 Creator MCP。 |
| 9 | Manim Skill「数学、物理、论文科普动画，自动画推导」 | 准确。补充：四角色 agent 流水线 + storyboard.yaml schema；Windows 优先，需手动装 Python venv / LaTeX，否则 MathTex 静默空白。 |
| 10 | Three.js Skills「不用学建模，打字就能生成 3D 旋转和发光粒子」 | 需修正：它是 13 个 Three.js r186 API 知识技能，不是视频生成器。能提升 agent 写 3D 代码的正确率，但出片仍需配合渲染框架；粒子/发光需自己实现。 |
| threejs.cc「Three.js 案例补充」 | 不是 skill、不是官方站、不是教程站：是 1,278 个 Demo/游戏/开源案例的目录站，主体英文，无系统学习路径。源码多为个人仓库（`achrefelouafi` 系列为主），版本可能早于 r186、许可各异；只作效果参考与源码线索，必须经 Three.js Skills 校准并逐仓核对 LICENSE 后才能用于生产。 |
| 11 | ElevenLabs「AI 配音，可调音色、语速、停顿」 | 部分成立。音色（stability / similarity_boost / style）可调；`speed` 仅 v2/v3 支持（REST 0.25–4.0、Agents 0.7–1.2），默认 `eleven_v4` **不支持 speed / SSML / style**；停顿靠标点省略号与 audio tags 控制。需 API key，按字符计费。 |
| 12 | Captions「自动对齐字幕，高亮关键词」 | 部分成立。自动对齐成立（Whisper WebGPU 本地转写 + `Caption` 时间戳契约）；关键词高亮不是开箱能力，官方 Basic Captions 为同步白字灰底，高亮需基于时间戳自行实现或另选 Elements。 |
| 13 | OpenMontage「8.0 万星，12 条流水线、100+ 工具，从脚本到成片全包」 | 定位成立。核实约 85,860 星；README 表格只列 11 条流水线（第 12 条疑为 Character Animation）；提交信息称 181 tool modules。README clone 地址 `calesthio/OpenMontage` 与页面 `OpenMontageInc` 不一致。AGPLv3，非宽松许可。 |
| 14 | video-shotcraft「1.9 万星，124 张镜头配方卡，当工具书查阅」 | 定位成立。核实约 25,290 星；124 张卡 + 150 个样式/预览/demo。MP4 样片不进 Git，需从 release 获取；音效与 Remotion 各有独立许可。 |
| 15 | ffmpeg-skill「5319 星，42 个本地剪辑工具」 | 方向成立。核实约 14,651 星；对外主口径 41 个工具，仓库中亦出现 42 表述。要求 FFmpeg 6.1+ / Python 3.10+。 |
| 16 | anything2explainer「输入主题直接生成带脚本、画面、配音的科普短片」 | 需修正：不是「直接生成」，有 4 个审批点（时长语言、旁白定稿、配音引擎、前 30 秒）。仅 1280×720 横屏，单一视觉风格。**PolyForm Noncommercial 1.0.0**，商用需授权。 |
| 17 | chengfeng-videocut「中文视频剪辑 Agent，支持说话剪辑，断句和字幕比通用工具准」 | 定位成立。核实高星仓为 `chengfeng-videocut-skills`（约 3,297），主仓 `chengfeng-videocut` 仅约 19 星。Plugin / Runtime / Studio 版本分层严格：新 workbench Skill 要求 Runtime ≥0.5.9，但公开 v0.4.11 不满足。 |
| 18 | herk-edit-kit「专治竖屏短视频，节奏、字幕、卡点全预设，省一半事」 | 定位成立。核实约 3,405 星；15 skills + 406 张动效卡 + HyperFrames 模板。注意卡片是草稿资产需实测；AIS 品牌素材不可复用。 |
| 第三批：HyperFrames / Remotion / Three.js / FFmpeg | 重复项。HyperFrames 见第 6 条，Remotion 与 Remotion Skills 见第 7 条，Three.js（库本体，用户写「3D 场景渲染」）由第 10 条 Three.js Skills 覆盖其代码正确性，FFmpeg 本体由第 15 条 ffmpeg-skill 覆盖其编码剪辑能力。用户点名的「用 React 编排视频」「编排成片步骤」「编码输出 MP4」均已覆盖，按重复跳过。 |
| Blender MCP「连接 Blender 场景」 | 成立。核实约 37,552 星，仓库已从 `ahujasid/blender-mcp` 改名 `ahujasid/mcp-for-blender`（PyPI 包同步改名，`uvx blender-mcp` 仍可用）。**GPL-3.0，第三方非 Blender 官方**；产出是 `.blend` 场景，不含视频出片链路。 |
| Lottie「播放矢量动效」 | 成立但需澄清：Lottie 是文件格式 + 播放器生态（`airbnb/lottie-web` 约 32,823 星 / `LottieFiles/dotlottie-web` 约 974 星，均 MIT），不是一个出片 skill。与第 8 条 Motion Design Skill（设计方法论）互补。社区 Lottie 生成 skill 星数均 <30、非官方。 |
| rembg「分离主体与背景」 | 成立。核实约 25,993 星，MIT；Python 需 >=3.11 且 <3.14；CPU/GPU(CUDA)/ROCm 三种后端；只出透明 PNG，不做合成与出片。 |
| Real-ESRGAN「放大并修复图像」 | 成立。核实约 37,979 星，BSD-3-Clause；4 倍超分 + 动漫专用模型；**不能恢复不存在的细节**，视频逐帧可能有闪烁；模型权重商用前核对条款。 |
| EffectCraft「组合视觉特效」 | 成立但需注意成熟度。核实约 9,596 星，纯 Rust 开源 AE 类合成器，308 特效 + MCP + Lottie 双向。README 自述首个提交 2026-10-01，约 45% 达专业生产就绪，**官方明确暂不推荐生产客户片**。许可 API 标 Apache-2.0、README badge 写 MIT OR Apache-2.0，需以 LICENSE 为准。 |
| Meng To Skills「组织设计方法」 | 方向成立。核实约 9,381 星，MIT，作者为 Design+Code 创始人 Meng To。更准确是「可复用 prompt / 设计流程库」，不出片；覆盖视频转超提示词、14 种 SVG 插画、8 个电影技能、3D 与交互特效。 |
| unslop「重新设计界面」 | 成立。核实约 26,801 星，但许可是 **CC-BY-4.0**（非 MIT）。先诊断后改、编辑前可干预；故事视频需另装 Playwright + Chromium + ffmpeg。 |
| ComfyUI「连接生成节点」 | 成立。核实约 150,208 星，仓库已迁至 `Comfy-Org/ComfyUI`；**GPL-3.0**，最低 4GB VRAM + 8GB RAM；有官方 Comfy MCP / CLI / Agent。它生成素材，不负责剪辑成片。 |
| Impeccable「检查界面细节」 | 成立。核实约 122,843 星，Apache-2.0；24 命令，62 条确定性 slop 规则（无需 LLM/API key），`critique` 打分 + `audit` P0–P3 分级；对已存在界面最强。 |
| Taste Skill「确定美术方向」 | 成立。核实约 126,276 星，MIT；当前仓库只保留 `design-taste-frontend` 一个 skill，旧风格拆到 classics 仓。Node 22+ / Chrome，不装依赖无 key，有多宽度浏览器门禁。 |
| Hallmark「打磨界面风格」 | 成立。核实约 67,632 星，MIT，Together AI 制作；50 套材料主题 + Floor/Reflex/Finish 分层门禁；照片仅用 Wikimedia Commons 并在页面致谢，不用 Unsplash/Pexels/Pixabay。 |
| 图片 5 个 HyperFrames 技能「出自同一套系统」 | 准确，均为 `heygen-com/hyperframes` 仓库的独立 skill，已并入第 6 条专题。但需修正：早期档案记「官方 9 个 skills」，当前 skills.sh / skill-sets.md 显示 22 个；`hyperframes-animation` 在 main 分支源文件已 404，registry 仍提供文档；skills.sh registry 会滞后于仓库，官方建议 `npx hyperframes skills update`。 |
| 图片「AI 视频生成 / AI 数字人口播」（各 110 万） | 成立但需澄清：两者都是 `101-skills/superpowers` 的 skill，**不是本地生成器**，只是 inference.sh `belt` CLI 的模型路由说明书；需 `belt login` + 云端按量付费；仓库均**未声明 LICENSE**。ai-avatar-video 在 skills.sh 的 Snyk 审计为 **Warn**（ai-video-generation 为三项 Pass）。 |
| 图片「remotion-best-practices 代码做视频」（100 万） | 已在第 7 条收录且本机已安装。correct：它是 Remotion 官方 14 个 skill 中的总入口/规范库，必须已有 Remotion 工程；"改个数字、换句文案批量出片"依赖工程与数据驱动，不是零基础一键出片。 |
| 图片底部「只装官方和可信来源」 | 成立。HyperFrames 5 项为 HeyGen 官方仓库（Apache-2.0），remotion-best-practices 为 Remotion 官方；AI Video/Avatar 两项仓库仅 39 星、无 LICENSE、依赖第三方 inference.sh 账号与模型条款，安装时应人工复核。本库未安装任何技能。 |
| 点评图片 01 video-use「纯 Skill 里最大的一份」 | 成立。核实约 31,984 星、MIT；核心是词级转写 + 按需画面摘要（约 12KB 文本 + 少量 PNG），LLM 不逐帧看视频；去停顿/调色/30ms 淡化/自评 3 轮；需 FFmpeg + uv + ElevenLabs Key，产出是成片。 |
| 点评图片 02 video-shotcraft / 03 remotion-dev/skills / 05 animate | 三项均为重复项，已在第 14 / 7 / 3 条建档，本次只补图片数据（约 25,382 / 8,889 / 2,812 星）。图片说法基本准确：video-shotcraft 依赖 Remotion 与真实截图；remotion 仓库确实无 LICENSE、只管写法不管设计；animate 七风格 + 三处确认成立，Node 18+ / Chromium / ffmpeg 为硬依赖。 |
| 点评图片 04 onetake「形态最特别，先看协议」 | 成立。核实约 4,915 星，**PolyForm Noncommercial 1.0.0**，商用需 onetake Pro $79；2.0 有 13 个案例但**不含源码**。连续性由 oracle 逐边界量化（carry score 0.00 拒 / 0.75 通过 / 0.83 官方片），不是主观判断。 |
| 点评图片 06 gbro-collage-broll「三闸门审批」 | 成立。核实约 2,118 星、MIT；Gate 1 隐喻 → Gate 2 静帧 → Gate 3 Gemini Omni Flash 首尾帧视频；默认 9:16 / 5 秒 / 720×1280 / 24fps 无声 MP4。需 `GEMINI_API_KEY`、Codex `image_gen`、Python 3.10+，按秒计费；仓库最后推送 2026-07，维护停滞风险。 |
| 点评图片 07 motionmaxxing「53 个专业动效逐帧量出节奏」 | 成立但需补早期版本提醒。核实约 2,017 星、Apache-2.0；53 个片段解码出约 150 条规则、12 种实测缓动、G0–G5 门禁 + lint；作者自标 early release，语音与音效另需 ElevenLabs。 |
| 点评图片 08 motion-graphics「仓库根目录无协议」 | 需修正表述。README 写 MIT，但 GitHub API 根目录 `license` 为 NOASSERTION，商用前应核对；六个 skill 组包成立（motion-broll / object-separation / 三个 explainer / sound-effects），成品仍需放回剪辑器。 |
| 点评图片 09 motion-video-kit「它不自己渲染」 | 成立。核实约 1,500 星、MIT；28 支发布片经验 + Gauntlet 独立评审 + 修改台账；配 HyperFrames 最佳但原则渲染器无关。价格锚点是 2026 年 9 月公开挂牌快照，引用前须重核；强制标注 AI 生成，不得冒充真实客户或成果。 |
| 点评图片 10 SeeCut「只测过 macOS、25 秒约一小时」 | 成立。核实约 569 星、PolyForm Noncommercial；核心依赖 Antigravity CLI（`agy`）直接看视频，两两对比校准评委，最多 3 版；还需 HyperFrames + Node 22+，数字人用豆包配音 + HeyGen AV5（约 $0.12/秒）；`agy` 报 not eligible 是账号底层地区问题，不是 IP 问题。 |

**星数核实对照（2026-12-07 点评图片）**：

| 技能 | 图片值 | 核实值 |
|---|---:|---:|
| video-use | 32.0k | ~31,984 |
| video-shotcraft | 25.2k | ~25,382 |
| remotion-dev/skills | 8.8k | ~8,889 |
| onetake | 4.9k | ~4,915 |
| animate | 2.8k | ~2,812 |
| gbro-collage-broll | 2.1k | ~2,118 |
| motionmaxxing | 2.0k | ~2,017 |
| motion-graphics | 1.7k | ~1,711 |
| motion-video-kit | 1.5k | ~1,500 |
| SeeCut | 567 | ~569 |

**星数核实对照（2026-12-06）**：用户提供值多来自较早的榜单，已过时。

| 技能 | 用户原文 | 核实值 |
|---|---:|---:|
| OpenMontage | 8.0 万 | ~85,860 |
| video-shotcraft | 1.9 万 | ~25,290 |
| ffmpeg-skill | 5,319 | ~14,651 |
| anything2explainer | 3,265 | ~3,920 |
| chengfeng-videocut | 3,208 | ~3,297（-skills 仓） |
| herk-edit-kit | 2,801 | ~3,405 |

---

## 六、本机已装状态（截至 2026-12-05）

| 状态 | 技能 |
|---|---|
| 已安装 | openmotion-design、openmotion-director、openmotion-game、openmotion-media、openmotion-production、openmotion-recreate、openmotion-template-to-video、openmotion-video-to-template |
| 已安装 | remotion-best-practices、remotion-docs、remotion-markup、remotion-render |
| 未安装 | Lemo-Opuscar、Animate、Vibe Knowledge Film、MG Styles 15、HyperFrames、Motion Design Skill、Manim Skill、Three.js Skills、ElevenLabs Skills（需 API key）、OpenMontage、video-shotcraft、ffmpeg-skill、anything2explainer、chengfeng-videocut、herk-edit-kit |
| 未安装（工具链） | Blender MCP、Lottie（前端依赖）、rembg、Real-ESRGAN、EffectCraft、Meng To Skills、unslop、ComfyUI、Impeccable、Taste Skill、Hallmark |
| 未单独安装 | `remotion-captions`（Captions 专题）：随 Remotion Skills 收录，本机只装了 best-practices / docs / markup / render |
| 外部资源（无需安装） | `threejs.cc`：案例/源码目录网站，作为第 10 条 Three.js Skills 的补充层使用，浏览器访问即可；不新增本地 skill |
| 未安装（安装榜新增） | AI Video Generation、AI Avatar Video（需 belt CLI + inference.sh 账号，按量计费；仓库无 LICENSE，avatar 项 Snyk Warn）。已装的 `remotion-best-practices` 见上方已安装行。 |
| 未安装（点评图片新增） | video-use（需 ElevenLabs Key）、onetake（PolyForm 非商用）、gbro-collage-broll（Gemini 按秒计费）、motionmaxxing（早期版本）、motion-graphics（根目录许可待核）、motion-video-kit（需外部渲染器）、SeeCut（仅 macOS 实测 + agy 额度） |
| 已安装（2026-12-07 补录） | film-director-ai、2d-character-rig-animation（顶层 skill）；seedance-camera、seedance-motion、seedance-sequence、seedance-continuation（`seedance-20` 内嵌子技能，需通过父技能加载）。另有 `seedance-20`、`seedance-video` 两个父/API 技能本机已装，未单列档案。 |

本技能库的建立与维护**不会安装或改动上述任何技能**。若用户以后要求安装，再单独走安装流程，并提醒依赖与许可风险。
