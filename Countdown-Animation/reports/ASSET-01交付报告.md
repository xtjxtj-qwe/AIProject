# ASSET-01 交付报告

> 任务书：`Countdown-Animation/tasks/ANIM-COUNTDOWN-ASSET-01_统一角色与声音资产制作.md`
> 基线：`40ba870`（只新增 ASSET-01 任务书）
> 仓库：`xtjxtj-qwe/AIProject`，分支 `main`
> 本轮提交：`4357eb0e4c02d36396e27e7f8bb01180e7f831d7`
> 状态：**已完成，暂停等待 ChatGPT 审核**；没有开始视觉风格测试。

## 1. 结论

ASSET-01 的“真实资产”部分已完成：

- 两句 VO 真实合成并筛选，默认 VO-01 `Microsoft Kangkang`、VO-02 `Microsoft Huihui`；候选与干声保留。
- 原创 BGM、城市环境音、5 组 SFX 全部由代码合成，未使用外部采样库。
- 四轨分轨（VO / BGM / AMBIENCE / SFX）与完整母带均为 `48kHz / 24-bit / 立体声 / 15.000s`。
- 母带实测 **−14.9 LUFS / −1.4 dBTP**；BGM/AMB 330 起数字零；342–371 四轨数字零；330 同帧 SFX 重叠不削波。
- 5 个角色资产（主角、目标女性、3 类群演）与 `sampleCharacterMotion` 表演接口已建立；330 冻结、主角 330–333 零动作、334 起眨眼均通过测试。
- 9 条音频已通过 `audio-manifest.json` 接入 Remotion；`AudioLayer` 交付模式使用完整母带，避免分轨求和比母带低 13.5 dB 的问题。
- 已渲染 **450 帧 / 1920×1080 / 30fps / 15.000s** 的 `out/countdown-15s-baseline.mp4`，含 AAC 48kHz 立体声；MP4 实测 **−14.9 LUFS / −1.3 dBTP**。

**没有做的事**：没有做视觉风格版本，没有做美术精修，没有使用视频生成模型，没有引入付费 API，没有修改 T131，没有开始下一阶段。

## 2. 声音资产

### 2.1 文件与测量

| 文件 | 内容 | LUFS | True Peak | 许可 |
|---|---|---:|---:|---|
| `public/audio/vo-01-zh.wav` | VO-01「那是什么？」 | −20.9 | −4.9 | Windows SAPI 本机合成 |
| `public/audio/vo-02-zh.wav` | VO-02「轮到你了。」 | −21.3 | −4.9 | Windows SAPI 本机合成 |
| `public/audio/bgm-01.wav` | 原创低频悬疑铺底 | −14.9 | −6.0 | 原创代码合成 |
| `public/audio/amb-01.wav` | 合成城市底噪 | −17.8 | −2.4 | 原创代码合成 |
| `public/audio/sfx-01.wav` | 数字显现三次轻点 | −21.1 | −6.0 | 原创代码合成 |
| `public/audio/sfx-02.wav` | 倒计时滴答 | −20.3 | −4.0 | 原创代码合成 |
| `public/audio/sfx-03.wav` | 归零冲击 | −14.7 | −3.0 | 原创代码合成 |
| `public/audio/sfx-04.wav` | 低频空间音 | −21.0 | −12.0 | 原创代码合成 |
| `public/audio/sfx-05.wav` | 最后滴答 | −17.1 | −6.0 | 原创代码合成 |
| `public/audio/stem-vo.wav` | VO 分轨 | −32.0 | −14.9 | 派生 |
| `public/audio/stem-bgm.wav` | BGM 分轨（含 VO-01 避让） | −30.0 | −18.5 | 派生 |
| `public/audio/stem-ambience.wav` | 环境音分轨（含 VO-01 避让） | −35.1 | −17.8 | 派生 |
| `public/audio/stem-sfx.wav` | SFX 分轨 | −27.4 | −6.4 | 派生 |
| `public/audio/countdown-15s-master.wav` | 完整母带 | **−14.9** | **−1.4** | 派生 |

所有音频为 `15.000s / 48000 Hz / 24-bit / 2ch`。`reports/audio/asset-manifest.csv` 与 `reports/audio/measurements.json` 是机器可读版本。

### 2.2 VO 筛选

| 候选 | 音色 | Rate | 干声 | ASR | 决策 |
|---|---|---:|---:|---|---|
| `vo-01-kang-r2` | Kangkang | −2 | 1.021s | 「那是什么」confidence 0.238 | **默认** |
| `vo-01-kang-r1` | Kangkang | −1 | 0.921s | 「那是什么」confidence 0.268 | 备选 |
| `vo-02-hui-r3` | Huihui | −3 | 1.036s | 「轮到你了」confidence 0.599 | **默认** |
| `vo-02-hui-r2` | Huihui | −2 | 0.932s | 「轮到你了」 | 备选 |
| `vo-02-yao-r1` | Yaoyao | −1 | — | 误识别「闻到你了」 | 否决 |

VO-01 实测起点 4.200s、终点 5.184s；VO-02 起点 13.000s、终点 14.016s；均在 cue 区间内。  
**限制**：SAPI 是规则合成，不是真人；没有做人耳主观试听。

### 2.3 330 / 342 规则

| 检查 | 结果 |
|---|---|
| BGM 324–329 RMS | −27.86 dBFS（有声，无向下淡出） |
| BGM 330–341 RMS | −240.00 dBFS（数字零） |
| AMB 324–329 RMS | −33.98 dBFS |
| AMB 330–341 RMS | −240.00 dBFS（数字零） |
| 342–371 四轨 + master | 全部 −240.00 dBFS |
| 330 同帧 SFX 重叠峰值 | −6.53 dBFS，0 clipped |

## 3. 角色资产

| id | 身份 | 高度 | 剪影 | 表演 |
|---|---|---:|---|---|
| `protagonist` | 主角成年男性 | 1.78m | 短发 + 深色外套 | 登记动作；330–333 全零；334 起眨眼 |
| `target` | 目标女性 | 1.68m | 肩长深色头发 + 棕色长外套 | worldFrame 步态；3.2s 低频眨眼；330 睁眼后冻结 |
| `extra-a` | 群演 A | 1.74m | 短夹克 + 单肩包 + 鸭舌帽 | worldFrame 步态 + 眨眼；330 冻结 |
| `extra-b` | 群演 B | 1.80m | 长大衣 + 围巾 | 同上 |
| `extra-c` | 群演 C | 1.66m | 连帽卫衣 + 双肩包 | 同上 |

接口：`sampleCharacterMotion(asset, frame, gait?)` 输出 `rootY / chestPitch / headYaw / headPitch / eyeShift / blink / armL / armR / legL / legR`；渲染层只消费关节量，不自己读帧做动作。  
检查图：`reports/characters/character-sheet.png`、`freeze-contact-sheet.png`、`frame-329/330/333/334/342/352/376/412.png`。  
**限制**：几何体占位，不是最终美术；没有口型、手指、衣物二级运动；目标女性的肩长发由球/盒组合，近景几何感明显。

## 4. Remotion 接入

| 文件 | 改动 |
|---|---|
| `src/data/audio-manifest.json` | 9 条 cue + `master` 路径 |
| `src/audio/AudioLayer.tsx` | `mix="master"` 播放完整母带；`mix="stems"` 用于分轨调试 |
| `src/audio/placement.ts` | 15s 绝对时间线，统一 `from=0`，只限制 `durationInFrames` |
| `src/Countdown15.tsx` / `src/Root.tsx` | 新增 `audioMix` prop，默认 `master` |
| `scripts/props-final.json` | `{"debug":false,"subtitleLang":"zh","audioMix":"master"}` |

**为什么用 master**：9 条 cue 是 pre-master 电平，直接求和约 −27.5 LUFS；母带是 +13.5 dB 再软限幅。交付渲染必须用母带，才能让 MP4 与测量一致。

## 5. 真实测试

| 检查 | 命令 | 结果 |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | **通过，0 error** |
| 规则测试 | `npm test` | **72 tests / 72 pass / 0 fail** |
| 文档生成 | `node scripts/emit-docs.mjs` | **通过：5 csv / 5 md blocks** |
| 文档一致性 | `node scripts/emit-docs.mjs --check` | **通过：5 csv / 5 md blocks** |
| 视频 | ffprobe | 450 帧 / 1920×1080 / 30fps / 15.000s / h264 |
| 音频 | ffprobe | AAC / 48kHz / 2ch / 15.019s（容器 padding） |
| MP4 响度 | ffmpeg ebur128 | **−14.9 LUFS / −1.3 dBTP** |
| 母带响度 | ffmpeg ebur128 | **−14.9 LUFS / −1.4 dBTP** |

## 6. 验收对照

| 任务要求 | 结果 | 证据 |
|---|---|---|
| 两句角色对白 | 完成 | `vo-01-zh.wav`、`vo-02-zh.wav`、`dry/`、`candidates/` |
| 原创 BGM | 完成 | `bgm-01.wav`，代码合成 |
| 城市环境音 | 完成 | `amb-01.wav`，代码合成 |
| 5 组音效 | 完成 | `sfx-01.wav`…`sfx-05.wav` |
| 四轨分轨 | 完成 | `stem-vo/bgm/ambience/sfx.wav` |
| 完整混音 | 完成 | `countdown-15s-master.wav`，−14.9 LUFS / −1.4 dBTP |
| 主角/目标女性/3 类群演 | 完成 | `character-assets.json`、`CharacterFigure`、`CharacterSheet` |
| 可复用表演接口 | 完成 | `sampleCharacterMotion` / `CharacterMotion` |
| 真实音频接入 Remotion | 完成 | `audio-manifest.json`、`AudioLayer`、450 帧 MP4 |
| 15 秒完整音画基准版 | 完成 | `out/countdown-15s-baseline.mp4`；`reports/render/` 拷贝 |
| frame 329/330 硬切 | 通过 | BGM/AMB 330 起 −240 dBFS |
| 342–371 静默 | 通过 | 四轨/母带 −240 dBFS |
| 不擅自改剧情/切点/对白 | 通过 | `cues.json` / `timeline.json` / `subtitles.json` 未改 |
| 不碰 T131 | 通过 | 提交前 `git status` 只含 `Countdown-Animation` |
| 禁用视频生成模型 | 通过 | 全流程 SAPI/代码合成/FFmpeg/Remotion |
| 不引入付费 API | 通过 | 无网络音频服务、无 API Key |
| 真实试听/渲染/测试 | 完成（不含人耳） | MP4、WAV、MP3、测试输出；见 `reports/试听与技术验证.md` |
| 完成后暂停 | 遵守 | 未开始视觉风格测试 |

## 7. 遗留与风险

1. **主观音质未验证**：SAPI 音色偏机械；没有做人耳试听。是否接受默认音色，需要审核者播放候选后判断。
2. **母带 LUFS 偏差**：−14.9 LUFS，比目标 −14 低 0.9 dB；为保护 true peak 与 330 硬切，没有继续硬压。
3. **美术是占位**：角色是几何体，近景（S05）几何感明显；本轮不精修，符合任务边界。
4. **口型不同步**：没有 viseme/口型，VO 与嘴部不同步；明确范围外。
5. **MP4 音频 15.019s**：AAC 编码器 padding；视频 450 帧/15.000s，母带 WAV 15.000s。验收以母带与视频帧数为准。
6. **仓库体积**：`public/audio/` 约 63 MB；未使用 Git LFS；单文件 4.3 MB 未超 GitHub 限制，但仓库会变大。
7. **目标女性眨眼与旧规范**：旧 BASE-01 规范写“本阶段不实现眨眼”，ASSET-01 任务书要求基础表演与冻结；已实现并更新文档说明，不改变冻结规则。
8. **未做风格测试**：六种视觉风格、风格摄影机适配、最终美术均未开始。

## 8. 文件清单（关键）

### 8.1 新增/修改代码

- `src/data/audio-manifest.json`（修改：9 条 + master）
- `src/data/cues.json`（修改：9 条 ready + license/notes）
- `src/data/character-assets.json`（新增：5 角色）
- `src/audio/placement.ts`（新增）
- `src/audio/AudioLayer.tsx`（修改：master/stems 双模式）
- `src/characters/types.ts`（新增）
- `src/characters/performance.ts`（新增）
- `src/characters/CharacterFigure.tsx`（新增）
- `src/characters/CharacterSheet.tsx`（新增）
- `src/world/Protagonist.tsx`（修改：CharacterFigure 薄包装）
- `src/world/AgentFigure.tsx`（修改：archetype 驱动）
- `src/data/crowd.ts`（修改：archetype 分配）
- `src/Countdown15.tsx` / `src/Root.tsx`（修改：audioMix / CharacterSheet）
- `package.json`（修改：test + render:15s + still:character）

### 8.2 新增脚本

- `scripts/generate-voice.ps1`
- `scripts/generate-audio.py`
- `scripts/contact-sheet.filter`
- `scripts/props-final.json`（修改：audioMix）

### 8.3 音频

- `public/audio/vo-01-zh.wav`、`vo-02-zh.wav`
- `public/audio/bgm-01.wav`、`amb-01.wav`
- `public/audio/sfx-01.wav` … `sfx-05.wav`
- `public/audio/stem-vo.wav`、`stem-bgm.wav`、`stem-ambience.wav`、`stem-sfx.wav`
- `public/audio/countdown-15s-master.wav`
- `public/audio/dry/vo-01-zh.wav`、`vo-02-zh.wav`
- `public/audio/candidates/` 4 个候选
- `public/audio/previews/` 5 个 MP3
- `assets/audio/vo-src/` 4 个原始 SAPI WAV
- `reports/audio/measurements.json`、`asset-manifest.csv`、5 张波形图

### 8.4 文档

- `docs/声音资产与混音记录.md`（新增）
- `docs/角色资产与表演接口.md`（新增）
- `docs/ASSET-01技能筛选与工具调研.md`（新增）
- `docs/声音脚本与Cue表.md` / `.csv`（更新：ready 状态、实际文件、master 模式）
- `docs/角色与表演规范.md`（更新：目标女性眨眼说明、实现状态）
- `docs/技能采用记录.md`（更新：ASSET-01 追加）
- `README.md`（更新：ASSET-01、15s 渲染、声音资产）
- `reports/试听与技术验证.md`（新增）
- `reports/ASSET-01交付报告.md`（本文件）

### 8.5 测试与检查图

- `tests/audio.test.mjs`（新增）
- `tests/characters.test.mjs`（新增）
- `tests/cues.test.mjs`（修改：9 条 ready）
- `tests/docs.test.mjs`（修改：新增交付物）
- `reports/characters/character-sheet.png`
- `reports/characters/freeze-contact-sheet.png`
- `reports/characters/frame-329/330/333/334/342/352/376/412.png`
- `reports/stills/asset-f330.png`

### 8.6 渲染

- `out/countdown-15s-baseline.mp4`（本地，gitignore）
- `reports/render/countdown-15s-baseline.mp4`（提交拷贝，4.1 MB）

## 9. 复现命令

```powershell
npm install
npm run typecheck
npm test
npm run docs:emit
npm run docs:check
powershell -ExecutionPolicy Bypass -File scripts/generate-voice.ps1
python scripts/generate-audio.py
npm run render:15s
npm run still:character
```

## 10. 提交与 SHA

- 基线：`40ba870`
- 本轮提交：`4357eb0e4c02d36396e27e7f8bb01180e7f831d7`
- GitHub：`https://github.com/xtjxtj-qwe/AIProject/commit/4357eb0e4c02d36396e27e7f8bb01180e7f831d7`
- 提交后回填本报告的 SHA 会再产生一个“report SHA backfill”提交；最终回答同时给出两个 SHA 与 GitHub 链接。

## 11. 暂停声明

本轮完成后暂停，等待 ChatGPT 审核；不自行开始视觉风格测试、不制作六种风格版本、不修改 T131。
