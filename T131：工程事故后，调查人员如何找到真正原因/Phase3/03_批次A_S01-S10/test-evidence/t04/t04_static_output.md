# T04 · S02 静态与代码检查结果

- 令牌：`T.minFact=15`、`T.note=13`
- 结论：**全部通过**

| # | 检查项 | 期望 | 实测 | 结论 |
|---|---|---|---|---|
| S1-composition | Composition `02-photo-b` 独立存在、150 帧、1920×1080、30fps | id=02-photo-b duration=150 width=1920 height=1080 fps=30 | <Composition id="02-photo-b" component={PhotoB} durationInFrames={150} fps={FPS} width={W} height={H} /> | 通过 |
| S2-timeline | batch-a 十段镜头 from/时长与基线一致，总长 1200 帧 | [(0, 90), (90, 150), (240, 120), (360, 150), (510, 90), (600, 90), (690, 90), (780, 90), (870, 150), (1020, 180)] / total 1200 | [(0, 90), (90, 150), (240, 120), (360, 150), (510, 90), (600, 90), (690, 90), (780, 90), (870, 150), (1020, 180)] / total 1200 | 通过 |
| S3-no-photo | S02 源码不引用任何照片/位图（无 import 图片、无 staticFile、无 <Img>） | 0 处 | 0 处 | 通过 |
| S4-no-deps | 未安装/升级/删除依赖（package.json 与 lockfile 逐字节未变） | 两份文件 SHA-256 与基线一致 | 一致 | 通过 |
| S5-t01-geometry | gusset-b0.ts 与 Gusset.tsx 逐字节未改（Q0 / P1–P4 / B0 相机公式不变） | 两份文件 SHA-256 与开工基线一致 | 一致 | 通过 |
| S6-markers-off | GussetB0 以 markers={false} 调用（T01 测试标记不进正式画面），且杆件关闭 members={false} | markers={false} 且 members={false} | markers={false} / members={false} | 通过 |
| S7-no-numbers | 源码不含任何测量数值（28.98 / 0.69–0.81 / 0.5 in 等），也不把空素材槽称作「缩略图」 | 0 命中 | 0 命中 | 通过 |
| S8-no-dim-text | 所有文字节点不使用 C.dim 承载 | 0 处 | 0 处 | 通过 |
| S9-font-tokens | 三类来源说明用 T.minFact(15)，槽标记用 T.note(13) | 15 / 13 | 文字齐全=True；T.minFact 用量=2，T.note 用量=2 | 通过 |
| S10-s01-intact | S01 画面未改（PhotoArchive.tsx 哈希不变）；S02 不再使用旧 PhotoPlaceholder | PhotoArchive SHA 一致 且 Root 不再渲染 PhotoPlaceholder | PhotoArchive=F59627C91C08A73F；PhotoPlaceholder 引用=0 | 通过 |
