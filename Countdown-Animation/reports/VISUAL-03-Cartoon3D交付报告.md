# VISUAL-03：3D 卡通动画风格测试交付报告

- 任务书：`tasks/COUNTDOWN-VISUAL-03_3D卡通动画风格测试.md`
- 合成 ID：`Countdown15Cartoon3D`
- 画幅 / 帧率 / 时长：1920×1080 / 30fps / 450 帧（15.000s）
- 执行环境：云主机 Linux（本地 Windows 执行环境在本轮末尾离线，代码与渲染在云主机完成；T131 未触碰）
- 交付状态：已完成风格测试成片、关键帧、联系表、测试与报告；等待审核，不进入第四种风格

## 1. 结论

本轮完成了一个**独立可运行的 3D 卡通（Stylized 3D Cartoon）风格测试版**，与已有基准版、2.5D 版、等距 3D 版并存。它不是给旧画面套滤镜，也不是把等距相机往后拉：

- 使用 `THREE.PerspectiveCamera` 的透视投影，近大远小明确；S01 高位建立、S02 横向滑轨、S03 推近目标女性、S04 绕过冻结人群转向主角、S05 近景推近主角。
- 城市有真实体积：道路、双侧人行道、斑马线、35 栋体块建筑、程序化窗格、屋顶、雨棚、树、路灯、长椅、花坛、护柱；S05 方向补了街区天际线。
- 角色为约 4.5 头身、胶囊四肢、大眼白+瞳孔、简化鼻/嘴的卡通造型；主角深色短外套+短发，目标女性橙色长外套+肩长发，群演通过身高、配色、发型、配饰区分。
- 330 后除主角外全部冻结；主角继续按现有 `performance.ts` 眨眼、转头、抬头。HUD 仍按 `hud.json` 锚点投影；329=`00:01`，330=`00:00`。
- 声音全程只使用 `AudioLayer mix="master"`，原样复用 `public/audio/countdown-15s-master.wav`，没有重新生成、重混或修改。

## 2. 与前两版的边界

| 项目 | VISUAL-01 2.5D | VISUAL-02 等距 3D | 本轮 VISUAL-03 |
| --- | --- | --- | --- |
| 投影 | 分层平面 + 2D 虚拟摄影机 | 正交等距，无灭点 | **透视相机，有灭点** |
| 空间 | 前后层片 | 3D 体块但固定等距视角 | **3D 体块 + 可移动透视机位** |
| 角色 | 分层剪纸/部件 | 低面数色块，写实比例 | **约 4.5 头身卡通比例** |
| 材质/光照 | 分层材质 + ACES | flatShading + 等距主光 | **MeshToonMaterial + 暖主光/冷补光** |
| 复用 | 自有 | 自有 | **复用 `isometric/data.ts` 世界布局数据，但相机、渲染、角色、HUD 全部新写** |

> 说明：复用布局数据是为了避免重复造 35 栋街区；本轮没有复用等距相机、正交投影或等距成品画面。透视机位和卡通角色/材质是本轮新增的核心。

## 3. 实现文件

全部位于 `Countdown-Animation/src/styles/cartoon3d/`：

- `camera.ts`：五段机位、边界连续、CPU 透视投影。
- `CartoonCameraRig.tsx`：每帧把 `sampleCartoonCamera(frame)` 写入透视相机，不使用 `useFrame`。
- `CartoonCity.tsx`：体块街区、程序化窗格、屋顶、雨棚、树、路灯、长椅、花坛、护柱、S05 天际线。
- `CartoonFigure.tsx`：卡通角色与五官/发型/配饰。
- `CartoonCrowd.tsx`：群演 `worldFrame` 冻结、主角真实帧。
- `CartoonTraffic.tsx`：行驶车 + 停放车，全部 `worldFrame`。
- `CartoonAmbient.tsx`：云、鸟、固定 seed 树叶，全部 `worldFrame`。
- `CartoonHud.tsx`：`hud.json` 锚点 + 透视投影 + 卡通牌。
- `CartoonLighting.tsx` / `CartoonAtmosphere.tsx`：暖主光、冷补光、半球光、软阴影、暗角。
- `CountdownCartoon3D.tsx`：主合成。
- `theme.ts`：本风格配色。

共享改动：

- `src/Root.tsx`：新增 `Countdown15Cartoon3D`，保留全部旧 Composition。
- `package.json`：新增 `render:cartoon3d` 与 `tests/cartoon3d.test.mjs`。
- `tests/cartoon3d.test.mjs`：8 项专项测试。
- `tests/docs.test.mjs` / `scripts/emit-docs.mjs`：仅把文档哈希/CSV 比较按 LF 规范化，修复 Windows CRLF / Linux LF 的误报；不改变基准正文。
- `README.md`、`docs/技能采用记录.md`：追加 VISUAL-03 说明。

## 4. 帧级时间线（不变）

| 段落 | 帧 | 内容 | 相机 |
| --- | --- | --- | --- |
| S01 | 0–89 | 城市日常 | 高点下降到街面，透视建立 |
| S02 | 90–179 | 数字显现 | 横向滑轨，三块 S02 HUD 102/120/140 起 |
| S03 | 180–329 | 最后五秒 | 持续推近目标女性；329=`00:01` |
| S04 | 330–389 | 世界静止 | 330 归零；相机继续绕行/转向主角，环境/群演冻结 |
| S05 | 390–449 | 轮到你了 | 近景推近主角；420 起 `00:09` |

边界：90/180/330/390 为切点；330 与 390 两侧关键帧逐值一致。330 起 BGM/城市环境音硬切静默；342–371 全轨静默——直接复用既有 master，未在视觉层改动。

## 5. 产物

- 成片：`reports/render/countdown-15s-cartoon3d.mp4`
- 无声渲染：`reports/render/countdown-15s-cartoon3d-silent.mp4`
- 关键帧（均从最终成片逐帧抽取）：`reports/stills/visual03-f020.png`、`f090`、`f150`、`f300`、`f330`、`f366`、`f390`、`f449`
- 联系表：`reports/render/visual03-cartoon3d-contact-sheet.png`（8 帧，4×2）
- 本报告：`reports/VISUAL-03-Cartoon3D交付报告.md`

渲染命令（云主机无 GPU，使用系统 Chromium + ANGLE）：

```bash
npx remotion render src/index.ts Countdown15Cartoon3D reports/render/countdown-15s-cartoon3d-silent.mp4 \
  --props=scripts/props-final.json --overwrite --concurrency=1 --muted --bundle-cache=false \
  --gl=angle --browser-executable=/usr/local/bin/chromium

ffmpeg -y -i reports/render/countdown-15s-cartoon3d-silent.mp4 \
  -i public/audio/countdown-15s-master.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart \
  reports/render/countdown-15s-cartoon3d.mp4
```

## 6. 真实测试与测量

- `npx tsc --noEmit`：通过（exit 0）。
- `npx tsx --test tests/cartoon3d.test.mjs`：**8/8 通过**（机位边界、透视投影、城市体量、HUD 时点、冻结、纯代码、音频复用）。
- `npm test`：**97/97 通过**（全量，含既有 timeline / camera / freeze / audio / docs / 2.5D / 等距测试）。
- `npm run docs:check`：通过（5 CSV + 5 Markdown 块）。
- 音频 SHA256：`b637edb911fa6ca2b140619f2c5c67efebf4fbb16b6d86c782361843df89023e`；时长 15.000s。
- 成片探测：`1920×1080 / H.264 / 30fps / 450 帧 / 15.000s；AAC 48kHz 立体声；13,620,384 bytes；SHA256 6aab0852b1445708217056f1ed4900a82c503d8b9c1c17ce67d10534f6a4d8f9`。
- 静默规则实测（最终 MP4 音轨）：342–371 帧（11.400–12.367s）`max_volume=-69.5dB`、`mean_volume=-91.0dB`，为 AAC 噪声底；330–341 帧 SFX 窗口 `max_volume=-1.3dB`，说明归零冲击音仍在、其后确实切断。

> 说明：`tests/docs.test.mjs` 与 `scripts/emit-docs.mjs` 只对行尾做 LF 规范化，避免同一正文在 Windows/Linux 出现不同 SHA；基准正文没有改写。

## 7. 已知问题（本轮风格测试不修）

1. **角色面部仍是风格测试级**：大眼白在 S05 抬头近景时偏“玩偶”，原因是头部仰角+大眼睛的透视；表情可读，但不够细腻。
2. **S01 仍是偏高位的建立镜头**，虽然透视明显，但构图接近“俯瞰城市”；S02 起才完全是街面透视。
3. **建筑/车辆是简化体块**：窗格是几何体，没有招牌文字、店面细节；车辆偏玩具化。
4. **S05 背景是补的天际线体块**，用于封住街道尽头；不是精细城市背景。
5. **没有做美术精修**：没有毛发、布料、面部绑定、景深、体积光、复杂材质；符合任务“先完整、可辨认、风格明确”的优先级。

## 8. 边界与许可

- 所有新增代码/报告/静帧/成片均在 `Countdown-Animation/` 内；没有修改 T131。
- 未使用 Sora、Veo、Kling、Seedance 或任何视频生成模型；未引入付费 API、付费订阅、需要 API Key 的服务。
- 未新增第三方素材；Three.js（MIT）、React（MIT）、Remotion 本体商业条款沿用仓库既有提醒。
- 声音只读既有 master；没有重新生成 VO/BGM/环境音/SFX，没有重混。

## 9. 提交

- 代码与素材提交：`1a2e85468f788299a6be3b73b57ea4903cf391a7`
- 报告回填提交：本报告所在 HEAD（提交信息 `docs: add VISUAL-03 cartoon 3D delivery report`）
- 仓库：`https://github.com/xtjxtj-qwe/AIProject`
- 状态：**等待审核，不自动进入第四种风格**
