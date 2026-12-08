# VISUAL-04：科幻 HUD / 未来界面风格测试交付报告

- 任务书：`tasks/COUNTDOWN-VISUAL-04_HUD科幻未来界面风格测试.md`
- 合成 ID：`Countdown15HUD`
- 画幅 / 帧率 / 时长：1920×1080 / 30fps / 450 帧（15.000s）
- 基线：`50676cc14741872a62ef0fe64403375d865ee631`
- 执行环境：Windows 本机（Node v22.23.2，Chrome 本机可执行文件，Remotion 4.0.549 + Three.js 0.187.0）
- 交付状态：已完成 HUD 风格测试成片、8 张关键帧、联系表、专项/全量测试与报告；等待审核，不进入第五种风格

## 1. 结论

本轮完成了一个独立可运行的 **科幻 HUD / 未来界面** 风格测试版，和基准版、2.5D、等距 3D、3D 卡通版并存：

- 使用独立的透视 3D 城市与五段摄影机，HUD 信息层是主体，人物和城市是“被系统观察”的对象，不是给旧画面加几条蓝色线框。
- 城市感知系统 `ORBIS // CITY SENSE` 贯穿全片：待机扫描、异常簇、目标档案、世界时钟锁定、焦点转移，分别对应 S01–S05。
- S02 显示三组异常数字与识别框；S03 锁定目标女性，目标框、头顶倒计时、档案面板和雷达同时成立；S04 在 330 准确归零并冻结非主角世界，HUD 扫描继续；S05 出现 `REACQUIRE 001` 和主角自己的 `00:09`。
- 目标数字和主角数字使用 `hud.json` 锚点，经同一套透视投影绑定到人物头顶；329=`00:01`、330=`00:00`、420 起主角=`00:09`。
- 声音全程只使用既有 `public/audio/countdown-15s-master.wav`，没有重新生成、重混或改音色；视觉层没有新增对白或改动字幕时点。

## 2. 与前三版的边界

| 项目 | VISUAL-01 2.5D | VISUAL-02 等距 3D | VISUAL-03 3D 卡通 | 本轮 VISUAL-04 |
| --- | --- | --- | --- | --- |
| 主体 | 分层插画 + 2D 摄影机 | 正交等距沙盘 | 透视 3D 卡通角色 | **HUD/信息图层/空间识别** |
| 投影 | 2D 虚拟摄影 | 正交，无灭点 | 透视，有灭点 | **透视，有灭点** |
| 城市 | 分层城市 | 等距体块 | 透视卡通街区 | **深色体块 + 线框/扫描/数据层** |
| 角色 | 剪纸部件 | 低面数色块 | 卡通比例 | **暗色简化角色，作为识别对象** |
| 界面 | 2.5D 数字牌 | 等距数字牌 | 卡通 HUD 牌 | **系统面板、目标框、雷达、扫描、时间码** |
| 复用 | 自有 | 布局数据 | 布局数据 + 卡通重写 | **复用 timeline/performance/角色/字幕/音频；相机、场景、角色和 HUD 全部新写** |

> 本版没有把 2.5D 分层画面、等距投影或 3D 卡通角色当作主体；HUD 的信息层级与“系统正在看谁”是核心。

## 3. 实现文件

全部位于 `Countdown-Animation/src/styles/hud/`（20 个文件）：

- `camera.ts`：五段透视摄影机 `HUD_SHOT_SEGMENTS`、边界连续、`sampleHudCamera`、`projectHudPoint`、`hudCameraDistance`。
- `theme.ts`：冷青/琥珀/红色 token、面板、字体、布局常量。
- `hudData.ts`：唯一读取 `hud.json`，导出 `HUD_ANCHORS`、`anchorById`、`anchorPos`、`anchorValue`、`activeAnchors`、`targetAnchor`、`protagonistAnchor`。
- `HudCameraRig.tsx`：每帧写入 Three.js 透视相机。
- `HudCity.tsx`：深色体块城市、发光边缘、窗带、街道、网格、路灯、树、kiosk、远景数据塔；S03 起收起近景街道道具，避免长椅/灯杆/树冠挡住人物。
- `HudLighting.tsx`：冷色主光、轮廓光、目标琥珀局部光、主角青色局部光、极轻暖色面部补光。
- `HudFigure.tsx`：HUD 暗色角色，读 `CharacterAsset + CharacterMotion`；主角短发深色外套，目标女性肩长发长外套，群演按身高/配色/发型区分。
- `HudCrowd.tsx`：群演只消费 `worldFrame`，主角消费真实 `frame`；S03 起剔除贴近镜头的群演，S05 只留主角。
- `HudTraffic.tsx`：既有 `ISO_TRAFFIC` / `ISO_PARKED` 布局，`worldFrame` 驱动；S03 起收起近景车辆。
- `HudAmbient.tsx`：固定 seed 粒子与雨丝，330 后冻结。
- `HudBackdrop.tsx`：CSS 暗角、冷色径向光、细扫描线，无外部图片。
- `HudChrome.tsx`：`ORBIS // CITY SENSE` 顶栏、状态胶囊、帧号/时间码、底部音频波形、四角框、侧边刻度；导出 `phaseAt`、`phaseLabel`、`phaseColor`。
- `HudPanels.tsx`：左侧系统面板，S01 `SYSTEM IDLE`、S02 `ANOMALY CLUSTER`、S03 `SUBJECT DOSSIER`、S04 `TEMPORAL HALT`、S05 `FOCUS SHIFT`；右侧 `SENSOR ARRAY` 雷达与信号密度。
- `HudTracking.tsx`：从 `hud.json` 投影锚点，小框/角色全身框、四角括号、头部 reticle、扫描线、chamfer 数字面板；329/330 数值正确。
- `HudScan.tsx`：透视地网、全屏扫描线、S04 `WORLD CLOCK LOCKED`、S05 `REACQUIRE 001` 目标转移虚线。
- `HudSubtitles.tsx`：只读 `subtitles.json`，保持 126–158 / 390–425 原文与时点，HUD `COMMS` 面板。
- `HudInterface.tsx`：扫描 → 面板 → 跟踪框 → 顶栏 → 字幕。
- `CountdownHUD.tsx`：主合成，`ThreeCanvas` + `HudCameraRig` + `HudLighting` + `HudCity` + `HudAmbient` + `HudTraffic` + `HudCrowd` + `HudBackdrop` + `HudInterface` + `AudioLayer`。

共享改动：

- `src/Root.tsx`：新增 `Countdown15HUD`，保留 `Countdown15`、`Countdown25D`、`Countdown15Isometric`、`Countdown15Cartoon3D`、`CharacterSheet`。
- `package.json`：`test` 脚本加入 `tests/hud.test.mjs`。
- `tests/hud.test.mjs`：9 项专项测试。
- `tests/cartoon3d.test.mjs`：仅把 ROOT 路径改为 `fileURLToPath`，修复 Windows 下 `C:\C:\...` 的测试路径问题；不改任何 VISUAL-03 画面代码。
- `scripts/visual04-contact-sheet.filter`：8 帧联系表滤镜。

未修改 `T131/`；`git status` 中所有改动均在 `Countdown-Animation/` 内。

## 4. 帧级时间线（不变）

| 段落 | 帧 | 内容 | HUD 与相机 |
| --- | --- | --- | --- |
| S01 | 0–89 | 城市日常 | 高位下降到街面；HUD 低存在感待机，`SYSTEM IDLE` |
| S02 | 90–179 | 数字显现 | 横向滑轨；102/120/140 起三组异常锚点，`ANOMALY DETECTED` |
| S03 | 180–329 | 最后五秒 | 推近目标女性；目标框、档案、雷达；329=`00:01` |
| S04 | 330–389 | 世界静止 | 330=`00:00`；非主角冻结，HUD 扫描继续；`TEMPORAL HALT` |
| S05 | 390–449 | 轮到你了 | 焦点转移；390–425 字幕；420 起主角 `00:09`；449 停在数字悬念 |

切点：90 / 180 / 330 / 390。330 与 390 两侧关键帧逐值连续。音频规则未在视觉层改动。

## 5. 产物

- 成片：`reports/render/countdown-15s-hud.mp4`
- 无声渲染：`reports/render/countdown-15s-hud-silent.mp4`
- 关键帧：`reports/stills/visual04-f020.png`、`f150`、`f300`、`f329`、`f330`、`f366`、`f420`、`f449`
- 联系表：`reports/render/visual04-hud-contact-sheet.png`（8 帧，4×2，1920×540）
- 本报告：`reports/VISUAL-04-HUD交付报告.md`

渲染命令：

```powershell
npx remotion render src/index.ts Countdown15HUD reports/render/countdown-15s-hud-silent.mp4 `
  --props=scripts/props-final.json --overwrite --concurrency=1 --muted --gl=angle `
  --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"

ffmpeg -y -i reports/render/countdown-15s-hud-silent.mp4 `
  -i public/audio/countdown-15s-master.wav `
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart `
  reports/render/countdown-15s-hud.mp4
```

关键帧：

```powershell
npx remotion still src/index.ts Countdown15HUD reports/stills/visual04-f329.png `
  --frame=329 --props=scripts/props-final.json --overwrite `
  --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

## 6. 真实测试与测量

- `npm run typecheck`：通过（exit 0）。
- `npx tsx --test tests/hud.test.mjs`：**9/9 通过**。
- `npm test`：**106/106 通过**（106 项，含既有 timeline / camera / freeze / audio / docs / 2.5D / 等距 / 卡通 3D 与新增 HUD）。
- `npm run docs:check`：通过（5 CSV + 5 Markdown 块）。
- 音频源：`public/audio/countdown-15s-master.wav`，SHA256 `b637edb911fa6ca2b140619f2c5c67efebf4fbb16b6d86c782361843df89023e`；48kHz / 24-bit / 立体声 / 15.000s。
- 成片探测：`1920×1080 / H.264 High / 30fps / 450 帧 / 15.000s`；AAC 48kHz 立体声；18,498,609 bytes；SHA256 `160f64b1a6c522fd1efe7143acf8b586596903c53655d8f3ab6f3d5ae3435a0d`。
- 音频窗口实测（最终 MP4）：
  - 342–371 帧（11.400–12.367s）：`mean_volume=-91.0dB`、`max_volume=-76.3dB`，为 AAC 噪声底。
  - 330–341 帧（11.000–11.400s）：`max_volume=-1.3dB`，归零冲击/SFX 仍在，BGM/环境音在 330 后已按既有 master 切断。
- 关键帧边界：329 画面 `00:01`；330 画面 `00:00`、目标框变红、`EXPIRED`、`FIELD HALT`；420 起主角 `00:09`，449 仍为 `00:09`。
- 目标绑定：S03 目标女性由 `HUD-TARGET` 投影到头顶，S05 主角由 `HUD-PROTAGONIST` 投影到头顶；`HudTracking` 与大框同一 `projectHudPoint`。
- 旧版本保留：`Root.tsx` 中 `Countdown15`、`Countdown25D`、`Countdown15Isometric`、`Countdown15Cartoon3D`、`CharacterSheet` 全部存在，测试断言通过。
- 纯代码检查：`src/styles/hud/` 所有 `.ts/.tsx` 无 `http(s)://`、无 `mp4/mov/webm/glb/gltf/obj/fbx/png/jpg` 资源引用、无 `Math.random`、无 Sora/Veo/Kling/Seedance 关键词。
- 从最终 MP4 抽帧核对：`out/visual04-test/mp4-f330.png`、`mp4-f449.png`，与同帧 still 的 HUD 状态一致。

## 7. 已知问题（本轮风格测试不修）

1. S01 的建筑主要是深色透明感体块，窗格细节少；空间尺度靠网格和街道建立，未做建筑美术精修。
2. 角色是 HUD 风格的低细节几何体：主角躯干偏胶囊、目标女性长外套和手臂偏平面，近景仍有人偶感；五官只有眼睛/鼻/嘴的简化几何。
3. S04 从目标女性转向主角时，冻结的目标女性可能在画面左缘被裁切；叙事成立，但构图边缘不够干净。
4. S05 主角近景的躯干比例偏宽、头部偏小，属于本轮角色简化的已知限制。
5. S02 中央 `HUD-S02-B` 数字面板靠近画面中心，已用 `S02-B` 标签区分，但仍可能被误读为主角数字。
6. HUD 没有独立音效设计；声音完全沿用既有 master，系统提示音不属于本轮范围。
7. 关键帧由 Remotion 单独渲染，不是从成片逐帧抽取；已用成片抽帧核对 330/449 的一致性。

## 8. 提交

- 代码/素材提交：`cc4ec746b7f1ce8bf8d640a7c44ae186b7be45f5`
- 报告回填提交：见本次 GitHub HEAD
- 仓库：`xtjxtj-qwe/AIProject`
- 所有产物位于 `Countdown-Animation/`，未修改 `T131/`，未使用视频生成模型或未经批准的付费 API。
