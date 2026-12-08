# ANIM-COUNTDOWN｜15 秒统一视听基准 + 角色/声音资产

《如果所有人头顶都有一个倒计时》15 秒概念样片的**统一制作基准**、**最小可运行骨架**与**ASSET-01 角色/声音基础资产**。

当前阶段（`ANIM-COUNTDOWN-BASE-01/02` + `ASSET-01` + `VISUAL-01/02/03/04/05/06`）：把剧情/分镜/声音/字幕/风格共用规则写成可执行文档，把 Remotion + Three.js + SVG 的工程结构搭起来，把“归零后环境冻结、摄影机可动、主角可动”跑通；ASSET-01 交付两句 VO、原创 BGM、城市环境音、5 组 SFX、四轨分轨、完整混音、5 个基础角色资产与可复用表演接口；VISUAL-01 完成 2.5D 电影动画首轮，VISUAL-02 完成等距 3D，VISUAL-03 完成 3D 卡通，VISUAL-04 完成科幻 HUD / 未来界面，VISUAL-05 完成 2D 动态图形，VISUAL-06 完成 Low Poly 低多边形；六种风格复用同一套剧情、帧级时间线、角色身份、字幕和音频，各自新增独立 Composition。

**没有做的事**：没有做影视级角色精修；没有调用任何视频生成模型，没有引入任何付费 API。`Countdown15` 是技术基准版，`Countdown25D`、`Countdown15Isometric`、`Countdown15Cartoon3D`、`Countdown15HUD`、`Countdown15Motion2D`、`Countdown15LowPoly` 是六种风格测试版，都不等同于最终美术成片。

## 快速开始

```bash
npm install
npm run typecheck   # tsc --noEmit
npm test            # 时间轴/机位/cue/字幕/冻结/音频/角色/文档同步/五种风格
npm run dev         # 打开 Remotion Studio 预览（需要浏览器）
npm run render:15s  # 渲染 15 秒音画基准 MP4（450 帧，含 AAC 音频）
npm run render:25d  # 渲染 2.5D 视觉首轮 MP4（脚本见 package.json；含音频）
npm run render:iso  # 渲染等距 3D 无声画面，再用 FFmpeg 封装 master 音频
npm run render:motion2d # 渲染 2D 动态图形成片，封装现有 master 音频
npm run render:lowpoly  # 渲染 Low Poly 无声画面，再用 FFmpeg 封装 master 音频
```

单帧与角色检查：

```bash
npm run still:120        # S02 数字显现段
npm run still:330        # 归零点（冻结首帧）
npm run still:440        # S05 末帧
npm run stills:lowpoly   # Low Poly 12 张正式关键帧
npm run still:character  # 5 个角色并排检查表
```

输出在 `out/`，带调试叠层（镜头号 / 帧号 / 时间码 / LIVE-FROZEN 状态）。

## 目录

```
Countdown-Animation/
├── docs/                     # 基准、分镜、角色、声音、字幕、风格规则、技能记录
│   ├── 统一视听基准_V1.1.md   # 唯一剧情与时间轴基准（与仓库原文逐字节一致）
│   ├── 帧级分镜与运镜表.md    # 人读版本；表格由 JSON 生成
│   ├── 帧级分镜与运镜表.csv
│   ├── 帧级事件表.csv
│   ├── 运镜关键帧表.csv
│   ├── 角色与表演规范.md
│   ├── 角色资产与表演接口.md
│   ├── 声音脚本与Cue表.md / .csv
│   ├── 声音资产与混音记录.md
│   ├── ASSET-01技能筛选与工具调研.md
│   ├── 双语字幕稿.md / .csv
│   ├── 风格测试共用规范.md
│   └── 技能采用记录.md
├── src/
│   ├── data/                 # 唯一数据源（时间轴 / 机位 / cue / 字幕 / HUD / 群演 / 角色 / 音频 manifest）
│   ├── lib/                  # 纯函数：时间轴、机位、冻结、倒计时、表演、投影
│   ├── characters/           # ASSET-01：角色资产类型、表演接口、通用占位渲染、检查表
│   ├── world/                # 基准版 Three.js 层：城市、群演、主角、摄影机、灯光
│   ├── overlay/              # 基准版 SVG/HTML 层：倒计时数字、字幕、调试叠层
│   ├── styles/twoPointFiveD/ # VISUAL-01：2.5D 分层城市、角色、灯光、HUD、后期
│   ├── styles/isometric/     # VISUAL-02：等距正交摄影机、色块城市、低面数角色、HUD
│   ├── audio/                # 声音轨放置策略与 AudioLayer（9 条真实音频）
│   ├── theme/tokens.ts       # 固定 token 与“占位可变”token
│   ├── Countdown15.tsx       # 基准版 15 秒合成
│   ├── styles/twoPointFiveD/Countdown25D.tsx # 2.5D 视觉首轮合成
│   ├── styles/isometric/CountdownIsometric.tsx # 等距 3D 风格合成
│   ├── styles/cartoon3d/     # VISUAL-03：3D 卡通
│   ├── styles/hud/           # VISUAL-04：科幻 HUD / 未来界面
│   ├── styles/motion2d/      # VISUAL-05：2D 动态图形 / SVG 平面木偶
│   ├── styles/lowpoly/       # VISUAL-06：Low Poly 低多边形 / 透视切面城市
│   ├── Root.tsx              # 注册 Countdown15 / Countdown25D / Countdown15Isometric / Countdown15Cartoon3D / Countdown15HUD / Countdown15Motion2D / Countdown15LowPoly / CharacterSheet
│   └── index.ts              # registerRoot
├── assets/                   # 角色/音频原始资产（SAPI 原始 WAV、候选、说明）
├── public/audio/             # 渲染时可读的音频（cue / 分轨 / master / previews / dry / candidates）
├── scripts/                  # emit-docs、generate-voice.ps1、generate-audio.py、检查滤镜
├── tests/                    # 无浏览器依赖的规则测试（含 audio / characters）
└── reports/
    ├── 阶段交付报告.md
    ├── BASE-02补正交付报告.md
    ├── ASSET-01交付报告.md
    ├── 试听与技术验证.md
    ├── audio/                # measurements.json + 波形证据
    └── characters/           # 角色检查表 + 330/334/342/… 逐帧图
```

## 数据流（唯一真相）

```
src/data/*.json  ──►  src/lib/*.ts  ──►  src/world + src/overlay + src/audio
       │
       └──► scripts/emit-docs.mjs ──► docs/*.csv 与 docs/*.md 的表格块
```

- 任何帧号、cue 时间、字幕时间戳都只允许写在 `src/data/*.json`。
- `npm run docs:check` 会校验 CSV/MD 是否与 JSON 同步；`npm test` 里也会跑。
- 改时间轴的正确姿势：改 JSON → `npm run docs:emit` → `npm test`。

## “时间暂停”怎么实现

```ts
worldFrame(frame) = min(frame, 330)   // 环境：人群/车/鸟/雨滴，330 后不再前进
frame                                  // 摄影机、主角：继续读真实帧
```

- 群演、车辆、飞鸟、雨滴的每一个位置都是 `worldFrame` 的纯函数 → 330 帧自动冻在各自姿态上，不需要额外的“冻结开关”，也不会出现“所有人摆同一个姿势”。
- 摄影机单独读 `frame` → 冻结后仍在移动。
- 主角只做 `src/lib/performance.ts` 里登记的动作，且 330–333 必须完全静止，334 才眨眼。

## 已实现 / 仅规划 / 未实现

| 状态 | 内容 |
|---|---|
| 已实现 | 450 帧时间轴与五段镜头、22 个 2.5D 参考机位关键帧（其他风格可适配）、冻结时钟、倒计时数值与滴答帧、主角动作表、5 个角色资产与 `sampleCharacterMotion` 表演接口、SVG 数字锚点（与 3D 共用投影）、双语字幕层、9 条真实音频与四轨混音、15 秒音画基准 MP4、2.5D 分层城市与完整视觉首轮 MP4、等距正交街区与等距风格 15 秒 MP4、3D 卡通与 HUD 风格 15 秒 MP4、2D 动态图形 15 秒 MP4、静帧与角色检查图 |
| 仅规划 | Low Poly 风格、最终角色美术、面部表情与口型、衣物二级运动、SRT 导出、人耳主观混音终审 |
| 未实现 | Low Poly 成片、任何视频生成模型调用、任何付费 API、T131 相关改动 |

## 2.5D 电影动画（VISUAL-01）

合成 ID：`Countdown25D`。仍是 450 帧 / 30fps / 1920×1080，默认 props：

```json
{"debug": false, "subtitleLang": "zh", "audioMix": "master"}
```

视觉实现位于 `src/styles/twoPointFiveD/`：

- `CityStatics`：道路、人行道、斑马线、28 栋沿街建筑、12 栋远景天际线、路灯、树、路牌、候车亭。
- `CinematicFigure` / `Crowd25D`：主角、目标女性、10 名群演、3 名前景行人；仍只消费 `CharacterAsset + CharacterMotion`。
- `Traffic` / `AmbientLife`：4 辆行驶车、5 辆停放车、雨/尘/树叶/鸟；全部由 `worldFrame` 驱动，330 后冻结。
- `CinematicHud`：用同一份 `camera.json` 把数字投影到真实头顶。
- `CinematicLighting` / `Atmosphere`：ACES、暖主光、冷补光、天空穹顶、暗角与固定种子颗粒。

渲染：

```bash
npm run render:25d
```

本机受限时该脚本先渲染无声画面，再用 FFmpeg 把现有 `public/audio/countdown-15s-master.wav` 原样封装；音频内容不重新生成、不重混。

## 等距 3D（VISUAL-02）

合成 ID：`Countdown15Isometric`。仍是 450 帧 / 30fps / 1920×1080，默认 props 与 2.5D 相同：

```json
{"debug": false, "subtitleLang": "zh", "audioMix": "master"}
```

这一版不是“透视相机往后拉”，而是**严格等距**：

- `isoCamera.ts` 里 `ISO_VIEW_OFFSET` 三个分量都等于 1/√3（方位角 45°、俯角 35.264°），相机到焦点固定 320m，450 帧内视线方向一字不变 → 没有透视灭点，平行线永远平行。
- `ThreeCanvas orthographic` 建的是 `THREE.OrthographicCamera`，“运镜”只由 focus（平移）与 zoom（像素/米）两个量完成；可视世界高度 = `1080 / zoom`。
- `projectIso()` 用手写的同一套正交投影把 `hud.json` 的锚点钉在人物头顶，SVG 数字与 3D 永远对齐。

视觉实现位于 `src/styles/isometric/`：

- `IsoCity`：300×300 底板、车行道/交叉路、8 段人行道、路缘石、斑马线、车道虚线、35 栋建筑（6 面材质数组，+X/+Z 立面贴程序化 facade）、路灯、树、长椅/花坛/邮筒/报刊亭/护柱。
- `IsoFigure` / `IsoCrowd`：低面数色块角色（六棱锥台大衣、flatShading），只消费 `CharacterAsset + CharacterMotion`；群演读 `worldFrame`，主角读真实帧。
- `IsoTraffic` / `IsoAmbient`：4 辆行驶车 + 3 辆停放车、落叶/尘埃/飞鸟，全部 `worldFrame` 驱动。
- `IsoLighting` / `IsoAtmosphere`：ACES、主光放在 +X/+Z（与等距可见面一致）、半球光提亮阴影面；后期只做暗角、上下渐隐与固定种子颗粒。
- `textures.ts`：全部贴图由 `CanvasTexture` 程序化生成，`mulberry32` 固定种子 → 同一帧永远渲染同一张图。

等距特有的硬约束（测试会验证）：视线沿 (+1,+1,+1)/√3 抬升，水平前进 1m 就上升 1m，所以近侧（+X）临街楼必须压低到 2 层，否则会把站在它前面的人整个吃掉；`tests/isometric.test.mjs` 会对主角、目标女性与三名群演逐个建筑做“视线走廊”断言。

渲染：

```bash
npm run render:iso   # 无声画面 → FFmpeg 原样封装 master 音频
```

产物：`reports/render/countdown-15s-isometric.mp4`、关键帧联系表 `reports/render/visual02-isometric-contact-sheet.png`、交付报告 `reports/VISUAL-02-Isometric交付报告.md`。


## 3D 卡通（VISUAL-03）

合成 ID：`Countdown15Cartoon3D`。450 帧 / 30fps / 1920×1080，默认 props 与既有版本一致：

```json
{"debug": false, "subtitleLang": "zh", "audioMix": "master"}
```

这一版用**真正的透视相机 + 有体积的街区 + 卡通比例角色**，不是 2.5D 分层，也不是正交等距：

- `camera.ts` / `CartoonCameraRig`：五段透视机位 S01–S05；90/180/330/390 为切点，330 与 390 两侧逐值连续；330 之后相机仍绕行/推近。
- `CartoonCity`：复用等距版的世界布局数据，改为彩色卡通体块、程序化窗格、橙红屋顶、雨棚、树/路灯/长椅/花坛/护柱；S05 方向补了街区天际线，避免街道尽头空成天空。
- `CartoonFigure` / `CartoonCrowd`：约 4.5 头身、胶囊四肢、大眼白+瞳孔、简化鼻/嘴的卡通角色；仍只消费 `CharacterAsset + CharacterMotion`。群演和车辆/飞鸟/树叶读 `worldFrame`，330 后冻结；主角读真实帧。
- `CartoonHud`：复用 `hud.json` 锚点，用 `projectCartoonPoint` 做与 Three.js 同几何的 CPU 透视投影；329=`00:01`、330=`00:00`、S05 末帧=`00:09`。
- `CartoonLighting` / `CartoonAtmosphere`：暖主光、冷补光、半球光、软阴影、轻暗角。
- 音频：只放 `AudioLayer mix="master"`，原样复用 `public/audio/countdown-15s-master.wav`；不重新生成、不改混音。

渲染：

```bash
npm run render:cartoon3d
```

无 GPU 的 Linux 云主机上使用 `--gl=angle --browser-executable=/usr/local/bin/chromium`；Windows 本机可直接用默认 Chrome。成片：`reports/render/countdown-15s-cartoon3d.mp4`。

## 科幻 HUD / 未来界面（VISUAL-04）

合成 ID：`Countdown15HUD`。450 帧 / 30fps / 1920×1080，默认 props 与既有版本一致：

```json
{"debug": false, "subtitleLang": "zh", "audioMix": "master"}
```

这一版以**未来城市感知系统的界面叙事**为主体，不是给旧场景加线框：

- `camera.ts` / `HudCameraRig`：五段透视机位 S01–S05；90/180/330/390 为切点，330 与 390 两侧逐值连续；330 之后相机继续转向主角。
- `HudCity` / `HudLighting`：深色体块城市、发光边缘、街道网格、远景数据塔；S03 起收起近景道具与车辆，避免挡住人物。
- `HudFigure` / `HudCrowd`：暗色简化角色，主角短发深色外套、目标女性肩长发长外套；群演读 `worldFrame`，330 后冻结，主角读真实帧。
- `HudTracking` / `HudPanels` / `HudScan`：`hud.json` 锚点 + 透视投影，目标框、头顶倒计时、SUBJECT 018 档案、SENSOR ARRAY、S04 `WORLD CLOCK LOCKED`、S05 `REACQUIRE 001`。
- `HudSubtitles`：只读既有字幕（126–158 / 390–425），不改文案与时点。
- 音频：只放 `AudioLayer mix="master"`，原样复用 `public/audio/countdown-15s-master.wav`。

成片：`reports/render/countdown-15s-hud.mp4`；关键帧与联系表见 `reports/stills/visual04-f*.png`、`reports/render/visual04-hud-contact-sheet.png`；说明见 `reports/VISUAL-04-HUD交付报告.md`。

## 2D 动态图形（VISUAL-05）

合成 ID：`Countdown15Motion2D`。450 帧 / 30fps / 1920×1080，默认 props 与既有版本一致：

```json
{"debug": false, "subtitleLang": "zh", "audioMix": "master"}
```

这一版以**原生 SVG 平面图形、版式、遮罩和运动编排**为主体，不是 3D 场景换皮：

- `theme.ts` / `camera.ts`：有限调色板（纸、墨、海军蓝、珊瑚红、芥末黄）、系统字体 token，以及只有平移/缩放的二维虚拟摄影机；五段为 S01 0–89、S02 90–179、S03 180–329、S04 330–389、S05 390–449，90/180 为硬切，330/390 两侧连续重构图。
- `Motion2DCity.tsx`：S01 高位平面城市（楼体、窗格网格、道路透视线、车流、斑马线、群演）；S02 街面横向 track，异常数字逐个压入；S03–S05 共用左右色块舞台，靠摄影机和遮罩重组叙事焦点。
- `Motion2DCharacter.tsx`：SVG 色块木偶，头/肩/髋/腿有限枢轴；主角短发深色长大衣，目标女性肩长发锈红长外套 + 腰带 + 开衩；群演用不同色块和帽型区分；全部消费 `sampleCharacterMotion`，不新建动作数据。
- `Motion2DCountdowns.tsx`：S02 的 `00:47 / 01:12 / 00:23` 异常标签；168 帧目标预览 `00:05`；180–329 `00:05→00:01`；330 `00:00 / EXPIRED`；420 帧主角 `00:09`；数字用 clipPath 遮罩揭示，并用引导线绑定人物头顶。
- `Motion2DSubtitles.tsx`：只读 `src/data/subtitles.json`（126–158 / 390–425），不改文案与时点。
- `Motion2DCuts.tsx` / `Motion2DChrome.tsx`：90/180 的图形切点标记、段落标题、帧号、时间码和底部进度线；切点标记不改变底层硬切。
- 冻结：330 起非主角角色与群演采样 `motionWorldFrame(frame)=329`，主角继续真实帧，摄影机继续移动；S04 显示 `WORLD PAUSED / 00:00`。
- 音频：只放 `AudioLayer mix="master"`，原样复用 `public/audio/countdown-15s-master.wav`；不生成、不重混、不改 cue。

渲染：

```bash
npm run render:motion2d
```

产物：`reports/render/countdown-15s-motion2d.mp4`、12 张 `reports/stills/visual05-*.png`、联系表 `reports/render/visual05-motion2d-contact-sheet.png`；说明与真实测试见 `reports/VISUAL-05-Motion2D交付报告.md`。

已知取舍：S01 是平面高位构图而非严格鸟瞰；S02 前段主角从右缘进入，部分帧只露半身；角色共用简化脸模板，身份主要靠发型、外套和色彩；本轮不做美术精修。

## Low Poly 低多边形（VISUAL-06）

合成 ID：`Countdown15LowPoly`。450 帧 / 30fps / 1920×1080，默认 props 与既有版本一致：

```json
{"debug": false, "subtitleLang": "zh", "audioMix": "master"}
```

这一版是**独立的透视 3D 低多边形场景**，不是把等距沙盘或卡通 3D 降面数：

- `layout.ts`：30 栋独立低多边形建筑（收分棱柱、独立屋顶、切面楼层环）、街道、地砖、树木、路灯、花坛、书报亭、护栏、车辆和群演站位；前中后景分层，近景不侵入车道。
- `LowPolyCity.tsx`：程序化棱柱城市；`LowPolyFigure.tsx`：二十面体头、六边收分躯干、五边棱柱四肢、低面数发型和接触影；主角短发深色外套 + 青色领口，目标女性长黑发 + 锈红长外套 + 包，群演用不同色块和轮廓区分。
- `camera.ts` / `LowPolyCameraRig.tsx`：独立透视机位，五段为 S01 0–89、S02 90–179、S03 180–329、S04 330–389、S05 390–449；90/180 硬切，330/390 两侧逐值连续；S05 边推近边抬高视线目标，保证主角与头顶数字同框。
- `LowPolyHud.tsx`：读 `hud.json`，数字为低多边形深色石板 + 暖色边线 + 头顶三角锚点；S02 末段 168–179 显示目标 `00:05` 预告；329 仍 `00:01`，330 归零 `00:00`；主角数字 420 起 `00:09`；左右安全区外自动隐藏数字牌，避免裁切。
- 冻结：非主角和群演在 330 后采样 `worldFrame(frame)=329`，主角读真实帧，摄影机继续移动；世界停在归零瞬间，主角的后续表演不被冻结。
- 字幕与音频：只读 `subtitles.json`、`cues.json` 和 `AudioLayer mix="master"`，原样复用 `public/audio/countdown-15s-master.wav`；不重新生成、不重混。
- 纯代码：Three.js 程序化几何 + Remotion 帧驱动，无外部图片/视频素材、视频生成模型或付费 API。

渲染：

```bash
npm run render:lowpoly
npm run stills:lowpoly
```

产物：`reports/render/countdown-15s-lowpoly.mp4`、12 张 `reports/stills/visual06-*.png`、联系表 `reports/render/visual06-lowpoly-contact-sheet.png`；说明与真实测试见 `reports/VISUAL-06-LowPoly交付报告.md`。

已知取舍：S04 摄影机绕过冻结人群后才把主角带入前景，330 首帧以目标 `00:00` 为视觉中心；Low Poly 人物是风格化体块，不做面部精修；S02 的 168–179 目标预告是既有 HUD 规格，不是新增剧情。

## 增加一种视觉风格（后续阶段）

1. 复制 `src/world/` 与 `src/overlay/` 到 `src/styles/<style-id>/`，改实现，不改语义。
2. 在 `Root.tsx` 增加一个 `<Composition id="Countdown15-<Style>">`，仍用 450/30/1920×1080。
3. **不允许**复制或修改 `src/data/*.json`；`npm test` 会盯着这件事。
4. 先交 3 张关键帧静帧（S01 中段 / S03 末段 / S05 末帧）过审，再谈动态。

## 声音资产与混音

ASSET-01 已把 9 条真实音频接入 Remotion：

- `public/audio/`：`bgm-01.wav`、`amb-01.wav`、`vo-01-zh.wav`、`vo-02-zh.wav`、`sfx-01.wav`…`sfx-05.wav`，全部 15.000s / 48kHz / 24-bit / 立体声。
- `public/audio/` 根目录：`stem-vo` / `stem-bgm` / `stem-ambience` / `stem-sfx` 四轨预母带分轨。
- `public/audio/countdown-15s-master.wav`：完整混音，实测 −14.9 LUFS / −1.4 dBTP。
- `src/data/audio-manifest.json`：按 cue id 登记文件；`AudioLayer.tsx` 只渲染登记过的 cue。
- `src/audio/placement.ts`：音频是 15s 绝对时间线素材，统一 `from=0`，只限制 `durationInFrames`；不要二次传 `from={cue.from}`。
- BGM/AMBIENCE 在 329 后硬切，330 起静音；342–371 四轨数字零；详见 `docs/声音资产与混音记录.md`。
- 六种风格共用同一套声音 cue 与对白；换风格不换声音结构。

## 依赖与许可提醒

- `remotion` / `@remotion/cli` / `@remotion/three` / `@remotion/media` 4.0.549：Remotion 本体有商业许可条款（个人与小团队免费，规模以上公司需购买），**商用前需自查**。
- `three` 0.187.0（MIT）、`@react-three/fiber` 9.8.2（MIT）、`react` 19.2.9（MIT）。
- 无头渲染默认走 SwiftShader（见 `remotion.config.ts`）；有 GPU 可改 `angle`。
- 本项目**不引入**任何需要 API key 的音频/视频服务。
