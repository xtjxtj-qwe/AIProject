# T131｜Phase 3 工具与 Skill 评估报告

**版本：** V1.0
**阶段：** Phase 3 第一阶段｜工具与 Skill 侦察
**日期：** 2026-12-05
**依据：**《Phase 3 工具与 Skill 适配及 75 秒原型制作执行规范》V1.0 §2、§3、§9
**上游输入：** Phase 3.1 逐镜头分镜 V1.0、Phase 2 视觉系统规范 V1.2、Phase 2 资产事实核验表 V1.2、A01–A08 已验收资产
**结论：** 主链路定为 **Remotion 4.0.548（复用本机已有安装）+ Phase 2 矢量资产直用**；不引入 OpenMotion 与 Three.js 作为必需项；**有 3 项素材/字件缺口会阻断批次 A，需先补齐**（见第 7 节）。

---

## 1. 本地环境检查结果

| 项 | 实测值 | 判定 |
|---|---|---|
| Node.js | v22.23.2（`sandbox_runtime/bases/.../node`） | 满足 Remotion 4 要求（^20.19 / ^22.13 / >=24） |
| npm | 10.9.8 | 可用 |
| npx | 可用 | 可用 |
| FFmpeg | 9.1-full_build（winget Gyan.FFmpeg） | 可用，支持 libx264 / loudnorm |
| FFprobe | 同目录 | 可用，已用于校验测试片 |
| Python | 3.13.18 | 可用（生成器脚本沿用） |
| Git | 2.56.0 | 可用（如需拉 GitHub 仓库） |
| Chrome | `C:\Program Files\Google\Chrome\Application\chrome.exe` | 可用（Remotion 渲染浏览器） |
| 字体 · 中文 | NotoSansSC-VF.ttf | 可用（= 思源黑体同源） |
| 字体 · 等宽 | Consolas | 可用 |
| 字体 · Roboto Mono | **未安装** | 缺口，数值字形与规范不符（见 §7） |
| 端口 3000 | 被另一项目占用：`002-如果记忆可以被删除\motion` 的 Remotion 渲染进程 | 不冲突，但同机 CPU 会争用 |

**本机已有的 Remotion 安装（重要发现）**

`G:\mywork\AI\Motion\project\002-如果记忆可以被删除\motion\` 是一个完整可用的 Remotion 工程：

| 包 | 版本 |
|---|---|
| remotion | 4.0.548 |
| @remotion/cli | 4.0.548 |
| @remotion/bundler | 4.0.548 |
| react / react-dom | 19.3.1 |
| three | **未安装** |

结论：**无需重新下载 Remotion**。本阶段采用「新建 T131 工程 + 用目录联接（Junction）复用其 `node_modules`」的方式，不复制、不升级、不修改该项目任何文件。

---

## 2. 已有工具及版本

| 工具 | 版本 / 状态 | 本项目用途 |
|---|---|---|
| Remotion | 4.0.548（复用） | 时间轴、镜头编排、字幕、逐帧渲染 |
| React | 19.3.1（复用） | 镜头组件 |
| FFmpeg | 9.1 | 编码、抽帧、混音、响度归一 |
| Chrome headless | 已装 | Remotion 渲染用浏览器（同时仍是 SVG→PNG 的渲染器） |
| Python | 3.13.18 | Phase 2 资产生成器 `build_assets.py` 沿用 |
| SVG 手写管线 | 已成熟 | A01–A08 的唯一真源，Phase 3 直接复用 |
| OpenMotion | 0.2.1 已安装（installer 托管），Studio 未启动、MCP 未接入本会话 | 见 §4，不采用为主链路 |
| Three.js | 未安装 | 见 §5，本原型不需要 |

---

## 3. 已有 Skill 及实际调用能力

本机 Skill 根目录共 4 处，逐一列出与本项目相关的：

| Skill | 实际能力（读 SKILL.md 后判断） | 对本项目 |
|---|---|---|
| `byted-mediakit-motion-graphics` | 给**已有视频**叠加花字/人物条/章节标题/动态图解，依赖 hyperframes + 本地渲染服务；`node_modules/hyperframes` **未安装** | 不采用（输入是成片，不是从零建时间轴） |
| `byted-mediakit-video` | 视频理解、抽帧、画质检测、字幕、转码 | 可选：批次 A 的自动抽帧 QC |
| `byted-mediakit-image` | 图片缩放/压缩/裁剪/元信息 | 可选：资产批处理 |
| `jianying-create` | 剪映 MCP：草稿管理、粗剪、字幕、导出 | 备选：成片后期粗剪（需本地剪映在线） |
| `dreamina-canvas-cli` / `seedance-25` / `seedream-55` | 生成式图片/视频 | **不用于证据镜头**（会破坏"非现场影像"的纪实约束），仅在确需抽象背景时另行申请 |
| `doubao-creative-video` / `doubao-creative-design` | 创意视频与视觉设计方法论 | 参考其节奏与排版经验，不产出素材 |
| `openmotion` 系列（8 个） | 需本地 OpenMotion Studio + MCP 连接后，凭 workflow 生成可编辑工程 | 见 §4 |
| `html` | HTML 页面生成 | 可做分镜对照页/预览页 |
| `pdf` / `sheet` / `word` | 文档与表格 | 报告与清单产出 |
| `doubao-cron-scheduler` | 定时任务 | 不涉及 |

**TTS 与音频：** 本会话可用 `text_to_audio_plus`（文生音频，支持音色）承担旁白；环境床与音效**无授权音源**，见 §7。

---

## 4. OpenMotion 专项结论（对应规范 §1.1 第 8 条）

| 检查项 | 结果 |
|---|---|
| 是否安装 | 是，`%LOCALAPPDATA%\openmotion\apps\0.2.1-cb890dd00f9de235`，installer 托管，`install.json` 记录 doubao 宿主已注册 skills |
| Studio 是否运行 | 否（无 openmotion 进程，无对应端口监听） |
| MCP 工具是否可用 | **否**。以 `openmotion_get_project` 探测，本会话工具列表无任何 OpenMotion 工具 |
| 调用前提 | 需按官方安装指南补 Studio 运行时、浏览器与媒体依赖，并在宿主注册 MCP 后才可 `openmotion_get_project` |
| 适用性判断 | 其 workflow 面向"参考/模板 → 可编辑工程"，时间轴与参数由 Studio 黑盒持有；本项目要求逐帧可控的数值、方位与 0.4s 缓动，且要能追溯到每根线宽 |

**结论：暂缓，不作为主链路。** 理由不是"名字里有 Motion"，而是 MCP 未接入 + 参数可控性不满足本项目的精度要求。若后续要试，必须先单独做一次连接与导出验证，不占用批次 A 工期。

---

## 5. GitHub 检索结果与候选评估（对应规范 §2.2、§2.3）

| # | 项目 | 主要能力 | 适用镜头 | 许可证 | 依赖 | 安装难度 | 调用方式 | 实测 | 结论 |
|---|---|---|---|---|---|---|---|---|---|
| G1 | **remotion-dev/skills**（官方 Agent Skills，8.8k★） | Remotion 最佳实践：`/remotion-create`、`/remotion-markup`、`/remotion-render`、`/remotion-studio`、`/remotion-docs` 等 13 个 | S01–S15 全部 | 随 Remotion 许可证（见下） | 需工程内安装：`npx remotion skills add` | 低（纯文档，不改运行时） | 装进工程后按 skill 指引写 composition | 未装（本轮不装，见风险） | **采用（批次 A 开工时安装）** |
| G2 | **Remocn**（`npx skills add Remocn/remocn`） | 预制 Remotion 组件 + 设计规则，避免"通用 AI 味" | S09–S12 信息图 | MIT | 同上 | 低 | 组件复制进工程 | 未实测 | 暂缓（组件风格需先比对规范再定） |
| G3 | **bangtutorial/bang-motion**（960★） | 浏览器端 HTML+CSS+GSAP(+Three) 电影感动效，含 5 种 explainer 风格 | 备选整片方案 | 需核（仓库 LICENSE） | GSAP / 可选 Three | 中 | 生成 HTML 工程再录屏 | 未实测 | 不采用（录屏路线不可逐帧确定性，且与 Remotion 重复） |
| G4 | palmier-io/motion-graphics | 走视频生成模型做 kinetic type | — | 未核 | 依赖外部生成服务 | 高 | — | 未实测 | 不采用（生成式，不可控数值） |
| G5 | gongnyang/awesome-ai-motion | 637 条动效技法索引（目录，非运行时） | 参考 | 需核 | 无 | 低 | 人工查阅 | 未实测 | 备查（不作为依赖） |

**Remotion 许可证风险（必须记录）**
Remotion 官方许可：**个人与不超过 3 人的公司免费**，可商用；超过 3 人需 Company License（Creators 约 $25/座/月，起订 $100/月）。
本项目若用于对外发布，需先确认使用主体规模；未确认前，产物仅作内部原型。

---

## 6. 最小实测（对应规范 §2.3「实测情况」）

为避免空口评估，已在本项目内建一个**独立冒烟工程**，复用 002 的依赖（Junction），不改动 002 的任何文件：

`Phase3\01_工具与Skill评估\smoke\`
- `package.json`（版本与 002 完全一致，未新增任何依赖）
- `src/index.ts` / `src/Root.tsx`（1920×1080 / 30fps / 60 帧）
- `node_modules` → 指向 `002\motion\node_modules`（目录联接）

| 测试项 | 结果 |
|---|---|
| 打包（bundle） | 成功，40.0 s |
| 静帧渲染 `still`（第 30 帧） | 成功，`out/smoke.png` 1920×1080 |
| 视频渲染 `render`（0–59 帧） | 成功，`out/smoke.mp4` |
| ffprobe 校验 | h264 / 1920×1080 / 30fps / 60 帧 / 2.000 s / 63,895 B |
| 中文字形 | Noto Sans SC 正常，无方框、无回退 |
| 等宽数字 | Consolas 正常 |
| 规范色值 | `#0E1116` / `#EDEFF2` / `#D8A23B` / `#2E6FA8` 均正确落屏 |
| 缓动 | `interpolate` + cubic-out 生效（静帧可见生长位置） |

**结论：Remotion 链路在本机可直接投产，无需安装任何新依赖。**

---

## 7. 缺口与阻塞（需用户决策，先报后做）

| # | 缺口 | 影响 | 现状 | 需要的动作 |
|---|---|---|---|---|
| **B1** | **历史原始照片文件** | **S01、S02 无法开工**（分镜要求"真实历史照片"，且明确禁止重绘伪造） | 项目内一张真实照片都没有；Phase 2 只有重绘资产；#38 里只有 PDF 内嵌图 | 需用户提供原图，或授权我从 NTSB 卷宗 #38 PDF 导出并确定使用范围（分辨率/裁切/是否允许出现在原型） |
| **B2** | 环境底噪、机械咔哒音效、音乐抬升 | S01–S15 全部的声音层无法完成；只能先出无声版 | 无授权音源 | 需指定曲库/音效来源，或允许用 FFmpeg 合成极简底噪（风险：质感偏机械） |
| **B3** | Roboto Mono | 数值字形与规范不一致（现为 Consolas） | 已登记为 Phase 2 遗留 | 采购/下载字体，或书面确认 Consolas 为最终 |
| **B4** | 旁白音色与配音方式 | S01–S15 旁白（约 13 句） | TTS 工具可用，音色未定 | 指定音色风格（男/女、年龄、语速），或确认走真人 |
| **B5** | 文档版本口径冲突 | 影响执行依据 | 分镜 §5/§9 引用"视觉系统规范 V1.1""核验表 V1.1"，实际已到 **V1.2**（mini-map 改蓝、A06 文案已修订） | 请确认：**以 V1.2 为准**（我的建议） |
| **B6** | 分批划分冲突 | 影响验收边界 | Phase 3 规范：批次 A = S01–S10、批次 B = S11–S15；分镜 §7：A = S01–S10、**B = S11–S12、C = S13–S15** | 请确认按哪套划分验收（建议按分镜的三批，粒度更细） |

> 除 B1 外，其余缺口不阻断"先出无声、无字体的结构版预览"，但 B1 直接卡住批次 A 的前两个镜头。

---

## 8. 是否需要新增安装

| 项 | 是否安装 | 理由 |
|---|---|---|
| Remotion 全家桶 | **不安装**（复用 002） | 已有 4.0.548 + bundler + react 19.3.1，实测可用 |
| Three.js | **暂不安装** | S03/S04/S13/S14 用 SVG 分层 + 2.5D 视差即可达到分镜要求；三维只在"确有空间必要"时引入，本原型不必要 |
| GSAP | **不安装** | Remotion `interpolate`/`spring` 已覆盖 0.4s cubic-out 与生长动画 |
| remotion-dev/skills | 批次 A 开工时装（纯文档） | 降低 API 误用概率，不改运行时 |
| 字体 Roboto Mono | 待 B3 决策 | 属资产而非依赖 |
| OpenMotion Studio | 暂不安装 | 见 §4 |
| hyperframes（mediakit） | 暂不安装 | 该 Skill 本阶段不采用 |

---

## 9. 最终推荐工具组合

```
时间轴与合成：Remotion 4.0.548（复用 002 依赖，独立 T131 工程）
镜头内容：    直接复用 Phase 2 的 A01–A08 SVG（内联为 React 组件）+ 已导出 4K PNG 作为对照
动画：        Remotion interpolate / spring（cubic-bezier 0.16,1,0.3,1 等价实现）
字体：        Noto Sans SC（中文）+ Consolas（数值，待 B3）
校验：        ffprobe + 抽帧 PNG 逐帧比对 + Phase 2 视觉系统规范 V1.2 色值表
音频：        TTS 旁白（待 B4）+ FFmpeg loudnorm（-16 LUFS / -1.0 dBTP）
后期（可选）：剪映 MCP 仅用于字幕/粗剪，不参与证据画面
```

**一句话：不用生成式画面，全部矢量重绘 + 程序化动画，保证每一个数字、每一根线都能追溯到 Phase 2 已核验资产。**

---

## 10. 已发现的执行风险

1. **同机 CPU 争用**：002 项目正在渲染（端口 3000），批次 A 渲染需错峰，避免两边都变慢。
2. **中文路径**：Chrome headless 读不了含全角冒号的项目路径（Phase 2 已踩），Remotion 渲染输出仍建议写到 ASCII 临时目录再拷回。
3. **Remotion 许可**：见 §5，超过 3 人主体需授权。
4. **S10 旁白与画面统计的表述差**：分镜旁白说"另外 4 个无法确认"，画面表是 2 模糊 + 2 未出现在照片。制作时画面必须保留四类分列（规程禁止合并），旁白可保留"无法确认"，但需在画面同帧可见分解。
5. **禁止项密集**：不得出现 T131/A01–A08/Phase 等标识——Phase 2 已在画面清过一遍，Phase 3 组件若复用 SVG 必须再查一遍 `<title>`、文件名水印与页脚来源行。

---

**编制：** Agent（Phase 3 侦察）
**状态：** 待审核。审核通过后再进入批次 A；**未开始任何镜头制作**。
