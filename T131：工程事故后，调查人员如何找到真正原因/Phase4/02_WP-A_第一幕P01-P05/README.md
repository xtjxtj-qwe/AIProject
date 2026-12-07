# T131 WP-A 第一幕｜P01–P05（86 秒）

正式片第一幕的独立 Remotion 工程。只覆盖 `00:00–01:26`，不包含 P06–P16、旁白、音乐或最终混音。

## 环境

> 本文中的 `Phase3/...`、`资产/...` 路径均相对于 T131 项目根目录；从仓库根目录引用时需加 `T131：工程事故后，调查人员如何找到真正原因/` 前缀。

- Node v22.23.2 / npm 10.9.8
- Remotion 4.0.548、React 19.3.1、TypeScript 5.9.3
- Chrome：`C:\Program Files\Google\Chrome\Application\chrome.exe`
- `node_modules` 通过 Windows Junction 复用 `Phase3/03_批次A_S01-S10/node_modules`；不复制、不修改 Phase 3 依赖。

## 命令

```powershell
npm run typecheck
npm run compositions
npx remotion render src/index.ts wpa-p01 preview/P01.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p
npx remotion render src/index.ts wpa-act1 preview/A1_act1_00-00_01-26.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p
```

`npm run render -- wpa-act1 preview/A1_act1_00-00_01-26.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p` 可渲染合辑；五段单镜按上面的逐条命令渲染。

## Composition

| ID | 时长 | 帧数 | 内容 |
|---|---|---|---|
| `wpa-p01` | 12.000 s | 360 | 冷开场 |
| `wpa-p02` | 20.000 s | 600 | 桥与河 |
| `wpa-p03` | 18.000 s | 540 | 坍塌示意 |
| `wpa-p04` | 18.000 s | 540 | 影像证据 |
| `wpa-p05` | 18.000 s | 540 | 残骸 |
| `wpa-act1` | 86.000 s | 2580 | P01–P05 连续合辑 |

全部 1920×1080、30fps、H.264、无音轨。

## 资产边界

- 唯一外部影像：`public/wpa/usgs_2004_bridge.jpg`，USGS 2004 正射影像（M-05，公有领域），640×480，来自 Phase 3 已登记资产副本。
- 不使用 M-11 原始监控、未授权第三方照片、生成式事故影像。
- 桥梁立面、构件、节点板、时间轴、摄像头符号均为程序化 SVG 示意，不按真实比例。

## 目录

```text
src/           场景、组件、共享几何与主题
public/wpa/    USGS 影像
preview/       五段单镜 + 86 秒合辑
stills/        关键帧、联络图、范围对照、可读性、切点对照
evidence/      证据图的 HTML 源（Chrome 无头截图可复现）
logs/          tsc、渲染、ffprobe、blackdetect、旁白占位、SHA256
report/        实施报告、事实核对、技术质检、变更记录
```
