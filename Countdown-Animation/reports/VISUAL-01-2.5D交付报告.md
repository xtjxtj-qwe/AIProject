# VISUAL-01：2.5D 电影动画视觉首轮交付报告

> 任务书：`Countdown-Animation/tasks/COUNTDOWN-VISUAL-01_2.5D电影动画视觉首轮实现.md`
> 基线：`fbe6503`（VISUAL-01 任务书提交；ASSET-01 完成提交为 `c24c2ece8522ce15cb628edb7bb0f77302ed95b4`）
> 仓库：`xtjxtj-qwe/AIProject`，分支 `main`
> 本轮代码提交：`dadfe7a10f3e8dc184a1ee6e19e0a2725343ed61`
> 状态：**首轮实现完成，暂停等待审核**；没有开始等距 3D 或其他风格。

## 1. 结论

- 已新增 `Countdown25D` 合成：450 帧 / 30fps / 1920×1080，15.000 秒。
- 不是给旧几何体套滤镜：新增了独立的前景 / 中景 / 远景三层城市，包含 24 栋沿街建筑、12 栋远景天际线（7 栋 +Z 背景 + 5 栋 -Z 远景）、4 辆行驶车、5 辆停放车、8 盏路灯、6 棵树、2 块路牌、3 名前景行人和完整街道表面。
- 角色层重做：主角、目标女性、3 类群演仍使用同一份 `CharacterAsset + CharacterMotion` 表演接口；新增肩线、外套下摆、门襟、袖口、手、鞋、耳、眉/眼/鼻/嘴、短发/肩长发/帽子/兜帽、包/围巾等部件。
- 摄影机保留五段镜头意图和 90/180/330/390 边界；S03→S04、S04→S05 在 330/390 两侧逐值一致。S01 高位下降、S02 街道视高横移、S03 向目标女性推近、S04 绕过冻结人群、S05 主角面部推近均成立。
- 声音没有重新生成、修改或混音：`public/audio/*`、`src/audio/*`、`cues.json`、`audio-manifest.json` 均未编辑。`Countdown25D` 只调用现有 `<AudioLayer mix="master">`。
- 纯代码：Three.js 原生几何体 + CanvasTexture + SVG/CSS；没有图片、模型文件、预渲染视频或任何视频生成模型。
- 已输出完整 MP4、关键帧、联系表、音频 SHA256 清单、自动化测试和本报告。

## 2. 实现结构

新增目录：`src/styles/twoPointFiveD/`

| 文件 | 作用 |
|---|---|
| `Countdown25D.tsx` | 2.5D 合成入口；复用 `CameraRig`、`AudioLayer`、`SubtitleLayer` |
| `CinematicLighting.tsx` | ACES tone mapping、暖色低角度主光、冷色天空补光、目标附近暖街灯、天空穹顶 shader |
| `CityStatics.tsx` | 道路、路缘、人行道、斑马线、车道线、井盖、积水、沿街建筑、远景天际线、路灯、树、路牌、候车亭、隔离柱、长椅 |
| `data.ts` | 建筑 / 天际线 / 车辆 / 路灯 / 树 / 路牌 / 前景行人 / 三层场景数据 |
| `textures.ts` | Canvas 生成楼体立面、远景密集窗格、沥青、水泥砖、阴影、暖光、固定种子颗粒 |
| `CinematicFigure.tsx` | 角色几何体与表演渲染；只消费 `CharacterAsset + CharacterMotion` |
| `Crowd25D.tsx` | 现有 10 名 `CROWD`（含 target）+ 3 名前景行人 + 主角包装；`Agent25D` 的表演时钟读 `worldFrame`，330 后群演冻结，`Protagonist25D` 仍读 raw `frame` |
| `Traffic.tsx` | 4 辆行驶车 + 5 辆停放车；位置只读 `worldFrame`，330 后冻结 |
| `AmbientLife.tsx` | 110 个雨点、70 个尘埃、18 片树叶、4 只鸟；全部由 `worldFrame` 驱动，330 后悬停 |
| `CinematicHud.tsx` | 读同一份 `hud.json` / `camera.json`，用 `projectPoint` 投影到真实头顶 |
| `Atmosphere.tsx` | 暖冷分离、暗角、上下渐隐、固定种子胶片颗粒 |
| `theme.ts` | 2.5D 美术 token |

### 2.1 分层与数量

| 层 | 深度 | 主要内容 | 数量 |
|---|---|---|---:|
| 前景 | z 8.6–12.2m | 近景行人、路牌、路灯/树冠边缘、店面雨棚 | 5 |
| 中景 | z -3.2–4.2m | 主角、目标女性、9 名群演、斑马线、近侧车道 | 11 |
| 远景 | z -109–152m | 24 栋沿街建筑、12 栋天际线、4 辆行驶车、5 辆停放车、飞鸟/雨/尘 | 45 |

远景天际线单独使用 `createSkylineTexture()` 的密集小窗，避免远距离体块被读成几块巨大的发光面板。

### 2.2 角色修正

- 主角：短发发盖提高，移除会形成“黑色眼罩/连眉”的额前发片；保留深色外套轮廓。
- 目标女性：肩长发、耳环、深棕长外套、深色腰带与金色小扣，强化与群演的区分。
- 所有角色：手指位置的球体提高分段数，增加袖口，减少近景“方块手”。
- 所有角色仍只消费 `CharacterAsset + CharacterMotion`；没有在渲染层私写动作。

## 3. 固定叙事与声音

### 3.1 时间线

| 镜头 | 帧区间 | 时长 | 实现 |
|---|---|---|---|
| S01 | 0–89 | 3.0s | 34m 高位斜俯拍下降前推，街道峡谷与天际线展开 |
| S02 | 90–179 | 3.0s | 硬切到街道视高，横向滑轨穿过人群与车辆 |
| S03 | 180–329 | 5.0s | 锁定目标女性，从 00:05 推到 00:00 前 |
| S04 | 330–389 | 2.0s | 330 冻结非主角世界，摄影机绕过人群转向主角 |
| S05 | 390–449 | 2.0s | 主角正面推近，00:09 与头顶引线成为结尾悬念 |

- 330 仍是 S04 首帧；329 仍是 00:01，330 才 00:00。
- 330/390 两侧机位在 `camera.json` 中逐值一致，测试通过。
- 主角 330–333 零动作、334 起眨眼、412 后抬头，沿用 `performance.ts`。

### 3.2 声音复用

- 未编辑：`public/audio/*`、`src/audio/AudioLayer.tsx`、`src/audio/placement.ts`、`src/data/cues.json`、`src/data/audio-manifest.json`。
- `Countdown25D` 只调用 `<AudioLayer frame={frame} mix={audioMix} />`，默认 `master`。
- BGM/AMB 仍在 330 硬切；342–371 仍静默；所有 cue 时点不变。
- 音频文件 SHA256 清单见 `reports/audio/visual01-audio-sha256.txt`。

## 4. 渲染与输出

### 4.1 渲染路径说明

首次直接带音轨渲染时，Remotion 的浏览器音频请求报 `net::ERR_INSUFFICIENT_RESOURCES`，随后 source-map wasm 崩溃；这是本机内存/浏览器资源问题，不是音频内容问题。最终采用：

1. `npx remotion render ... --muted --concurrency=1` 输出无声画面；
2. 用 FFmpeg 将现有 `public/audio/countdown-15s-master.wav` 原样封装进 MP4，视频不重编码。

这属于任务书允许的“修正路径/加载方式”，音频内容未改动、未重混。最终 MP4 的音轨来自现有母带。

### 4.2 输出

| 项 | 值 |
|---|---|
| 成片 | `reports/render/countdown-15s-2.5d.mp4` |
| 画幅 | 1920×1080 |
| 帧率 | 30fps |
| 帧数 | 450 |
| 时长 | 15.000s |
| 视频编码 | H.264 |
| 音频 | AAC 48kHz 立体声，来自 `countdown-15s-master.wav` |
| 文件体积 | 19,362,168 bytes |
| MP4 SHA256 | `B612CC3C407E3A69FB4BA4D3D3F45714FE30D233A1D1879A0A2ADF84C17ED82B` |
| 实测响度 | −14.9 LUFS / −1.3 dBTP |

### 4.3 成片复核与 330 冻结链路确认

复核 S04 时专门检查了“除主角外全部冻结”的链路。`sampleCharacterMotion()` 本身已经对非主角角色内部调用 `worldFrame(frame)`，所以第一版成片并未出现群演在 330 后继续迈步的问题。为避免调用层误用 raw `frame` 造成回归，仍做了两项加固：

- `Agent25D` 在调用前显式计算 `motionFrame = worldFrame(frame)`，再传入 `sampleCharacterMotion`；`Protagonist25D` 保持 raw `frame`，继续执行 330–333 零动作、334 眨眼、412 后抬头。
- `tests/visual25d.test.mjs` 增加源码断言，锁定“群演先过 worldFrame、主角用 raw frame”的调用方式。
- 加固后重新渲染全部 450 帧、重新从新 MP4 抽 8 张关键帧并重建联系表；画面内容与修正前一致，最终文件体积为 19,362,168 bytes。

## 5. 关键帧与检查图

| 文件 | 内容 |
|---|---|
| `reports/stills/visual01-final-f020.png` | S01 高位建立镜头 |
| `reports/stills/visual01-final-f120.png` | S02 数字出现 |
| `reports/stills/visual01-final-f160.png` | S02 多 HUD / 人群与车辆分层 |
| `reports/stills/visual01-final-f300.png` | S03 目标女性 / 00:01 |
| `reports/stills/visual01-final-f329.png` | 归零前最后一帧 00:01 |
| `reports/stills/visual01-final-f330.png` | 归零帧 00:00 / 世界冻结 |
| `reports/stills/visual01-final-f390.png` | S05 起始，主角正面 |
| `reports/stills/visual01-final-f449.png` | 末帧 00:09 悬念 |
| `reports/render/visual01-contact-sheet.png` | 8 帧联系表 |

## 6. 真实测试

> 测试命令均在本机 `G:\mywork\AI\Motion\project\Countdown-Animation` 或提交克隆的 `Countdown-Animation` 内执行；结果以下方实测输出为准。

| 检查 | 命令 | 结果 |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | **通过，0 error** |
| 全量测试 | `npm test` | **79 tests / 79 pass / 0 fail** |
| 文档同步 | `npm run docs:check` | **通过：5 csv / 5 md blocks** |
| 视频参数 | `ffprobe` | **h264 / 1920×1080 / 30fps / 450 帧 / 15.000s** |
| 音频流 | `ffprobe` | **AAC / 48kHz / 2ch** |
| MP4 响度 | `ffmpeg ebur128=peak=true` | **−14.9 LUFS / −1.3 dBTP** |
| 文件体积 | `Get-Item` | **19,362,168 bytes** |
| 音频 SHA256 | `Get-FileHash` | 10 个复用 WAV 已记录，见 `reports/audio/visual01-audio-sha256.txt` |
| 关键帧 | `ffmpeg select=eq(n,...)` | **8 张，均从最终 MP4 抽取** |

## 7. 验收对照

| 任务要求 | 结果 | 证据 |
|---|---|---|
| 15 秒完整 2.5D 版本 | 完成 | `reports/render/countdown-15s-2.5d.mp4` |
| 纯代码 Remotion + Three.js + SVG/Canvas | 完成 | `src/styles/twoPointFiveD/*`，无外部图片/模型/视频 |
| 保持剧情、角色身份、帧级时间线和镜头意图 | 完成 | `timeline.json`、`cues.json`、`hud.json`、`performance.ts` 未改语义；`camera.json` 仅技术机位适配 |
| 现有音频原样复用 | 完成 | 音频目录与 manifest 未编辑；最终封装现有 master |
| 前景/中景/远景与视差 | 完成 | `SCENE_LAYERS` + `data.ts` + `CityStatics` + `Traffic` |
| 输出 MP4 / 关键帧 / 报告 / 测试 | 完成 | 本报告、`reports/render`、`reports/stills`、`tests/visual25d.test.mjs` |
| 不修改 T131 | 完成 | 提交仅含 `Countdown-Animation/` |
| 不使用视频生成模型 | 完成 | 全流程 Three.js / Canvas / Remotion |
| 不进入下一种风格 | 遵守 | 本轮结束暂停 |

## 8. 已知问题

1. **角色仍是低多边形**：S05 主角是几何体面部，短发是低面数发盖，目标女性是长外套圆柱轮廓；本轮明确不追求影视级建模，但近景精细度有限。
2. **目标女性手部姿态**：在 S03 的部分帧，双手在胸前靠近，袖口与手的分段仍偏方块；已提高手部球体分段，但未做手指。
3. **远景天际线**：已改为密集小窗，仍能看出体块化；S03/S05 的城市远端偏雾、偏平。
4. **S05 背景**：主角身后是街道交叉口与远天际线，空间成立但细节少，右下方道路面积偏大。
5. **S02 的 00:47**：已把 HUD 最小字号提高到 28px，但在 1920×1080 下仍偏小；最终以 MP4 目视复核为准。
6. **无景深/运动模糊**：2.5D 分层视差成立，但没有真实 DOF、运动模糊或体积光；这些属于后续美术增强。
7. **MP4 音轨封装**：最终音轨由 FFmpeg 从 master WAV 封装，非 Remotion 浏览器直接混音；内容与母带一致，但容器时长可能有 AAC padding。
8. **本机资源**：直接带音轨渲染触发浏览器资源错误；已在报告中如实记录，不伪称一次成功。

## 9. 文件清单

### 9.1 新增

- `src/styles/twoPointFiveD/Countdown25D.tsx`
- `src/styles/twoPointFiveD/CinematicLighting.tsx`
- `src/styles/twoPointFiveD/CityStatics.tsx`
- `src/styles/twoPointFiveD/data.ts`
- `src/styles/twoPointFiveD/textures.ts`
- `src/styles/twoPointFiveD/CinematicFigure.tsx`
- `src/styles/twoPointFiveD/Crowd25D.tsx`
- `src/styles/twoPointFiveD/Traffic.tsx`
- `src/styles/twoPointFiveD/AmbientLife.tsx`
- `src/styles/twoPointFiveD/CinematicHud.tsx`
- `src/styles/twoPointFiveD/Atmosphere.tsx`
- `src/styles/twoPointFiveD/theme.ts`
- `tests/visual25d.test.mjs`
- `reports/VISUAL-01-2.5D交付报告.md`
- `reports/render/countdown-15s-2.5d.mp4`
- `reports/render/visual01-contact-sheet.png`
- `scripts/visual01-contact-sheet.filter`
- `reports/stills/visual01-final-*.png`
- `reports/audio/visual01-audio-sha256.txt`

### 9.2 修改

- `src/data/camera.json`：五段机位按 2.5D 街道视高重排；90/180/330/390 边界与 S03→S04、S04→S05 连续性保持。
- `src/Root.tsx`：注册 `Countdown25D`，保留 `Countdown15` 与 `CharacterSheet`。
- `package.json`：测试脚本加入 `tests/visual25d.test.mjs`。
- `docs/运镜关键帧表.csv`、`docs/帧级分镜与运镜表.md`：由 `camera.json` 重新生成。
- `docs/风格测试共用规范.md`：补充 VISUAL-01 已进入首轮实现的状态说明（不改变规则）。
- `docs/技能采用记录.md`：补充 VISUAL-01 技能采用与排除记录。
- `README.md`：补充 2.5D 合成入口、渲染命令与当前状态。

### 9.3 未修改

- `src/data/timeline.json`
- `src/data/cues.json`
- `src/data/hud.json`
- `src/data/subtitles.json`
- `src/data/character-assets.json`
- `src/audio/*`
- `public/audio/*`
- T131 任何文件

## 10. 复现命令

```powershell
cd Countdown-Animation
npm install
npx tsc --noEmit
npm test
node scripts/emit-docs.mjs --check

# 静帧
npx remotion still src/index.ts Countdown25D reports/stills/visual01-final-f330.png --frame=330 --props=scripts/props-final.json --overwrite

# 无声画面（本机内存受限时的路径）
npx remotion render src/index.ts Countdown25D reports/render/countdown-15s-2.5d-silent.mp4 --props=scripts/props-final.json --overwrite --concurrency=1 --muted

# 用现有母带封装（不重混）
ffmpeg -y -i reports/render/countdown-15s-2.5d-silent.mp4 -i public/audio/countdown-15s-master.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -t 15 reports/render/countdown-15s-2.5d.mp4
```

## 11. 提交与暂停

- 基线：`fbe6503`（VISUAL-01 任务书提交；ASSET-01 完成提交为 `c24c2ec`）
- 本轮代码提交：`dadfe7a10f3e8dc184a1ee6e19e0a2725343ed61`
- GitHub：`https://github.com/xtjxtj-qwe/AIProject/commit/dadfe7a10f3e8dc184a1ee6e19e0a2725343ed61`
- 提交后如回填本报告的 SHA，会再产生一个“report SHA backfill”提交；最终回答同时给出代码提交与回填提交。

本轮完成后暂停，等待 ChatGPT / 用户审核；不自行开始等距 3D、Low Poly 或其他风格，不修改 T131。
