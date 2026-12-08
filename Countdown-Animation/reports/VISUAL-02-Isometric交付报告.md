# VISUAL-02：等距 3D（Isometric）风格测试交付报告

> 任务书：`Countdown-Animation/tasks/COUNTDOWN-VISUAL-02_Isometric等距3D风格测试.md`
> 基线：`e39ad77`（VISUAL-02 任务书提交；此前 ASSET-01 完成于 `c24e2ec`，VISUAL-01 完成于 `dadfe7a`）
> 仓库：`xtjxtj-qwe/AIProject`，分支 `main`
> 本轮代码提交：`d37fbe7d003d92db84f7ee0a6ef0139d64ac46bf`（代码/产物），本报告所在的回填提交为其子提交
> 状态：**风格测试完成，暂停等待审核**；没有开始第三种风格，没有回头改 2.5D，没有动 T131。

## 1. 结论

- 已新增独立合成 `Countdown15Isometric`：450 帧 / 30fps / 1920×1080 / 15.000 秒，与基准版、2.5D 版并存，三个 Composition 都在 `Root.tsx` 里。
- 用的是**真等距**，不是"透视相机拉远"：`@remotion/three` 的 `ThreeCanvas orthographic` 建 `THREE.OrthographicCamera`，方位角 45°、俯角 `atan(1/√2)≈35.264°`，机位方向在 450 帧内**逐帧恒定**（测试逐值断言），画面里没有任何透视灭点，平行线永远平行。
- "运镜"只由两个量完成：屏幕中心对应的世界焦点 `focus`（平移）和正交缩放 `zoom`（像素/米，可视世界高度 = `1080 / zoom`）。五段镜头意图与 90/180/330/390 边界全部保留，330 与 390 两侧逐值一致。
- 城市是新建的独立等距街区：35 栋建筑、26 件道具、10 根护柱、5 辆行驶车 + 3 辆停放车、8 名补充行人、8 段人行道，以及斑马线 / 车道线 / 井盖 / 路缘石。全部为 Three.js 原生几何体 + `CanvasTexture` 程序化材质。
- 角色仍只消费同一份 `CharacterAsset + CharacterMotion`：主角读真实 `frame`，群演读 `worldFrame`，330 之后环境冻结、主角继续表演，与基准版共用 `src/lib/performance.ts` 的动作表。
- 声音没有重新生成、修改或重混：`public/audio/*`、`src/audio/*`、`cues.json`、`audio-manifest.json` 一个字节都没动；`countdown-15s-master.wav` 的 SHA256 与 VISUAL-01 清单完全一致，渲染时只用 FFmpeg 把它原样封装进 MP4。
- 纯代码：没有图片、没有模型文件、没有预渲染视频、没有调用任何视频生成模型或付费 API。
- 已输出完整 15 秒 MP4、8 张关键帧、关键帧联系表、音频 SHA256 清单、自动化测试与本报告。

## 2. 等距是怎么做到的

### 2.1 投影

| 量 | 值 | 含义 |
|---|---|---|
| 方位角 | 45° | 水平面内从 +X 转向 +Z |
| 俯角 | `atan(1/√2)` ≈ 35.264° | 三条世界轴在屏幕上等长（真等距的必要条件） |
| `ISO_VIEW_OFFSET` | `(0.5774, 0.5774, 0.5774)` = 每分量 `1/√3` | 从焦点指向摄影机的单位向量 |
| `ISO_CAMERA_DISTANCE` | 320 m | 正交投影下不影响缩放，只保证近/远裁剪面覆盖整块沙盘 |
| `ISO_NEAR` / `ISO_FAR` | 1 / 720 | 近远裁剪面 |
| `zoom` | 24 → 465 px/m | 可视世界高度 = `1080 / zoom`，即 45m → 2.32m |

`IsoCameraRig.tsx` 每帧做三件事：`position = focus + ISO_VIEW_OFFSET × 320`、`lookAt(focus)`、显式写死 `left/right/top/bottom` 与 `camera.zoom`。方向不变这件事是**结构保证**，不是调参结果——`focus` 只在屏幕平面内平移，`position` 与 `focus` 的差永远是同一个向量。

`projectIso()` 是同一套正交投影的手写实现（`ISO_RIGHT` / `ISO_UP` 基向量 + zoom + 画面中心偏移），用来把 `hud.json` 的锚点钉在人物头顶，保证 SVG 数字和 3D 人物在任何 zoom 下都严丝合缝。测试用"zoom 翻倍 → 偏移翻倍"验证这一点。

### 2.2 五段机位

| 镜头 | 帧区间 | focus 走向 | zoom | 意图 |
|---|---|---|---|---|
| S01 | 0–90 | `(0,1.2,-8)` → `(0.6,0.95,2)` | 24 → 41 | 建立：整块街区 + 十字路口，人物很小 |
| S02 | 90–180 | `(-8,1,2.5)` → `(4.2,1,1.6)` | 66 → 78 | 硬切横移：依次掠过三块头顶数字 |
| S03 | 180–330 | `(-1.2,1.25,0.6)` → `(-1.76,1.24,0)` | 145 → 265 | 锁定目标女性，00:05 → 00:00 单向推近 |
| S04 | 330–390 | `(-1.76,1.24,0)` → `(0.85,1.2,4.3)` | 265 → 258 | 冻结点平移：绕过冻结人群走向主角 |
| S05 | 390–450 | `(0.85,1.2,4.3)` → `(0.85,1.5,4.45)` | 258 → 465 | 正交推近主角，00:09 成为视觉重心 |

S03 从 145 推到 265、S05 从 258 推到 465，全程单向不回拉（测试逐帧断言 `zoom(n) >= zoom(n-1)`）。330 之后 focus 仍在移动（330→350 位移 > 0.5m，330→389 位移 > 3m），所以"环境冻结但摄影机还活着"在等距版本里同样成立。

## 3. 场景与角色

### 3.1 数量

| 层 | 内容 | 数量 |
|---|---|---|
| 地面 | 300×300 底板（board 贴图 30×30 重复）、车行道、交叉路、8 段人行道 Slab、路缘石、斑马线、车道虚线、5 个井盖 | — |
| 建筑 | 左侧 16 栋（22–40m）、右侧 13 栋（近街 6.2–8.8m，后排 19–26m）、街尾封口 6 栋 | 35 |
| 道具 | 长椅 / 花坛 / 邮筒 / 垃圾桶 / 报刊亭 / 消火栓 + 10 根护柱 | 26 + 10 |
| 车辆 | 5 辆行驶（4 辆沿 z、1 辆沿 x 循环）+ 3 辆停放 | 8 |
| 人物 | `CROWD` 10 名（含 target）+ `ISO_EXTRAS` 8 名 + 主角 | 19 |
| 环境 | 落叶 16 片、尘埃 48 点、飞鸟 4 只 | — |

### 3.2 等距特有的硬约束：视线走廊

视线方向是 `(+1,+1,+1)/√3`，**水平前进 1m 就上升 1m**。所以任何比人物更靠近摄影机（+X/+Z 一侧）、且落在"对角线走廊"里的体块，只要高过该处视线高度，人就会被整个吃掉。

这条约束直接决定了布局：近侧（+X）临街楼必须压到 2 层（6.2–8.8m），远侧（-X）才允许做 22–40m 的高楼当城市背景。`tests/isometric.test.mjs` 对主角、目标女性与三名群演逐个建筑做走廊断言（`block.height < 0.05 + max(sStart, 0)`），这是本轮最容易踩、也最值得写成测试的一条。

本轮为通过这条约束改了两处数据：

- `F-03`（街尾封口楼）从 `x:-4` 移到 `x:-15`——原来的位置压进了 `x∈[-7,7]` 的中央车行道，既挡车流又挡视线。
- `R-11 / R-12 / R-13` 从 `x:20` 退到 `x:21`——近街边从 15.5m 退到 16.5m，不再压在人行道（`rightWalkOuter = 16.5`）上。

### 3.3 角色

`IsoFigure.tsx` 是低面数色块角色：球体头 + 盒体躯干 + 六棱锥台大衣下摆 + 圆柱四肢，全部 `flatShading`；眼睛是两个贴在球面 +Z 侧的小盒体，眨眼仍读 `motion.blink`（330–333 为 0，334 起才有值）。

- 主角：深蓝灰外套（`#4a5663`），与灰调群演区分。
- 目标女性：暖陶土外套（`#a8654c`），在 S03 里是唯一的暖色块。
- 群演：`warm / cool / dark / light` 四色板随机分配（固定种子）。

配件（背包 / 单肩包 / 围巾 / 领带）内部用的是"从脚底算起"的绝对高度，因此必须包在 `<group position={[0, -hip, 0]}>` 里抵消 hip 偏移——这是本轮修掉的一个实际 bug（否则背包会漂到头顶）。

### 3.4 材质

`textures.ts` 里所有贴图都是 `CanvasTexture` 现场画的：楼体立面（128×128 共享小图 + `clone()` 设 repeat）、沥青、水泥砖、底板、阴影、暖光、颗粒。随机量统一走 `mulberry32` 固定种子，同一帧永远渲染同一张图，渲染可确定性复现。

## 4. 固定叙事与声音

### 4.1 时间线

`src/data/timeline.json`、`camera.json`、`hud.json`、`cues.json`、`subtitles.json`、`character-assets.json`、`crowd.ts` **全部未修改**。等距层只读它们。

- 330 仍归零冻结：`worldFrame(frame) = min(frame, 330)`；群演 / 车辆 / 落叶 / 尘埃 / 飞鸟全部读 `worldFrame`，摄影机与主角读真实 `frame`。
- frame 329 仍是 `00:01`，frame 330 才是 `00:00`（测试断言 `formatCountdown(countdownSeconds(329)) === '00:01'`）。
- HUD 锚点仍来自 `hud.json`：`HUD-TARGET` 180→389、`HUD-PROTAGONIST` 420→，跳变时点（180/210/240/270/300/330）一个没动。

### 4.2 声音

- `CountdownIsometric.tsx` 只有一句 `<AudioLayer mix={audioMix} />`，`audioMix = 'master'`，与 2.5D 完全同一条路径。
- `public/audio/countdown-15s-master.wav` 的 SHA256 = `b637edb9…023e`，与 VISUAL-01 的 `visual01-audio-sha256.txt` 逐字节一致（见 `reports/audio/visual02-audio-sha256.txt`）。
- 渲染走"先无声画面、再用 FFmpeg 原样封装"的路径：`-c:v copy -c:a aac -b:a 256k`，只做容器/编码转换，没有增益、没有 EQ、没有重混。
- 成片分段实测（`ffmpeg volumedetect`）：

| 时间段 | 对应帧 | mean | max | 结论 |
|---|---|---|---|---|
| 9.90–11.40s | 297–342 | −11.9 dB | −1.3 dB | 滴答与 BGM 正常 |
| 11.40–12.36s | 342–371 | **−91.0 dB** | −78.3 dB | 四轨静默窗口保住了 |
| 12.37–14.97s | 371–449 | −22.7 dB | −3.8 dB | S05 声音回来 |

## 5. 渲染与输出

### 5.1 渲染

```bash
npx remotion render src/index.ts Countdown15Isometric \
  reports/render/countdown-15s-isometric-silent.mp4 \
  --props=scripts/props-final.json --overwrite --concurrency=1 --muted
# 实测 2m22s，450 帧，20.9 MB

ffmpeg -y -i reports/render/countdown-15s-isometric-silent.mp4 \
  -i public/audio/countdown-15s-master.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest \
  reports/render/countdown-15s-isometric.mp4
```

### 5.2 成片参数（ffprobe 实测）

| 项 | 值 |
|---|---|
| 路径 | `reports/render/countdown-15s-isometric.mp4` |
| 大小 | 21,295,012 B（20.3 MiB） |
| 视频 | h264 / 1920×1080 / 30 fps / 450 帧 / 15.000 s |
| 音频 | aac / 48000 Hz / 2 ch / 15.000 s |
| 总码率 | 11.36 Mbps |

### 5.3 关键帧与联系表

- 联系表：`reports/render/visual02-isometric-contact-sheet.png`（1920×540，4×2 八格，与 VISUAL-01 联系表同规格）
- 单帧：`reports/stills/visual02-f020 / f050 / f120 / f240 / f329 / f330 / f400 / f449 .png`（全部 1920×1080，从**成片**里抽的，不是另渲染的静帧）

八格覆盖：S01 建立（f020/f050）、S02 三块数字（f120）、S03 倒计时（f240）、冻结前最后一帧（f329 `00:01`）、归零首帧（f330 `00:00`）、S05 主角与字幕（f400）、末帧（f449 `00:09`）。

## 6. 真实测试

### 6.1 类型检查

```bash
npx tsc --noEmit   # 0 error
```

### 6.2 自动化测试

```bash
npm test           # 89 tests / 89 pass / 0 fail（13 个测试文件，含本轮新增的 isometric.test.mjs）
```

本轮新增 `tests/isometric.test.mjs`（10 项）：

1. `Countdown15Isometric` 已注册为 450/30/1920×1080，且 `Countdown15` / `Countdown25D` 仍在；合成入口出现 `orthographic`。
2. `ISO_VIEW_OFFSET` 三个分量都等于 `1/√3`、`ISO_UP` 等于 `√(2/3)`；450 帧内视线方向逐值不变（无透视灭点）。
3. 五段区间恰为 0–90 / 90–180 / 180–330 / 330–390 / 390–450；330 与 390 两侧 key 的 focus/zoom 完全相等，采样值连续。
4. 330 之后 focus 仍在平移（>0.5m / >3m）；S03 与 S05 逐帧 `zoom` 不回拉；S05 末帧 zoom > 390 帧 zoom × 1.5。
5. 街区数量（≥30 建筑 / ≥20 道具 / ≥4 行驶车 / ≥3 停放车 / ≥6 补充行人 / 8 段人行道）；人行道比路面高、人物落点跟着抬起；建筑不侵入街道，街尾封口楼不压车行道。
6. **等距视线走廊**：主角、目标女性、c01/c02/c03 逐个建筑断言"建筑高 < 视线在该处的高度"。
7. HUD 锚点 from/to 与 180/210/240/270/300/330 跳变不变；`projectIso` 随 zoom 线性。
8. 330 后目标女性姿态逐值冻结；主角 332 无动作、336 眨眼、411 未抬头、420 抬头、430 达到 −0.32；`IsoCrowd.tsx` 源码断言（群演 `worldFrame`、主角 raw `frame`）。
9. 纯代码：等距目录 ≥10 个 tsx/ts 文件，无外链、无外部素材引用、无未设种子随机数、无生成模型关键字；`textures.ts` 必须用 `CanvasTexture` 与 `mulberry32`。
10. 声音原样复用：`AudioLayer` / `audioMix = 'master'`、不出现 generate/tts/mixdown/encode；`audio-manifest.json` 里每条文件都存在且 >1KB。

### 6.3 写测试时修掉的问题（如实记录）

- 测试自己写错了 3 处：`Math.SQRT1_3`（JS 没有这个常量，比较对象是 `undefined` → NaN）、走廊公式没排除 `t < 0`（把"在人物身后"的楼也算成遮挡）、`headPitch` 符号方向写反（`partValue(+1)` 映射到关节是 −0.32）。
- 数据确实错了 2 处（§3.2 的 `F-03` 与 `R-11/R-12/R-13`），已修。
- 渲染曾被我主动中止一次：为改 `BUILDINGS_FAR` 而 `TaskStop` 了跑了 41 秒的后台渲染任务。**本报告里的 MP4 是修改后重新完整渲染的**（2m22s，450 帧），不是被中止那次。

## 7. 验收对照

| 任务书要求 | 结果 |
|---|---|
| 独立实现等距 3D，正交摄影机或严格等距投影 | ✅ `ThreeCanvas orthographic` + 三分量 1/√3 + 45°/35.264°，测试逐帧验证方向恒定 |
| 复用原有 15 秒剧情、角色、动作、帧级时间线 | ✅ `src/data/*` 与 `src/lib/performance.ts` 未改；角色只消费 `CharacterAsset + CharacterMotion` |
| 音频原样复用，不重新制作声音 | ✅ master SHA256 与 VISUAL-01 一致；FFmpeg 只封装；342–371 静默 −91 dB |
| 保留基准版与 2.5D 版，新增独立 Composition | ✅ `Root.tsx` 里 `Countdown15` / `Countdown25D` / `Countdown15Isometric` 并存，测试断言 |
| 15 秒完整 MP4 | ✅ 15.000s / 450 帧 / h264 + aac |
| 关键帧联系表（≥6 张） | ✅ 8 张，`visual02-isometric-contact-sheet.png` |
| 交付报告与测试结果 | ✅ 本文件 + §6 |
| 产物只在 `Countdown-Animation/` 内 | ✅ 全部落在 `src/styles/isometric/`、`tests/`、`reports/` |
| 纯代码，禁止视频生成模型 | ✅ 无图片/模型/视频文件，无生成服务调用，测试断言 |
| 不精修美术、不动 2.5D | ✅ `src/styles/twoPointFiveD/` 本轮零改动 |
| 完成后停止等待审核 | ✅ 未开始第三种风格，未动 T131 |

## 8. 已知问题

1. **S05 看不到主角正脸**（最重要的一条）。等距的方位角锁死在 45°，而 `PROTAGONIST.yaw = -2.72`（约 −156°）是 `src/data/crowd.ts` 里的共享数据，本轮按规则没有改。结果：主角背对 +X/+Z，也就是背对等距摄影机，末帧只能给到 3/4 背影 + 头顶 `00:09`。2.5D 的 S05 是正面推近，等距版丢了"看到数字的脸"这一层。两条可行的下一步（都需要审核决定，本轮没有擅自做）：
   - 在等距层给主角加一个约 150° 的朝向偏移（只改风格层，不改共享数据）——但这是一次没有动作表支撑的"转身"，属于表演改动。
   - 在 390 处切到对面象限的等距机位（`offset = (-1,1,1)/√3`，仍是严格等距）——代价是画面里整条街的对角线方向会翻过来，是一次硬切。
2. **角色是低面数色块**，脸只有两个黑盒眼睛，没有眉/鼻/嘴；`zoom` 拉到 465（2.32m 可视高度）时头部只有约 90px，表情不可能成立。这是风格选择，也是本轮"不精修美术"的直接结果。
3. **没有天空**。等距沙盘构图里背景是底板延伸 + 雾（`fogNear 330 / fogFar 480`），不是天空穹顶。画面四角是暗灰底板，不是渐变天空。若要做"沙盘浮空 + 天空背景"，需要另加底板侧面厚度与环境渐变，本轮未做。
4. **S03 背景仍偏空**。推到 `zoom 265` 时可视世界高度只有 4.07m，中景只剩 8 名补充行人，画面两侧容易空。
5. **立面窗格近景会看出重复**。为了控制无头渲染负担，楼体立面用 128×128 共享小图 `clone()` + repeat，近景能看出同一块窗格图案在重复。
6. **阴影只给中景建筑**。`shadow: true` 只开在 L-01…L-04 与 R-01…R-04，远处建筑不投影，远景缺少落地感。
7. **车流不转弯**。5 辆行驶车沿 z 或 x 单轴循环，交叉路口没有右转/待转，等距俯视下路口略显机械。
8. **正交相机对雾很敏感**。相机在焦点后固定 320m，`fogNear/fogFar` 一旦按"透视距离"设（最初是 120/340）整屏会糊成灰雾；最终值 330/480 是必须记住的坑，已写在 `theme.ts` 注释里。
9. **渲染耗时**。SwiftShader + `--concurrency=1`，450 帧约 2m22s（单帧约 0.31s）；有 GPU 可改 `remotion.config.ts` 的 angle 后端。
10. **主角没有走路循环**。`sampleCharacterMotion` 对 `protagonist` 的四肢返回值恒为 0（这是基准版就有的约定），所以等距版里主角全程是"站着"，不是"走到路口停下"。这一条与 2.5D 相同，不是本轮引入的。

## 9. 文件清单

### 9.1 新增

| 文件 | 作用 |
|---|---|
| `src/styles/isometric/CountdownIsometric.tsx` | 合成入口：`ThreeCanvas orthographic` + 各层 + `AudioLayer` |
| `src/styles/isometric/isoCamera.ts` | 等距机位唯一入口：方向常量、五段 key、`sampleIsoCamera`、`projectIso` |
| `src/styles/isometric/IsoCameraRig.tsx` | 每帧写 position/lookAt/视锥/zoom |
| `src/styles/isometric/data.ts` | 街区布局：建筑 / 道具 / 护柱 / 车 / 补充行人 / 人行道 / 落地高度 |
| `src/styles/isometric/textures.ts` | 全部 `CanvasTexture` 程序化材质 + `mulberry32` |
| `src/styles/isometric/IsoCity.tsx` | 底板、道路、人行道、斑马线、建筑、路灯、树、道具 |
| `src/styles/isometric/IsoFigure.tsx` | 低面数色块角色（含头发/配件/眼睛） |
| `src/styles/isometric/IsoCrowd.tsx` | 群演（`worldFrame`）+ 主角（raw `frame`） |
| `src/styles/isometric/IsoTraffic.tsx` | 5 辆行驶车 + 3 辆停放车 |
| `src/styles/isometric/IsoAmbient.tsx` | 落叶 / 尘埃 / 飞鸟 |
| `src/styles/isometric/IsoLighting.tsx` | ACES、主光（+X/+Z 侧）、半球光、轮廓光 |
| `src/styles/isometric/IsoHud.tsx` | `projectIso` 锚定的等距厚板数字 + 引线 + 地面菱形 |
| `src/styles/isometric/IsoAtmosphere.tsx` | 暗角、上下渐隐、固定种子颗粒 |
| `src/styles/isometric/theme.ts` | 等距美术 token（含雾参数） |
| `tests/isometric.test.mjs` | 10 项自动化断言 |
| `reports/render/countdown-15s-isometric.mp4` | 成片（含音频） |
| `reports/render/visual02-isometric-contact-sheet.png` | 关键帧联系表 |
| `reports/stills/visual02-f020/f050/f120/f240/f329/f330/f400/f449.png` | 8 张关键帧 |
| `reports/audio/visual02-audio-sha256.txt` | 音频复用证据 |
| `reports/VISUAL-02-Isometric交付报告.md` | 本报告 |

`reports/render/countdown-15s-isometric-silent.mp4`（20.9MB 无声中间产物）不入库，与上一轮的 `-silent` 处理一致。

### 9.2 修改

| 文件 | 改动 |
|---|---|
| `src/Root.tsx` | 新增 `<Composition id="Countdown15Isometric" …>` |
| `package.json` | `test` 脚本追加 `tests/isometric.test.mjs`；新增 `render:iso` |
| `README.md` | 新增"等距 3D（VISUAL-02）"章节、更新阶段说明与已实现清单 |

### 9.3 未修改（有意）

`src/data/*`（含 `crowd.ts`）、`src/lib/*`、`src/characters/*`、`src/audio/*`、`public/audio/*`、`src/world/*`、`src/overlay/*`、`src/styles/twoPointFiveD/*`、`docs/*`、`scripts/*`、`assets/*`、`T131` 相关一切。

## 10. 复现命令

```bash
cd Countdown-Animation

# 类型与规则
npx tsc --noEmit
npm test

# 静帧（任意帧）
npx remotion still src/index.ts Countdown15Isometric reports/stills/visual02-f330.png \
  --frame=330 --props=scripts/props-final.json --overwrite

# 无声画面
npm run render:iso

# 用现有母带封装（不重混）
ffmpeg -y -i reports/render/countdown-15s-isometric-silent.mp4 \
  -i public/audio/countdown-15s-master.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest \
  reports/render/countdown-15s-isometric.mp4
```

## 11. 提交与暂停

- 基线：`e39ad77`（VISUAL-02 任务书提交）
- 本轮代码与产物提交：`d37fbe7d003d92db84f7ee0a6ef0139d64ac46bf`
  - GitHub：`https://github.com/xtjxtj-qwe/AIProject/commit/d37fbe7d003d92db84f7ee0a6ef0139d64ac46bf`
- 报告 SHA 回填提交：本文件所在的提交（其父提交即上面的代码提交）

本轮完成后暂停，等待审核；不自行开始第三种风格（3D 卡通 / 科幻 HUD / 2D 动态图形 / Low Poly），不回改 2.5D，不修改 T131。
