# VISUAL-08 二进制与源码交付补记

核验日期：2026-12-09

本补记记录 VISUAL-08 的最终 Git 交付状态。`VISUAL-08-主角近景角色测试报告.md` 第 12 节描述的是 GitHub 连接器只能写文本 Blob 时的初始状态；本补记记录后来通过本地 Windows 普通 Git 完成推送的结果。

## 交付方式

使用本地 Windows 仓库中的普通 Git 提交与 HTTPS 推送，不经过只支持文本 Blob 的 GitHub 连接器。

- 本地仓库：`C:\Users\lms89\AppData\Local\Temp\aiproject_ref`
- 交付分支：`visual08-delivery`（从 `origin/main` 的 `9b4840e` 新建）
- 推送目标：`origin/visual08`
- 未改动主工作树中已有的 VISUAL-03 未提交内容。

## 远端提交

- 分支：`visual08`
- Commit：`e523b074fed495540779c26a908766aaceca4877`
- 标题：`VISUAL-08: add closeup render and visual assets`
- 链接：https://github.com/xtjxtj-qwe/AIProject/commit/e523b074fed495540779c26a908766aaceca4877
- 该提交基于 `9b4840e`，已包含报告提交 `2f474e4`。

## 已进入远端仓库的文件

### 成片与联系表

- `Countdown-Animation/reports/render/visual08-closeup-4.5s.mp4`（2,180,746 bytes）
- `Countdown-Animation/reports/render/visual08-contact-sheet.png`（1,701,775 bytes）

### 关键帧 PNG

`Countdown-Animation/reports/stills/visual08/` 下 9 张：

`front.png`、`threequarter.png`、`side.png`、`surprise.png`、`tension.png`、`gaze.png`、`return.png`、`blink.png`、`original-s05.png`

### 联系表素材 JPEG

`Countdown-Animation/public/visual08/` 下 9 张：

`front.jpg`、`threequarter.jpg`、`side.jpg`、`surprise.jpg`、`tension.jpg`、`gaze.jpg`、`return.jpg`、`blink.jpg`、`original-s05.jpg`

### 源代码

- `Countdown-Animation/src/styles/twoPointFiveD/closeup/CountdownCloseup.tsx`
- `Countdown-Animation/src/styles/twoPointFiveD/closeup/CloseupPortrait.tsx`
- `Countdown-Animation/src/styles/twoPointFiveD/closeup/CloseupProtagonist.tsx`
- `Countdown-Animation/src/styles/twoPointFiveD/closeup/performance.ts`
- `Countdown-Animation/src/Visual08Sheet.tsx`
- `Countdown-Animation/src/Root.tsx`（修改：注册两个 Composition）
- `Countdown-Animation/package.json`（修改：测试脚本加入 VISUAL-08）

### 单元测试

- `Countdown-Animation/tests/visual08.test.mjs`

## 可访问性核验

- GitHub raw MP4：HTTP 200，2,180,746 bytes；下载后 SHA256 为 `05EC8CD0A4477639F6584C6D28DDC43C9F77A9A117C5D33ADE2512DC450D3179`，与本地提交文件一致。
- `ffprobe`：H.264，1920×1080，30 fps；AAC，48 kHz，双声道；时长 4.501 秒。
- 联系表：HTTP 200，PNG 1920×1080，可正常打开。
- `front.png`、`threequarter.png`：HTTP 200，PNG 1920×1080，可正常打开。
- `surprise.png`、`tension.png`、`gaze.png`、`return.png`、`blink.png`、`side.png`、`original-s05.png`：均已提交，PNG 文件可打开。
- 源码与测试文件：GitHub raw 返回 HTTP 200。

## 未改动项

六种原有风格、原版 MP4、master 音频、T131 均未修改；`VISUAL-08-主角近景角色测试报告.md` 正文未改，本补记仅补充 Git 交付状态。
