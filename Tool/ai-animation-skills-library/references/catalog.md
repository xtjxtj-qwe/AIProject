# 44 个 AI 动画 Skills 深度档案（每个条目含「定位 / 核心优势 / 适合场景 / 使用提醒 / 结论」五字段速览）

核实日期：2026-12-05，最后一次补录 2026-12-07。每条均附统一格式的五字段速览，便于按图片标准快速选型。前 38 条事实来自仓库官方 README、GitHub API、skills.sh 与项目官网；第 39–44 条来自本机已安装技能的 SKILL.md 源文件（这 6 条已装、按源文件核实）。

2026-12-07 补充四：新增第 39–44 条，均为**本机已装**技能：seedance-camera / seedance-motion / seedance-sequence / seedance-continuation（四者内嵌在 `seedance-20/skills/` 下，不是独立安装目录）、film-director-ai、2d-character-rig-animation。按统一五字段标准建档。
2026-12-07 补充一：为第 10 条 Three.js Skills 增加外部案例/源码补充层 **threejs.cc**（1,278 个 Demo/游戏/开源案例），不新增独立条目。
2026-12-07 补充三：按 5 张技能点评图片新增 7 项（video-use / onetake / gbro-collage-broll / motionmaxxing / motion-graphics / motion-video-kit / SeeCut）为第 32–38 条；video-shotcraft、remotion-dev/skills、animate 已收录（第 14、7、3 条），只补图片数据不新建。同时为全部 38 个条目补齐五字段速览。

2026-12-07 补充二：按 skills.sh 累计安装榜图片新增 8 项整理。其中 **5 项同属 HyperFrames 官方技能家族**（`hyperframes`、`hyperframes-cli`、`media-use`、`hyperframes-registry`、`hyperframes-animation`），不另建条目，在第 6 条下设「官方 skill 家族专题」详述；`remotion-best-practices` 已在第 7 条且本机已装；新增第 30 条 `ai-video-generation` 与第 31 条 `ai-avatar-video`。

条目 1–18 为动画出片与生产剪辑工程；19–29 为用户第三批补录的「场景 / 特效 / 工作流 / 输出」工具链。第三批中 HyperFrames、Remotion、Remotion Skills、Three.js、FFmpeg 与已有条目重复（分别见第 6、7、10、15 条），按重复跳过，不另建档。


---

## 1. OpenMotion（nexu-io/openmotion）

- 仓库：https://github.com/nexu-io/openmotion
- 定位：开源全栈「Agent 视频工作室」，自称 Claude Motion / CapCut 的开源替代。核心理念 Video as Code。
- 工作机制：
  - 输入参考视频或社交视频链接 → agent 拆解镜头顺序、转场、声音线索 → 用 HTML/CSS/JS/GSAP 重建场景 → 在 Studio 里调时间线 → 导出 MP4。
  - 用 `Motion.md` 记录镜头、时序、转场、可替换资产、品牌 Kit 与视觉规范，作为可复用的视频结构文档。
  - 支持 BYOA（自带 agent，列出 WorkBuddy / Claude Code / Codex / Gemini CLI / Cursor 等 22 个）与 BYOK（自带 fal.ai / Atlas Cloud 等模型 key）。
  - Model Gateway 可生成图片、视频、音乐、TTS，候选结果可采纳进可编辑工程。
- 产出物：MP4；可编辑的 HTML + CSS + JS + 媒体工程；Motion.md；可复用模板 / 组件；项目 ZIP。
- 依赖：Node.js 26.11.1（badge 另写 22.18+，安装段落以 26.11.1 为准）、npm、Git；预览/导出需 Chrome/Chromium + FFmpeg/FFprobe。桌面端 OpenDesign 支持 macOS / Windows。
- 官方 skill 家族：`openmotion`、`openmotion-recreate`、`openmotion-template-to-video`、`openmotion-director`、`openmotion-video-to-template`、`openmotion-production` 等。
- 优势：
  - 唯一把「参考视频复刻 + 可编辑源码 + Studio 可视化编辑 + 多模态生成」打通的一套。
  - 产出保留源码，后续可反复改；支持横屏 / 竖屏 / 方形。
- 局限：
  - 环境最重：Node 版本、Chromium、FFmpeg、MCP/OAuth 连接都可能成为卡点。
  - 复刻效果依赖参考视频质量与品牌素材齐备程度。
  - 完整参考视频走 Git LFS。
- 适用：品牌视频复刻、广告模板批量改编、需要交付可编辑工程的团队。
- 不适用：只想快速出一条 15 秒动画、没有 Node/FFmpeg 环境的轻量用户。
- 常用入口：`npx skills add nexu-io/openmotion --skill openmotion`；复刻类任务用 `openmotion-recreate`。
- 许可：Apache-2.0；第三方代码 / 模板 / 素材 / 字体保留各自许可。
- 本机状态：已安装 openmotion-design / director / game / media / production / recreate / template-to-video / video-to-template（8 个相关技能）。

### 五字段速览（统一格式）

- **定位**：把参考视频交给 agent 拆解后用 HTML/CSS/JS 重建为可编辑工程并导出 MP4 的全栈视频工作室。
- **核心优势**：唯一打通「参考复刻 + 可编辑源码 + Studio 可视化编辑 + 多模态生成」，支持 BYOA/BYOK 与横竖方多尺寸。
- **适合场景**：品牌视频复刻、广告模板批量改编、需交付可编辑工程的团队。
- **使用提醒**：环境最重：Node 26.11.1 + Chrome + FFmpeg + MCP/OAuth；完整参考视频走 Git LFS。
- **结论**：要复刻爆款又要能改，选它（本机已装 8 个相关技能，优先用）。

---

## 2. Lemo-Opuscar（lemomo-ai/lemo-opuscar）

- 仓库：https://github.com/lemomo-ai/lemo-opuscar
- 定位：给 coding agent 用的「电影风格库 + 导演系统」。一句话 + 一个风格 = 一部由代码逐帧画出的完整短片。不用视频生成模型，不用库存素材。
- 风格体系：99 种风格 / 15 类：Edit & Documentary(8)、Painting & Illustration(5)、Sketch & Board(7)、Traditional Crafts(7)、Print & Printmaking(8)、Graphic & Type(8)、Line Diagrams(8)、Cartoons(6)、Games(4)、Film & Tape(5)、Screens & Interfaces(6)、Light & Lines(5)、3D & Miniature(8)、Instruments & Evidence(8)、Data & Maps(6)。
- 每种风格含：`STYLE.md` 风格规范、一支 demo 短片、风格页、静帧、适用场景。
- 工作机制：agent 读 `DIRECTOR.md`（故事/声音/节奏/镜头）、`TECHNIQUE.md`（逐帧渲染/语音/音乐/混音）、`styles/<style>/STYLE.md`，然后写 canvas/WebGL 页面逐帧渲染，代码合成音乐，TTS 旁白，混音输出。
- 自定义风格：可改造库内风格或从零创建；先出风格帧 → 15–30 秒 demo → 满意后存到 `~/lemo-my-styles/<name>/`，更新/卸载不删除。
- 产出物：1920×1080 / 24fps 默认；可竖屏 1080×1920 或 1080×1440；含源码、逐帧页面、旁白、音乐、混音、成片。
- 依赖：Node 20+、ffmpeg 7+、Python 3.11+ 或 uv；推荐 Claude Code + Fable/Opus/Sonnet，`/effort high`；3 个风格（Manga Panels / Text Flash Cuts / Comic History Cartoon）需要图像生成工具；单部片子约 30–60 分钟、token 消耗大。
- 优势：风格数量与覆盖度最高；有完整导演方法论；用户自制影片归用户所有、可商用、无需署名。
- 局限：
  - 文档为 CC BY-NC 4.0；用于商业产品/服务通常需要商业许可。
  - 6 条 demo 旁白不在 CC BY 4.0 内，不可复用。
  - 其他模型可能无法很好复现风格；耗时与成本高。
- 适用：需要特定美术风格、叙事完整、有官方「风格参考」需求的中长科普 / 品牌短片。
- 不适用：需要严格逐字校对的产品演示、追求分钟级出片的场景。
- 常用入口：`claude plugin marketplace add lemomo-ai/lemo-opuscar` → `claude plugin install lemo-opuscar@lemolab` → `/lemo-opuscar:lemo-opuscar`。
- 许可：代码 MIT；文档 CC BY-NC 4.0；demo 影片/海报/静帧/字幕 CC BY 4.0（需署名）。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：一句话 + 一个风格，由代码逐帧画出完整短片的电影风格库 + 导演系统。
- **核心优势**：99 种风格 / 15 类，每套含 STYLE.md、demo 短片与导演/技术规范，可自建风格并长期保留。
- **适合场景**：需要特定美术风格的叙事短片、中长科普与品牌片。
- **使用提醒**：文档 CC BY-NC 4.0，商业产品/服务需授权；单片 30–60 分钟、token 消耗大；6 条 demo 旁白不可复用。
- **结论**：风格数量最多，商用前先确认许可。

---

## 3. Animate（cth9191/animate）

- 仓库：https://github.com/cth9191/animate
- 定位：Claude Code skill，用单个 `<canvas>` 程序化绘制短片，逐帧确定性渲染成 MP4。强项是流程质量控制与参考图风格克隆。
- 内置 7 种画风：`cut paper`（撕纸/蜡笔/投影）、`crosshatch`（钢笔排线/铅笔）、`riso`（三色孔版/网点/套印错位）、`sketchbook`（铅笔 + 单强调色）、`math`（Manim 风格数学讲解）、`pixel`（真低分辨率 + 最近邻放大）、`isometric`（等轴细线稿）。第 8 个槽位 = 用户参考图克隆出的自定义风格。
- 参考图克隆流程：量取色板/线宽/纹理/运动/剪辑节奏 → 生成 1–2 张对照帧（`tools/compare.mjs`）→ 用户确认 → 存为项目内 `styles/<name>/`。参考媒体留在本地。
- 五步审批流程：Intake（选题/格式/旁白/风格）→ Story check（故事格式 + beat 表 + 事实联网核对）→ Look check（2–4 张全尺寸风格帧）→ Storyboard（每 beat 关键帧 + 声音 + 转场）→ Build → Delivery（带量化检查：卡点、响度曲线、hero 锚定、静默后最响点、旁白语速）。
-  baked-in 能力：8 种短片故事语法；种子随机 + 2 秒"沸腾"线条；相机系统；形状形变转场（旧世界收拢→形变→新世界展开）；代码合成器 + 手机播放响度处理；ElevenLabs 旁白 + faster-whisper 逐词对齐；可导入自己的音乐并按节拍剪辑；截屏真实产品界面并动画化；9:16 / 1:1 / 4:5 / 16:9 分别排版（非裁切）；闭式弹簧缓动 + 可选运动模糊；长片可多 agent 并行分场。
- 产出物：`pieces/<name>/` 工程、自包含 `index.html`、关键帧表、音频 stem、多格式 MP4、review 报告。
- 依赖：Claude Code、Node 18+、Playwright + Chromium、PATH 中的 ffmpeg；旁白另需 Python + faster-whisper，可选 ElevenLabs connector。
- 优势：审批节点多，做出来"可预测"；有量化验收指标；多格式适配最细。
- 局限：需要用户逐轮确认，交互成本高；WebGL 风格仍在 roadmap；渲染链路依赖 Playwright 环境。
- 适用：品牌解释片、产品发布短片、要求镜头节奏和风格一致性的商业内容。
- 不适用：不想逐帧确认、只要一个 prompt 出片的用户。
- 常用入口：`/animate a 45-second history of the bicycle, cut paper`；工具链 `tools/build.mjs`、`export.mjs`、`review.mjs`、`compare.mjs`。
- 许可：MIT。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：用单个 canvas 程序化绘制、逐帧确定性渲染 MP4 的七风格讲解动画 skill。
- **核心优势**：单文件 canvas + 五步审批 + 量化验收，支持参考图风格克隆与 9:16 / 1:1 / 4:5 / 16:9 分别排版。
- **适合场景**：竖屏科普、原理讲解、不想出镜的频道与产品短片。
- **使用提醒**：需 Node 18+、Chromium、ffmpeg；配音走 ElevenLabs；必须逐轮确认，交互成本高。
- **结论**：竖屏讲解片最省事（图片结论）。

---

## 4. Vibe Knowledge Film（HeyChengC/vibe-knowledge-film）

- 仓库：https://github.com/HeyChengC/vibe-knowledge-film
- 定位：复刻抖音「Vibe 知识大赏」类短片。给选题或成稿文案，先看 30 秒样片再决定做全片。
- 两种画风（不是通用风格库）：
  - `C` 夜曲：深色空间 + 连续缩放摄影机 + 图形/点阵演绎抽象关系，适合底层科学原理、机制。
  - `B` 寓言：三层视差插画舞台 + 色块角色，把实验/故事直接演出来，适合心理、行为类逻辑。
- 工作机制：文案 → 选画风 → 字幕稿 + 分镜表 → 建代码工程 → 出约 30 秒样片 + 关键帧拼图 → 用户确认 → 全片；音效按画面事件自动配，BGM 可另加。字体用 OFL 开源字体，首次需 `get_fonts.py` 下载。
- 技术栈：Canvas + JS 逐帧 → 本机 Chrome 截图 → ffmpeg 合成 → 混音。
- 产出物：样片、关键帧拼图、完整短片工程；示例含《折叠》（蛋白质折叠）与《鸽子的迷信》（斯金纳实验）。
- 依赖：Google Chrome、ffmpeg、Python + requirements.txt + Playwright。
- 优势：垂直场景极致收敛，中文文案直接可用；样片确认机制降低返工。
- 局限：只有 2 种画风；不适合产品演示、品牌广告；`references/analysis.md`、`prompts.md` 及两段对照示例的文案/画面版权属原作者，不可当自己作品发布。
- 适用：知识科普账号、抖音/B站知识区内容、科研机制讲解。
- 不适用：多风格商业广告、需要真实产品截屏的片子。
- 常用入口：`python scripts/new_film.py <工程目录> --world C`；`python engine/render.py <工程目录> --serve / --sheet 16`。
- 许可：引擎/脚本/文档方法 MIT；部分参考分析文档与示例有第三方版权限制。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：复刻抖音 Vibe 知识大赏的中文科普短片工具，先出 30 秒样片再决定做全片。
- **核心优势**：中文文案直接可用，样片确认降低返工，音效按画面事件自动配。
- **适合场景**：知识科普账号、抖音/B 站知识区、科研机制讲解。
- **使用提醒**：只有「夜曲 C / 寓言 B」2 种画风；部分示例文案与画面版权属原作者，不可当自己作品发布。
- **结论**：做中文知识号就用它，别当通用风格库。

---

## 5. MG Styles 15（Vincentwei1021/mg-styles-15）

- 仓库：https://github.com/Vincentwei1021/mg-styles-15
- 定位：15 套商业 MG 动态设计风格的「完整开源样板间」：每套含成片、风格说明、完整提示词、全部源码、配乐脚本。
- 15 种风格：01 逐帧手绘/线条沸腾；02 等轴 2.5D；03 扁平矢量；04 线条动画；05 3D 渲染系（Blender）；06 形变动画；07 粗描边贴纸人科普 MG；08 赛博朋克 HUD/FUI；09 拼贴剪贴；10 弥散渐变/玻璃拟态；11 几何构成/包豪斯；12 复古 80s Synthwave/VHS；13 像素风；14 液态流动；15 综艺花字（9:16）。
- 工作机制：每个片子是一个网页，暴露 `window.renderAt(t)` → 无头 Chrome 逐帧截图 → ffmpeg 合成 → `audio.py` 在同一组 cue 上合成音乐/音效 → 第二个 AI 按 `rubric.md` 评审并改两轮（原片终评 7.57–8.21/10）。
- 声音：不用生图/生视频模型；画面用 SVG / Canvas / WebGL / Three.js（3D 那支用 Blender）；音乐音效由代码合成，15 支配乐共用 103 个真实乐器采样（VCSL）。
- 提示词结构：`Creative seed`（可替换为自己的故事/品牌/文案/配色/时长/竖屏）、`Signature features`（决定风格辨识度，勿删）、输出规格、技术路线；附 `template.md` 写新风格。
- 产出物：10 秒成片 ×15、提示词、可运行源码、`harness/render.mjs`、`lib/audio` 工具包、`rubric.md`。
- 依赖：Node 22.12+、Google Chrome、ffmpeg、Python 3.11+；3D 那支需 Blender；字体不在仓库，需按 `assets/fonts/README.md` 自备。
- 优势：可直接抄完整提示词和源码，学习价值高；配乐合成本身可复用；许可宽松（MIT）。
- 局限：是「风格样板 + 提示词库」，不是自动化 skill；同一提示词每次成片不同，一次运行通常达不到原片完成度；站点约 575 MB。
- 适用：想学某种商业 MG 风格怎么做、需要高质量提示词模板、想复用渲染/配乐工具链。
- 不适用：想一句 prompt 就拿到成片的用户。
- 许可：自有代码/提示词/文档/成片 MIT；第三方采样、HDRI、纹理、照片、地图数据 CC0/公有领域；字形轮廓 OFL。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：15 套商业 MG 动态设计风格的完整开源样板间：成片 + 提示词 + 源码 + 配乐脚本。
- **核心优势**：可直接抄完整提示词和源码，配乐由代码合成，MIT 许可宽松。
- **适合场景**：想学某种商业 MG 风格怎么做、复用渲染/配乐工具链。
- **使用提醒**：不是自动化 skill，同一提示词每次成片不同；站点约 575 MB；字体需自备。
- **结论**：当教材和源码库用，不要指望一句 prompt 出片。

---

## 6. HyperFrames（heygen-com/hyperframes）

- 仓库：https://github.com/heygen-com/hyperframes
- 定位：HeyGen 开源的 AI 视频编辑器 + 确定性渲染框架。「Write HTML. Render video. Built for agents.」
- 工作机制：HTML 定义合成（`data-composition-id` / `data-start` / `data-duration` / `data-track-index`），动画接 GSAP / CSS / Lottie / Three.js / Anime.js / WAAPI / 自定义帧适配器；headless Chrome 逐帧 seek，FFmpeg 编码。相同输入 → 相同输出，适合 CI 与回归测试。无需 React。
- 三种使用方式：本地 CLI（`npx hyperframes ...`）、coding agent skills（Claude Code / Codex / Cursor / Gemini CLI 等）、Desktop Studio（Mac/Windows/Linux）；另有 `npx hyperframes share` 生成评审链接（每个 workspace 5 个免费项目）、AWS Lambda 分布式渲染。
- 官方 skills 数量随版本变化：早期 README 记 9 个；2026-12-07 核实时 skills.sh / skill-sets.md 显示仓库共 22 个（agentshipped 记 21 个 published），main 分支 `skills/` 下有 9 个主技能。`/hyperframes` 是总契约 + 参考；核心集由 `npx hyperframes skills update` 安装。详见下方「官方 skill 家族专题」。
- Catalog：转场、叠加、字幕、图表、地图、效果的可复用块。
- 产出物：可编辑 HTML 工程、确定性 MP4、评审链接。
- 依赖：Node ≥22.19；本地渲染需 Chrome/Chromium + FFmpeg；完整源码仓库用 Git LFS（回归基线约 240 MB）。
- 优势：工程化和确定性最强；agent 天然会写 HTML；可接入 CI / Lambda；无按渲染次数收费。
- 局限：更偏「框架/底盘」而非风格库，风格需要自己写或套 catalog；Studio 浏览器编辑器仍在演进。
- 与 OpenMotion 的关系：定位相邻（都是 HTML→视频），OpenMotion 更偏参考复刻与叙事工作室，HyperFrames 更偏可确定性渲染的底层引擎与编辑器。OpenMotion 可导入 HyperFrames 项目 ZIP。
- 适用：需要规模化、可回归、可云端渲染的视频生产系统。
- 不适用：只想拿现成风格做一条片子的用户。
- 许可：Apache-2.0。
- 本机状态：未安装。

### 官方 skill 家族专题（2026-12-07 补录，来自 skills.sh 累计安装榜图片）

图片 8 个技能中 **5 个出自同一套系统** `heygen-com/hyperframes`，均是同一仓库的独立 skill，不另建条目。安装量为 skills.sh 累计值（图片读取日 2026-12-05；网页 2026-12-07 复核），累计数会继续增长。

| 图片名次 | 技能 | 图片安装量 | skills.sh 复核 | 定位 |
|---:|---|---:|---:|---|
| 01 | `hyperframes-cli` | 180 万 | 1.8M | CLI 命令契约：脚手架、查帧、改时间线、预览、渲染、分享、项目历史 |
| 02 | `hyperframes` | 180 万 | 1.8M | 主入口：渲染契约、工作循环、各类视频需要什么 |
| 03 | `media-use` | 170 万 | 1.7M | 素材管家：音乐、音效、配音、画面、转写、抠图、调色，配齐再开工 |
| 04 | `hyperframes-registry` | 160 万 | 1.6M | 组件库：约 450 个可编辑块与组件，装上直接拼进视频 |
| 07 | `hyperframes-animation` | 100 万 | 1.0M | 动画规则：原子配方 + 多阶段蓝图 + 场景转场 + 各运行时适配器 |

**① `hyperframes`（主入口，总契约）**
- 首次进入应读它，再按任务路由到 cli / registry / media-use / animation。
- 渲染契约：`index.html` 为根合成，`compositions/` 每个子合成一个场景，`assets/` 放媒体与字体；时长取根的 `data-duration`；每个合成构建暂停时间线并注册 `window.__timelines["<id>"]`。
- 禁止项：`Date.now()`、未播种 `Math.random()`、网络请求、定时器、`repeat: -1`；`.clip` 上不 tween `display` / `visibility` / `autoAlpha`；不在 GSAP 已控元素上写 CSS transform；素材调色走 `media-treatment` 而非 CSS filter。
- 工作循环：`memory --json` → 已有项目先 `history --since mine` → 超 15 秒叙事片先出三条故事线供选 → `SPEC.md` 把形容词数字化 → `check --json` 逐条修 → `snapshot --review` → 预览批准后才渲染。
- 默认：1920×1080 @ 30 fps；新片不主动加旁白/字幕/新比例；署名 desktop app 时不叫 Studio。

**② `hyperframes-cli`（命令层）**
- 依赖 Node.js 22.19+ 与 FFmpeg；所有 `npx hyperframes <cmd>` 实际跑 skill 内的 `plugin-cli.mjs`；失败打印 `Fix:` 行并退出非零。
- 命令按作业分组：`init` / `capture` 起项目；`info` / `compositions` / `timeline --json` / `docs` 读项目；`lint` + `check --json` 做门禁（lint 未清时布局与对比度审计不跑，「0 samples」等于没查）；`snapshot` / `keyframes` / `compare` / `audio` 看画面。
- 时间线编辑：`timeline move|trim|split|set|duplicate|delete <ref> --plan --json` 先预览再执行；批量用 `timeline apply plan.json`；每次输出 `receipt`，`timeline undo receipt.json` 回退；重叠或被拒时先移邻居或抬根 `data-duration`（无命令自动改）。
- 交付：`preview --background`（给 URL 等确认）、`render --quality draft|looks|delivery`、`cloud render` / `lambda` / `cloudrun`、`share` / `publish` / `cloud`。渲染后用 `ffprobe` 核对时长与尺寸。
- 无人值守：必须 `--cli-version <exact>` 锁版本；`_meta.updateNotice` 每次对话只转达一次；`validate` / `inspect` / `layout` 是废弃别名。

**③ `media-use`（素材层）**
- 统一入口：`npx hyperframes media-use resolve --type <type> --intent "<需求>" --project <dir>`；先 `--candidates` 列可复用资产，再决定复用 / 摄入 / 采用。素材落盘为项目文件（`resolve`→`.media/`，`generate`→`--out`，音频引擎→`assets/`），**渲染不联网**。
- 免费来源：HeyGen 曲库 10,000+ 首、素材搜索 75,000+（需登录）、Openverse 音效（CC BY 需署名）、内置音效、Voice Turbo 免费 3 分钟/月、`tts`（Kokoro 本地）、`transcribe`（Parakeet / Whisper）。
- 付费 `generate`：音乐、图片、数字人、视频、lipsync；需 `auth status` → `auth login`；`HEYGEN_API_BASE` 存在时由宿主付费，不再索要登录。有额度上限可写 `.hyperframes/credit-limit.json` 为 `{"credits": N}`。
- 本地自带 key：MusicGen / Lyria（Gemini）做音乐，mflux 或 Codex 做图，LTX 做镜头，Kokoro 做语音。
- 真实素材调暗、发灰、要复古印刷感、要遮脸或要做揭示 → 一律走 `media-treatment`，不用 CSS / SVG / `.cube` 代替。
- Logo 只用 theSVG / GitHub avatar / favicon，**不重画**。每做完一段扫一次具体缺口（文字无旁白、emoji 代图标、占位图、静默剪辑、10 秒以上无音乐、色偏），一次性提议，用户说「保留」就不提。

**④ `hyperframes-registry`（组件层）**
- 约 450 个可编辑块与组件，安装后就是项目里的普通源码，可改可裁可换风格。
- 搜索：`catalog --query "<英文>" --json`（本地、不外发；默认 `words` 只匹配用词，`--on-device` 需一次性约 33 MB 下载做语义排序，须用户同意）；安装：`add <name> --json`（需联网）；`add <tag>` 批量装同类。英文索引，非英文视频也要用英文搜。
- 块（自带时间线的场景）装到 `compositions/<name>.html`，用 `data-composition-src` + 同 id + `data-start` / `data-duration` 挂载；组件装到 `compositions/components/`，复制 markup/style/script 进场景。变量用 `data-variable-values` 或 `add --vars '{"title":"…"}'`。
- 覆盖：转场、叠加与下三分之一、标题卡与动态字、社交/聊天/UI 卡、代码/图表/数据/地图、3D/shader/背景、动效原语、字幕样式、运镜、产品演示道具、纹理粒子效果。
- 找不到合适项：先用 `feedback --search-miss --wanted "<效果描述>" --tier <tier>` 报告缺口，再考虑手写；不要静默手搓。

**⑤ `hyperframes-animation`（动画规则层）**
- 把全部动效知识收在一个 skill：`rules`（原子配方）、`blueprints`（多阶段场景模板）、`transitions`（场景间转场）、`techniques`（更宽的运动设计模式）、`adapters`（各运行时 API）。
- 默认做法是组合原子规则；只有需要完整场景时才加载蓝图。组合契约（data 属性、子合成、确定性）归 `hyperframes-core`。

**关键核实与风险**
- **版本漂移**：仓库技能已从早期 9 个扩到 22 个，新增 `hyperframes-core`、`hyperframes-creative`、`hyperframes-keyframes`、`motion-doctrine`、`captions-overlay` 等；skills.sh registry 可能滞后于仓库，官方建议 `npx hyperframes skills update`。
- **`hyperframes-animation` 在 main 分支已无 `skills/hyperframes-animation/SKILL.md`（HTTP 404）**，但 skills.sh 仍提供其完整文档。安装前先确认当前仓库是否还有该 skill；动画知识已拆到 `motion-doctrine` / `hyperframes-keyframes` 等新技能。
- 这些 skill 启动时会向 HyperFrames 发使用统计（提示用户可拒绝）；技能包内含脚本，只装官方与可信来源，与图片底部提醒一致。
- 本库仅归档分析，**未安装**任何上述技能。

### 五字段速览（统一格式）

- **定位**：HeyGen 开源的 AI 视频编辑器 + 确定性渲染框架，写 HTML 逐帧出 MP4。
- **核心优势**：相同输入相同输出，可接 CI/Lambda；官方 22 个 skill 家族覆盖 CLI、素材、组件、动画全链路。
- **适合场景**：规模化、可回归、可云端渲染的视频生产系统，以及多数视频 skill 的渲染底盘。
- **使用提醒**：Node ≥22.19 + Chrome + FFmpeg；偏底盘，风格需自己写；hyperframes-animation 源文件已 404，需 skills update；启动有使用统计。
- **结论**：搭生产线的底座；只装官方与可信来源。

---

## 7. Remotion Skills（remotion-dev/skills）

- 仓库：https://github.com/remotion-dev/skills
- 定位：Remotion 官方维护的 14 个 Agent Skill，沉淀 Remotion 项目最佳实践。不是独立动画工具，而是框架使用规范。
- 14 个技能：
  - `/remotion-best-practices`（总入口，不确定用哪个就用它；**skills.sh 累计安装榜第 27 位，约 100 万次，图片第 08 项，本机已安装**）
  - `/remotion-create`（新建项目/合成）
  - `/remotion-markup`（合成、动画、布局、字体、媒体、效果、音频、时序）
  - `/remotion-studio`（启动预览）
  - `/remotion-render`（渲染视频/静帧、导出 OpenTimelineIO）
  - `/remotion-maps`（静态地图、路线动画、GeoJSON、Mapbox/MapLibre/MapTiler、Cesium 3D 飞越）
  - `/remotion-elements`（查找安装可复用视频组件）
  - `/remotion-captions`（字幕）
  - `/remotion-saas`（把视频能力做成 SaaS 的架构）
  - `/remotion-interactivity`（让 Studio 里的元素可选可编辑）
  - `/remotion-docs`（检索官方文档并转 Markdown）
  - `/remotion-license`（许可查询）
  - `/remotion-upgrade`（升级 Remotion 与相关包）
  - `/remotion-multimedia`（Mediabunny 的音视频元数据）
- 安装：`npx remotion skills add`（项目内已装 Remotion）；`npx skills add remotion-dev/skills`；`npx create-video@latest --skills`。
- 优势：官方维护，API 与版本同步；数据可视化 / 数字跳动 / 榜单 / 年度回顾这类 React 数据驱动动画最稳；生态组件可复用。
- 局限：必须先有 Remotion/React 工程；没有"美术风格"预设，视觉全靠自己写；Remotion 商业许可需自行确认（用 `/remotion-license` 查）。
- 适用：数据驱动的视频、年度报告、榜单、需要组件化和多人协作的中大型项目。
- 不适用：零代码用户、追求手绘/电影质感的短片。
- 许可：见仓库；Remotion 本体另有许可条款。
- 本机状态：已安装 remotion-best-practices / docs / markup / render 四个。
- 补充：`/remotion-captions` 是本库第 12 条「Captions 字幕专题」的来源，详见该条。HyperFrames 与 Remotion 在本次后补需求中属于重复项，已跳过新建条目。

### 五字段速览（统一格式）

- **定位**：Remotion 官方维护的 14 个 Agent Skill，沉淀项目最佳实践与渲染规范。
- **核心优势**：官方 API 与版本同步，数据可视化 / 数字跳动 / 榜单 / 年度回顾最稳；本机已装 4 个子技能。
- **适合场景**：已有 Remotion 工程的团队批量出片、组件化协作。
- **使用提醒**：仓库无 LICENSE；只管写法不管设计方向；Remotion 商业许可需 `/remotion-license` 自查。
- **结论**：已有 Remotion 工程，先装它（图片结论）。

---

## 8. Motion Design Skill（LottieFiles/motion-design-skill）

- 仓库：https://github.com/LottieFiles/motion-design-skill
- 定位：通用的动设计"方法论 skill"。Philosophy-first、implementation-agnostic，教 agent 先想节奏/缓动/编排/情绪，再写动画代码。
- 内容结构：
  - `SKILL.md`：8 步检查清单、motion personality 原型、时长/缓动表、属性选择指南、常见模式、质量规则。
  - `director/`：三支柱、迪士尼 12 原则的 UI 改编、情绪→运动映射、编排、叙事结构、上下文适配（平台/无障碍/性能）。
  - `patterns/`：入场/退场、状态反馈（成功/错误/加载/悬停）、环境/循环运动、多元素编排。
  - `reference/`：时长缓动查表、属性选择、质量清单、问题排查。
- 激活场景：UI 动画、微交互、加载/成功/错误状态、滚动触发、品牌动效识别、多元素编排。
- 实现无关：CSS / Framer Motion / GSAP / Lottie / Spring 都能用。要导出 MP4/GIF/WebM/dotLottie/Lottie JSON，官方建议另接 Creator MCP。
- 优势：解决"动画生硬、缓动不对、节奏没设计"的根因；体量小，可叠加到其他任何动画技能上。
- 局限：本身不产出完整视频；偏 UI 场景，叙事短片只借用原则。
- 适用：给按钮/卡片/仪表盘/组件做动效；作为其他动画技能的"手感补丁"。
- 不适用：独立承担整片制作。
- 常用入口：`npx skills add LottieFiles/motion-design-skill`；示例 prompt：`Add a playful entrance animation to these card components`。
- 许可：MIT。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：方法论优先、实现无关的动效「手感补丁」，教 agent 先想节奏缓动再写代码。
- **核心优势**：8 步检查清单 + 时长缓动查表 + 迪士尼 12 原则 UI 改编，CSS / GSAP / Lottie 通用。
- **适合场景**：UI 微交互、加载/成功/错误状态、给其他动画技能补手感。
- **使用提醒**：本身不产出完整视频；导出 MP4 需另接 Creator MCP。
- **结论**：动效生硬就叠它，不要单独用来出片。

---

## 9. Manim Skill（vumichien/manim-skill）

- 仓库：https://github.com/vumichien/manim-skill
- 定位：Claude Code 插件，用四角色 agent 流水线把主题 / 论文 / 数学概念变成 Manim Community 渲染的推导动画。
- 四角色流水线：Main（编排 + summary.md）→ Researcher（并行，提炼概念与视觉节拍 outline.md）→ Planner（先骨架，后按 schema 校验生成 storyboard.yaml）→ Implementer（写 Manim Python，逐场渲染，失败自修复）。
- 输入：`--idea "..."` / `--paper <arXiv id|PDF|URL>` / `--math "..."`；可配 `--voice gtts|openai|elevenlabs`、`--no-voice`、`--no-chrome`、`--transition-s 0.7`、`--quality low|medium|high|4k`、`--storyboard-only`。0.2.0 起默认 gtts + chrome 片头 + 交叉淡化 + 自动字幕。
- 产出物：`out/<name>/video.mp4` + `storyboard.yaml` + 每场 `.py` + 旁白稿 + `summary.md`。
- 依赖：Windows 10/11 或 Linux/macOS；Python 3.11+；Claude Code；Git；插件安装后必须再跑 `install.ps1` / `install.sh` 建 venv（uv + manim + pycairo + numpy + TTS/ingest deps）。推荐 MiKTeX，否则 `MathTex` 静默渲染为空。pycairo 失败需 MSVC Build Tools 或 Conda。启动 Claude 前要激活插件 venv。
- 优势：论文/数学场景唯一专门方案；schema 约束的分镜契约；自带 6 个参考样例；支持 GEPA 提示词优化。
- 局限：Windows 优先、环境坑最多；不适合逐帧 MG 精修、真人视频、3D 建模；渲染失败需自修复预算内解决。
- 适用：数学 theorem 可视化、物理推导、论文核心结果讲解、教学课件。
- 不适用：商业广告、人物故事、3D 产品动画。
- 许可：Apache-2.0（Manim Community 亦 Apache-2.0）。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：四角色 agent 流水线，把主题 / 论文 / 数学概念变成 Manim 推导动画。
- **核心优势**：论文/数学场景唯一专门方案，schema 约束分镜，渲染失败自修复。
- **适合场景**：数学定理、物理推导、论文核心结果、教学课件。
- **使用提醒**：Windows 优先；插件后必须建 venv 并装 LaTeX/MiKTeX，否则 MathTex 静默空白；pycairo 易踩坑。
- **结论**：做理科推导就它，环境坑最多。

---

## 10. Three.js Skills（CloudAI-X/threejs-skills）

- 仓库：https://github.com/CloudAI-X/threejs-skills
- 定位：13 个 Three.js 编码知识技能，目标是让 agent 写出「在当前安装版本真能跑」的代码，而不是训练数据里的旧 API。
- 版本基线：three.js r186（`three@0.186`）、React Three Fiber 9.8 + drei 10.7、gltf-transform 4.5。WebGLRenderer 为主，WebGPU / TSL 并列覆盖。
- 13 个模块：`threejs-fundamentals`（场景/相机/渲染循环）、`geometry`、`materials`、`lighting`、`textures`、`animation`、`loaders`、`shaders`、`postprocessing`、`interaction`、`performance`、`react-three-fiber`、`asset-pipeline`。
- 每个 skill 的固定结构：Quick Start 可运行示例 → API 与示例 → WebGPU/TSL 对照 → Common Mistakes（旧模式 → r186 修正 + 原因）→ See Also。
- 为什么需要：r160→r186 有 `RGBELoader`→`HDRLoader`、`Clock`→`Timer`、`PostProcessing`→`RenderPipeline`、WebGL1 移除等破坏性变更。
- 验证方式：对照 `three@0.186.1`、`@react-three/fiber@9.8.2`、`@react-three/drei@10.7.9`、`gltf-transform@4.5.1`、`gltfjsx@6.5.3`，检查 import 路径、类存在性、ES 模块解析、shader chunk 名、CLI 参数。
- 优势：解决模型"凭记忆写旧 API"的问题；覆盖从基础到性能优化与资产管线全链路。
- 局限：这是知识/参考技能，不直接生成视频；真实 3D 动画仍需配合渲染/录制链路（如 HyperFrames / Remotion / OpenMotion）；粒子/发光等效果要自己实现或让 agent 写代码。
- 适用：3D 场景、粒子、着色器、后期特效、glTF 资产优化的代码生成。
- 不适用：零基础用户想"打字直接出 3D 视频"——需要先有承载渲染的视频工程。
- 常用入口：`npx skills add cloudai-x/threejs-skills`；手动复制到 `~/.claude/skills/`。
- 许可：MIT。
- 本机状态：未安装。

### 案例与源码补充层：threejs.cc（2026-12-07 补录）

- 站点：https://threejs.cc —— 标题 `Three.js Examples — 1,278 Demos, Games & Open Source`。
- 性质：**第三方案例目录 / 灵感库**。不是 Three.js 官方站，不是教程站，没有系统学习路径或 Beginner/Advanced 分级；界面主体英文（个别项目如 `Cell Atlas` 明确支持中英文）。
- 规模：1,278 个 Demo / 浏览器游戏 / 开源项目。已确认主题栏目 `Science & Education`（30 cases，链接 `/en/topic/science-education/`）；实际内容流混排以下 5 类：
  1. **VFX / 法术特效**：`VFX Playground` 1 / 2 / Extended、`Ability Casting`、`Hand Cast`（支持 MediaPipe 手势）、`Elemental Sandbox`、`Geometry Painter`。
  2. **程序化建筑 / 城市**：`Facade Crafter`、`VolumeCraft`、`The Vessel`、`Floorcraft`、`Neon District`、`Neo Kyoto`、`Japanese Temple Generator`、`Procedural Buildings`。
  3. **环境模拟源码**：`Cinematic Rainstorm`、`Real-time Snowfall`、`Procedural Ocean` / `Ocean Simulation`、`Soil and Terrain Studio`、`Milky Way`、`Procedural Ivy Generator`、`Procedural Bookcase`。
  4. **浏览器游戏 / 角色**：`NEON BREACH`（单文件程序化 FPS）、`AI Overrun: Living City`、`Soldier Third Person`、`Cold Signal`、`Circus Maximus`、`Sumiro`、`A Journey`。
  5. **科学教育可视化**：`The Scale of Everything`（夸克→星系尺度缩放）、`Cell Atlas`、`The Plane of Focus`（焦平面 + WebXR）、`Earth Forces`、`The Long Now: From Stone Tools to AI`。
- 源码入口：多数案例详情页直接给出 GitHub 仓库。主要来源为 `achrefelouafi` 系列（VFX / 建筑 / 天气源码），另有 `SHBT2025/weilaifpsm4`（FPS）、`Yusufkuscu/cold-signal`、`acher249/codevember-2026`。代表仓库：
  - `achrefelouafi/VFXPlayground2Gen2ThreeJS`
  - `achrefelouafi/AbilityCastingThreeJS`
  - `achrefelouafi/Facade-crafter-threejs`、`achrefelouafi/building-configurator-threejs`
  - `achrefelouafi/CyberCityThreeJS`（Neo Kyoto）、`achrefelouafi/ProceduralBuildingsThreeJS`
  - `achrefelouafi/RainSystemThreeJS`、`achrefelouafi/SnowSystemThreeJS`、`achrefelouafi/WaterThreeJS`、`achrefelouafi/GrassSystemThreeJS`
- 与 13 个知识模块的对应关系（用于按效果反查应加载哪个 skill）：

| 案例类型 | 主要对应模块 | 次要模块 |
|---|---|---|
| VFX / 法术 / 粒子 | `shaders`、`animation` | `postprocessing`、`performance` |
| 程序化建筑 / 城市 / 地形 | `geometry`、`materials` | `textures`、`asset-pipeline` |
| 雨 / 雪 / 海洋 / 星空 | `shaders`、`textures` | `animation`、`performance` |
| 浏览器游戏 / 角色控制 | `interaction`、`animation` | `performance`、`react-three-fiber` |
| 科学可视化 / 尺度演示 | `threejs-fundamentals`、`geometry` | `lighting`、`interaction` |
| WebXR / AR / VR（`The Plane of Focus`、`Neo Kyoto`） | `interaction`、`threejs-fundamentals` | `lighting` |

- 推荐调用顺序（案例驱动 3D 特效）：
  1. 在 threejs.cc 按目标效果挑 1–2 个案例，打开 `/en/item/...` 详情页，取在线 Demo 与 `Source code` 链接。
  2. 让 agent 读源码，只提取几何 / 材质 / 着色器 / 粒子 / 交互的关键实现，**不要整仓复制**。
  3. 用 Three.js Skills 的 r186 基线与 Common Mistakes 校准：import 路径、`HDRLoader`、`Timer`、`RenderPipeline`、WebGL1 移除、WebGPU/TSL 对照。
  4. 将校准后的场景代码交给 HyperFrames / Remotion / OpenMotion 工程渲染出片；需要真实模型时先经 Blender MCP 产出 `.blend` 资产。
- 局限与风险：
  - 非官方、英文、无课程；案例多为个人或 AI 辅助创作（页面标注 Fable 5.2 / Gemini 4 Neon / Spawn 等），代码质量与正确性参差，**不能当作正确 API 的权威来源**。
  - 案例源码版本不一，可能早于 r186；必须经本 skill 校准后再用。
  - 每个源码仓库许可不同，**不可默认 MIT**；商用前逐仓核对 LICENSE，尤其游戏素材与第三方模型。
  - Demo 外链（vercel / chatgpt.site / spawn.co / chirostudio.xyz 等）可能失效；页面不提供打包下载。
  - 只提供「效果参考 + 源码线索」，不产出视频，也不替代 API 知识技能。
- 组合定位：`threejs.cc`（案例 / 源码灵感）→ `Three.js Skills`（r186 正确性）→ `Blender MCP`（可选真实资产）→ `HyperFrames / Remotion / OpenMotion`（出片）。
- 核实：2026-12-07，来源 https://threejs.cc 首页及案例详情页外链。

### 五字段速览（统一格式）

- **定位**：13 个按 r186 校准的 Three.js 编码知识技能，让 agent 别凭记忆写旧 API。
- **核心优势**：每模块含 Quick Start + Common Mistakes，覆盖基础到性能与资产管线；可挂 threejs.cc 案例层。
- **适合场景**：3D 场景、粒子、着色器、后期、glTF 优化的代码生成。
- **使用提醒**：不是视频生成器，出片要配 HyperFrames/Remotion；threejs.cc 源码版本与许可需逐仓核对。
- **结论**：写对 3D 代码用它，出片还要另接渲染链路。

---

## 11. ElevenLabs Skills（elevenlabs/skills）｜2026-12-05 补录

- 仓库：https://github.com/elevenlabs/skills
- 定位：ElevenLabs 官方 Agent Skills 集合，遵循 Agent Skills 规范，可用于兼容的 AI coding assistant。不是视频生成工具，而是**配音 / 音频层**：把文字变成语音、音乐、音效，或翻译配音。
- 安装：`npx skills add elevenlabs/skills`。
- 12 个官方 skill：
  - `text-to-speech`：文字转语音，90+ 语言，主角。
  - `speech-to-text`：带时间戳的音频转写。
  - `speech-engine`：给自定义 LLM / chat agent 加实时语音对话。
  - `realtime`：在 ElevenLabs Realtime 模型上跑 agent，或迁移 OpenAI Realtime 语音应用。
  - `migration`：把语音代码从其他平台迁到 ElevenLabs（当前支持 OpenAI TTS 与转写）。
  - `agents`：构建对话式语音 AI agent。
  - `sound-effects`：按文字描述生成音效。
  - `music`：AI 作曲生成音乐轨道。
  - `voice-changer`：语音转换（speech-to-speech）。
  - `voice-isolator`：去噪、分离人声。
  - `dubbing`：视频/音频翻译配音，保留原说话人音色。
  - `onboarding` / `setup-api-key`：从零接入或修复 API key。
- 认证：所有 skill 需要 `ELEVENLABS_API_KEY`。官方建议先在项目目录跑 `npx -y @elevenlabs/cli@latest onboard init`，自动登录并写入项目 env 文件。
- SDK：Python `pip install elevenlabs`；JS/TS **必须** `@elevenlabs/elevenlabs-js`（不要装已过时的 `npm install elevenlabs` v1.x）；CLI `npm install -g @elevenlabs/cli` 或 `brew install elevenlabs/tap/elevenlabs`。
- 配音核心参数（`text-to-speech`）：
  - `stability` 0–1（默认 0.5）：低 = 情感起伏大，高 = 稳定可预测。
  - `similarity_boost` 0–1（默认 0.75）：越接近原声，越可能放大杂音。
  - `style` 0–1：仅 v2/v3 支持，v4 不支持。
  - `speed` 0.25–4.0（默认 1.0）：REST API 范围；Agents Platform 限制 0.7–1.2；**v4 不支持**。
  - `use_speaker_boost`：默认 true，增强清晰度与相似度。
  - `clone_strength`：仅 v4 微调的专业声音克隆使用。
- 模型：`eleven_v4`（默认，90+ 语言，最高质量，支持情感与 audio tags）、`eleven_v4_turbo`（~100ms，实时）、`eleven_flash_v2_5`（32 语言，~75ms，最低延迟/成本）、`eleven_flash_v2`（英语，~75ms）、`eleven_multilingual_v2`（29 语言，长文本稳定）、`eleven_v3`（70+ 语言，上一代表现力模型）。`turbo_v2_5` / `turbo_v2` 已被 Flash 取代。
- **停顿 / 节奏控制（修正用户理解）**：`eleven_v4` 不支持 SSML、不支持 `speed`、不支持 `style`。节奏靠文本层控制：省略号制造停顿、大写强调、`[whispers]` / `[excited]` / `[sighs]` / `[laughs]` 等 audio tags 控制情绪与表演。要精确 `speed` 数值必须改用 v2/v3 模型。
- 其他能力：`language_code` 指定发音语言（`multilingual_v2` 不支持）；`apply_text_normalization` 控制数字/日期读法；`audio_effects` 支持 filter preset、distance、reverb、背景噪声、声像 pan；`previous_text` / `next_text` 做多段请求拼接（Request Stitching），消除拼接处爆音与突兀停顿；流式 `stream()`；输出格式从 mp3_44100_128 到 pcm_48000、ulaw/alaw 电话格式。
- 音色选择：默认 George（`JBFqnCBsd6RMkjVDRZzb`），另有 Sarah、Daniel。必须先列出项目可用声音，**不要凭记忆写 voice_id**；免费套餐可用 premade 声音但不能用 Voice Library（402 `paid_plan_required`）；Rachel / Charlotte / Josh 等已退役。
- 核心流程：先 onboarding / 校验 key → 选模型与 voice_id → 设 voice_settings 或 audio tags → 合成 MP3 → 用 `x-character-count` 响应头追踪字符消耗。
- 常见错误：401 key 无效、422 参数/voice_id/model_id 错误、429 限流。
- 优势：官方维护、有 eval 框架（trigger + functional，需 Cursor Agent CLI）、Python/JS/CLI 三套示例、声音与后期效果最全。
- 局限：需要付费 API key 与网络；v4 没有 speed/SSML；免费套餐声音受限；字符消耗产生费用；本身不出视频，需与 Remotion / HyperFrames / Animate 等组合。
- 适用：AI 配音、多语言旁白、有声书、音效音乐生成、语音 agent。
- 不适用：零成本离线出片、需要精确 SSML 停顿控制但不愿换模型。
- 常用入口：`npx skills add elevenlabs/skills` → `text-to-speech`；CLI 示例 `elevenlabs text-to-speech convert --voice-id <id> --text "..." --model-id eleven_v4 --output output.mp3`。
- 许可：MIT。
- 本机状态：未安装；需要 `ELEVENLABS_API_KEY`。

### 五字段速览（统一格式）

- **定位**：ElevenLabs 官方 12 个音频 skill，负责 TTS/STT/音效/音乐/变声/翻译配音，不生成视频。
- **核心优势**：90+ 语言，声音与后期效果最全，有 eval 框架与 Python/JS/CLI 三套示例。
- **适合场景**：AI 配音、多语言旁白、有声书、音效音乐、语音 agent。
- **使用提醒**：需 ELEVENLABS_API_KEY 按字符计费；v4 不支持 speed / SSML / style，停顿靠 audio tags。
- **结论**：配音层首选，别指望 v4 精确调语速数值。

---

## 12. Captions 字幕专题（remotion-captions）｜2026-12-05 补录

- 仓库：https://github.com/remotion-dev/skills/tree/main/skills/remotion-captions
- 定位：Remotion 官方字幕子技能（`remotion-captions`，版本 4.0.548）。处理**转写 → 对齐 → 显示 → 导入**全链路。本次作为「Captions：自动对齐字幕、高亮关键词」的对应实现单独详述，不重复安装。
- 数据契约：所有字幕必须转成 `Caption` JSON 类型（`import type { Caption } from "@remotion/captions"`）：`text`、`startMs`、`endMs`、`timestampMs`、`confidence`、`pageBreakAfter?`。
- 自动对齐：用 `@remotion/whisper-webgpu` 在本机 GPU 跑 Whisper。CLI：`npx remotion whisper transcribe public/video123.mp4` → 生成 `public/video123-captions.json`。Node 脚本用 `transcribe()` + `toCaptions()`；浏览器用 `resampleTo16Khz()`。需要兼容 GPU；ONNX Runtime Node 版不支持 Linux arm64。
- 模型：`small.en` 为英语默认；其他语言用多语言模型如 `small` 并显式传 `language`，**不支持自动语言检测**。
- 时间轴原则：每个原始音频/视频单独转写，时间戳相对该源文件开头；即使片段被裁剪也不重算，不加合成层偏移、不把多段转写压平为全局时间。
- 显示：用 `npx remotion elements use https://www.remotion.dev/elements/captions/basic-captions/` 安装 Basic Captions 元素（依赖 `@remotion/captions`），生成 `basic-captions.element.tsx`（不要手改）。把元素放进 `Interactive.create({layout:'absolute-fill'})` 包装的组件里，同一素材的剪切/变速/裁剪只保留一份字幕源，Studio 中仍可编辑。
- **关键词高亮（修正用户理解）**：官方 Basic Captions 是「同步白字 + 半透明灰底」的基础样式，并非开箱即用的关键词高亮。逐词 / 关键词高亮需要基于 `Caption` 的 `startMs`/`endMs` 与当前帧比对，自行实现样式或在 Remotion Elements 目录里挑选更合适的字幕元素。字幕文本对空格敏感，`text` 字段每个词前要包含空格。
- 导入：`import-srt-captions.md` 处理 `.srt` 转 `Caption` JSON。
- 完成后应加载 `remotion-best-practices` 并打开 Remotion Studio 检查。
- 优势：本地 GPU 转写、不依赖云端 ASR；时间戳契约统一；与 Remotion 剪辑 / Studio 深度集成，剪辑点变化不用重对齐。
- 局限：必须 GPU；Linux arm64 受限；不自动检测语言；关键词高亮不是默认能力；属于 Remotion 生态，不能脱离 Remotion 单独使用。
- 适用：Remotion 项目的自动字幕、逐词同步、SRT 导入、后续高亮样式开发。
- 不适用：非 Remotion 工程、无 GPU 环境、想要开箱即用的花字高亮（可看 MG Styles 15 的综艺花字或 Animate 的字幕系统）。
- 许可：随 Remotion Skills 仓库。
- 本机状态：已随 Remotion Skills 收录；未单独安装 `remotion-captions`（本机已装的是 best-practices / docs / markup / render）。

### 五字段速览（统一格式）

- **定位**：Remotion 官方字幕子技能，覆盖转写 → 对齐 → 显示 → SRT 导入全链路。
- **核心优势**：Whisper WebGPU 本地转写，Caption JSON 时间戳契约，剪辑变速不用重对齐。
- **适合场景**：Remotion 项目的自动字幕与逐词同步。
- **使用提醒**：必须 GPU，Linux arm64 受限，不自动检测语言；关键词高亮不是开箱能力，需自行实现。
- **结论**：字幕对齐稳，花字高亮要自己写。

---

## 13. OpenMontage（OpenMontageInc/OpenMontage）｜2026-12-06 补录

- 仓库：https://github.com/OpenMontageInc/OpenMontage
- 核实星数：约 85,860（用户原文写 8.0 万，已过时）。
- 定位：自称「首个开源 agentic 视频生产系统」。把 AI coding assistant 变成完整视频制片厂：研究 → 提案 → 脚本 → 分镜 → 素材 → 剪辑 → 合成 → 质检。不是单 prompt 出片段，而是端到端生产线。
- 规模：标题称 12 条流水线、100+ 工具、700+ agent skill / 生产知识文件；README 表格明确列出 11 条流水线；提交信息称 181 tool modules、33 video / 29 image / 18 TTS provider、92 Layer 3 skills。统计口径不完全一致。
- 11 条明确流水线：Animated Explainer、Animation、Avatar Spokesperson、Cinematic、Clip Factory、Documentary Montage、Hybrid、Localization & Dub、Podcast Repurpose、Screen Demo、Talking Head。另有 Character Animation 路线（SVG rig + pose library + GSAP + HyperFrames），可能是第 12 条。
- 架构：agent-first。AI assistant 是 orchestrator；YAML pipeline manifest 定义阶段/工具/评审门；Markdown director skill 定义每阶段怎么做；Python 工具提供能力与持久化；JSON checkpoint 支持恢复、decision log、cost snapshot。工具选择按 7 维打分：task fit 30% / quality 20% / control 15% / reliability 15% / cost 10% / latency 5% / continuity 5%。
- 质量治理：human approval gates（proposal / script / scene plan / storyboard）、pre-compose validation（delivery promise、slideshow risk、renderer governance）、post-render self-review（ffprobe、抽帧、音频分析、承诺核验）、budget治理（每动作默认 $0.50 审批、总额默认 $10 cap）。
- 渲染运行时：Remotion、HyperFrames、FFmpeg；proposal 阶段锁定，静默切换视为违规。
- 零 key 路径：Piper TTS 离线旁白 + Archive.org / NASA / Wikimedia Commons + Pexels / Pixabay / Unsplash（免费 key）+ Remotion / HyperFrames / FFmpeg + 内置 word-level 字幕。
- 可选 key：FAL、ATLASCLOUD、KLING、PEXELS、PIXABAY、UNSPLASH、SUNO、ELEVENLABS、OPENAI、XAI、GOOGLE、ARK、HEYGEN、RUNWAY 等。
- 产出物：`projects/<name>/renders/final.mp4`；SRT/VTT/word-level 字幕；research brief、proposal、script、scene plan；各类素材与音乐；质检报告；Backlot 本地看板数据（stage、storyboard contact sheet、asset cost、quality score、replay timeline、events.jsonl）。
- 平台预设：YouTube 16:9 / 4K、Shorts、Reels、Instagram Feed 1:1、TikTok、LinkedIn、Cinematic 21:9。
- 依赖：Python 3.10+（CI 用 3.11）、FFmpeg、patched Node.js（22.23.4+ / 24.22.1+ / 26.12.1+）、coding assistant。安装 `git clone ... && make setup`；无 make 时按 README 手动建 venv + npm install。GPU 路径 `make install-gpu` + `VIDEO_GEN_LOCAL_ENABLED=true`。
- 注意：README clone 地址写 `calesthio/OpenMontage`，页面仓库为 `OpenMontageInc/OpenMontage`，疑似迁移未同步。需升级 pip/certifi 以处理 CA 问题。
- 优势：唯一把研究、素材检索、审批、预算、质检都做成可审计流程的开源系统；支持真实动态素材，不做静态图伪视频。
- 局限：极重、学习曲线陡；本地 LLM 尚未正式支持；高级质量依赖云 API key 与费用（示例 $1.33–$5）；AGPLv3 强 copyleft；统计与链接存在不一致。
- 适用：搭建视频生产线、批量内容工厂、需要审计与预算治理的团队。
- 不适用：只想快速出一条片子的个人用户。
- 许可：GNU AGPLv3。
- 本机状态：未安装。
- 建议（沿用用户原话）：**当目录看，挑两三条流水线用即可**；适合搭生产线的人。

### 五字段速览（统一格式）

- **定位**：开源 agentic 视频生产系统，研究 → 脚本 → 分镜 → 素材 → 剪辑 → 质检全链路。
- **核心优势**：11 条流水线、100+ 工具、审批门与预算治理，产出可审计。
- **适合场景**：搭建生产线、批量内容工厂、需要审计和成本控制的团队。
- **使用提醒**：AGPLv3 强 copyleft；极重，需 Python/FFmpeg/Node；README clone 地址与页面不一致。
- **结论**：当目录看，挑两三条流水线用即可。

---

## 14. video-shotcraft（Vincentwei1021/video-shotcraft）｜2026-12-06 补录

- 仓库：https://github.com/Vincentwei1021/video-shotcraft
- 核实星数：约 25,290（用户原文写 1.9 万，已过时）。
- 定位：给 Claude Code / Codex 的 AI 视频 skill，用 Remotion 生成**电影感、可编辑的产品宣传片**。核心资产是镜头配方库。
- 规模：124 张镜头配方卡、150 个样式 / 动效预览 / demo；镜头库按 10 类组织（opening、camera、typography、effects、interaction、data、ui-entrance、transition、rhythm、outro 等）。README 有 10 类 animated WebP 预览（约 3.4 MB）。
- 镜头卡组织：每卡含 stem、Markdown 简介、样式变体、Remotion demo、时长帧数、品牌替换后终版、多语翻译（EN/CN/JA/TW）、gallery poster 与 library.json 索引。经历一次打磨：原版 8 / 第一版 50 / 第二版 92 / 去掉 66。
- 工作流：产品信息 → 选 skill → 从配方库选镜头 → 分镜/时间表 → Remotion 模板生成可编辑工程 → 节拍同步 + 声音设计 → Motion Workbench 调整 → 渲染 MP4 → 可选剪映/CapCut 导出 → 可选社媒发布（需用户明确请求、先确认平台和文案、dry-run）。
- 声音：SFX 来自 Freesound（致谢 vibe-motion/sound）；已有视频的声音需求会路由到 SFX 搜索。
- 产出物：Remotion 可编辑工程与 MP4、clip 时间线、镜头时长配置、Motion Workbench 工程、剪映导出文件、镜头卡/画廊/poster/contact sheet、Brand.tsx 等品牌件、三语 README 与 SEO 索引。
- 依赖：Remotion、Node/npm、FFmpeg/ffprobe、Python（部分脚本）、webpack；Freesound 音效；可选 Upload-Post 社媒发布。Windows 与新旧 FFmpeg 有兼容修复记录。
- 重要限制：样片 MP4 **不进 Git**，需从 gallery-media release / zip 获取；音效与 Remotion 各有自己许可；渲染细节复杂（motion blur、字宽、Chromium 背面剔除、相机关键帧、时长补齐等），可能需要本地调试。
- 适用：要电影感产品广告、想查镜头配方、需要剪映导出的创作者。
- 不适用：想要纯文字 prompt 一键出片、不愿调 Remotion 工程的人。
- 许可：主体 Apache-2.0；音频素材各自授权；Remotion 自身许可。
- 本机状态：未安装。
- 建议（沿用用户原话）：**当工具书查阅**；新手从 video-shotcraft 开始见效最快。

### 五字段速览（统一格式）

- **定位**：用 Remotion 生成电影感、可编辑产品宣传片的镜头配方库。
- **核心优势**：124 张镜头卡 + 150 条动效预览，卡点加剪映工程，多语翻译。
- **适合场景**：SaaS 落地页、产品发布、App 推广片。
- **使用提醒**：依赖 Remotion 与真实截图；样片 MP4 不进 Git；装前先看安全审计与音效许可。
- **结论**：产品片要像广告，选它（图片结论）。

---

## 15. ffmpeg-skill（kajisho5/ffmpeg-skill）｜2026-12-06 补录

- 仓库：https://github.com/kajisho5/ffmpeg-skill
- 核实星数：约 14,651（用户原文写 5319，已过时）。
- 定位：面向 coding agent 的**本地视频剪辑工具集**。FFmpeg 驱动，机器可读契约 + MCP server，支持 Claude Code / Cursor / Codex。**No cloud, no API keys**。
- 工具数量：对外主口径 41 个 FFmpeg tools；仓库内容中也出现 42 tools 表述。npm 包 `ffmpeg-skill`，最新版本可见 4.40.9。
- 工具大类与代表工具：
  - 探测诊断：`probe.py`、`check.py`、`doctor`、`verify.py`（SSIM/PSNR、change_scope、source_items_dropped、hdr10_metadata_dropped）。
  - 剪辑拼接：`cut.py`（--segments / --remove / --accurate）、`join.py --copy`、`silence.py`、`insert.py`、`loop.py`、`speedramp.py`、`reverse.py`、`freeze.py`、`sync.py`、`sequence.py`。
  - 字幕转写：`caption.py`（烧录/mux/位置/--transcribe）、ASR（whisper.cpp / faster-whisper / openai-whisper）、SRT/ASS、字体与 emoji glyph 检查。
  - 响度音频：`loudness.py`（streaming -14 LUFS / ebu-r128 -23 / broadcast-jp -24 ARIB）、`audio.py`、`waveform.py`、`metadata.py`。
  - 导出平台：`export.py`（--preset、--max-mb 两遍 x264、--repair）、ProRes / DNxHR / alpha / key-fill / GIF / copy。
  - 重构图视觉：`fit.py`、`crop.py`、`cropdetect.py`、`straighten.py`、`stabilize.py`、`redact.py`、`overlay.py`、`graphics.py`、`look.py --guides`（93% action / 90% title safe）、`scenes.py`。
  - 色彩 HDR：`color.py`（LUT、tonemap、strip DOVI）、HDR10 静态元数据。
  - 多机位 B-roll：`multicam.py`（--switch energy 是响度代理，不是说话人识别）、`broll.py`、`grid.py`。
  - 项目审阅批处理：`render.py`、`review`（单文件离线 HTML 审阅页，支持中/英/日/韩，可生成给 Agent 的修改指令）、`batch.py`、`write_plan`。
- 工作流：理解请求 → probe 探测 → 从 request table 选命令 → 执行（dry-run / 防覆盖 guard）→ `check.py` 验证 → 检查来源丢失项 → 输出结构化 JSON 报告（verified / checks / notes / warnings / output_identity）。
- MCP：`npx ffmpeg-skill mcp` 启动 stdio server。插件故意不注册 MCP server，避免 12 个工具约 17,000 tokens 定义重复暴露。
- 依赖：FFmpeg 6.1+（5.x 已移除）、Python 3.10+；可选 libass、drawtext、libx264/x265、SVT-AV1、libvpx-vp9、snappy、Whisper 系列与字体。
- 安装：`npx ffmpeg-skill setup`；支持 Claude Code / Cursor / Codex 插件与 Gemini CLI 扩展。
- 优势：全部本地、无 key；结构化输出 + 验证链适合保密客户片；平台预设与母版格式齐全。
- 局限：依赖本地 FFmpeg/Python/字体/编码器；奇数尺寸部分路径自动缩放；审阅页不自行测量；不是 GUI 编辑器；energy 多机位不是语义说话人识别。
- 适用：有保密要求的客户片、批量转码/字幕/响度、Agent 驱动的精确后期。
- 不适用：想要 AI 生成画面或一句话出创意片。
- 许可：MIT。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：本地 FFmpeg 驱动的视频剪辑工具集，41 个工具 + MCP，无云无 key。
- **核心优势**：机器可读契约 + 验证链，平台预设与母版格式齐全，适合保密素材。
- **适合场景**：有保密要求的客户片、批量转码/字幕/响度、Agent 精确后期。
- **使用提醒**：FFmpeg 6.1+ / Python 3.10+；不是 GUI；多机位 energy 不是说话人识别。
- **结论**：本地剪辑兜底工具，保密片首选。

---

## 16. anything2explainer（Vincentwei1021/anything2explainer）｜2026-12-06 补录

- 仓库：https://github.com/Vincentwei1021/anything2explainer
- 核实星数：约 3,920（用户原文写 3265，已过时）。
- 定位：主题进、带旁白的讲解片出。Claude Code / Codex skill，把主题或文章变成**黑底 motion-graphics 讲解视频**：TTS 旁白、词边界对齐字幕、章节卡、顶部 HUD、底部章节进度条。中英文；每帧由 Remotion（React + TypeScript）代码绘制。不用库存素材，不用生成视频模型。
- 不是 CLI：交付的是整套方法——可编译 Remotion 模板、primitives/lighting 库、voiceover/storyboard/render/量化 QC 工具、风格与运动规范、多 agent 分工协议、一部完整参考片作为质量标杆。
- 输入 / 输出：主题或文档 + 时长 + 语言 → 1280×720 H.264 MP4 + 全套 paper trail（带来源的调研文档、narration、storyboard、每镜头源码、QC 报告）。
- 9 阶段流程：Scaffold → Research（1 agent，每条事实带 URL）→ Narration & timeline（TTS + 逐词边界 → 帧精度时间线与字幕表）→ Storyboard → Overlays & primitives → Pilot（首组 + 30 秒样片给你判断）→ Parallel build（每组 5–7 镜头，纯函数 Remotion 组件）→ Render + 量化 frame metrics → QC & fixes（每章一个 QC agent + 修复 agent + 复验）。
- **四个审批点**（用户原文「直接生成」需修正）：① 时长与语言（写脚本前）；② 旁白定稿（TTS 前，一旦锁定改词会重排全片时间）；③ 配音引擎选择（默认中文 edge-tts Yunxi / 英文 kokoro-82m Liam，也可用自己音频）；④ 前 30 秒样片。
- 依赖：Node ≥18（模板拉 remotion 4.0.507 / react 19）、FFmpeg、Python 3 venv + `edge-tts==7.2.8` numpy pillow scipy；英文旁白另需 kokoro soundfile + espeak-ng。不需要 GPU。Windows 需 Git Bash，完整渲染未验证。并行构建需 ≥5 GB 空闲空间，agent 超过约 12 个要分批。
- 限制：只有一种视觉风格（bg 可切 dots / stars）；不支持 9:16；不做参考视频复刻、真人口播、真人实拍为主的片子；旁白锁定后改词成本高。
- 优势：调研到 QC 全流程可复现（纯函数 + 种子随机）；事实可溯源；质量门槛明确。
- 许可：**PolyForm Noncommercial 1.0.0**——免费非商业使用，商用需作者事先授权；用工具做出的视频归用户；内置四款字体 OFL 1.1；Remotion 公司使用另有条款。
- 本机状态：未安装。
- 适用：知识科普、不想露脸的解说账号、需要可溯源事实的中长讲解片。
- 不适用：商业项目（除非获授权）、竖屏短视频、真人出镜。

### 五字段速览（统一格式）

- **定位**：主题进、带旁白讲解片出，Remotion 逐帧绘制的黑底 MG 科普片。
- **核心优势**：调研 → 脚本 → 分镜 → 并行构建 → QC 全可复现，事实带 URL 可溯源。
- **适合场景**：知识科普、不露脸解说账号、中长讲解片。
- **使用提醒**：PolyForm 非商用，商用需授权；4 个审批点；只有 1280×720，无 9:16。
- **结论**：做知识号先审脚本再出片，商用先拿授权。

---

## 17. chengfeng-videocut（Agentchengfeng/chengfeng-videocut-skills + chengfeng-videocut）｜2026-12-06 补录

- 仓库：
  - Skills / Codex Plugin 入口：https://github.com/Agentchengfeng/chengfeng-videocut-skills
  - Runtime / Studio 源码：https://github.com/Agentchengfeng/chengfeng-videocut
- 核实星数：约 3,297（用户原文写 3208，接近）。注意同名 `chengfeng-videocut` 主仓只有约 19 star；高星的是 `-skills` 仓。
- 定位：本地优先的**中文口播视频剪辑工作台 + CLI**。浏览器 Studio 里对照视频、逐字稿、字幕、时间线审核剪切；Agent 通过 CLI 编排任务。Studio/CLI 核心流程本机运行，默认绑定 127.0.0.1，不自动上传素材，无分析遥测。
- 仓库分工：Skills 仓提供方法与确认工具；Runtime 仓提供软件本体与 Studio；安装与接入独立 Skill 另仓。**安装 Plugin、准备 Runtime、完成视频是三件不同的事**。
- 默认七个入口：剪口播、字幕、画面、导出、上报 Bug、检查更新、工作台操作。
- 六个独立 Skills（v0.1.0-beta.1 源码预览）：install（安装接入）、cut（口误/重复/多次 take 判断与审核）、subtitle（修字、分屏、字幕候选与提交）、export（导出编排与交付验收，编码归 Runtime）、maintain（排障/更新/Bug 反馈）、shot-design（构图、动作节拍、镜头方案）。另有 workbench 操作 Skill 与 xiaohei 动画 Skill，兼容性需单独核验。
- 版本与兼容（关键）：Plugin 0.10.11 / bootstrap 0.5.3 / 配套 Runtime v0.4.11；新工作台操作 Skill 要求 Runtime ≥0.5.9 且具备实际 workbench 接口，**当前公开下载 v0.4.11 不满足**，缺能力时只报告并停止。旧标签 stable 不因预发行升级。
- 工作流：安装并核对固定来源 → doctor 检查 → Studio 看视频/逐字稿/字幕/时间线 → 审核剪切选择 → 安全提交（校验项目修订，防多写入者覆盖）→ Runtime 渲染 → 导出验收。
- 依赖：Node.js 18+（Runtime 安装引导 20+ 或已有 Bun）、Git、Codex CLI（支持 `codex plugin`）。macOS arm64 缺 Bun 时下载固定官方资产并校验 SHA-256。
- 优势：中文断句与字幕更准；逐字稿对照审核；本地优先、素材不上传；剪切提交有并发保护。
- 局限：版本/来源/能力分层严格，安装最容易踩坑；整套远端安装流程尚未全部实现；Windows 与完整业务 E2E 不在预览验收结论内；独立小黑动画要求 ≥0.5.9 新接口，当前不满足。
- 安装入口：`node bin/install.cjs install --dry-run` → `install` → `doctor`；Runtime 只读检查 `chengfeng-videocut --version` / `doctor`。不要混用 Plugin 与独立 install Skill 的版本结论。
- 许可：Apache-2.0（自有代码与 HyperFrames 派生代码）；Studio 源自并修改 HyperFrames 0.7.54；捆绑 GSAP 3.15.0 与 MotionPathPlugin 受 GSAP Standard License 约束。
- 本机状态：未安装。
- 适用：中文口播、访谈、混剪、需要逐字稿审片的创作者。
- 不适用：纯 AI 生成动画、需要开箱即用 Windows 完整流程的用户。

### 五字段速览（统一格式）

- **定位**：本地优先的中文口播剪辑工作台 + CLI，对照视频/逐字稿/字幕审剪切。
- **核心优势**：中文断句与字幕更准，逐字稿审核，素材不上传，并发提交保护。
- **适合场景**：中文口播、访谈、混剪。
- **使用提醒**：Plugin/Runtime/Studio 版本分层严格；新工作台需 Runtime ≥0.5.9，公开 v0.4.11 不满足。
- **结论**：中文口播剪辑选它，但先对齐版本。

---

## 18. herk-edit-kit（nateherkai/herk-edit-kit）｜2026-12-06 补录

- 仓库：https://github.com/nateherkai/herk-edit-kit
- 核实星数：约 3,405（用户原文写 2801，已过时）。前身 HyperFrames Student Kit。
- 定位：Nate Herk 的视频剪辑工具包，给 Codex / Claude Code 用，构建在 HyperFrames 上。自带素材（bring your own footage）：去死气、查错、规划故事、用 HyperFrames + GSAP 做 motion graphics。专注 Reels / YouTube Shorts 等竖屏短视频。
- 15 个 skills（.agents/skills 与 .claude/skills 镜像）：`edit-video`、`cut-silences`、`cut-mistakes`、`video-storytelling`、`style-library`、`short-form-edit`、`short-form-video`、`motion-showreel`、`make-a-video`、`website-to-hyperframes`、`hyperframes`、`hyperframes-cli`、`hyperframes-registry`、`hyperframes-video-beats`、`gsap`。
- 资产：406 张草稿动效卡（两种风格，带 manifest、CSS tokens、可编辑槽位）；两个整场模板（dark graph paper、left glass popout）；12 个教学项目；合成 starter composition 与无需素材/API key 的测试夹具。
- 工具能力：转写、静音切除、错误检测、审核后渲染、transcript retiming、EDL review、beat-sync 校验、preflight。
- 剪辑哲学：在短语之间剪，不在短语内部剪（Playbook: cut between phrases, never inside one）。有 house reel style、B-roll / caption / sound 规则、storytelling workbook。
- 工作流：在仓库目录打开 Codex/Claude Code → `$edit-video` / `/edit-video` 描述素材与要求 → 去死气、列出建议的错误镜头 → 选风格 → 产出 reviewed draft；单步操作可用 `cut-silences`、`cut-mistakes`、`video-storytelling`、`style-library`。`motion-showreel` 可分析参考片、测音乐 beat grid、拼上剪辑网格、预混 SFX。
- 产出物：HyperFrames 可编辑工程（`video-projects/`）、`final.mp4`、动效卡与模板、EDL、beat sheet / storyboard、reviewed draft。
- 示例：15 秒 1920×1080 60fps showreel，按 129 BPM 网格剪辑；两个短视频由 agent 从原始录制端到端完成（剪辑、字幕、B-roll、动效、音乐、音效）。
- 命令：`npm run demo` → `cd video-projects/demo` → `npx hyperframes lint / preview` → `npx hyperframes render --quality draft --output renders/demo.mp4`。
- 依赖：Node/npm、HyperFrames CLI、GSAP；模板可能从公共 CDN 加载 GSAP 与 Google Fonts，正式项目应本地化。部分服务/API 需 `.env`。
- 优势：短视频场景预设最全（节奏、字幕、卡点）；剪辑规则沉淀成 skill；有真实样片与教学项目可对照。
- 局限：卡片是草稿资产，需按自己文案和素材测试；AIS 品牌素材不可复用；依赖 HyperFrames 生态；不是通用长片生产系统。
- 许可：MIT；但仓库内 AI Automation Society（AIS）品牌材料（logo、品牌规范图、tokens CSS、若干示例项目内容）归 AIS 所有，不可复用，需替换为自己的品牌资产。
- 本机状态：未安装。
- 适用：只发短视频的人、需要批量 Reels/Shorts、想把剪辑经验固化成 skill 的团队。
- 不适用：长片、真人剧情、需要开箱即用品牌素材的用户。

### 五字段速览（统一格式）

- **定位**：构建在 HyperFrames 上的竖屏短视频剪辑工具包，15 skills + 406 动效卡。
- **核心优势**：节奏/字幕/卡点预设最全，剪辑哲学沉淀成 skill，有真实样片与教学项目。
- **适合场景**：只发 Shorts/Reels 的人、批量短视频。
- **使用提醒**：卡片是草稿资产需实测；AIS 品牌素材不可复用；不是长片生产系统。
- **结论**：只发短视频就装它，省一半事。

---

## 19. Blender MCP（ahujasid/mcp-for-blender）｜2026-12-06 补录

- 仓库：https://github.com/ahujasid/mcp-for-blender （原 `ahujasid/blender-mcp`，PyPI 包已改名 `mcp-for-blender`）
- 核实星数：约 37,552。官方声明只有此仓库是唯一官方源，不分发其他账号的 ZIP。
- 定位：第三方社区插件，**把 Blender 3D 通过 MCP 接到任意 LLM**，用自然语言做建模、场景创建与操作。不是 Blender 官方产品。
- 工作机制：MCP server（Python）+ Blender 端 addon 起本地服务；AI 客户端调用工具直接改 Blender 场景（网格、材质、灯光、对象、渲染设置等）。支持 Claude Desktop / Claude Code / Codex / Cursor / VS Code / Windsurf / OpenCode / Antigravity 等客户端。
- 安装：`uvx mcp-for-blender setup` 或一键脚本（macOS/Linux `curl ... install.sh | sh`；Windows PowerShell `irm ... install.ps1 | iex`）。自动探测本机 MCP 客户端、写 `blender` 条目并备份 `.bak`，同时安装并启用 Blender 插件。旧命令 `uvx blender-mcp` 仍可用、无需改配置。
- 使用：完全退出并重启 AI 客户端（Windows 需从托盘退出），再打开 Blender，插件自动起服务，即可在对话里让它建模。
- 产出物：`.blend` 场景、模型/材质/灯光/相机、渲染静帧或动画序列（渲染本身由 Blender 完成）。
- 依赖：Python/uv、Blender、MCP 客户端；具体 Blender 版本以插件说明为准。
- 优势：把「3D 场景」纳入 agent 可控范围；出真实 3D 资产而非代码模拟；安装器自动化程度高、改配置会备份。
- 局限：GPL-3.0；第三方非 Blender 官方；建模质量取决于模型与提示精度；渲染视频仍需导出到剪辑/编码链路；暂无证据表明它自带视频出片能力。
- 适用：需要真实 3D 模型/场景的动画、产品 3D 展示、与 Three.js Skills 配合生成资产。
- 不适用：只想快速出 2D 短片、没有 Blender 环境的用户。
- 许可：GPL-3.0。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：把 Blender 通过 MCP 接到 LLM，用自然语言建模与搭场景。
- **核心优势**：出真实 .blend 资产，安装器自动探测 MCP 客户端并备份配置。
- **适合场景**：需要真实 3D 模型/场景的产品展示与动画。
- **使用提醒**：GPL-3.0，第三方非官方；只出场景不含视频链路；需重启客户端与 Blender。
- **结论**：要真 3D 资产才装，配 Three.js Skills + 渲染框架出片。

---

## 20. Lottie 矢量动效（airbnb/lottie-web + LottieFiles/dotlottie-web）｜2026-12-06 补录

- 仓库：
  - https://github.com/airbnb/lottie-web （核实约 32,823 星，MIT）
  - https://github.com/LottieFiles/dotlottie-web （核实约 974 星，MIT）
- 定位：用户表中「Lottie：播放矢量动效」对应的是**动效文件格式 + 播放器**，不是单一 skill。第 8 条 Motion Design Skill 是 LottieFiles 出的方法论 skill，二者互补但不同：前者管「怎么播、怎么做动效资产」，后者管「节奏缓动设计原则」。
- 工作机制：After Effects 通过 Bodymovin 导出 JSON，或直接用工具生成 Lottie JSON；`lottie-web` 在 Web / Android / iOS / React Native 原生渲染；`dotlottie-web` 是 Rust + WASM 的高性能播放器，支持 React / Vue / Svelte / Solid / Web Components，并支持体积更小的 `.lottie` 压缩包格式。
- 产出物：`.json` / `.lottie` 动效文件；在网页或 App 中播放的矢量动画；可嵌入 HyperFrames / Remotion 等视频工程作为图层。
- 依赖：前端项目 + 播放器库；生成侧可用 AE + Bodymovin 或 agent skill。社区有多款 Lottie 生成 skill（如 `obeskay/lottie-animator-skill` 约 26 星、`b1rdmania/claude-lottie-skill` 约 8 星、`lybeen/skill-create-lottie` 约 2 星），均为小众仓库、非官方，未纳入本库主条目。
- 优势：矢量无损缩放、体积极小、跨平台一致；适合 UI 微动效与品牌动效组件复用；可无缝嵌进视频工程。
- 局限：播放器本身不生成视频；表达能力受 Lottie 规范限制（复杂滤镜/3D/混合模式支持有限）；社区生成 skill 成熟度低。
- 适用：网页/App 矢量动效、动效资产交付、给视频工程加 UI 动效层。
- 不适用：想直接得到 MP4、复杂 3D 或写实特效。
- 许可：MIT（两个主仓）。
- 本机状态：未安装（播放器为前端依赖，非本技能库安装对象）。

### 五字段速览（统一格式）

- **定位**：矢量动效文件格式 + 播放器（lottie-web / dotlottie-web），不是单一 skill。
- **核心优势**：无损缩放、体积极小、跨平台一致，可嵌入视频工程作为图层。
- **适合场景**：网页/App 矢量动效、动效资产交付。
- **使用提醒**：播放器不生成视频；复杂滤镜/3D/混合模式受限；社区生成 skill 均小众。
- **结论**：当动效资产格式用，和 Motion Design Skill 互补。

---

## 21. rembg（danielgatis/rembg）｜2026-12-06 补录

- 仓库：https://github.com/danielgatis/rembg
- 核实星数：约 25,993。MIT。
- 定位：用户表中「rembg：分离主体与背景」。主流的**图像背景移除**工具，rembg v2 生态。
- 工作机制：深度学习显著性/抠图模型（u2net 系列等），本地推理，输入图 → 输出透明 PNG。提供 CLI、Python 库、HTTP server、Docker 四种用法。
- 安装：按硬件选后端——`pip install "rembg[cpu]"`（CPU）、`rembg[gpu]`（NVIDIA/CUDA，需 onnxruntime-gpu + CUDA + cudnn-devel）、`rembg[rocm]`（AMD/ROCm，需 onnxruntime-rocm）。CLI 追加 `,cli`。
- 环境要求：Python >=3.11 且 <3.14。
- CLI 子命令：`i` 单文件、`p` 文件夹批处理、`s` HTTP 服务、`b` RGB24 像素流、`d` 预下载模型、`m` 从旧 `~/.u2net` 迁移模型。示例：`curl -s http://input.png | rembg i > output.png`。
- 产出物：透明背景 PNG（主体抠图）。
- 优势：本地运行、无需 API key；批处理与流模式齐全；社区生态大（ComfyUI、DaVinci Resolve、SD WebUI 均有集成节点/插件）。
- 局限：只做抠图，不做合成与出片；首次需下载模型；GPU 后端安装（CUDA/cudnn）在 Windows 上易踩坑；发丝/半透明物体边缘仍需人工修。
- 适用：素材准备、人物/产品抠像、为后续合成与视频工程准备透明层。
- 不适用：视频逐帧实时抠像（需另行方案）、期望零模型下载的离线场景。
- 许可：MIT。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：本地深度学习抠图工具，输入图输出透明 PNG。
- **核心优势**：无 API key，CLI/库/HTTP/Docker 齐全，CPU/GPU/ROCm 三后端。
- **适合场景**：素材准备、人物/产品抠像、为合成准备透明层。
- **使用提醒**：Python 3.11–3.13；首次需下模型；Windows CUDA 易踩坑；发丝边缘需人工修。
- **结论**：抠图就用它，但只管抠不管出片。

---

## 22. Real-ESRGAN（xinntao/Real-ESRGAN）｜2026-12-06 补录

- 仓库：https://github.com/xinntao/Real-ESRGAN
- 核实星数：约 37,979。BSD-3-Clause。来自 Tencent ARC Lab 与中科院深圳先进技术研究院。
- 定位：用户表中「Real-ESRGAN：放大并修复图像」。用纯合成数据训练的**通用图像/视频超分辨率与修复**算法，是 ESRGAN 的实用化扩展。
- 模型：`RealESRGAN_x4plus`（通用 4 倍）、`RealESRGAN_x4plus_anime_6B`（动漫插画）、`AnimeVideo-v3`（动漫视频小模型）；另有对应的 ncnn-vulkan 实现 `xinntao/Real-ESRGAN-ncnn-vulkan`（约 2,323 星）用于无 PyTorch 的便携部署。
- 产出物：放大并去模糊/JPEG 压缩伪影后的图像或逐帧修复的视频；有 Colab / Replicate 在线演示。
- 使用：PyTorch 推理脚本，或下载 Windows/Linux/macOS 便携版可执行文件（ncnn 实现，支持 Intel/AMD/NVIDIA GPU）。
- 依赖：Python + PyTorch（推理路径）；便携版无需 Python；NCNN Vulkan 版需 Vulkan 支持。
- 优势：不改结构就能放大 4 倍并修复老片/低清素材；有动漫专用模型；便携 exe 降低部署门槛。
- 局限：BSD-3-Clause；**不能凭空恢复不存在的细节**，过度放大会产生伪纹理；视频逐帧修复耗时且可能有帧间闪烁；不是视频编辑器。
- 适用：老素材/低清截图放大、动漫修复、出片前画质兜底。
- 不适用：期待 AI 生成新内容、实时处理、需要严格保真的证物类图像。
- 许可：BSD-3-Clause（代码）；模型权重另有使用条款，商用前核对。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：通用图像/视频超分辨率与修复算法，4 倍放大并去模糊。
- **核心优势**：有动漫专用模型与便携 exe，老片/低清素材画质兜底。
- **适合场景**：老素材放大、动漫修复、出片前画质兜底。
- **使用提醒**：BSD-3-Clause；不能恢复不存在的细节；视频逐帧可能闪烁；模型权重商用需核对。
- **结论**：画质兜底工具，别指望凭空生细节。

---

## 23. EffectCraft（storytold/effectcraft）｜2026-12-06 补录

- 仓库：https://github.com/storytold/effectcraft
- 核实星数：约 9,596。GitHub API 标注 Apache-2.0，README badge 写 `MIT OR Apache-2.0`（双许可表述，商用前以仓库 LICENSE 为准）。
- 定位：用户表中「EffectCraft：组合视觉特效」。**纯 Rust 从零写的开源动态图形与视觉特效合成器**（AE 类桌面应用），可在 macOS / Windows / Linux 原生运行，也有浏览器版。
- 能力：合成、图层、关键帧、**308 个特效**、图层样式、表达式、3D 相机与灯光、渲染队列。项目格式 `.ecproj`（可读的版本化 JSON）。
- 导出：渲染队列支持 H.264 MP4、ProRes MOV（Proxy 至 4444 XQ 带 alpha）、HEVC、AV1 MP4、WebM（VP9/AV1，Opus 音频）、PNG/JPEG/TIFF/Targa/32-bit EXR 序列、GIF、WAV/AIFF；**全部编码器纯 Rust 实现，不含 FFmpeg**。
- Lottie 双向：可把合成导出为 Lottie JSON / `.lottie`，也可导入 Lottie 作为新合成（会列出 Lottie 无法表达的项目）。
- Agent 接口：`effectcraft-cli mcp` 通过 stdio 暴露 MCP（仓库自带 `.mcp.json`），CLI 单次调用带 JSON 输出，另有 `--control` JSON 控制通道可按 automation id 点击控件并截图。注意 headless 会话只暴露引擎命令，UI-only 命令需打开窗口或挂 MCP bridge。
- 相关 skill：`kasfulk/effectcraft-motion-skills`（约 49 星，MIT）——Claude Code skill，JSON 规格 → 竖屏 9:16 MG / 信息图，通过 `effectcraft-cli` 出片，主题化、按文本推导时长。
- 成熟度（关键）：首个提交 2026-10-01；README 自述约 91% 目标功能已实现，但距「专业生产就绪」约 45%，**暂不推荐用于生产客户片**；自动化渲染测试主要覆盖小合成；macOS 测试最充分，Linux/Windows 仍有基础交互 bug；Roto Brush（MobileSAM 40 MB）与面部跟踪（MediaPipe 3.8 MB）模型仍在调优。
- 依赖：安装版开箱即用；自行编译需 Rust 1.95+。
- 适用：想用开源 AE 类工具做特效合成、需要 MCP 驱动特效、需要 Lottie 互转的场景。
- 不适用：要求稳定交付的商业客户项目（当前 alpha）、只想一句 prompt 出片的用户。
- 许可：Apache-2.0 / MIT（README 写双许可，以 LICENSE 为准）。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：纯 Rust 从零写的开源 AE 类合成器，308 特效 + MCP + CLI。
- **核心优势**：编码器纯 Rust 无 FFmpeg，Lottie 双向互转，agent 可通过 MCP 驱动。
- **适合场景**：开源特效合成、agent 驱动特效、Lottie 互转。
- **使用提醒**：官方自述 alpha，距生产就绪约 45%，暂不建议客户片；macOS 测试最充分。
- **结论**：先玩不接单，等稳定再上生产。

---

## 24. Meng To Skills（MengTo/Skills）｜2026-12-06 补录

- 仓库：https://github.com/MengTo/Skills
- 核实星数：约 9,381。MIT。作者为 Design+Code 创始人 Meng To。
- 定位：用户表中「Meng To Skills：组织设计方法」。面向设计师与 builder 的**可移植 Agent Skill 集合**，用于 Codex / Claude Design / Aura Build / Lovable 等，把参考图与工作流变成可复用的提示词和实现步骤。
- 旗舰工作流（4 个）：`video-to-superprompt`（录屏 → 超详细 prompt，让 Fable 5 一次生成 HTML）、`html-to-interaction-prompts`（现有页面 → 可复用的区块/动画/按钮/悬停/WebGL prompt）、`stitched-full-page-capture`（长截图整页捕获）、`daily-ui-inspiration-capture`（浏览 + 捕获 + 参考研究 + prompt 生成的日常循环）。
- 其他分组：
  - 图像转落地页：`image-to-code`、`no-ai-design-slop`、`3d-sky-background`。
  - 程序化 filmmaking：8 个 film skills（短片导演、第一人称运镜、镜头转场、机器人手、AR readouts、点阵网格、写实 3D 场景等）。
  - 交互特效：Exuvia / Stillhertz / Saltmere 系列（深度雪、雨打控件、折射雨玻璃、粒子消融、3D 特征物、交互地形、渐变边框手电筒、水墨滚动等）。
  - 3D 渲染：水体、水下丁达尔、天空光束、四季、200% Retina 等。
  - 插画：14 种手写 SVG 插画风格，每种含示例卡、调色板、绘图工具包与 render-and-lint 循环。
- 理念：**Prompts are assets**（prompt 存成文件、版本化、建库与 stylecard）、**Specs beat vibes**（清晰约束与层级，只改 1–2 处迭代）。
- 格式：纯 Markdown 文件夹 + 可选 references / 文章 / 脚本 / 资产；跨 agent 可移植。
- 优势：把「设计方法」沉淀成可复用、可版本化的 skill；视频→prompt 与整页捕获对复刻类任务很有用；覆盖 UI / 3D / 插画 / 电影感多领域。
- 局限：**不是出片工具**，产出是 prompt / 规范 / 实现步骤；部分效果依赖特定外部模型（如 Seedream 5.5、Fable 5）或 Three.js 手写；仓库内容庞杂，需要按目录挑用。
- 适用：组织设计方法、把参考视频/页面转成可复用 prompt、需要可复现的设计系统。
- 不适用：想直接拿到视频文件、只想一句描述出片的用户。
- 许可：MIT。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：Design+Code 创始人的可移植 Agent Skill 集合，把参考转成可复用 prompt 与实现步骤。
- **核心优势**：video-to-superprompt、整页捕获、14 种 SVG 插画风格，Prompts are assets 理念。
- **适合场景**：组织设计方法、参考转 prompt 库、设计系统复现。
- **使用提醒**：不是出片工具；部分效果依赖 Fable 5 / Seedream 5.5；内容庞杂需按目录挑用。
- **结论**：当设计方法库用，不要当生成器。

---

## 25. unslop（heydamir/unslop）｜2026-12-06 补录

- 仓库：https://github.com/heydamir/unslop
- 核实星数：约 26,801。**CC-BY-4.0**（非 MIT，商用/再分发需注意署名与衍生条款）。
- 定位：用户表中「unslop：重新设计界面」。把「vibecoded、一眼 AI」的界面变成有设计性格的界面：**先找出 slop，再定方向，然后像设计师画红线稿一样逐屏修**。
- 检测对象：紫色渐变、glow、emoji 标签、吵闹的文案、不均匀间距等 AI 痕迹。
- 适用范围：Next.js / React / Vue / Svelte / Tailwind / 纯 HTML+CSS；dashboard、App、落地页；甚至只有网址的线上页面。
- 工作流：先审计界面并提出方向，**在任何编辑前让你确认**（可早期干预）；如果界面本身已经好，会直接说明并只给少量微调建议，而不是推翻重做。
- 安装：
  - Claude Code：`claude plugin install unslop --marketplace heydamir/unslop`（旧版先 `marketplace add` 再 `install unslop@heydamir`；`--scope local/project` 控制范围）。
  - Codex：`$skill-installer install https://github.com/heydamir/unslop/tree/main/skills/unslop`，或手动拷到 `~/.agents/skills/`。
  - Antigravity：拷到 `~/.gemini/config/skills/`。
  - 重要：如果此前手动拷到 `~/.claude/skills/`，需删除旧拷贝，否则 `/unslop` 仍会跑旧版。
- 调用：`/unslop this dashboard`、`/unslop the hero of https://example.com`、加 `make the story video so I can post it` 可出前后对比故事视频。
- 依赖：截图/故事视频需在项目目录 `npm install -D playwright && npx playwright install chromium`；故事视频还需 PATH 中的 ffmpeg。
- 优势：先诊断后改、可干预；对已有烂界面见效直接；支持线上页面；跨主流前端框架。
- 局限：CC-BY-4.0；只管界面不管视频出片；故事视频需额外装 Playwright/Chromium/ffmpeg；与 Impeccable / Hallmark 高度同类，选一个即可。
- 适用：界面重设计、去 AI 味、做改造前后对比视频。
- 不适用：期望它生成视频内容本身、只想做动画短片的用户。
- 许可：CC-BY-4.0。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：把一眼 AI 的 vibecoded 界面重设计成有设计性格的界面。
- **核心优势**：先诊断后改、编辑前可干预；界面已好会直说；支持线上网址与主流框架。
- **适合场景**：界面重设计、去 AI 味、做改造前后对比视频。
- **使用提醒**：CC-BY-4.0；只管界面不出片；故事视频需 Playwright/Chromium/ffmpeg；旧手工拷贝要删。
- **结论**：界面去 AI 味四选一，别和其他三个叠加。

---

## 26. ComfyUI（Comfy-Org/ComfyUI）｜2026-12-06 补录

- 仓库：https://github.com/Comfy-Org/ComfyUI （原 `comfyanonymous/ComfyUI` 已迁至组织账号）
- 核实星数：约 150,208。GPL-3.0。
- 定位：用户表中「ComfyUI：连接生成节点」。**最流行的模块化节点式扩散模型 GUI / API / 后端**，用图（节点）方式编排图像、视频、3D、音频、文本生成工作流。
- 工作机制：在节点图上连接模型加载器、采样器、ControlNet、LoRA、VAE、上采样等节点；工作流序列化为 JSON，可复用与分享；拖入一张由 ComfyUI 生成的媒体文件可反推出完整工作流（含种子）。
- 模型覆盖：图像（SD 1.5 / SDXL / SD3.5 / Flux.1 / Flux.2 / Qwen Image / Hunyuan Image 2.1 等）、图像编辑（Flux Kontext / Qwen Image Edit 等）、视频（Wan 2.1/2.2、LTX-Video 2/2.3、HunyuanVideo 1.5、CogVideoX 等）、音频（ACE-Step 1.5、Stable Audio 3 等）、3D（Hunyuan3D 2.1、TripoSplat 等）；合作节点可接 Nano Banana、Seedance、Hunyuan3D 等闭源模型。
- 内置能力：inpainting / outpainting、参考条件、遮罩与合成、模型合并、超分、插帧、分割、深度估计；16-bit PNG / 32-bit EXR / 10-bit AVIF 高动态范围输出。
- 部署：桌面安装包（Win/macOS）、Windows 便携版、源码安装、云端；官方称最低 4GB VRAM + 8GB RAM 可跑（异步权重流式加载）。完全离线可用（`--offline` 禁用付费 API 节点，`--disable-partner-nodes` 只禁用合作节点）。
- 产品线：Comfy Desktop、Developer Platform（工作流即 API）、Comfy Cloud、Comfy Agent（对话式规划并执行工作流）、**Comfy MCP**（MCP 客户端驱动，生成媒体、搜模型/节点/模板、跑真实工作流）、Comfy CLI、Comfy Enterprise。
- 优势：控制粒度最细、节点生态最大、纯本地可离线、有官方 MCP/CLI 便于 agent 驱动。
- 局限：GPL-3.0；节点图学习曲线陡；节点/模型兼容性需自行维护；**它生成素材，不负责剪辑编排和成片导出**（需接 ffmpeg-skill / HyperFrames / Remotion）。
- 适用：需要连接生成节点、批量可复现地生成图像/视频素材、把生成能力接入 agent 工作流。
- 不适用：只想一句 prompt 出短片、没有 GPU 的轻量用户。
- 许可：GPL-3.0。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：节点式扩散模型 GUI/API/后端，连接图像、视频、3D、音频生成工作流。
- **核心优势**：控制粒度最细、节点生态最大、纯本地可离线，官方 MCP/CLI 便于 agent 驱动。
- **适合场景**：连接生成节点、批量可复现地生成图像/视频素材。
- **使用提醒**：GPL-3.0；学习曲线陡；只生成素材不剪辑出片；最低 4GB VRAM。
- **结论**：素材生成中枢，成片还要接 FFmpeg/HyperFrames。

---

## 27. Impeccable（pbakaus/impeccable）｜2026-12-06 补录

- 仓库：https://github.com/pbakaus/impeccable
- 核实星数：约 122,843。Apache-2.0。官网 impeccable.style。
- 定位：用户表中「Impeccable：检查界面细节」。给 coding agent 的**设计词汇表 + 评审器 + AI slop 检测器**：用明确的词指挥风格，用 `critique` / `audit` 检查结果，上线前拦住 AI 味。
- 安装：`npx impeccable install`（无需账号），重载工具后 `/impeccable init`（Codex 用 `$impeccable init`）。
- 支持：Claude Code、Cursor、Codex CLI、GitHub Copilot、Devin、Replit Agent、Gemini CLI、Grok Build、OpenCode、Antigravity、Kiro、Trae、Rovo Dev、Qoder、Mistral Vibe、Pi、Hermes Agent、DeepSeek Harness、Veto、Muse 等。
- 24 个命令，5 组：
  - **Steer**：`bolder`、`quieter`、`distill`、`colorize`、`typeset`、`layout`、`animate`、`delight`、`overdrive`。
  - **Review**：`critique`（按可用性启发式打分并排序修复优先级）、`audit`（无障碍/性能/主题/响应式报告，按 P0 阻塞到 P3 打磨分级）。
  - **Finish**：`polish`、`harden`（错误/i18n/溢出/边界）、`clarify`、`adapt`、`optimize`、`onboard`。
  - **Iterate live**：`live`（浏览器里点元素循环变体，热替换，接受后写回源码）、`generate`。
  - **Plan/setup**：`shape`、`init`（写 `PRODUCT.md`）、`document`（写 `DESIGN.md`）、`extract`（抽取重复模式进设计系统）；`craft` 为废弃别名。
- 检测器：**62 条确定性规则**，无需 LLM、无需 API key；可在 agent 编辑 UI 文件时通过 design hook 自动扫描，也可在 CLI/CI 跑。
- 上下文文件：`init` 写 `PRODUCT.md`，`document` 写 `DESIGN.md`，后续命令都读它们。
- 局限：对「已存在的界面」最强，从零建站较难；Live mode 只改本地 checkout，不要注入生产站或为它放宽 CSP；`Apply` 会运行 `package.json` 的可选 `impeccable:manual-edit-validate` 脚本，陌生仓库需先审查。
- 适用：界面细节检查、上线前 audit、去 AI 味、组件级迭代。
- 不适用：视频出片；从零无上下文的纯生成（建议先有界面）。
- 许可：Apache-2.0。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：给 coding agent 的设计词汇表 + 评审器 + AI slop 检测器。
- **核心优势**：24 命令五组，62 条确定性规则无需 LLM/API key，design hook 编辑时自动扫描。
- **适合场景**：界面细节检查、上线前 audit、组件级迭代。
- **使用提醒**：对已有界面最强，从零建站较难；live 只改本地 checkout；Apply 会跑校验脚本。
- **结论**：上线前用 audit 拦住 AI 味。

---

## 28. Taste Skill（Leonxlnx/taste-skill）｜2026-12-06 补录

- 仓库：https://github.com/Leonxlnx/taste-skill
- 核实星数：约 126,276。MIT。当前版本 2.5.1，官网 tasteskill.dev；另有桌面版 TasteCode。
- 定位：用户表中「Taste Skill：确定美术方向」。让 coding agent 建出 figma.com / x.ai 水准的公司网站，而不是套一个通用 landing page。**当前仓库只保留一个 skill：`design-taste-frontend`**；旧风格拆到 `taste-skill-classics`，图像生成拆到 `imagegen-skills`，强制输出由 `unlazy` 负责。
- 安装：`npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`；或 Claude Code `/plugin marketplace add Leonxlnx/taste-skill` → `/plugin install taste-skill@taste-skill`；Codex 对应 `codex plugin marketplace add` / `codex plugin add`。Windows Git Bash 可用 `./install.sh` 建软链或目录联接。
- 依赖：Node 22+、Chrome/Edge/Chromium（`CHROME_PATH` 可指定）；可选 ffmpeg（WebP 与 hero 手机裁切）。**不安装任何东西、不需要 API key**；内置 Wikimedia Commons 照片可离线用，额外照片/图标/Google Fonts 需联网。
- 2.5 工作流：
  1. 先按客户业务分类（`software` / `gaming` / `tech` / `product` / `service` / `place`），逐屏规划再写 markup。
  2. `scripts/start.mjs` 发牌配色与字体配对，`assets/layout/deal.mjs` 从 11 种 hero 布局中发一种；`starter.html` + `system.css` + `layout.css` 强制一个系统（桌面一屏一 section、左右边对齐、固定导航、单屏收尾 footer）。
  3. 软件/技术页用真实产品 UI 片段与节点线图，地点/商店/酒店页用真实照片；品牌与界面图标由 `scripts/icons.mjs` 本地解析；照片在页脚一行统一致谢。
  4. 特效只发给 software / tech / gaming 页（WebGL 上限 4 个 context，手机与 reduced-motion 有静态回退）；每页有 hero 入场 + 1–2 个 `moments`。
  5. 真实浏览器 HTTP 检查：`consistency.mjs` 在 1440 / 1024 / 820 / 768 / 390 下检查空视觉、坏 shader、对比度下降、列错位、占位文字、虚构门牌号、慢网图片缺口；`gate.mjs` 最多 3 轮，直到无 FAIL 才放行。
- 工具：`start.mjs` / `deal.mjs` / `photos.mjs` / `icons.mjs` / `effects.mjs` / `moments.mjs` / `gate.mjs` / `copy-lint.mjs` / `consistency.mjs` / `perf.mjs` / `shoot.mjs`。
- 优势：把「美术方向」变成可执行的发牌 + 检查流程；真实浏览器门禁；照片来源可查、许可清晰。
- 局限：只做网站界面，不做视频；WebGL 有平台与无障碍限制；与 Hallmark / unslop / Impeccable 高度同类，避免同时启用。
- 适用：确定美术方向、公司官网、需要浏览器验收的界面生产。
- 不适用：视频出片；想要通用落地页模板的用户。
- 许可：MIT。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：让 agent 建出 figma.com 水准公司网站的美术方向 skill，当前只留 design-taste-frontend。
- **核心优势**：按业务分类发牌配色字体与 11 种 hero，真实浏览器 5 宽度门禁最多 3 轮。
- **适合场景**：确定美术方向、公司官网、需浏览器验收的界面生产。
- **使用提醒**：只做网站不出视频；需 Node 22+ / Chrome；WebGL 有平台与无障碍限制。
- **结论**：定美术方向选它，Hallmark/unslop/Impeccable 只选一个。

---

## 29. Hallmark（Nutlope/hallmark）｜2026-12-06 补录

- 仓库：https://github.com/Nutlope/hallmark
- 核实星数：约 67,632。MIT。由 Together AI 制作，官网 usehallmark.com。
- 定位：用户表中「Hallmark：打磨界面风格」。给 Claude Code / Codex / Cursor / OpenCode 的**反 AI 味设计 skill**：从 50 套「材料主题」中发 3 套，围绕访问者要做的事搭页面，再用真实浏览器 lint。
- 主题体系：50 个主题，每个是一种 material（纸张、字体、颜色、表面、自己的组件与纹理）+ 一张成品页图片；每个主题是一个 ≤8 KB 文件 + 配图（Dusk、Cobalt、Studio、Atelier、Ribbon、Furrow、Dose、Refract、Vantage、Hedgerow 等）。**主题是材料不是方案**，不规定页面内容与顺序。
- 反 slop 检查：eyebrow 小标题、字距拉开的 caps 标签、标题里一个彩色词、一页空框或全是照片、hero 没铺满屏幕、每页末尾的邮件订阅、说了谢谢却没发送的表单；`sloplint --render` 在 8 个宽度检查，另有一个新上下文 subagent 复核。
- 门禁分层：**Floor**（永不 shipping：对比度、focus、reduced motion、虚构事实、手机布局坏）、**Reflex**（模型默认倾向，有理由可覆写并记录）、**Finish**（工艺细节，不阻塞发布）。
- v2 能力：50 主题、按任务建页（预订页能预订、商店能卖、订阅能订阅）、custom 自定义、给 URL/开发服务器/App 自动截真实产品图、755 张开放许可照片（页面内致谢）、`redesign` 与 `audit`。
- 构建流程：pre-flight 读项目（字体、配色、框架、锁定的 `design.md`）并只问一次素材 → `theme.mjs deal` 发 3 主题 + `draw` 排页面骨架 → hero 单独构建、渲染、冷启动复核 → `sloplint.mjs --render` 多宽度检查 + fresh-eyes 复核。每页是自带 HTML/CSS，首个 CSS 注释记录决策。
- 命令：`/hallmark <prompt>`、`/hallmark redesign <path>`（保留内容与接线，只换系统与布局）、`/hallmark audit <path>`（只报告）、`sloplint --before` / `--kept`（记录并校验链接、字段、handler、标题不丢失）。
- 安装：`npx skills add nutlope/hallmark -g`（`-g` 全局，去掉则仅当前项目）；Node 18+；浏览器检查另需 `npm i -g puppeteer-core` 与 Chrome（无 Chrome 时静态检查仍可用）。
- 优势：主题即材料、按任务建页、严格分层门禁、重设计可验证不丢功能、照片许可合规（不用 Unsplash/Pexels/Pixabay，因其条款禁止 AI 工具选图）。
- 局限：只做网页界面，不做视频；需 Node/Chrome；与 Taste Skill / Impeccable / unslop 同类，选其一即可。
- 许可：MIT；照片库只列 Wikimedia Commons 链接不含图片，每张照片保留各自 CC0 / public domain / CC BY / CC BY-SA 许可并在页面致谢。
- 本机状态：未安装。

### 五字段速览（统一格式）

- **定位**：Together AI 制作的界面风格打磨 skill，50 套材料主题发 3 套再搭页并 lint。
- **核心优势**：Floor/Reflex/Finish 分层门禁，按任务建页，redesign 可验证不丢功能。
- **适合场景**：打磨界面风格、保留内容重设计、只报告式 audit。
- **使用提醒**：MIT；只做网页不出视频；需 Node 18+，浏览器检查需 puppeteer-core + Chrome。
- **结论**：界面材料感不够就用它。

---

## 30. AI Video Generation（101-skills/superpowers）｜2026-12-07 补录

- 技能路径：`tools/video/ai-video-generation/SKILL.md`；图片第 05 项「AI 视频生成」，skills.sh 累计安装约 110 万次（第 20 位），首次收录 2026-08-31。
- 仓库：https://github.com/101-skills/superpowers （约 39 星，无 LICENSE 字段）。同源内容见 https://github.com/inference-sh/skills （约 832 星，同样无 LICENSE 字段）；两者均为 inference.sh 生态的镜像/分发。
- 定位：**不是本地出片引擎**，而是 inference.sh `belt` CLI 的调用说明书——把需求路由到 40+ 个托管视频模型。一个入口按需试不同模型。
- 依赖与认证：必须先装 `belt` CLI（`npx skills add belt-sh/cli`）+ `belt login`；所有操作走 `belt app run <app-id> --input '{...}'`；`allowed-tools: Bash(belt *)`。云端按量计费，模型各自的账号/额度规则生效。
- 文生视频模型：Veo 3.1 Fast（`google/veo-3-1-fast`，快、可选音频）、Veo 3.1（质量最佳、帧插值）、P-Video 2（`pruna/p-video-2`，经济、带音频、最长 20 秒）、WAN-T2V（`pruna/wan-t2v`，480p/720p 经济）、Wan 2.7 T2V（720p/1080p，2–15 秒）、Grok Imagine Video 1.5（1–15 秒带音频）、**Seedance 2.5**（`bytedance/seedance-2-5`，文/图/参考转视频、同步音频、1080p、4–30 秒）、Kling v4（电影感，最长 30 秒）、Runway Gen-4.5（2–10 秒）、FLUX 3 Video（关键帧、带音频）、HappyHorse T2V（物理真实，最长 15 秒）。
- 图生视频：Wan 2.7 I2V（首尾帧）、WAN-I2V、P-Video 2、Seedance 2.5、HappyHorse I2V / R2V（角色保持）。
- 数字人 / lipsync：OmniHuman 1.5 / 1.0、Fabric 1.0、PixVerse Lipsync（与第 31 条重叠）。
- 视频编辑与工具：HappyHorse Edit（自然语言改视频）、MMAudio（加音效）、Topaz Upscaler（超分）、Media Merger（带转场合并）。
- 命令示例：`belt app run google/veo-3-1-fast --input '{"prompt":"drone shot flying over a forest"}'`；枚举全部视频应用 `belt app list --category video`。
- 安全审计：skills.sh 上 Gen Agent Trust Hub Pass、Socket Pass、Snyk Pass。
- 优势：一个 skill 覆盖 40+ 模型，省去逐个学 API；适合同一提示词横向比模型；云端出片不占本地 GPU。
- 局限：必须联网 + 登录 + 按量付费；产出是素材片段而非完整剪辑工程；不保证镜头一致性；无本地离线能力。
- 许可：**仓库未声明 LICENSE**，使用前需确认 inference.sh 服务条款与各模型自身条款；商用素材要逐模型核对。
- 适用：社交媒体短视频、营销素材、概念片、给 HyperFrames / Remotion 供原始视频素材。
- 不适用：保密素材、确定性可回归生产、要求镜头严格连续的叙事片。
- 本机状态：未安装（需 `belt` CLI 与 inference.sh 账号）。

### 五字段速览（统一格式）

- **定位**：inference.sh 模型路由说明书，一个入口调 40+ 托管视频模型。
- **核心优势**：文/图/参考转视频、编辑、lipsync、超分全覆盖，同提示词横向比模型，不占本地 GPU。
- **适合场景**：社媒短视频、营销素材、概念片、给 HyperFrames/Remotion 供素材。
- **使用提醒**：非本地生成器，需 belt CLI + 登录 + 按量付费；仓库无 LICENSE；Snyk Pass。
- **结论**：挑模型做素材可以，别当完整生产线。

---

## 31. AI Avatar Video（101-skills/superpowers）｜2026-12-07 补录

- 技能路径：`tools/video/ai-avatar-video/SKILL.md`；图片第 06 项「AI 数字人口播」，skills.sh 累计安装约 110 万次，首次收录 2026-08-31。
- 仓库：https://github.com/101-skills/superpowers （约 39 星，无 LICENSE 字段）；同源 https://github.com/inference-sh/skills （约 832 星）。
- 定位：把图片 + 文本/音频变成会说话的数字人视频。走 inference.sh `belt` CLI，不依赖本地 GPU。
- 依赖与认证：先装 `belt` CLI + `belt login`；`allowed-tools: Bash(belt *)`；云端按量计费。
- 模型清单：
  - **P-Video-Avatar**（`pruna/p-video-avatar`，推荐）：内置 TTS，30 种声音 / 10 种语言，动态背景，1080p；约 1.83 秒生成 1 秒视频，$0.025/秒。
  - OmniHuman 1.5（`bytedance/omnihuman-1-5`）：多角色、音频驱动，无内置 TTS；约 28 秒/$0.16 每秒。
  - Fabric 1.0（`falai/fabric-1-0`）：图片说话 + lipsync，内置 TTS；约 34 秒/$0.14 每秒。
  - PixVerse Lipsync（`falai/pixverse-lipsync`）：给已有视频对口型；内置 TTS。
  - 音频可选 Inworld TTS-2（100+ 语言、角色情绪控制）、ElevenLabs、Kokoro。
- 命令示例：`belt app run pruna/p-video-avatar --input '{"image":"https://portrait.jpg","voice_script":"Hello, welcome to our product demo!","voice":"Zephyr (Female)"}'`；可用 `audio` 字段传自定义音频替代 TTS，或用 `voice_prompt` / `video_prompt` 控风格。
- 完整流程示例：先 `pruna/p-image` 生成肖像 → 再跑 P-Video-Avatar 出数字人视频。
- 安全审计：skills.sh 上 Gen Agent Trust Hub Pass、Socket Pass、**Snyk Warn**（与第 30 条的 Pass 不同，安装前应人工复核）。
- 优势：不露脸就能做口播/讲解/UGC 广告；P-Video-Avatar 速度与成本显著优于同类（官方称快 18 倍、便宜 6 倍）；可换声音、换情绪、换背景。
- 局限：必须联网 + 登录 + 按量付费；肖像授权与肖像权风险需自行处理；唇形与音色一致性受模型限制；产出是片段，需再进剪辑工程。
- 许可：**仓库未声明 LICENSE**；声音与肖像各有第三方条款，商用前逐一核对。
- 与库内其他项的关系：与第 11 条 ElevenLabs（纯配音）互补——本条把声音接到人脸；与第 6 条 `media-use`（HyperFrames 内置数字人/配音）功能重叠，二者选其一即可。
- 适用：AI 主播、产品讲解、虚拟 influencer、营销 UGC、配音替换。
- 不适用：需要本人出镜或严格肖像授权的场景、保密素材、离线生产。
- 本机状态：未安装（需 `belt` CLI 与 inference.sh 账号）。

### 五字段速览（统一格式）

- **定位**：图片 + 文本/音频 → lipsync 数字人视频的云端模型路由 skill。
- **核心优势**：推荐 P-Video-Avatar，内置 TTS，约 $0.025/秒，官方称快 18 倍便宜 6 倍。
- **适合场景**：AI 主播、产品讲解、虚拟 influencer、不露脸口播。
- **使用提醒**：需 belt 登录按量付费；肖像授权风险；Snyk Warn；仓库无 LICENSE。
- **结论**：数字人口播可用，先看协议和审计。
---

## 32. video-use（browser-use/video-use）｜2026-12-07 补录

- 仓库：https://github.com/browser-use/video-use
- 核实星数：约 31,984。MIT。创建 2026-04，README 自述 100% 开源。
- 定位：把原始素材丢进一个文件夹，用 coding agent 剪出 `<videos_dir>/edit/final.mp4`。支持口播、混剪、教程、旅行、访谈，无预设无菜单。
- 工作机制（LLM 不「看」视频，而是「读」视频）：
  - Layer 1 音频转写：每个源文件一次 ElevenLabs Scribe 调用，得到词级时间戳、说话人分离与音频事件；所有 take 压成约 12KB `takes_packed.md`。
  - Layer 2 视觉合成图：`timeline_view` 按需生成胶片条 + 波形 + 词标签 PNG，只在歧义停顿、重拍比较、切点检查时调用。对比朴素做法 30,000 帧 × 1,500 token ≈ 4500 万 token 噪声。
  - 流水线：Transcribe → Pack → LLM 推理 → EDL → Render → Self-Eval；自评在**成片**每个切点跑 `timeline_view`，抓画面跳变、音频爆音、字幕被遮，有问题改后重渲，最多 3 轮。
- 能力：去口头禅（umm / uh / 重说）与镜头间死区；逐段自动调色（warm cinematic / neutral punch / 自定义 ffmpeg 链）；每个切点 30ms 音频淡化；按自己风格烧字幕（默认 2 词大写块）；通过 HyperFrames / Remotion / Manim / PIL 并行子 agent 生成动画叠加；`project.md` 持久化会话记忆。
- 工作流：先列素材 → 提策略 → 等你确认 → 出片；12 条硬规则保证生产正确性，其余交给审美。
- 安装：`git clone https://github.com/browser-use/video-use` → 软链到 `~/.claude/skills/video-use` → `uv sync` → `brew install ffmpeg`（可选 yt-dlp）→ 在 `.env` 写 `ELEVENLABS_API_KEY`。
- 依赖：FFmpeg、uv / pip、ElevenLabs API key；可选 yt-dlp、Browser Use Box（VPS / Telegram 常驻剪辑）。
- 局限：必须联网调 ElevenLabs 转写；成片质量依赖词级转写准确；自评最多 3 轮，复杂素材仍要人工终审。
- 许可：MIT。
- 适用：口播、访谈、课程这类几十分钟长素材的粗剪与成片。
- 不适用：保密素材、无 API key 场景、需要精细视觉特效的片子。
- 本机状态：未安装（需 ElevenLabs Key）。
- 图片数据：第 01 项，★32.0k，Python / MIT / 2026.04，结论「纯 Skill 里最大的一份」。

### 五字段速览（统一格式）

- **定位**：把原始素材丢进文件夹，用编码助手按转写与画面摘要剪出 final.mp4。
- **核心优势**：ElevenLabs Scribe 词级转写 + 时间线合成图，LLM 不逐帧看视频（12KB 文本 + 少量 PNG），去停顿、去重拍、自动调色、30ms 音频淡化、自评最多 3 轮。
- **适合场景**：口播、访谈、课程这类几十分钟长素材。
- **使用提醒**：需 FFmpeg、uv 与 ElevenLabs Key；产出是成片；约 31,984 星、MIT。
- **结论**：纯 Skill 里最大的一份（图片结论）。

---

## 33. onetake（feitangyuan/onetake）｜2026-12-07 补录

- 仓库：https://github.com/feitangyuan/onetake
- 核实星数：约 4,915。PolyForm Noncommercial 1.0.0。2.0 版本，13 个案例。
- 定位：**一镜到底的连贯动效**。做产品发布片、预告片、功能演示：每一拍都从上一个画面里长出来，而不是一张张轮流出场的「PPT」。
- 核心方法：把两拍之间的边界当作设计对象。边界上必须有东西「存活」并变成下一拍——prompt bar 展开成 app 窗口、窗口重排成手机、条形塌成线再射出去变成下一片的网格线、光标一笔写出 logo。
- 连续性是量出来的，不是祈祷来的：`probe.py` 每帧记录画面、找边界、问「什么被带到下一拍」。v1 节奏完美但 carry score 0.00 被拒；v3 每拍承接上一拍得 0.75 通过；官方发布片 0.83。同一 oracle 还会否决均匀节奏、没有静止、音频截断、快动作无运动模糊、主体出框。
- 成品要素：UI 从截图用 HTML 重建并放在相机平面上（非录屏）；40+ 个动作是时间的纯函数、速度曲线实测；180° 快门多次采样在线性光域平均得到真实运动模糊；Foley 与合成按片中事件摆在同一混响里；确定性，1080p30 草稿 / 4K60 终片。
- 2.0 新能力：UI reel 新片型（30 条实测）、`--plate` 让慢推时 UI 锐利、read gate 判阅读窗口移动为失败、`legible.py` 查字够不够大、`music_map.py` 按 BPM/小节/停顿配乐、`step_record.py` 按步进时钟录 WebGL 页面或游戏、动作库 1.2（heat 组 + 热成像配色 + 真实照片当材质）。
- 产出：13 个案例各含成片 + breakdown（概念、beat sheet、数字、被否原因）；**片的源码不含在免费版内**。
- 依赖：Python 渲染链路；agent skill（SKILL.md）。
- 授权：免费仅限非商业。商用需 onetake Pro（一次性 $79，含商业授权与片源）；1.x 用户升级 $49。
- 局限：许可限制强；渲染链路重；形态特殊，不适合常规口播或快速模板片。
- 适用：发布会片头、功能演示、UI reel、需要强设计感的连续镜头短片。
- 不适用：商单（除非买 Pro）、信息密度高的讲解片、竖屏口播。
- 本机状态：未安装。
- 图片数据：第 04 项，★4.9k，Python / 非商用 / 2026.09，结论「形态最特别，先看协议」。

### 五字段速览（统一格式）

- **定位**：不切镜的连续运镜短片 skill，每一拍从上一拍长出来。
- **核心优势**：连续性由 oracle 逐边界测量（carry score），40+ 测量过的动作、180° 真实运动模糊、确定性 4K60。
- **适合场景**：发布会片头、功能演示、UI reel，避开 PPT 式切页。
- **使用提醒**：PolyForm 非商用，接商单需 onetake Pro（一次性 $79）；13 个案例不含源码；Python 渲染链路。
- **结论**：形态最特别，先看协议（图片结论）。

---

## 34. gbro-collage-broll（pyang5166/gbro-collage-broll）｜2026-12-07 补录

- 仓库：https://github.com/pyang5166/gbro-collage-broll
- 核实星数：约 2,118。MIT。创建 2026-07，最后推送 2026-07（维护停滞风险）。
- 定位：把一句约 5 秒的口播文稿压成一个 sharp visual idea，再生成高级编辑风的**半调纸拼贴（halftone paper-collage）组装动画** B-roll。
- 视觉特征：强平坦纯色纸面 + 黑白 halftone 照片剪贴 + 彩色卡纸点缀；元素从空场逐件滑入、卡位、组装（stop-motion 质感），不是淡入或慢 zoom；默认 9:16 / 5 秒 / 720×1280 / 24fps / 无声 MP4，可直接垫在口播下。
- 三闸门审批（核心不是 prompt 模板，是强制流程）：Gate 1 隐喻确认（只出核心意思 / 关键物件 / 底色 / 组装顺序，不烧生成费）→ Gate 2 静帧确认（彩色拼贴静帧 + contact sheet）→ Gate 3 视频生成（`gemini-omni-flash-preview` 首尾帧组装 + 逐秒抽帧 QA、首帧空场验证、尾帧对照）。批量模式只让通过项进入下一阶段。
- 触发词：`collage b-roll`、`纸拼贴 b-roll`、`半调拼贴`、`拼贴风格配画面`、`gbro-collage-broll`。
- 依赖：Codex 环境（Gate 2 用内置 `image_gen`）、`GEMINI_API_KEY`、Python ≥3.10、`google-genai ≥2.10.0`、ffmpeg / ffprobe；脚本自带，首次触发 `scripts/check_setup.sh` 自检。
- 局限：视频按秒计费；默认模型固定，换模型需明确指定；首帧边缘偶尔露纸片；仓库长期未更新。
- 适用：口播里插一段有质感的比喻镜头，缺 B-roll 又不想实拍。
- 不适用：长片、写实镜头、无 Gemini key 或需要离线生产的场景。
- 本机状态：未安装。
- 图片数据：第 06 项，★2.1k，Python / MIT / 2026.07，结论「缺 B-roll 又不想拍，选它」。

### 五字段速览（统一格式）

- **定位**：把约 5 秒口播文稿压成半调纸拼贴质感 B-roll 的生成 skill。
- **核心优势**：三闸门审批（隐喻 → 静帧 → 视频），Gemini Omni Flash 首尾帧组装，默认 9:16 / 5 秒 / 720×1280 / 24fps 无声 MP4。
- **适合场景**：口播里插一段有质感的比喻镜头。
- **使用提醒**：画面走 Gemini 按秒计费；需 Codex image_gen + GEMINI_API_KEY + Python 3.10+；三处确认别跳过。
- **结论**：缺 B-roll 又不想拍，选它（图片结论）。

---

## 35. motionmaxxing（Tejashmakwana/motionmaxxing）｜2026-12-07 补录

- 仓库：https://github.com/Tejashmakwana/motionmaxxing
- 核实星数：约 2,017。Apache-2.0。作者标注 early release。
- 定位：**Looksmaxxing for motion graphics**——把「AI 味」动效改成像专业动效师做的，并诚实报告自己落在哪一档。
- 三档评级：Slop（会动的 PPT：角落标签、计数器、左标题配卡片、到处淡入）→ Mid（干净但没人做决定：默认缓动、平底色、定格的尾卡）→ Maxxed（一个想法、有光与质感的世界、实测运动、按动作剪切、数值过门）。
- 科学依据：53 个逐帧精确的专业动效片段由 6 个并行分析 agent 解码（人工复核）成约 150 条 WHEN / DO / BECAUSE 规则；逐帧 seek 得到约 4,288 个动作与 12 种实测缓动；对废弃 AI 片做 slop 尸检排出 25 种默认模式；并修正了自己早期文案里造成的「平底色交替」等问题。
- 门禁：G0–G5，`lint.mjs`（G5）抓页面 chrome / deck 布局 / 逐字打字标题 / vibe-coded 卡片 / 到处淡入，`look.py`（G2）抓超过 3 帧静帧；视觉层仍要人工看 contact sheet。
- 工作流：给一个网站 → agent 抓品牌、找只有该品牌能讲的点子、搭世界 → 用实测节奏做动效 → 本地 HTML 渲染 → 用脚本看片自检并给数值。
- 依赖：Node 22+、Chrome + ffmpeg；语音与音效另需 ElevenLabs。
- 局限：早期版本仍在迭代；lint 看不到图片或 canvas 内的文字，只能当线索不当判决；不适合已经有成熟动效规范的团队直接替换。
- 适用：发布片、动态字、产品预告的动效提速与校正。
- 不适用：只要成片不管动效质量的用户、无 Node/Chrome 环境。
- 本机状态：未安装。
- 图片数据：第 07 项，★2.0k，JavaScript / Apache-2.0 / 2026.10，结论「动效总差点意思，用它校」。

### 五字段速览（统一格式）

- **定位**：把「AI 味」动效改成像人做的、带数值自检的校正 skill。
- **核心优势**：53 个专业动效逐帧解码出约 150 条规则、12 种测量缓动、G0–G5 门禁 + lint.mjs 自检。
- **适合场景**：发布片、动态字、产品预告的动效提速。
- **使用提醒**：作者标注早期版本；Node 22+ / Chrome / ffmpeg；语音与音效要 ElevenLabs。
- **结论**：动效总差点意思，用它校（图片结论）。

---

## 36. motion-graphics（Barty-Bart/motion-graphics）｜2026-12-07 补录

- 仓库：https://github.com/Barty-Bart/motion-graphics
- 核实星数：约 1,711。README 写 MIT；GitHub API 根目录 `license` 为 NOASSERTION，商用前需核对。
- 定位：六个各司其职的免费视频编辑 skill 组成的动效 B-roll 包，给 Claude Code / Codex 用。
- 六个 skill：
  - `motion-broll`：给视频 + 转写，生成与每句话对齐的动效 B-roll。
  - `object-separation`：本地把人、产品或手从视频背景中分离（与第 21 条 rembg 同类，但面向视频）。
  - `explainer-high-energy`：12–20 秒 hype promo，节拍锁定的动态字与形状转场。
  - `explainer-default`：45–90 秒干净产品演示，UI 重建后近距离拍摄式使用。
  - `explainer-engaging`：10–30 秒一镜到底故事，一个元素穿过产品工作流。
  - `sound-effects`：按节拍加真实音效并测量，不是廉价 beep。
- 工作流：按转写给每句配镜头，先出计划表再动手；成品仍需放回剪辑器。
- 安装：`npx skills add Barty-Bart/motion-graphics`，按需勾选；或把 `skills/` 下某目录拷进 `.claude/skills/`。
- 依赖：各 skill 自带的本地渲染链；音效素材 CC0 1.0；Geist 字体 SIL OFL、Lucide 图标 ISC。
- 局限：仓库根目录无 LICENSE 字段（与 README 的 MIT 声明冲突）；不负责最终剪辑；无统一成片工程。
- 适用：口播、教程，需要成片级 B-roll 的人。
- 不适用：想要一条 prompt 直接出完整成片的用户。
- 本机状态：未安装。
- 图片数据：第 08 项，★1.7k，HTML / 自定义 / 2026.09，结论「一次装一组，最划算」。

### 五字段速览（统一格式）

- **定位**：六个 skill 一组的动效 B-roll 包（motion-broll / 抠像 / 三种 explainer / 音效）。
- **核心优势**：按转写给每句配镜头，先出计划表再动手；README 写 MIT，但 GitHub API 根目录无 LICENSE 字段。
- **适合场景**：口播、教程，需要成片级 B-roll 的人。
- **使用提醒**：成品仍要放回剪辑器；仓库根目录无协议需核对；音效素材 CC0。
- **结论**：一次装一组，最划算（图片结论）。

---

## 37. motion-video-kit（echris6/motion-video-kit）｜2026-12-07 补录

- 仓库：https://github.com/echris6/motion-video-kit
- 核实星数：约 1,500。MIT（文本、脚本、模板）。
- 定位：给**真实商家做发布广告**的 skill 套件（包名 `business-motion-film`），用 AI 生成素材 + HTML/GSAP 代码动效 + 选择性 Three.js + 独立评审循环做高质感商业片。
- 经验来源：拆解 28 支专业 SaaS 发布片，并经数十轮独立评审做出 3 支完整样片（平静服务片、40 秒折叠屏 Three.js 规格广告、20 秒智能家居屏广告——后者在评审说可交付后仍被客户改了 7 轮）。
- 核心机制：
  - **The Gauntlet**：builder ≠ judge，新评委直接看实际渲染稿，逐项核验并留修改台账；附评委 prompt 模板。
  - **Motion grammar**：6 条规则 + 16 个可复用机制 + 28 支参考片笔记（只给链接，不分发素材）。
  - **Quality bar**：冻结时间、响度、对比度、品牌色等可测检查 + 客户真正执行的视觉/商业标准。
  - **Audio rules**：按买方客群配乐、把真实曲目倒排到尾卡、每个小动作配干净音效、混音目标。
  - **Business playbook**：有购买证据的行业与价格锚点、试单模板、诚实标注规则。
  - **Three.js / 产品 hero 写实**：确定性可 seek 场景、拆解层与投影标注、逐帧匹配真实设备的运动。
- 产出：脚本、逆向评审报告、质量清单、音效台账、样片与案例研究。
- 依赖：脚本需 ffmpeg / ffprobe（带 ebur128 滤镜）；Node 22+ 与 HyperFrames 用于组件实验室，但原则与渲染器无关。它**不自己渲染**，配 HyperFrames 最佳。
- 局限：价格锚点是 2026 年 9 月公开挂牌快照，引用前需重核；必须明确标注 AI 生成画面，不能冒充真实客户/案例/成果；不下载或分发参考片素材。
- 适用：接商单、要给客户看的 30 秒发布广告、需要质量门槛与修改台账的团队。
- 不适用：个人玩票、无渲染器环境、想要一句 prompt 出片的用户。
- 本机状态：未安装。
- 图片数据：第 09 项，★1.5k，Python / MIT / 2026.09，结论「想接单，先装它」。

### 五字段速览（统一格式）

- **定位**：给真实商家做发布广告的 skill 套件（business-motion-film）。
- **核心优势**：28 支发布片经验 + 6 条运动语法 + 16 个机制 + 独立评审 Gauntlet 循环与修改台账。
- **适合场景**：接商单、要给客户看的 30 秒广告。
- **使用提醒**：它不自己渲染，配 HyperFrames 最佳；价格锚点是 2026 年 9 月快照；必须标注 AI 生成，不冒充真实客户。
- **结论**：想接单，先装它（图片结论）。

---

## 38. SeeCut（YeJe-cpu/SeeCut）｜2026-12-07 补录

- 仓库：https://github.com/YeJe-cpu/SeeCut
- 核实星数：约 569。PolyForm Noncommercial 1.0.0。
- 定位：**自己看片、自己打分再改**的网感口播精剪 skill：数字人 / 真人口播 → AI 自动精剪成网感动效短视频 → 可选推成剪映分层草稿。
- 亮点：
  - See：用 Gemini（经 Antigravity CLI）**直接看视频**，不是抽几张图，因此能看动效与节奏；素材理解与质检都靠它。
  - 校准过的评委：用已知答案的片子测出「打绝对分不可靠、两两对比才可靠」，质检采用交换位置各跑一次都赢才算。
  - Loop：每版先过硬伤检查，再与上一版两两对比，赢了才采纳；最多 3 版，每版必须有可见进步。
  - 找真证据：口播提到什么就截真实网页/界面/案例，禁止假界面凑画面。
  - 有章法：设计令牌 → 组件库 → 编排决策表 → 逐镜施工单。
  - 数字人实操：HeyGen AV5 分身 + 豆包语音合成（内置音色偏假），脚本在 `digital-human/`。
- 三步流水线：① 数字人（文案 → 配音 → 分身 → 竖屏 A-roll，有真人则跳过）② 精剪（素材理解 → 找证据 → 编排 → HyperFrames 渲染 → AI 质检自迭代 → 交付）③ 剪映草稿（可选，需同作者 Easy 剪映）。
- 产出：`~/Downloads` 成片 + 分层工程包 + 交付报告（每版改了什么、质检结论）。
- 依赖（关键）：Antigravity CLI（`agy`，登录 Google 账号，免费额度按周刷新，账号**底层地区**必须支持、国内需代理、无头调用加 `--dangerously-skip-permissions`）、HyperFrames CLI（`npx -y hyperframes@latest`，代理要大写 `HTTPS_PROXY`）、ffmpeg、Node 22+、Python 3 + faster-whisper、工程内 `npm i playwright-core`。
- 已知卡点：25 秒样片约 1 小时；目前只在 macOS 实测；`agy not eligible` 是账号地区问题；证书错误需配代理 CA；剪映引擎 jianying-headless 已下架，迁移到 Easy 剪映；录屏 + 角落头像素材未充分测试。
- 局限：PolyForm 非商用；强依赖 Gemini 看片额度；不适合长片与需要确定性可回归的生产。
- 适用：20–30 秒竖屏口播精剪，手机拍的也行；追求「网感」的人。
- 不适用：商单（需授权）、Windows/Linux 生产、保密素材、无 agy 额度。
- 本机状态：未安装。
- 图片数据：第 10 项，★567，JavaScript / 自定义 / 2026.09，结论「精剪要『网感』，选它」。

### 五字段速览（统一格式）

- **定位**：自己看片、自己打分再改的网感口播精剪 skill。
- **核心优势**：Gemini 直接看视频，两两对比校准评委，最多 3 版迭代；找真证据画面 + HyperFrames 渲染 + 可选剪映分层草稿。
- **适合场景**：20–30 秒竖屏口播，手机拍的也行。
- **使用提醒**：25 秒样片约 1 小时；目前只测过 macOS；需 Antigravity CLI（agy）+ HyperFrames + Node 22+；PolyForm 非商用。
- **结论**：精剪要「网感」，选它（图片结论）。


---

## 39. seedance-camera（seedance-20 内嵌子技能）｜2026-12-07 补录

- 来源：`~/.workbuddy/skills/seedance-20/skills/seedance-camera/SKILL.md`（版本 6.7.0，更新 2026-08-01，MIT）。作者 Iamemily2050，仓库 `Emily2040/seedance-2.0`。
- 定位：**Seedance 2.0 运镜专用子技能**。把「景别、角度、推拉/跟拍/环绕/升降、速度、主体关系、终点」写成物理可行、与主体动作绑定的镜头契约；并把用户感受翻译成镜头语法。
- 核心机制：
  - 生成任何提示词前先加载 `references/directors-read.md`，完成叙事/非叙事记录，内部标签不得进入最终提示词。
  - **Camera Contract 六要素**：景别、角度、运动、速度、主体关系、终点。短片只用一个清晰镜头想法，禁止同镜堆叠无人机升起 + 推进 + 手持抖动 + 环绕。
  - 镜头选择表：情绪领悟→缓推（中近景到特写，随动作落点）；产品亮相→滑轨由剪影到前 3/4 英雄角度停在标签；规模感→低角度摇臂上升由靴到天际线；不稳定→轻微手持呼吸感但主体居中；精度细节→锁定微距。
  - 焦段只在改善调度时使用：24mm 空间能量、35mm 自然街拍、50mm 人像压缩、85mm 浅景深、微距材质；不堆数字装饰。
  - 运动选型：锁定机位用于口型/产品身份/精细 VFX；推近用于发现与领悟；跟拍用于行进追逐产品运动；环绕只在主体各面都清楚时用；摇臂/无人机用于规模与抵达；手持只在真实感优先时用。
  - 连续性：多角色用命名标签锚定；I2V 保留原构图除非明确要求重构图；参考视频只声明传递运镜节奏/动作节奏/调度，未授权不得传递身份。复杂运镜用 `@Video1 controls camera rhythm only; do not transfer performer, room, logo, or identity`。
  - 冲突规则：多个不兼容运镜时选一个主运镜，其余作为备选变体；需多拍点则拆镜或分段提示词。
  - 序列状态：继承已观察机位相位、银幕方向、当前片段范围、连续性锁、精确参考标签与预留后续拍点；续镜从已接受的源帧/观察终点开始，不重置平移、对焦或跟拍。
- 产出：选定镜头短语 + 适配理由 + 已移除冲突 + 脆弱锚点 + 终点 + 可直接嵌入的提示词整句。
- 依赖：`seedance-20` 父技能提供的 `directors-read.md`、`quick-ref.md`、`cinematography-shot-language.md`、`directing-engine.md`、多语词表；本身不调用模型、不渲染。
- 局限：只写镜头描述，不生成视频；平台能力/时长/参考绑定语法须由父技能的 source gate 核实；本机未单独安装为顶层 skill，需通过父技能相对链接加载。
- 适用：需要明确运镜语言的 Seedance 镜头、产品亮相、情绪推近、规模摇臂、微距细节、参考视频只借运镜节奏。
- 不适用：多镜头整体规划（用 #41）、续接（用 #42）、非 Seedance 平台的专属镜头参数。
- 本机状态：**已安装**（随 `seedance-20` 内嵌，非顶层独立 skill）。
- 用户原述核对：「镜头景别、角度、推拉/跟拍/环绕/升降、速度、主体关系、终点」与 Camera Contract 完全一致；「客户意图映射」实际由 Director's Read 的十字段/两行记录完成——把感受转成可见/可听载体，不是简单关键词对照表。

### 五字段速览（统一格式）

- **定位**：Seedance 2.0 运镜专用子技能，把感受翻译成物理可行的镜头契约。
- **核心优势**：六要素镜头契约 + 五类场景强句式 + 焦段/运镜选型表 + 冲突规则 + 继承序列机位相位。
- **适合场景**：产品亮相、情绪推近、规模摇臂、微距细节、只借参考视频运镜节奏。
- **使用提醒**：内嵌于 `seedance-20`，不是独立安装项；短片只用一个主运镜；生成前必须完成 Director's Read；平台参数需父技能 source gate 核实。
- **结论**：Seedance 镜头「怎么运」问它；先定一个主运镜，再交给 #40 补动作、#43 出分镜。

---

## 40. seedance-motion（seedance-20 内嵌子技能）｜2026-12-07 补录

- 来源：`~/.workbuddy/skills/seedance-20/skills/seedance-motion/SKILL.md`（版本 6.7.0，更新 2026-08-01，MIT）。作者与仓库同 #39。
- 定位：**Seedance 2.0 动作 / 运动设计子技能**。负责角色身体动作、编舞、物理因果、物体运动、动作节奏、动作连续性与动作参考映射。
- 核心机制：
  - 生成前同样强制加载 Director's Read，完成十字段叙事或两行非叙事记录。
  - **Motion Contract 七要素**：主体/物体、动作、力度、时机、可见物理后果、连续性要求、终点。用物理动词和后果，不写「她很紧张」。
  - 强句式示例：微妙表演「吸气→握紧杯子→不移开视线放下」；材质「水珠聚集、合并、沿瓶颈滑下」；编舞「下潜躲过摆动包→左转→警戒站定」；物体物理「小票被风扇掀起、翻一次、正面落地」；环境「雨斜掠过背光、脚步激起水波扩散」。
  - **Physics-Forward**：写质量、力度、材质，再写一个镜头看得见的后果；一个物理原因 + 两三个可见后果优于三个独立动作。重量看落地压缩、动量看过冲回弹、摩擦看滑行长度、风看它吹动了什么。
  - **Timing**：短片三拍结构（setup / action / changed end state），如 0–2s 烛火稳定 → 2–4s 门开火苗弯 → 4–6s 烟向走廊卷。声音驱动时每个可见变化配一个节拍或音效。
  - 参考素材仅限自有/授权/公有领域/图库/动捕/自拍；`@Video1` 只映射运动、运镜、节奏或调度，未授权不得映射身份；真人参考只传一般运动或运镜，明确排除肖像迁移。
  - 稳定性：手、脸、Logo、产品几何在动作过多时会漂移；口型锁定机位、手部保持简单姿态、产品部件保持刚性，改移动光或环境而非核心身份锚点。
  - 序列状态：继承已观察动作相位、开放运动矢量、连续性锁与精确参考标签；已发生动作不重演，预留拍点不提前做，未完成运动从已接受终点带入下一镜。
- 产出：运动短语 + 时序模式 + 参考角色映射（如有）+ 修复后的提示词语言。
- 依赖：`reference-workflow.md`、`shot-list-continuity.md`、`examples-by-mode.md`、`directing-engine.md`；不调用模型、不渲染。
- 局限：官方称物理表现强属场测观察，需实测后再承诺；复杂接触、多手交互仍需降复杂度；本机未单独安装为顶层 skill。
- 适用：角色表演、打戏与追逐、产品材质运动、物体物理、音效卡点、参考视频只借动作。
- 不适用：镜头怎么运（用 #39）、多镜头状态规划（用 #41）、无源材料的续写（用 #42 的源门）。
- 本机状态：**已安装**（随 `seedance-20` 内嵌）。
- 用户原述核对：「动作/运动设计（角色与物体运动）」准确；实际还含物理因果、时序分段、漂移防护与序列相位继承，不只是动作列表。

### 五字段速览（统一格式）

- **定位**：Seedance 2.0 动作与运动设计子技能，让动作有起因、落点和可见后果。
- **核心优势**：七要素 Motion Contract + 物理因果写法 + 三拍时序 + 参考动作与身份隔离 + 易漂移部位保护。
- **适合场景**：角色表演、编舞打戏、产品材质、物体物理、音效卡点、借参考动作。
- **使用提醒**：内嵌于 `seedance-20`；物理表现需实测；参考真人只传运动不传肖像；动作过多会导致手脸 Logo 漂移。
- **结论**：Seedance 镜头「发生什么」问它；一个可见后果胜过三个模糊动作。

---

## 41. seedance-sequence（seedance-20 内嵌子技能）｜2026-12-07 补录

- 来源：`~/.workbuddy/skills/seedance-20/skills/seedance-sequence/SKILL.md`（版本 6.7.0，更新 2026-08-01，MIT）。作者与仓库同 #39。
- 定位：**Seedance 2.0 多镜头序列与跨镜头连续性子技能**。故事超过单次可靠生成时，全局规划、局部编译——只把下一个未解决片段写成最终提示词。
- 核心机制：
  - 触发词：长故事、多个相连片段、多次生成场景、campaign、密集分镜、可续写计划，或 continue / extend / next part / part two / next scene / make it longer。
  - 分类器：先 `sequence_project` vs `standalone_clip`，再逐项分类生成模式（T2V/I2V/V2V/R2V/FLF2V/edit/native extend/troubleshoot）、序列关系（standalone、first_clip、seamless_continuation、intentional_next_shot、bridge_between_known_states、repair_tail、reanchor_after_drift）、镜头结构、媒介语法、平台 profile。平台未知时用保守通用 profile，不编造时长、提示词上限、参考数量或标签语法。
  - **场景即重锚单元**：一个地点 + 时间包络；无缝续接只在场景内合法；跨场景默认是剪辑点，用 canonical references 开场并把 `extension_depth` 归零。
  - 连续输出源生成设上限：`max_chain_depth` 默认 2、硬上限 3；计划中安排重锚，身份会随链式生成衰减，例行重置比漂移修复便宜。
  - 剪辑是最便宜的连续性工具：观众只期待同一条链式镜头内的逐帧连续，不期待剪辑点逐帧连续。五分钟故事通常拆成每场 2–5 镜，而不是一条长 extension。
  - 音频不跨生成连续：片段携带环境音、同步音效、现场对白；音乐与配乐统一在后期做。
  - 构建 11 步：先定故事承诺与结局 → 逐镜 Director's Read 并写 `directors_read_lane` → 提取有序拍点并标状态（planned/current/completed/omitted/replaced）→ 分组场景 → 按平台预算切成生成级片段 → 每镜一个叙事任务、一个 `felt_intent`、一个完成终点 → 持久化 `authoring_state` → 定义开场/结尾/连续性锁/允许变化 → 后续镜头只存意图卡 → 只编译第一个未解决片段 → 生成后记录观察到起止状态并对账，再编译下一镜。
  - Clip 卡字段：`clip_id`、`scene_id`、`sequence_index`、`parent_clip_id`、`narrative_job`、`felt_intent`、`directors_read_lane`、`authoring_state`、`target_duration_sec`、`generation_mode`、`shot_structure`、`already_happened`、`this_clip_only`、`reserved_for_later`、`planned_start_state`、`planned_end_state`、`transition_in/out`、`continuity_locks`、`allowed_changes`、`arc_position`、`status`。场景卡另含 `anchor_source`、`max_chain_depth`、`audio_plan` 等。
  - `arc_position`（open / rising / turn / climax / release）从场景继承，决定景别、运动、光比、声音的走势与「哪一镜打破规律」。
- 产出：项目摘要、故事脊梁、最终结局、世界与连续性圣经（含导演声音与长片外观脊梁）、场景图与序列图、Clip 01 契约、意图回声「这一镜存在是为了让观众感到 X」、Clip 01 自然语言提示词、后续镜头临时意图卡、返回已生成片段/末帧再做 Clip 02 的指令、Project State Capsule。内部 JSON 不主动输出。
- 依赖：`directors-read.md`、`sequence-project-state.md`、`continuation-handoff.md`、`prompt-compiler.md`、`surface-prompt-profiles.md`、`event-density.md`、`continuity-qc.md`、`reference-transfer-contract.md`、`dense-storyboard-mode.md`、`directing-engine.md`、`sequence-worked-trace.md`。
- 局限：不生成视频、不渲染；必须先有平台 profile 或接受保守假设；规划成本高，短片走父技能 Fast Lane 更合适。
- 适用：连续剧式短片、广告 campaign、动作/对白密集场景、需要跨镜一致性的任何项目。
- 不适用：单条短片（用 Fast Lane）；无源材料续写（用 #42 源门）。
- 本机状态：**已安装**（随 `seedance-20` 内嵌）。
- 用户原述核对：「多镜头序列、跨镜头连续性与衔接」成立；实际核心是**全局规划 + 局部编译 + 场景重锚 + 链式深度上限**，不是把多个提示词一次性拼出来。

### 五字段速览（统一格式）

- **定位**：Seedance 多镜头序列规划器，全局规划故事、只编译下一镜。
- **核心优势**：场景重锚单元 + `max_chain_depth`（默认 2 / 上限 3）+ 20+ 字段镜头卡 + `arc_position` 导演脊梁 + 生成后对账再编译下一镜。
- **适合场景**：长故事、campaign、动作/对白密集场景、任何需要跨镜一致性的项目。
- **使用提醒**：内嵌于 `seedance-20`；平台未知只能用保守 profile；规划成本高，单条短片别用它；音乐配乐统一后期做。
- **结论**：Seedance 做「一组片」用它；计划全局、提示词局部，别把所有镜头塞进一次生成。

---

## 42. seedance-continuation（seedance-20 内嵌子技能）｜2026-12-07 补录

- 来源：`~/.workbuddy/skills/seedance-20/skills/seedance-continuation/SKILL.md`（版本 6.7.0，更新 2026-08-01，MIT）。作者与仓库同 #39。
- 定位：**Seedance 2.0 续写 / 接镜子技能**。承接上一镜的机位、运动相位与真实落点，从已接受的画面而不是旧计划继续。
- 核心机制：
  - 用于 seamless continuation、intentional next shot、bridge clip、tail repair、drift 后重锚；续写提示词必须基于已接受素材。
  - **必需输入门**：`project_id`、当前 `clip_id`、非空 `parent_clip_id`（指向 accepted 或 accepted_with_deviation 且有观察终点）、`scene_id` 与是否跨场景、全片目标、最终结局、下一镜叙事任务、`felt_intent`、`directors_read_lane` 与完整 `authoring_state`、已接受片段或末帧、`observed_end_state`、连续性锁、继承的导演声音与 arc position、精确参考登记表、平台 profile。
  - 无源材料时明确拒绝编造：「我有故事计划，但没有上一代的实际结尾。上传片段或末帧（`python scripts/extract_last_frame.py <take>` 可本地抽帧），或准确描述结尾可见内容。我不应虚构续写状态。」
  - 客户端能打开附件才走 Observation Fast Path：自己填观察记录，只问像素无法显示的（静帧的开放运动、机位相位、音频相位）。客户端收了文件但渲染不出来时，声明像素不在手，标 `observation_confidence: low`、`requires_user_confirmation: true`，不写投机提示词掩盖不确定性。
  - 五种续写类型：`seamless_continuation`（同镜、同地理、同开放运动、同或动因一致的机位延续）、`intentional_next_shot`（编辑切点，故事连续但逐帧不承诺）、`bridge_between_known_states`（已知起止状态，优先首尾帧）、`repair_tail`（先修失败尾部再续，否则错误放大）、`reanchor_after_drift`（身份/细节/地理/运动/音频/世界连续性退化时回到 canonical 参考）。
  - **场景边界规则**：跨场景默认 `intentional_next_shot` 并从 canonical 参考开镜；不承诺跨场景无缝，用户强求则记录理由并标高漂移风险。
  - **Canon 规则**：已接受的观察画面覆盖计划状态；计划说到车门但接受片段停在两步外，下一镜就从两步外开始，不重演下车、不假设已上车。被拒素材永不更新 canon、永不当父源；像素能确认载体，不能确认作者心理。
  - `extension_depth` 统计距上次 canonical 重锚的连续输出源生成次数，canonical 开镜归零；到 `max_chain_depth` 按计划重锚而非继续延长，提前可见漂移立即 `reanchor_after_drift`。
- 产出：续写类型、使用的源证据、观察终点、下一镜契约（含适用时内部 authoring handoff）、意图回声、连续性锁与允许变化、已完成拍点排除表、预留拍点排除表、仅当前镜的自然语言 Seedance 提示词、更新后的 Project State Capsule 或缺源请求。
- 依赖：`continuation-handoff.md`、`sequence-project-state.md`、`prompt-compiler.md`、`reference-transfer-contract.md`、`continuity-qc.md`、`failure-atlas.md`（失败时）、`directing-engine.md`；不调用模型、不渲染。
- 局限：必须有真实源素材或用户精确描述；客户端无法查看附件时只能降级为「用户报告」；不做规划（用 #41）。
- 适用：接上一镜、延长、桥接已知帧、修尾部、漂移后重锚。
- 不适用：无源材料的「凭空续写」；跨场景无缝承诺。
- 本机状态：**已安装**（随 `seedance-20` 内嵌）。
- 用户原述核对：「续写镜头时承接上一镜的机位与运动相位」成立；实际强制程度更高——没有已接受画面就拒绝写提示词，且拒绝跨场景无缝承诺。

### 五字段速览（统一格式）

- **定位**：Seedance 续镜子技能，只从已接受画面继续，不从旧计划继续。
- **核心优势**：严格源输入门 + 五种续写类型 + Canon 规则（观察覆盖计划）+ `extension_depth` 链式上限 + 漂移重锚。
- **适合场景**：接上一镜、延长、首尾帧桥接、修失败尾部、身份漂移后重锚。
- **使用提醒**：内嵌于 `seedance-20`；没有源片段/末帧就拒绝编造；跨场景默认剪辑点；客户端看不了附件须标低置信度。
- **结论**：Seedance 要「接上一镜」用它；先把真实末帧拿到手，再谈机位与运动相位。

---

## 43. film-director-ai（AI 电影级分镜导演）｜2026-12-07 补录

- 来源：本机 `~/.workbuddy/skills/film-director-ai/SKILL.md`（V2.1，agent_created，无明确 LICENSE 字段）。8 个参考文档：`director_modes.md`、`camera_language.md`、`action_engine.md`、`continuity_rules.md`、`prompt_templates.md`、`model_adaptation.md`、`generation_diagnostics.md`、`quality_checklist.md`。
- 定位：**中文分镜 / 导演提示词总工坊**。把小说、剧本、大纲、创意或已有分镜转成可直接用于 AI 图像与视频模型的分镜方案、导演提示词与制作脚本，并支持生成结果诊断与迭代。
- 核心机制：
  - 模拟导演、分镜师、摄影指导、灯光师、动作指导、提示词工程师协作：理解故事 → 锁锚点 → 设计空间 → 拆动作 → 设计镜头 → 适配模型 → 自检交付 → 结果诊断 → 精准修改 → 再生成（闭环）。
  - **三条底线**：镜头数量不是质量指标（按节奏/复杂度/表达决定）；必须建立空间连续性管理（人物左右、朝向、机位、视线、动作承接、道具归属）；按实际模型能力设计而非按电影术语想象。
  - 7 种输出模式：完整导演 / 快速分镜 / 单镜头精修 / 动作导演 / 模型适配 / 视觉分镜（四宫格、九宫格、关键帧）/ 生成诊断。用户未指定时自动选并说明。
  - 五个交付模块：A 视觉板（A1 真人写实关键帧 / A2 火柴人四宫格 / A3 九宫格，按任务自动选）；B 导演版视频提示词（12 项要素、独立代码块）；C 精简导演分镜（锚点 + 承接基准 + 逐镜 + 段末站位）；D 模型适配（拆镜、参考图、动作运镜幅度、替代方案）；E 生成诊断（问题定位、根因、修改清单、修订提示词、复测建议）。
  - 适用模型：Seedance、Wan、MiniMax、Vidu、Muse、Grok、可灵、即梦、Runway、Sora、Veo 等；多语提示词适配。
  - 交付前执行 14 项强制自检；资料缺失只问最必要 1–2 个问题，其余合理假设并标注；用户已确认设计视为锁定，不反复推翻。
- 产出：分镜表、导演提示词、关键帧/四宫格/九宫格生图提示词、动作拆解与空间调度、模型适配版本、诊断表与修改清单。
- 依赖：无外部 CLI 依赖；需要目标模型或生图工具才能真正出片；视觉板可直接生成或只给提示词。
- 局限：本身不生成视频；不虚构模型参数/功能/限制，不确定要标「需核实」并用本机相关技能或官方文档核实；agent_created 且无明确许可字段，商用/再分发前需确认。
- 适用：小说改分镜、打戏动作拆解、一镜到底设计、空间连续性检查、跨模型提示词适配、生成失败后定点修提示词。
- 不适用：直接出 MP4；只需要一句提示词的极简场景。
- 本机状态：**已安装**（顶层 skill，可直接调用）。
- 与 Seedance 系列的分工：本技能负责「从故事到分镜方案 + 模型适配 + 生成后诊断」；#41 负责跨镜状态机，#39/#40 负责单镜镜头与动作契约，#42 负责续接，#45（seedance-video）负责 Ark API 出片。

### 五字段速览（统一格式）

- **定位**：中文分镜 / 导演提示词总工坊，从故事到可生成、可拼接、可迭代的制作方案。
- **核心优势**：7 种输出模式 + 5 个交付模块 + 三条底线（镜头数/空间连续性/模型能力）+ 14 项自检 + 生成结果诊断闭环。
- **适合场景**：小说改分镜、打戏拆解、一镜到底、跨模型提示词适配、生成失败后定点修改。
- **使用提醒**：本机已装；不直接出片；不虚构模型参数；无明确 LICENSE 字段，商用前确认；用户确认过的设计不要推翻。
- **结论**：Seedance 项目从「故事 → 分镜」先用它；分镜出来再交给 #39–#42 做镜头状态细化。

---

## 44. 2d-character-rig-animation（2D 角色绑定动画）｜2026-12-07 补录

- 来源：本机 `~/.workbuddy/skills/2d-character-rig-animation/SKILL.md`（v1.0.0，无明确 LICENSE 字段）。技术来源核对日期 2026-07-12：W3C SVG 2、MDN SVG/transform/viewBox、WCAG 2.2、Adobe 动画原则、ScreenSkills。
- 定位：**2D 角色绑定的生产规范**（注意：与摄像机无关）。在角色设计/模型图已批准后，把静态设计变成可复用表演系统：部件保持连接、姿态不 off-model、表情清楚、跨镜可复现。
- 明确边界：
  - 负责：部件拆分、绘制顺序、层级、枢轴、控制与约束；bind/rest pose 与坐标约定；刚性切片 vs 形变网格决策；身体姿态、表情状态、viseme、手势、循环库；表演与编舞；确定性动画交接与 Rig QA；权利/肖像/来源与交付说明。
  - 不负责：角色视觉身份、服装连续性、参考生成策略；3D 骨架与体积形变；动捕采集/清理/重定向；配音与口型服务选择、最终合成；为掩盖绑定缺陷而重设计已批准角色。
- 核心机制：
  - 先锁 Rig Contract：批准的转面/模型图与角色圣经、交付物/画幅/分辨率/fps/时长/运行时候选、所需视角动作情绪语言道具、刚体/形变/替换/混合、最大弯曲伸展与透视作弊、控制列表、命名坐标单位枢轴变换顺序、素材与肖像字体道具品牌权利、确定性时间线格式、审批姿态与测试动作。
  - 按**运动责任**拆件：自然关节、缝隙、发束、衣层、刚性附件处拆分；可见边缘外加 overlap 防旋转露缝；目标播放尺寸下轮廓干净；左右命名以角色自身视角为准并记录；绘制顺序与变换层级分离；用稳定 ASCII ID 而非层号。
  - SVG：`viewBox` 映射与嵌套 group transform 属文档事实；每个旋转组围绕作者指定枢轴；不混用设计工具残留 transform；优化时保留 clipPath/mask/gradient/ID/引用；多实例时 scope ID；测导出 SVG 而非只看设计工具预览；枢轴数值写入 rig manifest。
  - 刚性切片适合图形化/机械/纸偶/有限动画；替换件用于口型与手势；形变网格用于柔性形变；混合方案按设计定。
  - 姿态库作为生产词汇；面部含眉、眼睑、瞳孔、嘴替换/形变、脸颊与可选转头特征；viseme 按目标语言验证。
  - 表演设计：动画控制不是表演本身；循环与接触要钉住脚；确定性时间线交接；画幅/裁剪变体（1:1 与 9:16）；Rig QA 含叠地接触帧、近远腿绘制顺序、首尾循环状态、Logo 不镜像、倒放抽帧；无障碍（WCAG 闪光阈值、交互动画）；权利同意与来源台账；交付包含 manifest、bind pose、库、时间线、运行时版本、QA 报告、权利台账、已知禁姿与修复指南。
  - 两个完整示例：四足吉祥物循环组（idle/walk/sit/alert/tail-wag，1:1 与 9:16）、坐姿讲解 presenter（45 秒技术讲解、六语言本地化、平板接触、前臂绘制顺序切换）。
- 产出：可复用 Rig 资产与 manifest、姿态/表情/循环库、动画轨或镜头数据、QA 报告、权利台账与交付说明。
- 依赖：SVG / 分层矢量 / 位图切片 / 骨骼网格 puppet 等运行时；W3C/MDN 技术基线；需浏览器或渲染器实测。无视频渲染链路。
- 局限：运行时 transform、clipping、形变、IK、导出行为易变，承诺架构前必须验证所选渲染器与版本；不是角色概念连续性工具；不出 MP4。
- 适用：需要多镜复用的 2D 角色、口播讲解员、吉祥物循环、UI/网页内角色动画、确定性帧交接给渲染框架。
- 不适用：单张角色设定、3D 骨架、动捕、最终配音口型与合成。
- 本机状态：**已安装**（顶层 skill，可直接调用）。
- 用户原述核对：「2D 角色绑定动画（非摄像机，但涉及层级与运动）」准确；源文件明确排除摄像机与 3D，核心是**层级、枢轴、约束、姿态库、确定性交接与 Rig QA**。

### 五字段速览（统一格式）

- **定位**：2D 角色绑定生产规范，把已批准设计变成可复用、跨镜一致的表演系统。
- **核心优势**：运动责任驱动拆件 + pivot/overlap/绘制顺序规则 + 姿态与 viseme 库 + 确定性时间线交接 + Rig QA 与权利台账。
- **适合场景**：多镜复用的 2D 角色、讲解员、吉祥物循环、浏览器/视频中的角色动画。
- **使用提醒**：本机已装；角色设计必须先批准；运行时 transform/IK/导出行为易变需实测；不负责摄像机、3D、动捕与最终合成。
- **结论**：2D 角色要「动得起来又不崩」用它；绑定完成后交给 HyperFrames / Remotion 做确定性出片。
