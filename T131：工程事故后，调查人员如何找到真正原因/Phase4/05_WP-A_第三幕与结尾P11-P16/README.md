# T131 WP-A 第三幕与结尾 P11–P16

- 任务编号：`T131-WPA-ACT3-END-P11-P16`
- 时间范围：02:58–04:48，110 秒 / 3300 帧
- 画面：1920×1080 / 30 fps / H.264 / 静音（无音轨）
- 状态：**待 GPT 审核**（不自行宣布验收通过）

## 1. 分镜

| 段落 | 镜头 | 时长 | 帧数 | 内容 |
|---|---|---:|---:|---|
| A3 | P11 | 18 s | 540 | 设计文件：节点板计算不完整 |
| A3 | P12 | 18 s | 540 | 照片测量 0.69–0.81 in vs 模型设定 0.5 in |
| A3 | P13 | 16 s | 480 | 条件 A：平板 → 桥内侧 |
| A3 | P14 | 16 s | 480 | 条件 B：含弯曲 → 桥外侧 |
| A3 | P15 | 18 s | 540 | 三列方向对照与边界 |
| A4 | P16 | 24 s | 720 | NTSB 三层结论、片名、来源、最后 24 帧黑场 |

- A3：86 s / 2580 帧。
- A4：24 s / 720 帧。
- 完整静音版：A1 + A2 + A3 + A4 = 288 s / 8640 帧。

## 2. 目录

```text
05_WP-A_第三幕与结尾P11-P16/
  src/                 # 独立 Remotion 源码
  preview/             # 六段单镜、A3、A4、完整 288 秒
  evidence/            # 关键帧、联络图、切点、P13/P14 对照、P16 三层核对、全片边界
  report/              # 实施、质检、事实核对、变更记录、来源回读
  logs/                # tsc、composition、渲染、ffprobe、解码、黑场、亮度、SHA256
  tools/               # 证据图与质检脚本
```

`node_modules` 是指向第二幕工程的 Junction，仅用于本机构建，**不纳入交付、不提交 Git**。

## 3. 复现命令

```powershell
npm run typecheck
npm run compositions

npm run render -- p11-design-documents preview\P11.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4
npm run render -- p12-measured-vs-set preview\P12.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4
npm run render -- p13-flat-condition preview\P13.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4
npm run render -- p14-bowed-condition preview\P14.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4
npm run render -- p15-direction-compare preview\P15.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4
npm run render -- p16-conclusion preview\P16.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4

npm run render -- wpa-act3-p11-p15 preview\A3_act3_02-58_04-24.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --concurrency=4
```

A4 由 P16 原样封装；完整 288 秒使用 ffmpeg concat `-c copy`，不重编码 A1/A2。

## 4. 保护范围

- 不修改 P01–P10、Phase 2、Phase 3 S01–S15、资产、75 秒 Phase 3 预览。
- 不录旁白、不制作音乐/音效、不做混音。
- 完整 288 秒复用既有 A1/A2，不重渲、不重编码。
- P13/P14 使用同一个 `ConditionShot` 与同一个 `HERO`，唯一几何变量是 `bowed`。

## 5. 审核入口

- 实施报告：`report/WPA_第三幕与结尾实施报告.md`
- 技术质检：`report/WPA_第三幕与结尾技术质检报告.md`
- 事实与画面核对：`report/WPA_第三幕与结尾事实与画面核对表.md`
- 来源回读：`report/F23_F24_F25_原始来源回读记录.md`
- 完整预览：`preview/full_288s_silent.mp4`
- 状态：`tasks/STATUS.md`
