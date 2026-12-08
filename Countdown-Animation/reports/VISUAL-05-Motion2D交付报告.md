# VISUAL-05｜2D 动态图形（2D Motion Graphics）交付报告

## 0. 结论

本轮在现有 `Countdown-Animation/` 内新增独立 `Countdown15Motion2D` Composition，完成 15 秒 2D 动态图形风格测试版。

- 画面主体为原生 SVG / React 的平面图形、色块人物、网格、文字排版、遮罩和图形转场，没有使用 Three.js 建 3D 场景，也没有把 HUD 面板压平冒充 2D。
- 剧情、角色身份、450 帧时间线、关键切点、对白文案、字幕时点和音频全部复用既有基准；音频文件未重新生成、未重混。
- 前五种既有 Composition（基准版、2.5D、等距 3D、卡通 3D、HUD）全部保留。
- 纯代码动画，无视频生成模型、无生成式图片/视频 API、无新增付费依赖。
- 实现提交：`06417db9832ea2aad39b0edf27ad251bd8d69043`。
- 最终报告提交与 GitHub `main` 的最新 HEAD 见本轮交付消息。

## 1. 本轮边界

| 项目 | 实际执行 |
|---|---|
| 工作目录 | `Countdown-Animation/` |
| T131 | 未读取、未修改、未引用其文件 |
| 其他项目目录 | 未新建项目目录 |
| 视频生成模型 | 未使用 Sora / Veo / Kling / Seedance 或任何同类模型 |
| 生成式图片/视频 API | 未使用 |
| 付费 API / 订阅 / API Key | 未引入 |
| 前四版风格 | 未修改其源码、未重渲染、未覆盖其产物 |
| 本轮目标 | 只做第五种 2D 动态图形测试，不提前做 Low Poly |

## 2. 复用基准

统一读取且未修改：

- `src/data/timeline.json`：450 帧 / 30fps / 1920×1080 / 15.000s。
- `src/data/subtitles.json`：126–158「那是什么？」、390–425「轮到你了。」。
- `src/data/cues.json`：330 起 BGM/AMB 硬切；330–341 仅 SFX-03；342–371 四轨静默；372 起 SFX-04；390 VO-02；435 SFX-05。
- `src/data/hud.json`：`HUD-S02-A/B/C`、`HUD-TARGET`、`HUD-PROTAGONIST`。
- `src/data/character-assets.json`、`src/characters/types.ts`、`src/characters/performance.ts`、`src/data/crowd.ts`。
- `src/data/camera.json`、`src/lib/countdown.ts`、`src/lib/freeze.ts`、`src/lib/math.ts`。
- `src/audio/AudioLayer.tsx` 与 `public/audio/countdown-15s-master.wav`。

没有复制或改写共享数据来迁就 2D 版。

## 3. 视觉结构与五段叙事

画幅固定 1920×1080，`Countdown15Motion2D` 使用 `AbsoluteFill + SVG viewBox`。五段与统一时间线一致：

| 段落 | 帧范围 | 2D 版做法 |
|---|---|---|
| S01 城市日常 | 0–89 | 高位平面城市：楼体、窗格网格、道路透视线、车流、斑马线、群演；摄影机从高位缓慢下降 |
| S02 数字显现 | 90–179 | 街面横向 track；`00:47 / 01:12 / 00:23` 三个异常标签依次压入；168 帧目标预览 `00:05`；主角到目标的虚线视线 |
| S03 最后五秒 | 180–329 | 左右色块舞台；目标女性居中偏左，主角从右侧进入；目标倒计时 `00:05→00:01`；摄影机持续推近再拉远 |
| S04 世界静止 | 330–389 | 目标 `00:00 / EXPIRED`；非主角采样冻结在 329；`WORLD PAUSED / 00:00`；摄影机继续向右后方重构 |
| S05 轮到你了 | 390–449 | 焦点转向主角；主角抬头、视线与 `00:09` 新数字；目标移出画面左缘，形成结尾悬念 |

硬切点仍为 90 / 180 / 330 / 390。90 与 180 使用叠加的图形切线（斜线 + `CUT / 02` / `CUT / 03`）作为版式节奏，但底层镜头仍由 `motion2DShotAt()` 硬切，不用图形线替代剪辑点。330 与 390 两侧则保持相机关键帧连续，用重构图而不是剪切完成“冻结后转向”。

## 4. 2D 视觉语言

- **调色板**：纸白、深墨、海军蓝、珊瑚红、芥末黄、鼠尾草绿。颜色只承担版式层级和人物识别，不做写实材质。
- **平面城市**：城市由矩形楼体、窗格网格、道路透视线、车流和斑马线构成；S01 用高位构图，S02 用街面横移，S03–S05 用左右色块舞台。
- **版式**：超大倒计时数字、段落标题、帧号、时间码、底部进度线、纸纹和网格线；所有排版都在安全区内，不覆盖关键数字。
- **图形运动**：数字用 `clipPath` 从下往上揭示；段落标题按拍点滑入；90/180 用斜线切点；世界暂停用运动线固定和 `WORLD PAUSED` 标记。
- **遮罩**：目标/主角数字标签各有一个 SVG `clipPath`，标签从左下/下方揭示；330 后目标标签平滑收小。
- **角色**：SVG 色块木偶，头/肩/髋/腿有限枢轴；不是两个圆形头像代替所有人，群演有不同外套、帽型、兜帽和色相。

## 5. 角色身份与表演

### 主角

- 短发、深海军蓝长大衣、浅色翻领、胸前纽扣。
- 站在目标右侧；S02 从右缘进入，S03 在 318 帧后随摄影机拉远进入双人构图。
- 眨眼、瞳孔横移、头部 pitch、呼吸/步态都来自既有 `sampleCharacterMotion()`，没有新增动作表。

### 目标女性

- 肩长发、锈红长外套、深色腰带、前襟开衩；与主角在发型、外套长度、色相和腰带四个维度上区分。
- S02 在街面右侧，S03 起成为画面中心；倒计时标签通过引导线锚定她的头顶。
- 330 后目标与群演的姿态逐值冻结在 329；主角继续真实帧表演。

### 群演

- 7 名 S02 街面人物 + 7 名 S03–S05 舞台人物；不同色块外套、帽子/兜帽、身高和朝向。
- 群演只消费既有 `CharacterAsset + CharacterMotion`，没有自造身份或动作。

## 6. 倒计时归属与冻结

| 时点 | 目标 | 主角 |
|---|---|---|
| 168–179 | `00:05`（S02 预览） | 不显示 |
| 180 | `00:05` | 不显示 |
| 210 / 240 / 270 / 300 | `00:04 / 00:03 / 00:02 / 00:01` | 不显示 |
| 329 | `00:01` | 不显示 |
| 330 | `00:00 / EXPIRED` | 不显示 |
| 420–449 | 已移出焦点 | `00:09` |

冻结实现：

- `motionWorldFrame(frame)` 在 `frame >= 330` 时返回 `329`。
- 目标与群演 `Motion2DCharacter` 使用该帧；主角显式使用真实 `frame`；摄影机使用真实 `frame`。
- S04 的 `WORLD PAUSED / 00:00` 从精确 330 帧开始显示，到 389 结束。
- `profile` 测试验证目标 330 与 449 的姿态 `deepEqual`，主角 420 的 `headPitch < -0.1`，相机 330→366 继续移动。

## 7. 音频复用与真实测量

音频没有修改、没有重生成、没有重混。只通过 `AudioLayer mix="master"` 播放：

`public/audio/countdown-15s-master.wav`

SHA256：

`b637edb911fa6ca2b140619f2c5c67efebf4fbb16b6d86c782361843df89023e`

本次实测（`ffmpeg volumedetect`）：

| 窗口 | 源文件 / stem | mean | max | 说明 |
|---|---|---:|---:|---|
| 300–329 | master | −12.1 dB | −1.8 dB | 归零前仍有完整 BGM/AMB/SFX |
| 330–341 | BGM stem | −91.0 dB | −91.0 dB | BGM 硬切，数字零 |
| 330–341 | AMBIENCE stem | −91.0 dB | −91.0 dB | 城市环境音硬切，数字零 |
| 330–341 | VO stem | −91.0 dB | −91.0 dB | 无人声 |
| 330–341 | SFX stem | −22.5 dB | −6.5 dB | 仅 SFX-03 归零冲击音，属既有 cue |
| 330–341 | master | −11.6 dB | −1.4 dB | 只剩 SFX-03；符合 `postZero: silent-except-sfx` |
| 342–371 | master | −91.0 dB | −91.0 dB | 四轨数字零；强制静默窗口成立 |
| 342–371 | 成片 AAC 解码 | −91.0 dB | −78.3 dB | AAC 编码底噪，源 master 为数字零 |
| 390–425 | master / 成片 | −20.0 dB | −3.8 dB | VO-02「轮到你了。」 |

结论：

- **BGM 与城市环境音在 330 起切断成立**。
- **330–341 仍保留 SFX-03**，这是 `cues.json` 既有的归零冲击音，不属于 BGM/环境音，也没有改动。
- **342–371 四轨静默成立**；成片 AAC 的 −78 dB 残差是编码底噪，不是源音频内容。

## 8. 工程文件

新增 `src/styles/motion2d/`：

| 文件 | 职责 |
|---|---|
| `theme.ts` | 颜色 / 字体 / 版式 token |
| `camera.ts` | 二维虚拟摄影机、五段镜头、投影、视差、相机距离 |
| `layout.ts` | 角色舞台布局、S02 数字、倒计时文本、`motionWorldFrame` |
| `Motion2DCharacter.tsx` | SVG 二维木偶、分层、枢轴、身份色 |
| `Motion2DCity.tsx` | S01 城市、S02 街面、S03–S05 舞台 |
| `Motion2DCountdowns.tsx` | 异常数字、目标/主角标签、遮罩揭示 |
| `Motion2DSubtitles.tsx` | 只读既有字幕 |
| `Motion2DChrome.tsx` | 段落标题、帧号、时码、进度线 |
| `Motion2DCuts.tsx` | 90 / 180 图形切点 |
| `CountdownMotion2D.tsx` | 主 Composition、SVG 图层和 `AudioLayer` |

修改：

- `src/Root.tsx`：注册 `Countdown15Motion2D`，保留全部旧 Composition。
- `package.json`：`test` 加入 `tests/motion2d.test.mjs`；新增 `render:motion2d`。
- `README.md`：补充 VISUAL-05 说明、目录、渲染命令与已知取舍。

新增测试：

- `tests/motion2d.test.mjs`：9 项，覆盖注册、五段切点、相机连续/硬切、投影与视差、S02 目标身份、倒计时、冻结、字幕、纯代码/无模型、音频哈希与 package 脚本。

## 9. 测试结果（真实执行）

### TypeScript

```text
> tsc --noEmit
（通过，无输出）
```

### 自动化测试

```text
> npm test
# tests 115
# pass 115
# fail 0
```

其中：

- 原 106 项基线测试全部通过。
- 新增 9 项 `motion2d.test.mjs` 全部通过。

关键断言：

- `Countdown15Motion2D` 注册为 450 帧 / 30fps / 1920×1080，旧版本全部保留。
- 五段切点严格为 90 / 180 / 330 / 390；90 / 180 为硬切，330 / 390 两侧相机逐值连续。
- `targetCountdownText(329) = 00:01`、`targetCountdownText(330) = 00:00`。
- `protagonistCountdownText(419) = null`、`protagonistCountdownText(420) = 00:09`。
- `motionWorldFrame(330) = 329`、`motionWorldFrame(449) = 329`；目标 330 与 449 姿态完全一致。
- `projectMotion2DPoint` 与 `cameraTransform` 同几何；不同 depth 产生视差。
- 2D 源码无外部图片/视频/模型、无 `Math.random(`、无 Three.js 运行库。
- 字幕只读 `subtitles.json`，无新增台词。
- 音频 master SHA256 与基准一致。

### 文档一致性

```text
> npm run docs:check
docs check passed (5 csv, 5 md blocks)
```

## 10. 渲染与输出

命令：

```bash
npm run render:motion2d
```

实际执行内容：

```text
remotion render src/index.ts Countdown15Motion2D \
  reports/render/countdown-15s-motion2d-silent.mp4 \
  --overwrite --concurrency=1 --muted

ffmpeg -y \
  -i reports/render/countdown-15s-motion2d-silent.mp4 \
  -i public/audio/countdown-15s-master.wav \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 256k -shortest \
  reports/render/countdown-15s-motion2d.mp4
```

`ffprobe` 结果：

| 参数 | 实际值 |
|---|---|
| 容器 | MP4 |
| 视频 | H.264 High, 1920×1080, 30/1 fps |
| 音频 | AAC LC, 48 kHz, stereo, 256 kb/s |
| 时长 | 15.000000 s |
| 帧数 | 450 |
| 文件大小 | 10,792,618 bytes |
| MP4 SHA256 | `E82F559F56D36E4B06D2B2F7B959EB7C240F413A214A454D3CA846EE8F582802` |

成片：

- `reports/render/countdown-15s-motion2d.mp4`
- `reports/render/countdown-15s-motion2d-silent.mp4`（无声中间文件，供复核）

从成片解码抽帧核验：

- 168 帧：目标预览 `00:05` 可见，主角与目标同框。
- 330 帧：目标 `00:00 / EXPIRED`、`WORLD PAUSED` 可见。
- 420 帧：主角 `00:09` 与「轮到你了。」字幕可见。

## 11. 关键帧与联系表

12 张关键帧，全部 1920×1080：

| 文件 | 帧 | 用途 |
|---|---:|---|
| `reports/stills/visual05-020-city.png` | 20 | S01 城市建立 |
| `reports/stills/visual05-100-anomaly.png` | 100 | S02 异常数字进入 |
| `reports/stills/visual05-126-subtitle.png` | 126 | 「那是什么？」字幕起点 |
| `reports/stills/visual05-168-subject-preview.png` | 168 | 目标预览 `00:05` |
| `reports/stills/visual05-180-count-05.png` | 180 | S03 目标 `00:05` |
| `reports/stills/visual05-300-count-01.png` | 300 | 目标 `00:01` |
| `reports/stills/visual05-329-count-01-before.png` | 329 | 归零前最后一帧，仍 `00:01` |
| `reports/stills/visual05-330-expired.png` | 330 | `00:00` 与冻结 |
| `reports/stills/visual05-366-paused.png` | 366 | 世界暂停中段 |
| `reports/stills/visual05-390-turn.png` | 390 | S05 转向主角 |
| `reports/stills/visual05-420-your-turn.png` | 420 | 主角 `00:09` |
| `reports/stills/visual05-449-ending.png` | 449 | 末帧悬念 |

联系表：

- `reports/render/visual05-motion2d-contact-sheet.png`（1920×810，4×3 十二格）

## 12. 技能采用

从仓库 `Tool/ai-animation-skills-library/` 阅读：

- `SKILL.md`
- `references/decision-guide.md`
- `references/catalog.md`

采用的方法：

- **MG Styles 15**：扁平矢量、几何构成、包豪斯式版式、超大字体、人物作为色块剪影。
- **Motion Design Skill**：用镜头关键帧、分段节奏、缓动和图形切点组织运动，不使用随机动画。
- **Remotion Skills / best practices**：`useCurrentFrame()`、`interpolate()`、`Easing`、SVG 原生渲染、确定性帧。
- **2D Character Rig**：SVG 层级、枢轴、遮挡、有限关节、确定性帧。

本机 Skill：

- `2d-character-rig-animation`
- `remotion-best-practices`
- `remotion-markup`

没有调用任何视频生成模型、图像生成 API、付费 TTS 或需要 API Key 的服务。

## 13. 已知问题与取舍

1. **S01 不是严格鸟瞰**：是高位平面构图 + 摄影机下降，重点在平面空间和道路透视，不追求真实航拍。
2. **S02 前段主角从右缘进入**：约 100–130 帧只露半身，是横向 track 的进入过程；168 帧后完整同框。
3. **角色共用简化脸模板**：身份主要靠发型、外套、腰带和色彩区分；本轮不做五官级美术精修。
4. **数字标签的引导线会经过头顶**：这是“数字属于该人物”的图形锚点，不是 UI 遮挡；标签本体不覆盖数字和眼睛。
5. **330–341 并非全轨静默**：BGM/AMB 已硬切，但既有 SFX-03 保留；342–371 才是四轨静默。该行为来自 `cues.json`，本轮未改。
6. **成片 AAC 底噪**：342–371 源 master 为数字零，AAC 解码后约 −78 dB；不是新增声音。
7. **联系表尺寸**：1920×810，4×3 十二格；单帧仍保留 1920×1080 原图。
8. **未做美术精修**：字体、插画、角色细节、转场装饰都保持在风格测试级，符合本轮“不精修”的任务边界。

## 14. 提交与复核入口

- 实现提交：`06417db9832ea2aad39b0edf27ad251bd8d69043`
- 分支：`visual05`
- 远端：`https://github.com/xtjxtj-qwe/AIProject.git`
- 最终 `main` HEAD：见本轮交付消息。
- 复核命令：

```bash
cd Countdown-Animation
npm install
npm run typecheck
npm test
npm run docs:check
npm run render:motion2d
```

本轮完成后停止，不自动开始 Low Poly，也不美化前四版。
