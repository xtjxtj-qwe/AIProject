# VISUAL-06｜Low Poly 低多边形风格交付报告

## 0. 结论

本轮在现有 `Countdown-Animation/` 内新增独立 `Countdown15LowPoly` Composition，完成 15 秒 Low Poly 低多边形风格测试版。

- 城市、人物、车辆、树木和道具均为独立 Low Poly 几何：收分多边棱柱楼体、独立屋顶、切面楼层环、二十面体头部、六边收分躯干、五边棱柱四肢；使用 `flatShading`，不使用胶囊体、不套旧版模型、不把等距 3D 换色。
- 摄影机是独立的透视五段机位；90 / 180 为硬切，330 / 390 两侧逐值连续；S04 相机继续运动，不从 330 起静止。
- 剧情、角色身份、450 帧时间线、倒计时、字幕时点和音频全部复用既有基准；声音未重新生成、未修改、未重混。
- 前五种风格和基准版全部保留；未修改 `T131`，未使用视频生成模型，未引入付费 API 或新依赖。
- 实际渲染完成 450 帧 / 15.000 秒 MP4；TypeScript、124 项自动化测试、文档一致性检查、正式渲染与 12 张关键帧均真实执行并记录。
- 实现提交与最终 GitHub HEAD 见本轮交付消息；分支为 `visual06`。

## 1. 本轮边界

| 项目 | 实际执行 |
|---|---|
| 工作目录 | `Countdown-Animation/` |
| T131 | 未读取、未修改、未引用其文件 |
| 其他目录 | 未新建项目目录，所有源码、测试、产物均在现有 `Countdown-Animation/` 内 |
| 视频生成模型 | 未使用 Sora / Veo / Kling / Seedance 或任何同类模型 |
| 生成式图片 / 视频 API | 未使用 |
| 付费 API / 订阅 / API Key | 未引入 |
| 前五种风格 | 未修改其源码、未重渲染、未覆盖其产物 |
| 本轮目标 | 只做第六种 Low Poly 风格测试，不做美术精修，不进入最终美化 |

## 2. 复用基准

统一读取且未修改：

- `src/data/timeline.json`：450 帧 / 30fps / 1920×1080 / 15.000s。
- `src/data/subtitles.json`：126–158「那是什么？」、390–425「轮到你了。」。
- `src/data/cues.json`：330 起 BGM / AMB 硬切；330–341 仅 SFX-03；342–371 四轨静默；372 起 SFX-04；390 VO-02；435 SFX-05。
- `src/data/hud.json`：`HUD-S02-A/B/C`、`HUD-TARGET`、`HUD-PROTAGONIST`。
- `src/data/character-assets.json`、`src/characters/types.ts`、`src/characters/performance.ts`、`src/data/crowd.ts`。
- `src/data/camera.json`、`src/lib/timeline.ts`、`src/lib/countdown.ts`、`src/lib/freeze.ts`、`src/lib/math.ts`。
- `src/audio/AudioLayer.tsx` 与 `public/audio/countdown-15s-master.wav`。

没有复制或改写共享数据来迁就 Low Poly 版。

## 3. 视觉结构与五段叙事

画幅固定 1920×1080，`Countdown15LowPoly` 使用 ThreeCanvas + 透视相机。五段与统一时间线一致：

| 段落 | 帧范围 | Low Poly 版做法 |
|---|---|---|
| S01 城市日常 | 0–89 | 高位透视建立：30 栋棱柱楼群、街道、车辆、路灯、树木和群演；相机从高处下降到街面 |
| S02 数字显现 | 90–179 | 街面横向滑轨；`00:47 / 01:12 / 00:23` 三块异常数字；168–179 目标 `00:05` 预告 |
| S03 最后五秒 | 180–329 | 锁定目标女性；镜头持续推近；`00:05→00:01`；主角在目标后方，不抢焦点 |
| S04 世界静止 | 330–389 | 目标 `00:00`；非主角采样 330 冻结；相机绕过冻结人群，转向主角 |
| S05 轮到你了 | 390–449 | 主角中近景；412 抬头；420 起头顶 `00:09`；镜头继续推近到末帧 |

硬切点仍为 90 / 180 / 330 / 390：

- 90：S01 高位街景 → S02 街面滑轨，位置差大于 5m，是硬切。
- 180：S02 街面 → S03 目标近景，位置差大于 5m，是硬切。
- 330：S03 末帧与 S04 首帧使用同一组相机参数，不跳切。
- 390：S04 末帧与 S05 首帧使用同一组相机参数，不跳切。

## 4. Low Poly 视觉语言

- **建筑**：`LP_BUILDINGS` 30 栋，左右临街、远景和背景四类；主体是收分多边棱柱，配独立屋顶、切面楼层环和少量檐口楔块。临街楼体不侵入车道。
- **人物**：二十面体头、六边收分躯干、五边棱柱四肢、低面数头发、多边形接触影；不使用 `capsuleGeometry`。
- **材质**：`meshStandardMaterial` + `flatShading`，无贴图、无 PBR 贴图、无外部模型；颜色是有限色板，不依赖照片纹理。
- **城市空间**：近景有街道、斑马线、车辆和路灯，中景有临街楼与行人，远景有低矮街区和雾；有实际前后遮挡和透视缩短，不是等距沙盘。
- **光影**：固定硬光 + 冷补光；不使用阴影贴图，改用角色和车辆底部的多边形接触影，避免阴影性能与伪影。
- **HUD**：深色多边石板 + 暖色边线 + 头顶三角锚点；数字读 `hud.json`，不是另写一套时间。
- **后期**：轻渐变、暗角、斜切面，不做重度滤镜，不掩盖几何。

## 5. 角色身份与表演

### 主角

- 短发、深色日常外套、青色领口、深色长裤；身高 1.78m。
- 站位于目标后方；S03 不抢焦点，S04 相机绕行后进入前景，S05 成为主对象。
- 眨眼、瞳孔横移、头部 pitch、呼吸和步态来自既有 `sampleCharacterMotion()`；330 后主角读真实帧，不走 `worldFrame()`。

### 目标女性

- 长黑发、锈红长外套、浅色围巾、深色长裤、单肩包；与主角在发型、外套长度、色相和轮廓上可区分。
- S03 成为画面中心；倒计时数字通过头顶三角锚点绑定。
- 330 后目标与群演的姿态逐值冻结在 330 的姿态；449 与 330 的目标姿态一致。

### 群演

- 既有 `CROWD` 的 9 名群演 + 7 名 Low Poly 补充群演；不同外套色、身高、体型、朝向和步频。
- 群演只消费既有 `CharacterAsset + CharacterMotion`，没有自造身份或动作表。

## 6. 倒计时归属与冻结

| 时点 | 目标 | 主角 |
|---|---|---|
| 168–179 | `00:05`（S02 预览） | 不显示 |
| 180 | `00:05` | 不显示 |
| 210 / 240 / 270 / 300 | `00:04 / 00:03 / 00:02 / 00:01` | 不显示 |
| 329 | `00:01` | 不显示 |
| 330 | `00:00` | 不显示 |
| 420–449 | 已移出焦点 | `00:09` |

冻结实现：

- `worldFrame(frame)` 在 `frame >= 330` 时返回 `330`。
- 目标、群演和车辆使用 `worldFrame(frame)`；主角显式使用真实 `frame`；摄影机使用真实 `frame`。
- 330 首帧目标数字为 `00:00`；329 仍为 `00:01`。
- S04 相机从目标侧绕到主角侧，330→390 位置和朝向连续变化，没有静止冒充时间暂停。
- 主角 330 后继续眨眼、呼吸、转头和抬头；420 后头顶出现 `00:09`。

## 7. 音频复用与真实测量

音频没有修改、没有重生成、没有重混。只通过 `AudioLayer mix="master"` 播放：

`public/audio/countdown-15s-master.wav`

SHA256：

`b637edb911fa6ca2b140619f2c5c67efebf4fbb16b6d86c782361843df89023e`

成片音频窗口实测（`ffmpeg volumedetect`，直接测最终 MP4）：

| 窗口 | mean | max | 说明 |
|---|---:|---:|---|
| 300–329 | −12.1 dB | −1.5 dB | 归零前完整 BGM / AMB / SFX |
| 330–341 | −11.6 dB | −1.3 dB | 只剩既有 SFX-03 归零冲击音 |
| 342–371 | −91.0 dB | −78.3 dB | 四轨静默；AAC 编码底噪 |
| 390–425 | −20.7 dB | −3.8 dB | VO-02「轮到你了。」 |

结论：

- **BGM 与城市环境音在 330 起切断成立**。
- 330–341 的残留是 `cues.json` 既有的 SFX-03，不属于 BGM / 环境音，也没有改动。
- **342–371 四轨静默成立**；−91 dB mean 与 −78 dB max 是 AAC 编码底噪。
- master 文件 SHA256 与 BASE-02 / ASSET-01 记录一致，未被本轮改写。

## 8. 工程文件

新增 `src/styles/lowpoly/`：

| 文件 | 职责 |
|---|---|
| `theme.ts` | 有限色板、HUD 色、材质和雾参数 |
| `layout.ts` | 30 栋建筑、街道、道具、交通、补充群演、地面高度 |
| `camera.ts` | 五段透视机位、逐帧采样、CPU 投影 |
| `LowPolyCity.tsx` | 棱柱楼体、屋顶、楼层环、街道、地砖、树木、路灯、花坛、书报亭、护栏 |
| `LowPolyFigure.tsx` | 主角 / 目标 / 群演通用低多边形几何与接触影 |
| `LowPolyCrowd.tsx` | `CROWD` + `LP_EXTRAS` + 主角；非主角读 `worldFrame`，主角读真实帧 |
| `LowPolyTraffic.tsx` | 低多边形车辆、行驶 / 停放、飞鸟 |
| `LowPolyAmbient.tsx` | 低多边形云、漂浮树叶 |
| `LowPolyLighting.tsx` | 固定硬光 + 冷补光 |
| `LowPolyCameraRig.tsx` | 逐帧写入透视相机 |
| `LowPolyHud.tsx` | 读 `hud.json`；多边石板数字、三角锚点、S02 预告、安全区保护 |
| `LowPolyAtmosphere.tsx` | 轻渐变 / 暗角 / 斜切面 |
| `CountdownLowPoly.tsx` | 主 Composition；ThreeCanvas + 城市 + 人群 + 交通 + 环境 + HUD + 字幕 + AudioLayer |

修改：

- `src/Root.tsx`：导入并注册 `Countdown15LowPoly`，保留全部旧 Composition。
- `package.json`：`test` 加入 `tests/lowpoly.test.mjs`；新增 `render:lowpoly` 与 `stills:lowpoly`。
- `README.md`：补充 VISUAL-06 说明、目录、渲染命令与已知取舍。

新增脚本 / 测试：

- `scripts/render-lowpoly-stills.mjs`：一次 bundle，批量渲染 12 张正式关键帧。
- `scripts/visual06-contact-sheet.filter`：4×3 联系表 FFmpeg 滤镜。
- `tests/lowpoly.test.mjs`：9 项，覆盖注册、切点、相机连续性、投影、独立城市、角色冻结、HUD、纯代码边界与音频哈希。

## 9. 测试结果（真实执行）

### TypeScript

```text
> anim-countdown@0.1.0 typecheck
> tsc --noEmit

（通过，无错误输出）
```

### 自动化测试

```text
> npm test

# tests 124
# pass 124
# fail 0
```

其中：

- 原 115 项基线 / 前五版测试全部通过。
- 新增 9 项 `lowpoly.test.mjs` 全部通过。

关键断言：

- `Countdown15LowPoly` 注册为 450 帧 / 30fps / 1920×1080，前五种风格与基准版全部保留。
- 五段切点严格为 90 / 180 / 330 / 390；90 / 180 为硬切，330 / 390 两侧相机逐值连续。
- S05 相机从主角前方推进，390 位置在主角前方，426 帧仍能看到完整 `00:09`。
- `targetCountdownText(329) = 00:01`、`targetCountdownText(330) = 00:00`。
- `protagonistCountdownText(419) = null`、`protagonistCountdownText(420) = 00:09`。
- 目标 330 与 449 的姿态完全一致；主角 420 的 `headPitch < -0.1`。
- 城市至少 30 栋建筑、20 个道具、4 辆交通、5 名补充群演；临街楼不侵入车道。
- Low Poly 源码无外部图片 / 视频 / 模型、无 `Math.random(`、无 `capsuleGeometry`、无视频生成模型、无 T131。
- 音频 master SHA256 与基准一致；manifest 仍指向 `audio/countdown-15s-master.wav`。
- `package.json` 的 `test` 包含 `lowpoly.test.mjs`，`render:lowpoly` 指向 `Countdown15LowPoly`。

### 文档一致性

```text
> npm run docs:check
docs check passed (5 csv, 5 md blocks)
```

### 渲染与关键帧

```text
> npm run render:lowpoly
Rendered 450/450
+ reports/render/countdown-15s-lowpoly-silent.mp4 11.4 MB
ffmpeg: frame=450, time=00:00:15.00, Lsize=11538KiB
```

```text
> npm run stills:lowpoly
rendered 20 -> visual06-020-city.png
rendered 100 -> visual06-100-anomaly.png
rendered 132 -> visual06-132-subtitle.png
rendered 174 -> visual06-174-subject-preview.png
rendered 180 -> visual06-180-count-05.png
rendered 300 -> visual06-300-count-01.png
rendered 329 -> visual06-329-count-01-before.png
rendered 330 -> visual06-330-expired.png
rendered 366 -> visual06-366-paused.png
rendered 390 -> visual06-390-turn.png
rendered 426 -> visual06-426-your-turn.png
rendered 449 -> visual06-449-ending.png
```

## 10. 成片技术参数

`ffprobe` 实测：

| 参数 | 实际值 |
|---|---|
| 容器 | MP4 |
| 视频 | H.264 High, 1920×1080, 30/1 fps, yuvj420p |
| 音频 | AAC LC, 48 kHz, stereo, 256 kb/s |
| 时长 | 15.000000 s |
| 视频帧数 | 450 |
| 文件大小 | 11,814,603 bytes |
| MP4 SHA256 | `503A3A10BC6F987F7FFEB6DEFEF3EE0AE12F93E86D39D6863426814257DB78C0` |
| 无声中间片 SHA256 | `F2D088A1F86249EB2097BE68CA630A19AE93E91ADA609BB0FED01186E1C9236C` |

产物：

- `reports/render/countdown-15s-lowpoly.mp4`
- `reports/render/countdown-15s-lowpoly-silent.mp4`（无声中间文件，供复核）
- `reports/render/visual06-sha256.txt`（全部成片、联系表和 12 张关键帧的 SHA256 清单）

从成片 / 关键帧核验：

- 132 帧：「那是什么？」字幕已完全淡入（126 帧是淡入起点，透明度为 0，因此正式关键帧取 132）。
- 174 帧：`00:47 / 01:12 / 00:23` 与目标 `00:05` 预告同框。
- 329 帧：目标 `00:01`，世界尚未冻结。
- 330 帧：目标 `00:00`，冻结首帧。
- 390 帧：切到主角中近景。
- 426 帧：主角头顶完整 `00:09`，无裁切。

## 11. 关键帧与联系表

12 张关键帧，全部 1920×1080：

| 文件 | 帧 | 用途 |
|---|---:|---|
| `reports/stills/visual06-020-city.png` | 20 | S01 城市建立 |
| `reports/stills/visual06-100-anomaly.png` | 100 | S02 异常数字进入 |
| `reports/stills/visual06-132-subtitle.png` | 132 | 「那是什么？」字幕完全淡入 |
| `reports/stills/visual06-174-subject-preview.png` | 174 | 目标 `00:05` 预告 |
| `reports/stills/visual06-180-count-05.png` | 180 | S03 目标 `00:05` |
| `reports/stills/visual06-300-count-01.png` | 300 | 目标 `00:01`，镜头最紧 |
| `reports/stills/visual06-329-count-01-before.png` | 329 | 归零前最后一帧，仍 `00:01` |
| `reports/stills/visual06-330-expired.png` | 330 | `00:00` 与冻结首帧 |
| `reports/stills/visual06-366-paused.png` | 366 | 相机绕行、世界冻结中段 |
| `reports/stills/visual06-390-turn.png` | 390 | S05 转向主角 |
| `reports/stills/visual06-426-your-turn.png` | 426 | 主角 `00:09` |
| `reports/stills/visual06-449-ending.png` | 449 | 末帧悬念 |

联系表：

- `reports/render/visual06-lowpoly-contact-sheet.png`（1920×810，4×3 十二格）
- SHA256：`95A13F2C7836D314065478F586A2836A9B644981FDB15CFC7E94452BF0DF740F`

## 12. 技能采用

从仓库 `Tool/ai-animation-skills-library/` 阅读并采用：

- `SKILL.md`：技能路由与“纯代码动画优先”的判断。
- `references/catalog.md` 第 10 条 **Three.js Skills**：采用 `geometry`、`materials`、`lighting`、`react-three-fiber`、`performance` 的方法；按当前安装的 `three@0.187.0` 核对 API，没有照搬索引里的 `three@0.186` 示例。
- `references/catalog.md` 中 Remotion 相关条目：帧驱动、确定性、`useCurrentFrame()`、`@remotion/three` 出片链路。
- `references/decision-guide.md`：按“需要真实 3D 空间和程序化几何、不需要视频生成模型”选择 Three.js + Remotion，而不是视频模型或 2D 动态图形。

本机复核：

- `remotion-best-practices`：只使用帧驱动、确定性渲染和 Composition 注册原则；没有引入随机动画。
- `2d-character-rig-animation`：仅借鉴“有限关节、清晰轮廓、可辨认身份”的表演原则；Low Poly 人物不是 2D rig。

没有调用任何视频生成模型、图像生成 API、付费 TTS 或需要 API Key 的服务。

## 13. 已知问题与取舍

1. **人物是风格化体块**：脸部只有低多边形眼、鼻、嘴，头发是整块切面，不做发丝和面部精修；本轮以“可辨认、动作成立”为标准。
2. **S04 330 首帧以目标为视觉中心**：主角位于相机侧后方，330 首帧不强行塞入主角；相机绕行后主角进入前景，S05 完成交接。这样保留“世界冻结 → 轮到主角”的叙事，不破坏 330 的 `00:00` 焦点。
3. **S02 目标预告较小**：168–179 仍是街面宽景，`00:05` 预告在画面左侧，不是特写；这是既有 HUD 规格，正式关键帧取 174 保证可见。
4. **420 帧是主角数字淡入起点**：HUD opacity 从 0 开始，420 帧本身看不到完整数字；正式关键帧取 426，避免把淡入首帧误当故障。
5. **城市是程序化重复单元**：楼体有 30 栋和多种屋顶 / 楼层环，但没有独立店招、橱窗美术和手工街道陈设；本轮不做美术精修。
6. **接触影不是实时阴影**：为稳定性和性能使用多边形接触影，没有开启 shadow map；角色脚下阴影是风格化块面，不是物理精确阴影。
7. **330–341 并非全轨静默**：BGM / AMB 已硬切，但既有 SFX-03 保留；342–371 才是四轨静默。该行为来自 `cues.json`，本轮未改。
8. **AAC 底噪**：342–371 源 master 为数字零，AAC 解码后约 −78 dB；不是新增声音。
9. **前五种风格与 T131 未动**：本轮只新增 Low Poly 目录、测试、脚本和产物；旧 Composition、旧报告和 T131 均未修改。

## 14. 提交与复核入口

- 分支：`visual06`
- 远端：`https://github.com/xtjxtj-qwe/AIProject.git`
- 实现提交与最终 HEAD：见本轮交付消息。
- 复核命令：

```bash
cd Countdown-Animation
npm install
npm run typecheck
npm test
npm run docs:check
npm run render:lowpoly
npm run stills:lowpoly
```

- 产物校验：

```bash
sha256sum -c reports/render/visual06-sha256.txt
```
