# COUNTDOWN-09｜Remotion 工程实施方案

> 版本：v1.0｜2026-12-09｜阶段：前期制作
> 目标：在现有 `Countdown-Animation` 工程内，新增一条 180 秒 / 5400 帧的 `Countdown09` composition，不改动 VISUAL-01–08 的任何既有 composition。
> 技术栈：Remotion + Three.js + SVG + Canvas + TypeScript / React；**禁止视频生成模型**。

## 0. 结论与边界

1. **不新建工程。** 在现有仓库内新增 `src/countdown09/` 与 `src/data/countdown09/`，复用现有组件与工具函数。
2. **不动 15 秒。** `timeline.json`、`camera.json`、`hud.json`、`cues.json`、`countdown-15s-master.wav` 全部保持原样。
3. **只改两个现有文件。** `src/lib/camera.ts` 抽出纯函数（行为不变）；`src/Root.tsx` 追加一条 `<Composition id="Countdown09">`。其余全部是新增文件。
4. **不追求一次渲染成功。** 先出 6 个关键帧做技术验证（T-01–T-05），再进入全片渲染。

## 1. 文件结构

```
Countdown-Animation/
├─ src/
│  ├─ countdown09/
│  │  ├─ Countdown09.tsx          # 顶层 composition
│  │  ├─ config.ts                # FPS/WIDTH/HEIGHT/DURATION/ZERO_FRAME
│  │  ├─ CameraRig09.tsx          # 读 camera09.json
│  │  ├─ Lighting09.tsx           # 三个预设：street/store/frozen
│  │  ├─ Store09.tsx              # 便利店内部 + 门头
│  │  ├─ Taxi09.tsx               # 出租车（含顶灯/车头灯锥）
│  │  ├─ Crowd09.tsx              # 22 人 + 冻结快照
│  │  ├─ Protagonist09.tsx        # 主角 + 拖拽/跪地
│  │  ├─ FrozenRain09.tsx         # 3240 后悬停雨
│  │  ├─ Props09.tsx              # 手机/咖啡/伞/包
│  │  ├─ Hud09.tsx                # 数字层（SVG + Canvas 降级）
│  │  ├─ Subtitles09.tsx          # 6 句字幕
│  │  └─ Audio09.tsx              # 单一 master 播放
│  ├─ data/countdown09/
│  │  ├─ timeline09.json          # 5400 帧、10 段、49 镜
│  │  ├─ camera09.json            # 49 个 segment
│  │  ├─ blocking09.json          # 陈默/苏晚/出租车走位关键帧
│  │  ├─ performance09.json       # 上半身动作表
│  │  ├─ crowd09.json             # 22 人配置 + 冻结姿态
│  │  ├─ hud09.json               # 数字锚点
│  │  ├─ cues09.json              # 40 条 cue
│  │  └─ subtitles09.json         # 6 句对白
│  └─ lib/
│     ├─ camera.ts                # ← 只抽出 sampleSegments，行为不变
│     ├─ camera09.ts              # sampleCamera09 / segmentForFrame09
│     ├─ freeze09.ts              # worldFrame09 / isFrozen09
│     ├─ countdown09.ts           # countdownValue09 / formatCountdown09
│     ├─ blocking09.ts            # 走位采样
│     └─ performance09.ts          # 动作采样（复用 actionProgress）
├─ scripts/
│  ├─ generate-audio-09.py        # 新脚本；不改 15 秒脚本
│  └─ verify-countdown09.mjs      # 数据/时间轴校验
└─ out/
   └─ countdown09/                # 渲染输出（不入库）
```

**为什么不把 09 的数据塞进现有 `src/data/`**：现有 `timeline.ts` 直接 import `timeline.json`，任何字段变化都会影响 15 秒版。09 必须有自己的目录与类型，才能保证"改 09 不会碰 15 秒"。

## 2. 数据层

### 2.1 `timeline09.json`

```json
{
  "id": "Countdown09",
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "durationInFrames": 5400,
  "lastFrame": 5399,
  "zeroFrame": 3240,
  "sequences": [
    {"id": "A1", "from": 0, "to": 600, "title": "雨夜与关店"},
    {"id": "A2", "from": 600, "to": 1050, "title": "便利店内的第一次数字"},
    {"id": "A3", "from": 1050, "to": 1560, "title": "整条街都在抬头"},
    {"id": "B",  "from": 1560, "to": 2400, "title": "唯一低头的人"},
    {"id": "C",  "from": 2400, "to": 3240, "title": "最后五秒"},
    {"id": "D",  "from": 3240, "to": 3660, "title": "冻结"},
    {"id": "E",  "from": 3660, "to": 4200, "title": "静止世界"},
    {"id": "F",  "from": 4200, "to": 4560, "title": "轮到你了"},
    {"id": "G",  "from": 4560, "to": 5100, "title": "抉择"},
    {"id": "H",  "from": 5100, "to": 5400, "title": "第九秒"}
  ],
  "shots": [
    {"id": "S09-01", "seq": "A1", "from": 0, "to": 120, "size": "大远景",
     "camera": "C-A", "scene": "望江路北段", "action": "行人撑伞穿行",
     "expression": "—", "fx": "雨丝/湿路反射", "sound": "AMB-09-01", "transition": "硬切"}
  ]
}
```

**约定**

- `from` 含、`to` 不含；`to - from` 就是时长帧数。
- 49 镜必须首尾相接；校验脚本检查 `shots[i].to === shots[i+1].from`。
- `camera` 只存 setup ID；具体机位在 `camera09.json`，避免两份坐标。

### 2.2 `camera09.json`

```json
{
  "segments": [
    {
      "shot": "S09-01",
      "from": 0,
      "to": 120,
      "easing": "easeInOutCubic",
      "keys": [
        {"frame": 0,   "pos": [12, 34, 58], "target": [0, 2, -6], "fov": 40},
        {"frame": 119, "pos": [4, 20, 30],  "target": [0, 2, -6], "fov": 36}
      ]
    }
  ]
}
```

- **49 个 segment**（每镜一个），不是 47 个。`C-M` 在 S09-13/14/17 三镜共用机位，但焦距与目标不同，所以拆成 3 个 segment。
- `segmentForFrame09(frame)` 用 `from <= frame < to`；最后一帧 5399 落在最后一个 segment 内。
- 每个 segment 至少 2 个 key；固定机位写两个相同值的 key，保证采样器不需要特判。

### 2.3 `blocking09.json`

走位与表演分离：走位决定"人在哪里"，表演决定"身体怎么动"。

```json
{
  "characters": {
    "protagonist": {
      "asset": "protagonist",
      "keys": [
        {"frame": 0,   "x": 9.9, "z": -13.0, "face": [9.6, -9.0], "gait": 0.0},
        {"frame": 300, "x": 9.6, "z": -6.0,  "face": [9.8, 0.0],  "gait": 0.9},
        {"frame": 600, "x": 9.6, "z": 1.0,   "face": [11.5, 1.0], "gait": 0.4}
      ]
    }
  }
}
```

- `face` 是"看向的目标点"，代码里算 `yaw = atan2(face.x - x, face.z - z)`；不在数据里手写角度，避免坐标系约定出错。
- `gait` 是步态强度 0–1；0 为站立，1 为快走。跑步段用 1.4。
- 采样器在关键帧之间线性插值位置，`yaw` 用最短弧插值。

### 2.4 `performance09.json`

复用现有 `ActorAction` 类型与 `actionProgress` 机制，但**只覆盖上半身**：`blink / eyes / headYaw / headPitch / chest / armL / armR`。走路与跑步的腿由 `blocking09` + `sampleCharacterMotion` 的 gait 负责。

```json
[
  {"id": "p-blink-4200", "part": "blink", "from": 4200, "to": 4204, "amount": 1, "easing": "linear", "note": "听到「轮到你了」前的一次眨眼"}
]
```

### 2.5 `crowd09.json`

```json
{
  "agents": [
    {"id": "c01", "asset": "extra-a", "x": 2.4, "z": -3.0, "yaw": 1.2,
     "freezePose": "look-up", "hud": {"type": "static", "value": "00:41"}}
  ]
}
```

- 22 人，其中 9 人复用 `extra-a/b/c`，13 人用低模剪影（只在远景）。
- `freezePose` 是 3240 帧的姿态枚举：`look-up / phone / walk / stand / sit`；不逐人手工摆姿势。
- HUD 值：冻结前是各自的静态值；5370 帧统一改成 `00:09`（由 `Hud09` 的时间规则控制，不改 crowd 数据）。

### 2.6 `hud09.json`

```json
{
  "anchors": [
    {"id": "target", "actor": "target", "offsetY": 0.25, "from": 1500, "to": 5400,
     "value": {"type": "countdown", "startFrame": 1500, "startSeconds": 58, "stepFrames": 30}},
    {"id": "protagonist", "actor": "protagonist", "offsetY": 0.25, "from": 4200, "to": 5400,
     "value": {"type": "countdown", "startFrame": 4200, "startSeconds": 9, "stepFrames": 120}},
    {"id": "crowd-01", "actor": "c01", "offsetY": 0.25, "from": 1050, "to": 5400,
     "value": {"type": "static", "value": "00:41"}}
  ]
}
```

- `actor` 指向 `blocking09` 或 `crowd09` 的 id；`Hud09` 每帧从走位采样里取 `x/z`，再加 `offsetY`。
- **不允许**在 `Hud09` 里写死像素坐标；所有位置来自 `projectPoint`。
- 5370 帧的"全城 00:09"是 `Hud09` 的全局覆盖规则，不改每个 anchor 的 `value`。

### 2.7 `cues09.json`

直接复用 15 秒 `cues.json` 的字段结构（`id/track/from/to/file/gain`），但 `file` 指向 `audio/09/` 下的独立文件。**音频不运行时调度**：所有 cue 在制作阶段烘焙进 `countdown-09-master.wav`，`Audio09.tsx` 只播一个文件。

## 3. 组件树

```
<Countdown09 debug subtitleLang>
├─ <AbsoluteFill bg=CINEMA.skyHorizon>
│  ├─ <ThreeCanvas width height shadows camera={{fov:40,near:0.1,far:400}}>
│  │  ├─ <color/> <fog/>
│  │  ├─ <CameraRig09/>
│  │  ├─ <Lighting09 preset={presetAt(frame)}/>
│  │  ├─ <CityStatics/>                 ← 共享，不改
│  │  ├─ <Store09 visible={inStore(frame)}/>
│  │  ├─ <Traffic/>                     ← 共享，不改
│  │  ├─ <Taxi09 frame={frame}/>
│  │  ├─ <Crowd09 frame={frame}/>
│  │  ├─ <Protagonist09 frame={frame}/>
│  │  ├─ <Props09 frame={frame}/>
│  │  └─ <FrozenRain09 visible={frame>=3240}/>
│  ├─ <Atmosphere/>                     ← 共享，不改
│  ├─ <Hud09 frame={frame}/>
│  ├─ <Subtitles09 frame={frame} lang={subtitleLang}/>
│  ├─ <Audio09/>
│  └─ {debug && <DebugOverlay09 frame={frame}/>}
```

**关键决定**

- 所有 Three.js 层**常驻挂载**，用 `visible` 切换，不用条件渲染。原因是 Remotion 逐帧渲染时，mount/unmount 会触发材质编译，首帧可能多出 200–800 ms；常驻只付一次编译成本。
- `Store09` 放在 `CityStatics` 之后、`Traffic` 之前，保证店内物体被街道雾影响，但不会被路过车辆遮挡。
- `Atmosphere` 放在 ThreeCanvas 之外，作为全屏后期层；不要在 Three.js 里做颗粒。

## 4. 时间轴分段

| 段 | 帧 | 时长 | 场景挂载 | 摄影机 | 特殊处理 |
|---|---:|---:|---|---|---|
| A1 | 0–599 | 20.0s | 街道 | C-A–C-D | 雨、车流、店招 |
| A2 | 600–1049 | 15.0s | 店内 | C-E–C-H | 店内灯、冷柜、收银 |
| A3 | 1050–1559 | 17.0s | 街道 | C-I–C-L | 12 个 HUD 淡入 |
| B | 1560–2399 | 28.0s | 街道/斑马线 | C-M–C-R | 长焦、车流虚化 |
| C | 2400–3239 | 28.0s | 街道/斑马线 | C-S–C-Y | 慢动作末 6 帧 |
| D | 3240–3659 | 14.0s | 街道 | C-Z–C-AC | 冻结、悬停雨、静默 |
| E | 3660–4199 | 18.0s | 街道/店内 | C-AD–C-AH | CCTV、玻璃反射 |
| F | 4200–4559 | 12.0s | 街道 | C-AI–C-AL | 他的 HUD 出现 |
| G | 4560–5099 | 18.0s | 斑马线 | C-AM–C-AQ | 拖拽刚体 |
| H | 5100–5399 | 10.0s | 斑马线 | C-AR–C-AU | 全城 00:09、黑场 |

**时间轴唯一来源**：`timeline09.json`。组件里不允许写 `3240`、`5400` 这类魔法数字，一律 import `config.ts` 的 `ZERO_FRAME` / `DURATION_IN_FRAMES`。

## 5. Three.js 场景复用

### 5.1 直接复用

| 组件 | 复用方式 | 注意 |
|---|---|---|
| `CityStatics` | 原样挂载 | 它读的是自己的 `data.ts`，不读 15 秒 timeline；安全 |
| `Traffic` | 原样挂载 | 它内部用 `worldFrame`，会把环境冻结在 330 帧——**这是问题** |
| `Atmosphere` | 原样挂载 | 纯 CSS，无时间依赖 |
| `CinematicFigure` | 原样挂载 | 只吃 `asset + motion`，不读 frame；安全 |
| `CinematicLighting` | 原样挂载 | 街景灯光；店内另加 `Lighting09` |

### 5.2 `Traffic` 的冻结问题与解决

现有 `Traffic.tsx` 内部 `import {worldFrame} from '../../lib/freeze'`，而 `freeze.ts` 的 `FREEZE_FRAME` 来自 15 秒 `timeline.json`（330）。如果原样挂载，3 分钟版的车流会在第 330 帧就冻结——这是灾难。

**解决方案（三选一，推荐 B）**

- A. 复制 `Traffic.tsx` 为 `Traffic09.tsx`，把 `worldFrame` 换成 `worldFrame09`。代码重复约 200 行。
- B. 给 `Traffic` 增加一个**可选 prop** `frameOverride?: number`，默认 `undefined` 时走原逻辑；`Traffic09` 传 `frameOverride={worldFrame09(frame)}`。只改 3 行，15 秒版行为不变。
- C. 用 React Context 注入 `freezeFrame`。改动最大，不推荐。

**选择 B**：这是唯一既不改 15 秒行为、又不用复制 200 行的方案。需要同步检查 `Traffic` 内部所有 `worldFrame(frame)` 调用，确保都走 `frameOverride ?? worldFrame(frame)`。

同样的手法适用于 `AmbientLife`（雨/尘/鸟）：加 `frameOverride`，或者直接用 `FrozenRain09` 替换 3240 之后的雨。

### 5.3 新增店内场景

`Store09` 是一个 5×5×3.2 m 的盒子，放在 R-02 建筑的一层内部（x 9.5–14.5，z −1.5–3.5）：

- 墙体：5 个 `boxGeometry`，内侧材质 `meshStandardMaterial`，粗糙度 0.85。
- 货架：3 组，每组 4 层；用 `InstancedMesh` 放 120 个商品盒，颜色从 6 色表里取。
- 冷柜：1 面，玻璃用 `meshPhysicalMaterial`（transmission 0.6，roughness 0.1）；**不做真实折射**，用一张程序化噪声法线贴图 + 环境色。
- 收银台：1 个 L 形台面 + 监视器 + 扫码枪。
- 关东煮台：1 个不锈钢方槽 + 8 个丸子/萝卜（球体/圆柱）。
- 吊灯：4 个 `rectAreaLight` 代理（Three.js 的 RectAreaLight 需要 `RectAreaLightUniformsLib`；若性能不够，改用 4 个 `pointLight` + 自发光灯罩）。

**门头**：`Storefront09` 是一块 6×3.2 m 的平面，盖在 R-02 原有店招前；只在 09 composition 可见。**不修改** `BUILDING_BLOCKS` 里 R-02 的 `shop: 'PHARMACY'`，否则 15 秒版会变。

### 5.4 出租车

`Taxi09` 复用 `CarMesh` 的车身比例（1.74×0.5×3.7），新增：

- 顶灯：0.5×0.16×0.24 m 的半透明盒 + 自发光。
- 车头灯：2 个 `spotLight`（角度 28°，penumbra 0.6，distance 18）+ 2 个锥体 mesh（additive）。
- 前保险杠：深灰金属，位置 z=1.95。
- 雨刷：2 根细长盒，冻结时停在 32°。

**关键坐标**：出租车以**车头保险杠**为定位原点，不是车身中心。3240 帧时保险杠 z=3.2，车身中心 z=1.35，车尾 z=−0.5；苏晚 z=4.6，保险杠到她的距离 1.4 m。这个距离在镜头 C-T 里必须能看见"差一点"。

## 6. 摄影机控制

### 6.1 纯函数抽取

现有 `camera.ts`：

```ts
export const sampleCamera = (frame: number): CameraPose =>
  sampleSegment(segmentForFrame(frame), frame);
```

改为：

```ts
export const sampleSegments = (segments: readonly CameraSegment[], frame: number): CameraPose => {
  const found = segments.find((s) => frame >= s.from && frame < s.to) ?? segments[segments.length - 1];
  if (!found) throw new Error('no camera segments');
  return sampleSegment(found, frame);
};

export const sampleCamera = (frame: number): CameraPose =>
  sampleSegments(CAMERA_SEGMENTS, frame);
```

`sampleSegment` 保持不变。15 秒版的 `sampleCamera(0..449)` 结果逐帧一致；09 侧用 `sampleSegments(CAM09, frame)`。

### 6.2 `CameraRig09.tsx`

```tsx
export const CameraRig09 = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const pose = sampleSegments(CAM09, frame);
  camera.position.set(...pose.position);
  camera.up.set(0, 1, 0);
  camera.lookAt(...pose.target);
  if (Math.abs(camera.fov - pose.fov) > 0.001) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};
```

**约束**：不订阅真实时间、不用 `useFrame`；同一个 frame 永远得到同一个机位。这是 Remotion 可重复渲染的前提。

### 6.3 机位表

下表是 `camera09.json` 的人读版；坐标单位为米，`+Z` 朝南，`+X` 朝东，`y` 为高度。`A → B` 表示该镜内的运动起止；固定机位只写一个坐标。

| ID | 镜头 | 机位 A → B | 目标 | FOV | 运动/备注 |
|---|---|---|---|---|---:|---|
| C-A | S09-01 | (12,34,58) → (4,20,30) | (0,2,−6) | 40→36 | 高位缓降前推 |
| C-B | S09-02 | (6.6,1.62,−10.2) → (6.8,1.58,−10.6) | (10,1.35,−13) | 36 | 固定，手持微漂 |
| C-C | S09-03 | (6.4,1.1,−8.0) → (6.4,1.1,−1.5) | (9.8,1.1,−4.0) → (9.8,1.1,0.5) | 42 | 低机位横移跟拍 |
| C-D | S09-04 | (6.0,1.58,4.0) | (9.8,1.4,1.0) | 34 | 门外隔玻璃 |
| C-E | S09-05 | (10.2,1.62,2.8) → (11.6,1.58,2.2) | (13.6,1.4,0.2) | 40 | 从门口向内推 |
| C-F | S09-06 | (11.8,1.55,1.6) | (14.0,1.4,−0.2) | 30 | 过肩，焦点拉玻璃 |
| C-G | S09-07 | (11.4,1.45,−0.6) | (13.4,1.3,−1.0) | 32 | 收银台固定 |
| C-H | S09-08 | (12.2,1.58,0.4) → (12.35,1.58,0.3) | (12.45,1.55,0.35) | 26 | 近景备选（非 VISUAL-08） |
| C-I | S09-09 | (9.4,1.6,2.6) → (9.2,2.1,3.4) | (4.0,1.5,6.0) | 38 | 跟出，升 0.5 m |
| C-J | S09-10 | (4.8,1.5,0.0) → (4.8,1.5,4.6) | (9.4,1.55,2.0) → (9.4,1.55,5.0) | 36 | 沿人行道横移 |
| C-K | S09-11 | (5.4,1.6,6.8) | (2.2,1.55,5.2) | 34 | 正面固定 |
| C-L | S09-12 | (3.0,1.62,6.4) | (2.1,1.6,5.1) | 28 | 浅景深，焦点在眼 |
| C-M | S09-13 | (7.6,1.55,9.6) | (−4.2,1.55,4.6) | 10 | 长焦变焦，焦点雨滴→数字 |
| C-M | S09-14 | (7.6,1.55,9.6) | (−4.2,1.55,4.6) | 10 | 同机位，轻手持，隔车流 |
| C-M | S09-17 | (7.6,1.55,9.6) | (−4.2,1.55,4.6) | 9 | 同机位，POV 固定 |
| C-N | S09-15 | (6.4,1.55,6.6) | (−1.0,1.5,5.2) | 30 | 手持跟拍，逆光 |
| C-O | S09-16 | (5.2,1.55,6.9) | (−4.2,1.6,4.6) | 12 | 从脸抬到数字再落回 |
| C-P | S09-18 | (0,12.5,9.5) | (−2.0,0.4,4.6) | 38 | 12 m 俯拍缓降 |
| C-Q | S09-19 | (3.0,1.6,6.2) | (0.6,1.55,5.0) | 32 | 手持近身 |
| C-R | S09-20 | (6.8,1.55,8.2) | (−4.2,1.6,4.6) | 9 | 长焦，数字与脸同框 |
| C-S | S09-21 | (6.6,1.35,5.2) → (5.2,1.35,4.9) | (1.0,1.3,4.9) | 36 | 侧面跟拍 |
| C-T | S09-22 | (0.6,0.55,6.2) | (−4.2,1.2,4.6) | 44 | 车头低机位 0.55 m |
| C-U | S09-23 | (3.4,1.62,6.4) | (0.8,1.6,4.9) | 32 | 正面手持 |
| C-V | S09-24 | (7.0,1.55,7.6) | (−4.2,1.6,4.6) | 10 | 长焦浅景深 |
| C-W | S09-25 | (4.6,1.62,6.2) | (−4.2,1.62,4.6) | 22 | 过肩，手指摇到脸 |
| C-X | S09-26 | (1.6,0.85,6.6) | (−3.8,1.5,4.6) | 40 | 低角度，鞋跟/数字切换 |
| C-Y | S09-27 | (0.2,0.9,6.4) | (−4.2,1.35,4.6) | 40 | 侧面 0.9 m，慢动作 |
| C-Z | S09-28 | (4.6,2.4,9.0) → (4.6,2.4,8.8) | (−2.0,1.2,4.6) | 34 | 固定，极缓推 0.2 m |
| C-AA | S09-29 | (−4.9,1.52,5.6) → (−4.6,1.52,5.4) | (−4.35,1.6,4.65) | 18 | 微距横移，0.9 m |
| C-AB | S09-30 | (3.0,0.8,8.0) | (0.2,1.0,5.0) | 32 | 低机位手持 |
| C-AC | S09-31 | (2.0,1.2,10.5) → (2.0,6.5,15.0) | (−1.0,1.2,4.0) | 34→40 | 升起后拉 |
| C-AD | S09-32 | (0.0,1.4,6.0) → (4.0,1.4,4.0) | (1.0,1.4,4.9) | 36 | 侧面跟拍，绕出租车 |
| C-AE | S09-33 | (8.4,1.55,1.2) | (13.4,1.4,0.8) | 30 | 街外隔玻璃 |
| C-AF | S09-34 | (12.0,1.5,−0.2) | (13.5,1.42,−0.5) | 22 | 监视器特写 |
| C-AG | S09-35 | (11.0,1.55,0.2) | (13.4,1.4,−0.6) | 30 | 实景＋监视器分屏 |
| C-AH | S09-36 | (−3.0,1.55,5.8) | (−4.2,1.62,4.7) | 20 | 极近缓推 |
| C-AI | S09-37 | (1.0,1.6,5.0) | (1.0,1.55,2.0) → (6.0,1.55,5.0) | 36 | 手持 120° 摇 |
| C-AJ | S09-38 | (0.2,1.62,6.4) | (1.0,1.6,5.0) | 24 | 固定浅景深 |
| C-AK | S09-39 | (0.6,0.95,7.4) | (1.0,1.85,4.9) | 30 | 低角度，胸口到头顶 |
| C-AL | S09-40 | (2.0,1.62,6.2) | (1.0,1.62,4.9) | 22 | 极近推 |
| C-AM | S09-41 | (3.6,1.6,8.0) → (1.2,1.6,7.0) | (−2.4,1.4,4.7) | 34 | 1.6 m 环绕 40° |
| C-AN | S09-42 | (−2.6,1.5,6.2) | (−4.2,1.6,4.7) | 22 | rack focus |
| C-AO | S09-43 | (2.2,1.45,6.8) → (0.8,1.45,5.6) | (0.0,1.45,4.7) | 34 | 侧面跟拍 |
| C-AP | S09-44 | (0.2,1.55,5.6) | (−3.0,1.5,4.7) | 32 | 手持近景 |
| C-AQ | S09-45 | (4.2,1.35,7.6) | (−2.6,1.0,4.8) | 36 | 侧面固定全景 |
| C-AR | S09-46 | (0.0,3.2,6.0) → (0.0,2.6,5.8) | (−2.0,0.8,5.2) | 38 | 俯拍 3 m 缓降 |
| C-AS | S09-47 | (−1.0,1.0,7.0) | (−1.4,1.75,5.4) | 38 | 低角度，数字与脸同框 |
| C-AT | S09-48 | (−2.6,1.55,6.4) | (−2.0,1.55,5.4) | 24 | 固定浅景深 |
| C-AU | S09-49 | (−1.0,1.5,8.0) → (−1.0,7.0,18.0) | (−0.5,1.2,4.5) | 34→46 | 快速后拉＋升起，1 s 定格 |

**机位复用说明**：C-M 三镜共用同一物理机位（长焦在街对面），只改 fov 与焦点；这是 3 分钟版唯一的"同机位多镜"，用来建立"他一直在看她"的凝视感。

## 7. 人物动画调用

### 7.1 三层分离

| 层 | 数据 | 作用 |
|---|---|---|
| 走位 | `blocking09.json` | 人在世界里的 x/z、朝向、步态强度 |
| 步态 | `sampleCharacterMotion(asset, motionFrame, {stepPhase, cadence})` | 腿、手臂摆动、身体起伏 |
| 表演 | `performance09.json` | 眨眼、眼球、头、胸、手臂的局部动作 |

**合成顺序**：先算走位（位置/yaw），再算步态（motion），最后叠加表演（motion 的局部覆盖）。`CinematicFigure` 只接收最终的 `motion`，不感知来源。

### 7.2 冻结快照

```ts
const frozenMotion = useMemo(
  () => sampleCharacterMotion(asset, ZERO_FRAME, {stepPhase, cadence}),
  [asset, stepPhase, cadence],
);
```

- 3240 之后，所有非主角角色传 `frozenMotion`，**不传当前 frame**。这样即使 `sampleCharacterMotion` 内部有呼吸/眨眼，也会被锁死在 3240 的姿态。
- 主角在 3240 之后继续读真实 frame，但只执行 `performance09` 里登记的动作；没有登记的部件保持 3240 的值。
- 雨/尘/鸟：3240 之后不更新位置；`FrozenRain09` 用 3240 帧的采样结果生成静态 `BufferGeometry`。

### 7.3 拖拽刚体

苏晚的全部部件挂在同一个 `<group name="target-rig">` 下：

```tsx
<group position={[x, 0, z]} rotation={[0, yaw, 0]}>
  <group rotation={[lean, 0, 0]}>
    <CinematicFigure asset={targetAsset} motion={frozenMotion} position={[0,0,0]} />
  </group>
</group>
```

- `lean` 从 0 → −28°（内层 group 的 rotation.x）；3240–4920 之间保持 −28°，拖拽时不再变化。
- 外层 group 只负责 `yaw`，内层 group 只负责 `lean`（rotation.x）；不要把两个角塞进同一个 Euler，否则她的朝向一变，后仰方向就错。
- 拖拽只改 `group.position`，不改任何关节；这就是"整体刚体变换"。
- 为了让拖拽不穿模，给出租车加一个 0.25 m 的碰撞余量：拖拽路径从 (−4.2,4.6) 到 (−2.0,5.4)，始终在出租车车头 (z=3.2) 的南侧。
- 落地时（5100）把 `lean` 从 −28° 缓动到 −82°，仍然只改 `group.rotation`，不改关节。

### 7.4 主角的关键动作

| 帧 | 动作 | 实现 |
|---:|---|---|
| 0–600 | 收工、锁门、走向便利店 | blocking + gait |
| 600–1050 | 进店、拿咖啡、看冷柜 | blocking + 上半身表演 |
| 1050–1560 | 出店、抬头看人群 | blocking + headPitch |
| 2400–3240 | 跑、喊、伸手 | blocking + armR/chest |
| 3240–3660 | 跪地、喘、站起 | blocking（rootY 下压）+ chest |
| 3660–4200 | 绕出租车、贴玻璃、退后 | blocking + headYaw |
| 4200–4560 | 转身、僵住、抬头 | performance09 |
| 4560–5100 | 跑、抓腕、拖 | blocking + armL/armR |
| 5100–5400 | 放平、跪、抬头 | blocking + chest/headPitch |

## 8. HUD 数字

### 8.1 渲染方式

- 近景 3 个 anchor 用 SVG（清晰、可做发光/脉冲）。
- 中景 6–8 个用 SVG。
- 远景 12+ 个用 Canvas 2D 一次性绘制，避免 22 个 SVG filter 同时开。
- 切换阈值：`visibleAnchors.length > 12` 时，按 `projected.scale` 排序，前 12 个用 SVG，其余用 Canvas。

### 8.2 时间规则

```ts
export const countdownValue09 = (
  frame: number,
  spec: {startFrame: number; startSeconds: number; stepFrames: number},
): number | null => {
  if (frame < spec.startFrame) return null;
  const steps = Math.floor((frame - spec.startFrame) / spec.stepFrames);
  return Math.max(0, spec.startSeconds - steps);
};
```

- 她的 `stepFrames=30`，起点 1500 / 58 秒；1830 帧时正好 47，3240 帧为 0。
- 他的 `stepFrames=120`，起点 4200 / 9 秒。
- 群演静态值不走这个函数。
- 5370 帧的全局覆盖：`if (frame >= 5370) return '00:09'`，只对 `crowd` 类 anchor 生效，不覆盖主角/苏晚。

### 8.3 数字与头部的锚定

- anchor 的世界坐标 = `blocking09` 采样的 `(x, 0, z)` + `(0, height + 0.25, 0)`。
- `projectPoint` 用 `sampleSegments(CAM09, frame)` 的 pose，保证数字与 Three.js 机位同源。
- 数字的 `scale` 用 `projected.scale` 限幅在 0.6–1.6，避免长焦下数字巨大。

## 9. 音频同步

### 9.1 单一 master，不做运行时调度

**决定**：40 条 cue 在制作阶段全部烘焙进 `countdown-09-master.wav`；`Audio09.tsx` 只做：

```tsx
<Audio src={staticFile('audio/09/countdown-09-master.wav')} />
```

**理由**

- 运行时按 cue 调度，任何一帧的 `<Sequence from>` 误差都会累积；180 秒、40 条 cue，风险不可接受。
- 烘焙后，音画同步只依赖"文件从第 0 帧开始播"，这是 Remotion 最稳的路径。
- 需要改某一条 cue 时，重跑 `generate-audio-09.py`，不改 React。

### 9.2 与 15 秒 `AudioLayer` 的关系

- 不修改 `AudioLayer.tsx`。
- 09 用独立的 `Audio09.tsx`，只播 master。
- 若未来需要 stems 预览，再按 `placement.ts` 的规则加 `mix="stems"`；本轮不做。

### 9.3 校验

- `ffprobe` 确认 master 时长 180.000 s。
- 用 `verify-countdown09.mjs` 比对 cue 表与渲染帧：每个 cue 的 `from` 必须落在镜头内，静默窗口内不得有 cue。
- 渲染后的 mp4 用 `ffprobe` 确认 5400 帧、30 fps、音频 180.000 s。

## 10. 渲染参数

| 参数 | 值 | 说明 |
|---|---|---|
| Composition | `Countdown09` | 1920×1080 / 30 fps / 5400 帧 |
| 编码 | H.264 / yuv420p | 兼容性优先 |
| CRF | 16（终版）/ 20（草稿） | 草稿用 20 换速度 |
| 并发 | 1（SwiftShader）/ 4–8（GPU） | 以实测为准 |
| 图像格式 | PNG（终版）/ JPEG 92（草稿） | PNG 体积大但无压缩伪影 |
| 渲染方式 | 分 3 段：0–1799 / 1800–3599 / 3600–5399 | 避免长任务内存泄漏 |
| 拼接 | `ffmpeg -f concat` | 段间 0 帧重叠，因为帧区间不重叠 |
| 音频 | `-c:a aac -b:a 320k` | master 是 48k/24bit |
| 预估 | 50–110 min/遍（CPU） | 基于 VISUAL-02 的 0.55 s/帧，叠加店内/22 人/雨 |

**分段渲染命令（示例）**

```bash
npx remotion render src/index.ts Countdown09 out/part1.mp4 \
  --frames=0-1799 --codec=h264 --crf=16 --concurrency=1 --gl=swiftshader
```

**不做**：4K、60 fps、ProRes、透明通道。3 分钟垂直切片的交付目标是 1080p/30fps。

## 11. 构建顺序与里程碑

| 里程碑 | 内容 | 产出 | 预估 |
|---|---|---|---:|
| M0 数据冻结 | `timeline09` / `camera09` / `blocking09` / `hud09` / `cues09` 定稿 | JSON + 校验通过 | 3 d |
| M1 技术验证 | T-01 冻结、T-02 拖拽、T-05 音频 | 6 张关键帧 + 1 段 10 s 预览 | 4 d |
| M2 场景资产 | 店内、出租车、道具、22 人 | 可渲染的静态场景 | 8 d |
| M3 动画 | 49 镜 blocking + 表演 | 全片低清预览（540p） | 10 d |
| M4 声音 | BGM/AMB/SFX/VO + master | 180 s master | 3.5 d |
| M5 整合 | 全片 1080p 草稿 + 修正 | 可审片 mp4 | 5 d |
| M6 终版 | 精修 3 处 VISUAL-08 插入 + 调色 + 终混 | 终版 mp4 | 5 d |
| 缓冲 | 返工/渲染失败 | — | 4.8 d |
| **合计** | | | **43.3 人日** |

**单人全职**：约 9 周（43.3 / 5）。**若只做"最小可审片"**：砍掉 E 段 CCTV 三镜（S09-33–35）与 S09-41 环绕，压到约 36 人日 / 7 周；但会失去"系统里没有他"的证据，不建议。

## 12. 风险与工作量

### 12.1 风险表

| # | 风险 | 概率 | 影响 | 缓解 | 回退 |
|---|---|---|---|---|---|
| R-01 | 拖拽时苏晚穿模/关节复活 | 高 | 高 | 先做 T-02；父级刚体 + 碰撞余量；拖拽路径避开出租车 | 改为"抬腋下+抱膝"两段式；再不行改结尾为"只把她推离车道 1 m" |
| R-02 | 22 个 HUD 同屏掉帧 | 中 | 中 | T-03；SVG/Canvas 分级；远景降级为静态贴图 | 只保留 12 个数字，其余用光点代替 |
| R-03 | 店内玻璃反射做不出来 | 中 | 中 | 用 `MeshPhysicalMaterial` + 环境色；不做真实折射 | 玻璃变暗，只保留 HUD 反射；A2 核心镜头降级 |
| R-04 | 悬停雨在画面里看不见 | 中 | 中 | 近景加 20 条带体积的雨滴；用景深虚化区分前后 | 用"雨帘"半透明面片代替 |
| R-05 | 180 秒音频漂移 | 低 | 高 | 单一 master + ffprobe 校验 | 重新烘焙；不改运行时 |
| R-06 | 改 `Traffic` 影响 15 秒版 | 低 | 高 | `frameOverride` 默认 undefined；渲染 15 秒 0/180/330/449 四帧对比 | 复制 `Traffic09.tsx`，接受 200 行重复 |
| R-07 | 渲染时间超预算 | 中 | 中 | 1080p、JPEG 草稿、分段渲染；先渲染 540p 预览 | 降到 720p 草稿；终版仍 1080p |
| R-08 | VISUAL-08 与 3D 角色不匹配 | 中 | 中 | 只做 3 处插入、无台词、固定机位；调色匹配 | 去掉插入，用 3D 近景 + 景深 |
| R-09 | 范围蔓延（想加镜头/加角色） | 高 | 高 | 本文件 §13 的"不做"清单；每个新镜头必须删一个旧镜头 | 回到 49 镜锁定版 |
| R-10 | 字体/字幕缺字 | 低 | 低 | 用现有字体；字幕走 SRT | 烧录字幕改为外挂 |

### 12.2 工作量（WBS）

| 工作包 | 人日 | 备注 |
|---|---:|---|
| 数据与校验 | 3.0 | timeline/camera/blocking/hud/cues + verify 脚本 |
| 摄影机与冻结 | 2.0 | sampleSegments、CameraRig09、worldFrame09 |
| 店内场景 | 3.0 | 40 个 box、货架、冷柜、收银 |
| 出租车与道具 | 2.0 | 出租车、手机、咖啡、伞、包 |
| 22 人 + 冻结姿态 | 2.5 | 9 复用 + 13 剪影 |
| HUD 09 | 2.0 | SVG/Canvas 分级、22 anchor |
| 主角动画 | 6.0 | 49 镜 blocking + 表演 |
| 苏晚/群演动画 | 3.0 | 含冻结快照 |
| 拖拽绑定 | 2.0 | T-02 的主要工作量 |
| 灯光/调色 | 2.0 | 3 个预设 + 镜头微调 |
| 声音 | 3.5 | 见 Audio Plan |
| 整合/渲染/验收 | 5.5 | 3 段渲染 + 拼接 + 修正 |
| 缓冲 | 6.8 | 16% |
| **合计** | **43.3** | |

### 12.3 高难度镜头（优先做测试）

| 镜头 | 难度 | 原因 | 先做什么 |
|---|---|---|---|
| S09-44–46 拖拽 | ★★★★★ | 刚体、穿模、情绪三者叠加 | T-02；先用灰模做 6 帧 |
| S09-28 冻结全景 | ★★★★☆ | 雨、车灯、人物、雾四层都要"停" | T-01；先做静态构图 |
| S09-49 数字星空 | ★★★★☆ | 22 个 HUD + 后拉 + 黑场 | T-03；先做 12 个 |
| S09-06 玻璃反射 | ★★★★☆ | 反射层与实景层要对齐 | T-04；先做 1 张静帧 |
| S09-34–35 CCTV | ★★★☆☆ | Canvas 画面与实景分屏 | 先做 320×180 的 2D 测试 |

### 12.4 可以直接复用的镜头

| 镜头 | 复用来源 | 改动 |
|---|---|---|
| S09-01 | 15 秒 S01 的城市高位 | 机位更高、更长；城市资产原样 |
| S09-15 | 15 秒 S02 的人群横移 | 改为跟拍；人群资产原样 |
| S09-28 | 15 秒 S04 的冻结语法 | 机位/构图全新；冻结逻辑复用 |
| S09-39 | 15 秒 S05 的抬头看数字 | 数字位置从近景背景改为街心头顶 |

## 13. 不做什么（反过度工程化）

1. **不做口型同步**。所有对白在中景/背面/侧脸；近景用 VISUAL-08 且无台词。
2. **不做布料/头发模拟**。冻结姿态用静态几何；主角衣角用 2–3 个骨骼摆动，不做 sim。
3. **不做光追反射**。玻璃用环境色 + 噪声法线；CCTV 用 Canvas 2D。
4. **不做 22 个独立角色模型**。9 个复用 + 13 个剪影；近景只有 3 个完整角色。
5. **不做 4K/60fps**。1080p/30fps 是交付标准。
6. **不做每镜定制灯光**。只有 street/store/frozen 三个预设 + 镜头内微调。
7. **不重建城市**。28 栋建筑、道路、斑马线、路灯、树全部复用。
8. **不做新风格探索**。2.5D 已锁定；HUD 只做信息层；3D 卡通只做角色几何。
9. **不做视频生成模型**。任何"AI 生成一段视频再拼进去"的方案都违反本轮约束。
10. **不在本轮渲染**。本轮只交付前期制作文档；渲染从 M1 开始。

## 14. 验收标准

### 14.1 技术验收

| 项 | 标准 |
|---|---|
| 帧数 | 5400（0–5399） |
| 时长 | 180.000 s |
| 分辨率/帧率 | 1920×1080 / 30 fps |
| 镜头连续性 | 49 镜无空隙、无重叠 |
| 冻结 | 3240 后非主角区域零位移 |
| 数字 | 她的 47→0、他的 9→0 逐帧正确 |
| 对白 | 6 句，无重叠 |
| 音频 | −15.0 LUFS / −1.5 dBTP；两段绝对静默 |
| 15 秒版 | 0/180/330/449 四帧逐像素不变 |

### 14.2 创作验收

| 项 | 标准 |
|---|---|
| 故事 | 开场/发展/冲突/高潮/结尾完整；悬念未揭晓 |
| 因果 | 主角的喊声是她滑倒的第一因；观众能复述 |
| 节奏 | 前 52 秒不急着剪；冻结段反而更碎 |
| 空间 | 人物位置、视线、屏幕方向连续；不越轴 |
| 声音 | 不看画面也能听懂"倒计时—归零—真空—点名" |
| 风格 | 主 2.5D；HUD 不抢戏；VISUAL-08 只做 7 秒插入 |

## 15. 数据校验脚本（计划）

`scripts/verify-countdown09.mjs` 至少检查：

1. `shots` 49 条，首帧 0、末帧 5400，`shots[i].to === shots[i+1].from`。
2. 每镜 10 个字段非空。
3. `segments` 49 条，覆盖所有镜头，`from/to` 与 shots 一致。
4. 她的数字：1830=47、2280=32、2760=16、2880=12、3000=8、3120=4、3240=0。
5. 他的数字：4200=09 … 5280=00，共 10 个值。
6. `cues` 40 条；VO 不重叠；静默窗口内无 cue。
7. `hud09` anchor 数量 = 22 + 2（主角/苏晚）。
8. 15 秒版关键帧快照对比（0/180/330/449）。

脚本不进入渲染链路，只在 CI/本地提交前跑；失败即阻止提交。
