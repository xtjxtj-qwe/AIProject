# T131｜Phase 3 Skill 与工具清单

**版本：** V1.1（复核后修订）　**日期：** 2026-12-05
**配套：**《T131_Phase3_工具与Skill评估报告》V1.1、《T131_Phase3_镜头技术映射表》V1.1
**引用口径：** Phase 2 执行基线 = **V1.1 冻结版 ＋ 第二轮修订包（《变更记录 V1.1》，SHA `BC4A5C05…`）**；本清单不使用"V1.2"称法。

---

## 1. 运行环境（实测）

| 组件 | 版本 / 路径 | 状态 |
|---|---|---|
| Node.js | v22.23.2 | 可用 |
| npm | 10.9.8 | 可用 |
| FFmpeg / FFprobe | 9.1-full_build | 可用 |
| Python | 3.13.18 | 可用 |
| Git | 2.56.0 | 可用 |
| Chrome | `C:\Program Files\Google\Chrome\Application\chrome.exe` | 可用 |
| mediakit-cli | 本机存在（Cloud 模式） | 存在 |
| 字体 | NotoSansSC-VF.ttf、Consolas | 可用 |
| 字体 | Roboto Mono | **缺（B3）** |

## 2. 工具链

| 工具 | 版本 | 来源 | 用途 | 状态 |
|---|---|---|---|---|
| Remotion | 4.0.548 | 复用 `002…\motion\node_modules`（Junction，只读） | 时间轴、渲染 | 已实测 |
| @remotion/cli · bundler | 4.0.548 | 同上 | 打包 / 渲染 | 已实测 |
| React / React DOM | 19.3.1 | 同上 | 组件 | 已实测 |
| FFmpeg / ffprobe | 9.1 | 系统 | 编码、**抽帧**、黑帧/静帧检测、响度 | 可用 |
| Python | 3.13.18 | 系统 | `build_assets.py` | 可用 |
| Three.js | — | — | 三维 | **不装**（本原型二维） |
| GSAP | — | — | 复杂时间轴 | **不装**（interpolate 足够） |

## 3. Skill 使用矩阵

| Skill | 版本 / 来源 | 用 / 不用 | 用在哪 | 说明 |
|---|---|---|---|---|
| **remotion-dev/skills**（14 个） | 4.0.548，commit `10b5cd0`，vendored 于 `_skills\skills\` | **用** | S01–S15 | 已安装并实际读取；`remotion-markup` 的 MUST 已并入执行规则 |
| byted-mediakit-video | 0.2.2 (MIT)，Cloud | 备选 | 质检补充 | 无专用抽帧工具；`video-ocr` 可查画面残留标识，但需上云（待授权） |
| byted-mediakit-image | — | 备选 | 资产批处理 | 缩放/压缩 |
| byted-mediakit-motion-graphics | — | 不用 | — | 面向成片叠加；hyperframes 未装 |
| jianying-create | — | 备选 | 字幕/粗剪 | 需剪映在线，不参与证据画面 |
| openmotion（8 个） | 0.2.1 | **暂缓** | — | Studio 未启动、MCP 未接入；保留专项测试 |
| dreamina / seedance / seedream | — | 不用 | — | 生成式画面与纪实约束冲突 |
| html | — | 可选 | 分镜对照页 | — |
| sheet / word / pdf | — | 用 | 报告与清单 | — |
| text_to_audio_plus | — | 用（待 B4） | 旁白 13 句 | 音色未定 |

## 4. 抽帧与自动质检方案（复核意见第 3 条落实）

| 需求 | 工具 | 命令要点 | 备注 |
|---|---|---|---|
| 定帧率抽帧 | FFmpeg | `-vf fps=1` 或 `-vf select='not(mod(n\,15))'` | 本地、确定性 |
| 指定帧号取帧 | FFmpeg | `-ss <t> -frames:v 1` | 用于逐镜头首末帧比对 |
| 黑帧 / 空白帧 | FFmpeg | `blackdetect=d=0.1:pix_th=0.10` | 对应规范 §6.1 |
| 静帧卡顿 | FFmpeg | `freezedetect=n=-60dB:d=2` | 检测不合理停帧 |
| 音画时长对齐 | FFmpeg + ffprobe | 音视频流 `duration` 比对 | 容差 ≤1 帧 |
| 画面文字残留（T131/A0x/Phase） | **备选** mediakit `video-ocr` | 上传云端 | 需你授权后才开 |
| 客观画质 | **备选** mediakit `assess-video-quality` | 上传云端 | 同上 |

**默认只开本地 FFmpeg 这一列；云端两项在成片定稿前不启用。**

## 5. 素材来源映射（S01–S15）

| 镜头 | 主素材 | 来源 | 状态 |
|---|---|---|---|
| S01 | 历史照片 | **B1：素材候选已具备**（C1 = PDF 内嵌 640×480 JPEG，已入库；原始 JPEG 未取得） | 素材可用，**构图/画幅待确认** |
| S02 | 历史照片 + 解释线框 | 同上 + A06 线框元素 | 素材可用，**推近倍率待确认** |
| S03 | 整桥结构 | `A01_全桥空间定位图.svg` | 可做 |
| S04 | 节点与内外侧 | `A02_…svg`、`A03_…svg` | 可做 |
| S05–S08 | 测量四步 | `A06_照片测量四步图.svg` | 可做（S05–S08 为解释层，不依赖原照片） |
| S09 | 测量结果 | `A04_…svg` | 可做 |
| S10 | 16 端部统计 | `A05_…svg` | 可做 |
| S11–S12 | 参数区分 | `A07_…svg` | 批次 B |
| S13–S15 | 双模型方向 | `A08_…svg` | 批次 C |

> 进入 Remotion 时优先内联 `<svg>`，保留可编辑文本；不重绘、不改事实；内联后须扫一遍 `<title>` 与页脚，确保无 T131/A0x/Phase 字样。

## 6. 追溯规则

1. 每镜头目录留 `shot.json`：`shotId / durationInFrames / assets[] / skills[] / toolVersions / notes`。
2. 渲染日志 `report/render-<shotId>.log`。
3. 改 A01–A08 任何一处，必须先走 Phase 2 变更流程，不在 Phase 3 直接改素材。
