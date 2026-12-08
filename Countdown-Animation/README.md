# ANIM-COUNTDOWN｜15 秒统一视听基础 + 轻量工程骨架

《如果所有人头顶都有一个倒计时》15 秒概念样片的**统一制作基准**与**最小可运行骨架**。

当前阶段（`ANIM-COUNTDOWN-BASE-01/02`）只做三件事：把剧情/分镜/声音/字幕/风格共用规则写成可执行文档，把 Remotion + Three.js + SVG 的工程结构搭起来，把“归零后环境冻结、摄影机可动、主角可动”跑通。BASE-02 只补正两项规范：330 声音硬切规则与风格摄影机适配边界。

**没有做的事**：没有制作任何一种视觉风格版本，没有渲染 15 秒成片，没有生成任何音频文件，没有调用任何视频生成模型。

## 快速开始

```bash
npm install
npm run typecheck   # tsc --noEmit
npm test            # 时间轴/机位/cue/字幕/冻结/文档同步（tsx --test）
npm run dev         # 打开 Remotion Studio 预览（需要浏览器）
```

单帧技术验证（不是成片渲染）：

```bash
npm run still:120   # S02 数字显现段
npm run still:330   # 归零点（冻结首帧）
npm run still:440   # S05 末帧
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
│   ├── 声音脚本与Cue表.md / .csv
│   ├── 双语字幕稿.md / .csv
│   ├── 风格测试共用规范.md
│   └── 技能采用记录.md
├── src/
│   ├── data/                 # 唯一数据源（时间轴 / 机位 / cue / 字幕 / HUD / 群演）
│   ├── lib/                  # 纯函数：时间轴、机位、冻结、倒计时、表演、投影
│   ├── world/                # Three.js 层：城市、群演、主角、摄影机、灯光
│   ├── overlay/              # SVG/HTML 层：倒计时数字、字幕、调试叠层
│   ├── audio/                # 声音轨接口（本轮 manifest 为空 → 不发声）
│   ├── theme/tokens.ts       # 固定 token 与“占位可变”token
│   ├── Countdown15.tsx       # 把一个 15 秒合成拼起来
│   ├── Root.tsx              # 注册 Composition
│   └── index.ts              # registerRoot
├── assets/                   # 角色/音频原始资产（本轮仅占位说明）
├── public/audio/             # 渲染时可读的音频（本轮为空）
├── scripts/emit-docs.mjs     # JSON → CSV/MD 表格，防止文档与代码漂移
├── tests/                    # 无浏览器依赖的规则测试
└── reports/
    ├── 阶段交付报告.md
    └── BASE-02补正交付报告.md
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
| 已实现 | 450 帧时间轴与五段镜头、22 个 2.5D 参考机位关键帧（其他风格可适配）、冻结时钟、倒计时数值与滴答帧、主角动作表、SVG 数字锚点（与 3D 共用投影）、双语字幕层、声音 cue 接口、静帧渲染 |
| 仅规划 | 六种风格版本、真实音频资产、面部表情与口型、衣物二级运动、SRT 导出 |
| 未实现 | 15 秒成片、任何风格渲染、任何视频生成模型调用、任何付费 API |

## 增加一种视觉风格（后续阶段）

1. 复制 `src/world/` 与 `src/overlay/` 到 `src/styles/<style-id>/`，改实现，不改语义。
2. 在 `Root.tsx` 增加一个 `<Composition id="Countdown15-<Style>">`，仍用 450/30/1920×1080。
3. **不允许**复制或修改 `src/data/*.json`；`npm test` 会盯着这件事。
4. 先交 3 张关键帧静帧（S01 中段 / S03 末段 / S05 末帧）过审，再谈动态。

## 接入声音（后续阶段）

1. 把 wav 放进 `public/audio/`。
2. 在 `src/data/audio-manifest.json` 里按 cue id 登记：`{"files": {"BGM-01": "audio/bgm-01.wav"}}`。
3. 不需要改 `AudioLayer.tsx`；时间点、轨道划分都来自 `cues.json`。
4. BGM/AMBIENCE 在 329 后硬切，330 起静音；时间线不做淡出，素材末端最多 5ms 防爆音（见 `cues.json` 的 `cutPolicy`）。
5. 六种风格共用同一套声音 cue 与对白；换风格不换声音结构。

## 依赖与许可提醒

- `remotion` / `@remotion/cli` / `@remotion/three` / `@remotion/media` 4.0.549：Remotion 本体有商业许可条款（个人与小团队免费，规模以上公司需购买），**商用前需自查**。
- `three` 0.187.0（MIT）、`@react-three/fiber` 9.8.2（MIT）、`react` 19.2.9（MIT）。
- 无头渲染默认走 SwiftShader（见 `remotion.config.ts`）；有 GPU 可改 `angle`。
- 本项目**不引入**任何需要 API key 的音频/视频服务。
