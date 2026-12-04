# T131｜Phase 3 Skill 与工具清单

**版本：** V1.0　**日期：** 2026-12-05
**用途：** 逐镜头可追溯——每个镜头用了什么工具、什么版本、什么素材、什么方法。

---

## 1. 运行环境（实测）

| 组件 | 版本 / 路径 | 状态 |
|---|---|---|
| Node.js | v22.23.2 | 可用 |
| npm | 10.9.8 | 可用 |
| FFmpeg / FFprobe | 9.1-full_build | 可用 |
| Python | 3.13.18 | 可用 |
| Chrome | `C:\Program Files\Google\Chrome\Application\chrome.exe` | 可用 |
| 字体 | NotoSansSC-VF.ttf、Consolas | 可用 |
| 字体 | Roboto Mono | **缺**（B3） |

## 2. 工具链

| 工具 | 版本 | 来源 | 用途 | 状态 |
|---|---|---|---|---|
| Remotion | 4.0.548 | 复用 `002-如果记忆可以被删除\motion\node_modules`（Junction） | 时间轴、渲染 | 已实测（静帧 + 2s MP4） |
| @remotion/cli · bundler | 4.0.548 | 同上 | 打包 / 渲染 | 已实测 |
| React / React DOM | 19.3.1 | 同上 | 组件 | 已实测 |
| FFmpeg | 9.1 | 系统 | 编码、混音、响度 | 可用 |
| ffprobe | 9.1 | 系统 | 成片规格校验 | 已用 |
| Phase 2 生成器 | `build_assets.py` | 项目内 | 资产再生成（如需） | 可用 |
| Three.js | — | — | 三维 | **不装**（本原型不需要） |
| GSAP | — | — | 复杂时间轴 | **不装**（interpolate 足够） |

## 3. Skill 使用矩阵

| Skill | 用 / 不用 | 用在哪 | 说明 |
|---|---|---|---|
| remotion-dev/skills（官方） | 用（批次 A 开端安装） | S01–S15 | 纯文档，避免 API 误用 |
| byted-mediakit-video | 选用 | 批次 A QC | 抽帧、画质检测 |
| byted-mediakit-image | 选用 | 资产批处理 | 缩放/压缩 |
| byted-mediakit-motion-graphics | 不用 | — | 面向成片叠加，hyperframes 未装 |
| jianying-create | 备选 | 成片字幕/粗剪 | 需剪映在线，不参与证据画面 |
| openmotion 系列 | 暂缓 | — | Studio 未启动、MCP 未接入 |
| dreamina / seedance / seedream | 不用 | — | 生成式画面与纪实约束冲突 |
| html | 可选 | 分镜对照页 | — |
| sheet / word / pdf | 用 | 报告与清单 | — |
| text_to_audio_plus | 用（待音色确认） | 旁白 | 13 句 |

## 4. 素材来源映射（初版，批次 A 开工前会随分镜核对更新）

| 镜头 | 主素材 | 来源文件 | 加工方式 |
|---|---|---|---|
| S01 | 历史照片 | **缺（B1）** | 待定 |
| S02 | 历史照片 + 解释层 | **缺（B1）** + A06 线框元素 | 待定 |
| S03 | 整桥结构 | `A01_全桥空间定位图.svg` | 拆层：桥体 / 目标区框 / 尺寸线 |
| S04 | 节点结构 | `A02_…svg`、`A03_…svg` | 拆层：斜杆 / 节点板 / 内外侧编码 |
| S05–S08 | 测量四步 | `A06_照片测量四步图.svg` | 拆为 4 组图层，按步生长 |
| S09 | 测量结果 | `A04_…svg` | 数值与方向标注分离 |
| S10 | 16 端部统计 | `A05_…svg` | 单元格逐个出现 → 四类归组 |
| S11–S12 | 模型参数 | `A07_…svg` | 左右栏分离 |
| S13–S15 | 双模型方向 | `A08_…svg` | 两列共用同一参照系，不镜像 |

> 所有 SVG 均保留可编辑文本；进入 Remotion 时优先内联 `<svg>`，便于逐元素控制，不重绘、不改事实。

## 5. 版本与追溯规则

1. 每个镜头目录内保留 `shot.json`：`shotId / durationInFrames / assets[] / skills[] / toolVersions / notes`。
2. 渲染日志统一存 `report/render-<shotId>.log`。
3. 任何对已验收资产（A01–A08）的改动，必须先回到 Phase 2 变更记录流程，不在 Phase 3 直接改素材。
