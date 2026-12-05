# T131｜Phase 3 工具与 Skill 评估报告

**版本：** V1.1（复核后修订）
**阶段：** Phase 3 第一阶段｜工具与 Skill 侦察
**日期：** 2026-12-05
**依据：**《Phase 3 工具与 Skill 适配及 75 秒原型制作执行规范》V1.0、复核意见《T131 Phase 3 工具评估报告复核与开工准备任务》
**本轮修订：** 版本溯源改为可核验口径、S01/S09 技术参数更正、批次划分统一为 A/B/C、补官方 Skill 实测与 mediakit 评估（详见《T131_Phase3_文档修改记录_V1.1.md》）
**结论：** 主链路 **Remotion 4.0.548（复用本机安装）+ Phase 2 矢量资产直用**。**S01/S02 候选素材已具备（C1 = PDF 内嵌 640×480 JPEG），构图及参数待确认**；S03–S10 可先行结构版。

---

## 0. 版本溯源（复核意见第 1 条）

**先说方法结论：本项目不是 Git 仓库，没有 remote、没有 commit、没有 SHA-1，无法用"GitHub 上的文件"作为版本依据。**

已实测：

| 检查 | 结果 |
|---|---|
| `G:\mywork\AI\Motion\project\T131…\.git` | 不存在 |
| `git -C <项目根> status` | `fatal: not a git repository` |
| 上游 `G:\mywork\AI\Motion` | 同样不是 Git 仓库 |

因此版本以**三件互证物**为准：文件内容（首行版本声明）+ SHA-256 + 变更记录。

| 文件 | 首行自报版本 | SHA-256（前 16 位） | 字节 |
|---|---|---|---|
| `文档\T131_Phase2_视觉系统规范.md` | V1.2 | `2D40EA9D45520062…` | 18,555 |
| `文档\T131_Phase2_资产事实核验表.md` | V1.2 | `83FAB0969BE7A27F…` | 23,013 |
| `文档\T131_Phase2.1_变更记录_V1.0.md` | V1.0 | `56D0771138A0DE09…` | 12,102 |
| `文档\T131_Phase2.1_变更记录_V1.1.md` | V1.1 | `BC4A5C05958CE583…` | 15,928 |
| `文档\_history\V1.1_20261204\`（归档 3 份） | **V1.1** | — | 归档副本，未覆盖 |

**事实认定（据实陈述，不做美化）**

1. 磁盘上现存规范与核验表的**首行写的是 V1.2**，这是 Phase 2.1 第二轮返修时由我在原文件上升版写入的，**不是凭空改写**，改动内容记录在《变更记录 V1.1》里。
2. 同时，Phase 3.1 分镜 §9 的"Phase 2 冻结于 V1.1"声明，与文件头 V1.2 存在**口径不一致**。
3. 项目无 Git 可查提交，V1.2 这一称法**无法按提交溯源**。

**因此，Phase 3 统一采用如下引用口径（三份文件一致）：**

> **Phase 2 执行基线 = V1.1（冻结版，归档于 `_history\V1.1_20261204\`）＋ 第二轮修订包（《T131_Phase2.1_变更记录_V1.1.md》，SHA `BC4A5C05…`）**

即：**不再写"V1.2"**。凡是第二轮修订涉及的条目（mini-map 改蓝、A02/A03 蓝色、A06 提醒中性、A08 底部中性、A05/A07 文案、A06 ½ in 措辞），一律以《变更记录 V1.1》逐条为准；未涉及条目仍以 V1.1 文本为准。
版本号是否正式升为 V1.2，留待复核方决定，本报告不代作结论。

---

## 1. 本地环境检查结果

| 项 | 实测值 | 判定 |
|---|---|---|
| Node.js | v22.23.2 | 满足 Remotion 4（^20.19 / ^22.13 / >=24） |
| npm | 10.9.8 | 可用 |
| FFmpeg / FFprobe | 9.1-full_build | 可用（libx264 / loudnorm） |
| Python | 3.13.18 | 可用 |
| Git | 2.56.0 | 可用（已用于克隆官方 Skill） |
| Chrome | `C:\Program Files\Google\Chrome\Application\chrome.exe` | 可用 |
| mediakit-cli | `…\override_dlcs\mediakit-cli.exe` | 存在（Cloud 模式） |
| 字体 | NotoSansSC-VF.ttf、Consolas | 可用；Roboto Mono 缺 |
| 端口 3000 | 002 项目的 Remotion 渲染进程占用 | 不冲突，但 CPU 会争用 |

**本机已有的 Remotion（复用，不重装）**：`002-如果记忆可以被删除\motion\` — remotion / @remotion/cli / @remotion/bundler 均 4.0.548，react 19.3.1；`three` 未安装。

---

## 2. 已有工具与版本

| 工具 | 版本 | 用途 |
|---|---|---|
| Remotion + CLI + bundler | 4.0.548（目录联接复用 002） | 时间轴、渲染 |
| React / React DOM | 19.3.1 | 组件 |
| FFmpeg / FFprobe | 9.1 | 编码、抽帧、响度、校验 |
| Chrome headless | 已装 | 渲染浏览器 + SVG→PNG |
| Python | 3.13.18 | `build_assets.py` |
| mediakit-cli | 本机存在 | 见 §5 |
| OpenMotion | 0.2.1 已安装，Studio 未启动、MCP 未接入 | 见 §4 |

---

## 3. 官方 Skill 已安装并实际读取（复核意见第 2、3 条）

按复核要求，已在 T131 工程内安装 **remotion-dev/skills** 并逐份读取：

| 项 | 值 |
|---|---|
| 来源 | `https://github.com/remotion-dev/skills` |
| 安装位置 | `Phase3\01_工具与Skill评估\_skills\skills\`（vendored，不污染 002） |
| 提交 | `10b5cd0` (2026-11-30, "Update template") |
| 包版本 | `@remotion/skills` **4.0.548** — 与现有 Remotion 版本完全一致 |
| 含 Skill | 14 个：best-practices / create / markup / render / studio / docs / elements / captions / maps / multimedia / interactivity / license / saas / upgrade |
| 仓库内 LICENSE 文件 | **未找到**（仓库根与 skills 目录均无 LICENSE）；许可证随 Remotion 本体 |
| 实际读取 | `remotion-markup/SKILL.md`（90 行）等已读，见下 |

**从官方 Skill 读到、并已写进本项目的硬规则**

1. `useCurrentFrame()` 只放在最小需要帧的组件里，避免整幕重渲染。
2. 秒→帧一律用 `useVideoConfig().fps` 换算，不写死 30。
3. 动画必须用 `interpolate()` + `Easing.bezier()`；**CSS transition / animation / Tailwind 动画类在渲染时不生效**，必须改写。
4. 缓动就用规范里的 `Easing.bezier(0.16, 1, 0.3, 1)`，与 Phase 2 规范 §5.4 完全对上。
5. `interpolate` 的 keyframes 保持内联在 `style` 上，便于 Studio 里继续调。

**未升级任何依赖**：`_skills` 是独立目录，002 的 `node_modules` 只被读取，未被修改（未执行 npm install / upgrade）。

---

## 4. OpenMotion 结论（保留为专项候选，不进主链路）

| 检查 | 结果 |
|---|---|
| 安装 | 0.2.1（installer 托管），`install.json` 记录 doubao 宿主已注册 skills |
| Studio | 未运行（无进程、无监听） |
| MCP | **未接入**：以 `openmotion_get_project` 探测，本会话无任何 OpenMotion 工具 |
| 判断 | workflow 由 Studio 黑盒持有时间轴，不满足"逐帧可控 + 每根线可追溯" |

**处置：** 不接入主链路；列为后续专项测试候选，需先单独完成连接与一次导出验证，不占批次工期。

---

## 5. byted-mediakit-video 能否做抽帧与自动质检（复核意见第 3 条）

已读 `byted-mediakit-video/SKILL.md`（v0.2.2, MIT），其工具列表 15 项，全部为 **Cloud 模式**、经 `mediakit-cli` 调用：

| 能力 | 工具 | 对本项目是否有用 | 结论 |
|---|---|---|---|
| 元信息探测 | `probe-video-metadata` | 可用，但本地 ffprobe 更快更准 | 不用 |
| 画质检测 | `assess-video-quality` | 能出客观画质报告 | **备选**（需上传云端） |
| 画面文字识别 | `video-ocr` | 可自动查"画面是否残留 T131/A0x/Phase" | **备选**，价值高 |
| 视频理解/抽帧 | `video-understand-router` | 由模型选抽帧，非确定性抽帧 | 不用 |
| 转码 | `transcode-video` / `martencode-video` | 成片分发用 | 后期可选 |
| **逐帧抽取** | **列表内无专用工具** | — | **抽帧改用 FFmpeg** |

**结论：**
- **抽帧与逐帧比对：用 FFmpeg**（`ffmpeg -vf fps=…` / `-ss` 精确取帧），本地、确定、可复现。
- **自动化质检：** 主体用 FFmpeg（黑帧 `blackdetect`、静帧 `freezedetect`、音画同步用 `silencedetect` + 时长比对）；mediakit 的 `video-ocr` 作为**补充**，用于粗查画面残留标识——但它要上传云端，**未定稿素材与外发风险需先经你同意**，默认不开。

---

## 6. GitHub 候选评估（更新）

| # | 项目 | 能力 | 适用镜头 | 许可证 | 依赖 | 实测 | 结论 |
|---|---|---|---|---|---|---|---|
| G1 | remotion-dev/skills（官方，commit `10b5cd0`） | 14 个 Remotion 最佳实践 Skill | S01–S15 | 无独立 LICENSE，随 Remotion | 无（纯文档） | **已安装并读取** | **采用** |
| G2 | Remocn（`npx skills add Remocn/remocn`） | 预制组件 + 设计规则 | S09–S12 | MIT（据官方页） | 无 | 未装 | 暂缓（风格需先比对规范） |
| G3 | bangtutorial/bang-motion | 浏览器 HTML+CSS+GSAP 动效 | 备选 | 未核 | GSAP/可选 Three | 未装 | 不采用（录屏不可逐帧确定） |
| G4 | palmier-io/motion-graphics | 视频生成模型做 kinetic type | — | 未核 | 外部服务 | 未装 | 不采用（生成式不可控数值） |
| G5 | gongnyang/awesome-ai-motion | 637 条动效索引（目录） | 参考 | 未核 | 无 | — | 备查 |

**Remotion 许可**：个人与 ≤3 人公司免费；超出需 Company License（Creators 约 $25/座/月，起订 $100/月）。对外发布前须确认主体规模。

---

## 7. 最小实测（不变，仍有效）

`Phase3\01_工具与Skill评估\smoke\`（复用 002 依赖的 Junction 工程，未改 002）

| 测试 | 结果 |
|---|---|
| bundle | 成功 40.0 s |
| still 第 30 帧 | 成功，1920×1080 |
| render 0–59 帧 | 成功 |
| ffprobe | h264 / 1920×1080 / 30fps / 60 帧 / 2.000 s / 63,895 B |
| 中文字形 / 等宽数字 / 规范色值 | 全部正常 |

---

## 8. 缺口（按优先级）

| # | 缺口 | 阻塞范围 | 现状 | 处置 |
|---|---|---|---|---|
| **B1** | 历史原始照片 | **S01、S02 的构图与参数（素材已不阻塞）** | NTSB #38、#39 PDF：**已下载**；`MVC-010F.JPG` 原始 JPEG：**未取得**；C1（PDF 内嵌 640×480 JPEG）：**已取得，可作候选素材**；S01/S02 构图、画幅、推近倍率**仍待确认** | 待你确认构图与画幅；参数不锁定 |
| **B2** | 环境床 / 音效 / 音乐 | 全部声音层 | 无授权音源 | 指定来源，或允许 FFmpeg 合成极简底噪 |
| **B3** | Roboto Mono | 数值字形 | 缺 | 采购，或书面确认 Consolas |
| **B4** | 旁白音色 | 13 句旁白 | TTS 可用，音色未定 | 指定风格，或走真人 |
| **B5** | 版本口径 | 全部执行依据 | 无 Git；文件头 V1.2 与冻结声明 V1.1 不一致 | 已按 §0 口径处理，待复核确认 |

---

## 9. 最终推荐组合

```
时间轴/合成：Remotion 4.0.548（复用 002 依赖，独立 T131 工程）
内容：      Phase 2 的 A01–A08 SVG 内联为 React 组件（逐元素可控，不重绘）
动画：      interpolate + Easing.bezier(0.16,1,0.3,1)（官方 Skill 的 MUST 已对齐规范）
字体：      Noto Sans SC + Consolas（待 B3）
校验：      ffprobe + ffmpeg(blackdetect/freezedetect) + 抽帧目视
音频：      TTS（待 B4）+ FFmpeg loudnorm（-16 LUFS / -1.0 dBTP）
```

---

## 10. 风险

1. 002 项目在渲染，批次渲染需错峰。
2. 项目路径含全角冒号，Chrome/部分工具读不了，渲染输出走 ASCII 临时目录再拷回。
3. Remotion 许可（见 §6）。
4. mediakit 为 Cloud 模式，未定稿素材上传需先授权（见 §5）。
5. 画面禁现 T131/A0x/Phase：内联 SVG 时必须再扫一遍 `<title>` 与页脚来源行。

---

**编制：** Agent（Phase 3 侦察 · 复核修订）
**状态：** 待审核；**未开始批次 A 渲染**。
