# T131 Phase3 批次A · T02 字号 / 颜色令牌清单

由 `font_color_scan.py` 静态解析 `src/` 全部 `.ts/.tsx` 生成，未渲染任何帧。

阈值：`T.minFact = 15`（事实 / 免责 / 数据解释）、`T.note = 13`（注记 / 脚注 / 图形标签）。

## 1. 总览（改前 → 改后）

| 项目 | 改前 | 改后 |
|---|---|---|
| 文字节点数 | 58 | 58 |
| 违规项 | 28 | 0 |
| `C.dim` 引用总数 | 39 | 15 |
| 其中落在文字节点行 | 22 | 0 |
| 十六进制色值字面量 | 8 | 8 |

### 1.1 字号分布（按解析后的像素值）

| 字号 | 改前节点数 | 改后节点数 |
|---|---|---|
| 10 | 2 | 0 |
| 11 | 4 | 0 |
| 12 | 8 | 0 |
| 13 | 13 | 15 |
| 14 | 11 | 9 |
| 15 | 8 | 22 |
| 16 | 1 | 1 |
| 17 | 1 | 1 |
| 18 | 1 | 1 |
| 20 | 2 | 2 |
| 22 | 1 | 1 |
| 24 | 2 | 2 |
| 26 | 1 | 1 |
| 28 | 1 | 1 |
| 30 | 1 | 1 |
| 38 | 1 | 1 |

改后最小字号 **13px**，为 `T.note`；不存在 < 13px 的信息性文字。

## 2. 全部文字节点（改后状态）

| 文件:行 | 字号 | 颜色 | 文字 | 语义分类 | 判定 |
|---|---|---|---|---|---|
| `src/components/Gusset.tsx:191` | 14 | sub | BBOX 680×620（含杆件伸出段，非板面轮廓） | 注记/脚注/图形标签 | 通过 |
| `src/components/Gusset.tsx:201` | 15 | sub | … | 装饰 | 通过 |
| `src/components/Gusset.tsx:217` | 15 | amber | … | 装饰 | 通过 |
| `src/components/Gusset.tsx:225` | 14 | amber | 自由边 B→C · x=760 · y=280–580 | 装饰 | 通过 |
| `src/components/Minimap.tsx:41` | 13（T.note） | sub | 全桥定位 | 镜头级标识 | 通过 |
| `src/components/Minimap.tsx:55` | 13（T.note） | sub | … | 注记/脚注/图形标签 | 通过 |
| `src/components/PhotoPlaceholder.tsx:68` | 30 | sub | 素材位待置入 | 事实/免责/数据解释 | 通过 |
| `src/components/PhotoPlaceholder.tsx:71` | 20 | sub | C1 · MVC-010F | 事实/免责/数据解释 | 通过 |
| `src/components/PhotoPlaceholder.tsx:77` | 16 | sub | … | 事实/免责/数据解释 | 通过 |
| `src/components/PhotoPlaceholder.tsx:85` | 15（T.minFact） | sub | 占位镜头 · 不含任何历史照片或仿制影像 | 事实/免责/数据解释 | 通过 |
| `src/components/Sheet.tsx:38` | 14 | sub | … | 镜头级标识 | 通过 |
| `src/components/Sheet.tsx:52` | 38 | text | … | 事实/免责/数据解释 | 通过 |
| `src/components/Sheet.tsx:67` | 18 | sub | … | 事实/免责/数据解释 | 通过 |
| `src/components/Sheet.tsx:92` | 15（T.minFact） | sub | … | 事实/免责/数据解释 | 通过 |
| `src/scenes/BridgeOverview.tsx:91` | 15 | sub | 1,907 ft ／ 581 m | 事实/免责/数据解释 | 通过 |
| `src/scenes/BridgeOverview.tsx:101` | 15（T.minFact） | sub | 坍塌段 ≈ 1,000 ft | 事实/免责/数据解释 | 通过 |
| `src/scenes/BridgeOverview.tsx:131` | 20 | blue | U10 | 事实/免责/数据解释 | 通过 |
| `src/scenes/BridgeOverview.tsx:134` | 13 | sub | 主桁节点 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/EndGrid.tsx:106` | 15 | p > 0.5 ? text : sub | … | 事实/免责/数据解释 | 通过 |
| `src/scenes/EndGrid.tsx:109` | 22 | p > 0.5 ? (g.key === "det" ? amber : text) : sub | … | 事实/免责/数据解释 | 通过 |
| `src/scenes/EndGrid.tsx:121` | 15（T.minFact） | sub | … | 事实/免责/数据解释 | 通过 |
| `src/scenes/EndGrid.tsx:133` | 15 | sub | 合计 | 事实/免责/数据解释 | 通过 |
| `src/scenes/EndGrid.tsx:136` | 28 | text | 16 | 事实/免责/数据解释 | 通过 |
| `src/scenes/EndGrid.tsx:143` | 15（T.minFact） | sub | 「未见可检出位移」只表示照片上看不出来，不等于该处绝对没有变形。 | 事实/免责/数据解释 | 通过 |
| `src/scenes/MeasureSteps.tsx:23` | 15 | sub | … | 注记/脚注/图形标签 | 通过 |
| `src/scenes/MeasureSteps.tsx:26` | 26 | text | … | 事实/免责/数据解释 | 通过 |
| `src/scenes/MeasureSteps.tsx:31` | 15（T.minFact） | sub | … | 事实/免责/数据解释 | 通过 |
| `src/scenes/MeasureSteps.tsx:66` | 15（T.minFact） | sub | 若板未弯，这条边应落在此线上 | 事实/免责/数据解释 | 通过 |
| `src/scenes/MeasureSteps.tsx:73` | 13（T.note） | sub | 零点 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/MeasureSteps.tsx:151` | 13（T.note） | sub | 正投影平面 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/MeasureSteps.tsx:207` | 15（T.minFact） | sub | 已知尺寸（比例标定用） | 事实/免责/数据解释 | 通过 |
| `src/scenes/MeasureSteps.tsx:210` | 17 | sub | 数值暂不展示 | 事实/免责/数据解释 | 通过 |
| `src/scenes/MeasureSteps.tsx:213` | 15（T.minFact） | sub | 标定对象已确认：节点板边缘竖向跨度 | 事实/免责/数据解释 | 通过 |
| `src/scenes/MeasureSteps.tsx:260` | 15 | amber | Δ | 事实/免责/数据解释 | 通过 |
| `src/scenes/MeasureSteps.tsx:268` | 15（T.minFact） | sub | 弯曲幅度已放大，非真实比例 | 事实/免责/数据解释 | 通过 |
| `src/scenes/NodeLayers.tsx:40` | 14 | sub | 全桥 | 镜头级标识 | 通过 |
| `src/scenes/NodeLayers.tsx:64` | 14 | text | 上弦杆 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/NodeLayers.tsx:69` | 14 | text | 受压斜杆 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/NodeLayers.tsx:72` | 13（T.note） | sub | 实线加粗 = 受压侧 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/NodeLayers.tsx:77` | 14 | text | 受拉斜杆 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/NodeLayers.tsx:80` | 13（T.note） | sub | 虚线 = 受拉侧 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/NodeLayers.tsx:92` | 13（T.note） | sub | 上弦 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/NodeLayers.tsx:118` | 14 | blue | U10 East · 内侧 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/NodeLayers.tsx:121` | 15（T.minFact） | sub | 内侧即西侧板 | 事实/免责/数据解释 | 通过 |
| `src/scenes/NodeLayers.tsx:124` | 15（T.minFact） | sub | 端部 = 这页要测量的那条边 | 事实/免责/数据解释 | 通过 |
| `src/scenes/NodeLayers.tsx:131` | 13（T.note） | sub | 板形区分 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/NodeLayers.tsx:142` | 13 | blue | East 圆角 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/NodeLayers.tsx:153` | 13 | sub | West 切角 + 斜纹 | 注记/脚注/图形标签 | 通过 |
| `src/scenes/RangeResult.tsx:43` | 15（T.minFact） | sub | 弯曲幅度已放大，非真实比例 | 事实/免责/数据解释 | 通过 |
| `src/scenes/RangeResult.tsx:53` | 13（T.note） | sub | … | 注记/脚注/图形标签 | 通过 |
| `src/scenes/RangeResult.tsx:58` | 13（T.note） | sub | in | 注记/脚注/图形标签 | 通过 |
| `src/scenes/RangeResult.tsx:68` | 24 | amber | 0.69 | 事实/免责/数据解释 | 通过 |
| `src/scenes/RangeResult.tsx:71` | 24 | amber | 0.81 | 事实/免责/数据解释 | 通过 |
| `src/scenes/RangeResult.tsx:89` | 15 | text | 朝西 | 事实/免责/数据解释 | 通过 |
| `src/scenes/RangeResult.tsx:92` | 13（T.note） | sub | towards the west | 注记/脚注/图形标签 | 通过 |
| `src/scenes/RangeResult.tsx:99` | 15（T.minFact） | sub | 这是区间，不是单值：报告给的是估计范围，不能据此指认某一个具体端点。 | 事实/免责/数据解释 | 通过 |
| `src/t01/GussetTestCard.tsx:39` | 14 | sub | T01 组件测试卡 ｜ 非正式镜头 | 装饰 | 通过 |
| `src/t01/GussetTestCard.tsx:42` | 13 | sub | {`scale=$… · bow=$… · markers=$… · 仅用于组件几何验证 | 注记/脚注/图形标签 | 通过 |

## 3. 低于 13px 的文字节点

无。全部文字节点 ≥ 13px。

## 4. 事实 / 免责 / 数据解释类文字字号统计（改后）

| 字号 | 节点数 |
|---|---|
| 38 | 1 |
| 30 | 1 |
| 28 | 1 |
| 26 | 1 |
| 24 | 2 |
| 22 | 1 |
| 20 | 2 |
| 18 | 1 |
| 17 | 1 |
| 16 | 1 |
| 15 | 19 |

共 31 条，最小字号 **15px**（阈值 15px）。

## 5. `C.dim` 使用位置与语义

| 文件:行 | 用途 | 代码上下文 |
|---|---|---|
| `src/components/Gusset.tsx:54` | 线条 / 描边 / 点（非信息元素） | <circle key={`r${r}-${c}`} cx={rx} cy={ry} r={2.6} fill="none" stroke={C.dim} st |
| `src/components/Gusset.tsx:156` | 线条 / 描边 / 点（非信息元素） | <circle key={i} cx={p.x} cy={p.y} r={3.2} fill="none" stroke={C.dim} strokeWidth |
| `src/components/Gusset.tsx:187` | 线条 / 描边 / 点（非信息元素） | stroke={C.dim} |
| `src/components/Minimap.tsx:40` | 线条 / 描边 / 点（非信息元素） | <rect x={x} y={y} width={w} height={h} rx={2} fill={C.bg} stroke={C.dim} strokeW |
| `src/components/PhotoPlaceholder.tsx:52` | 线条 / 描边 / 点（非信息元素） | <rect x={boxX} y={boxY} width={boxW} height={boxH} fill={C.panel} stroke={C.dim} |
| `src/components/PhotoPlaceholder.tsx:84` | 线条 / 描边 / 点（非信息元素） | <line x1={PAD} y1={1004} x2={PAD + (W - PAD * 2) * barW} y2={1004} stroke={C.dim |
| `src/scenes/EndGrid.tsx:70` | 线条 / 描边 / 点（非信息元素） | stroke={g.key === "nop" ? C.rule : g.key === "det" ? C.text : C.dim} |
| `src/scenes/EndGrid.tsx:77` | 线条 / 描边 / 点（非信息元素） | <line key={k} x1={x + 10 + k * 20} y1={y + CELL} x2={x + 10 + k * 20 + 40} y2={y |
| `src/scenes/EndGrid.tsx:102` | 线条 / 描边 / 点（非信息元素） | stroke={g.key === "nop" ? C.rule : C.dim} |
| `src/scenes/MeasureSteps.tsx:123` | 线条 / 描边 / 点（非信息元素） | stroke={C.dim} |
| `src/scenes/MeasureSteps.tsx:134` | 线条 / 描边 / 点（非信息元素） | return <line key={`h${k}`} x1={corners[0][0]} y1={yA} x2={corners[1][0]} y2={yB} |
| `src/scenes/MeasureSteps.tsx:139` | 线条 / 描边 / 点（非信息元素） | return <line key={`v${k}`} x1={xA} y1={corners[0][1]} x2={xB} y2={corners[3][1]} |
| `src/scenes/NodeLayers.tsx:105` | 线条 / 描边 / 点（非信息元素） | return <circle key={`${r}-${c}`} cx={cx} cy={cy} r={2.6} fill="none" stroke={C.d |
| `src/scenes/NodeLayers.tsx:149` | 线条 / 描边 / 点（非信息元素） | <line key={i} x1={1180 + i * 14} y1={616} x2={1180 + i * 14 + 28} y2={520} strok |
| `src/scenes/RangeResult.tsx:52` | 线条 / 描边 / 点（非信息元素） | <line x1={v(t)} y1={AY} x2={v(t)} y2={AY + 9} stroke={C.dim} strokeWidth={1} /> |

规则：`C.dim` 只允许出现在纯装饰元素与 T01 测试标记层；不得承载事实句、免责句、数据解释或有效注记。

改后 `C.dim` 落在文字节点上的数量为 **0**；上表 15 处引用全部为线条 / 描边 / 点，无一处承载文字。

## 6. 保留的例外及理由

### 6.1 装饰类（不设字号下限）

| 文件:行 | 字号 | 颜色 | 文字 | 理由 |
|---|---|---|---|---|
| `src/components/Gusset.tsx:201` | 15 | sub | … | T01 测试标记层的 Q0 顶点标号，仅测试卡开启 |
| `src/components/Gusset.tsx:217` | 15 | amber | … | T01 测试标记层的 P1–P4 锚点标号，仅测试卡开启 |
| `src/components/Gusset.tsx:225` | 14 | amber | 自由边 B→C · x=760 · y=280–580 | T01 测试标记层的自由边标注，仅测试卡开启 |
| `src/t01/GussetTestCard.tsx:39` | 14 | sub | T01 组件测试卡 ｜ 非正式镜头 | T01 测试卡角标「非正式镜头」，不进正式画面 |

### 6.2 镜头级标识与图形标签（13–14px，未提升到 15px）

| 文件:行 | 字号 | 颜色 | 文字 | 为何按注记处理 |
|---|---|---|---|---|
| `src/components/Gusset.tsx:191` | 14 | sub | BBOX 680×620（含杆件伸出段，非板面轮廓） | 包围盒尺寸与性质说明（BBOX 680×620，含杆件伸出段、非板面轮廓），承载几何信息，按注记口径判定（14px ≥ T.note 13px）；补正说明：V1.0 判为 deco 属误分类 |
| `src/components/Minimap.tsx:41` | 13（T.note） | sub | 全桥定位 | 缩略图标题「全桥定位」，镜头级标识而非事实句 |
| `src/components/Minimap.tsx:55` | 13（T.note） | sub | … | 缩略图区域名（当前观察区域），图形元素标签 |
| `src/components/Sheet.tsx:38` | 14 | sub | … | 栏目名 kicker，镜头级标识 |
| `src/scenes/BridgeOverview.tsx:134` | 13 | sub | 主桁节点 | 「主桁节点」为 U10 的部件类别标注，非数值解释 |
| `src/scenes/MeasureSteps.tsx:73` | 13（T.note） | sub | 零点 | 零点的位置标签，数据标签 |
| `src/scenes/MeasureSteps.tsx:151` | 13（T.note） | sub | 正投影平面 | 「正投影平面」为图形元素标签 |
| `src/scenes/NodeLayers.tsx:40` | 14 | sub | 全桥 | 第一级视图名「全桥」 |
| `src/scenes/NodeLayers.tsx:64` | 14 | text | 上弦杆 | 构件名标签「上弦杆」 |
| `src/scenes/NodeLayers.tsx:69` | 14 | text | 受压斜杆 | 构件名标签「受压斜杆」 |
| `src/scenes/NodeLayers.tsx:72` | 13（T.note） | sub | 实线加粗 = 受压侧 | 编码图例「实线加粗 = 受压侧」 |
| `src/scenes/NodeLayers.tsx:77` | 14 | text | 受拉斜杆 | 构件名标签「受拉斜杆」 |
| `src/scenes/NodeLayers.tsx:80` | 13（T.note） | sub | 虚线 = 受拉侧 | 编码图例「虚线 = 受拉侧」 |
| `src/scenes/NodeLayers.tsx:92` | 13（T.note） | sub | 上弦 | 部件名标签「上弦」 |
| `src/scenes/NodeLayers.tsx:118` | 14 | blue | U10 East · 内侧 | 节点标识标签 U10 East · 内侧（定位框标注） |
| `src/scenes/NodeLayers.tsx:131` | 13（T.note） | sub | 板形区分 | 分区对照小标题；D-03 已定改名为「东西分区标识」，改字属内容变更，本轮不动 |
| `src/scenes/NodeLayers.tsx:142` | 13 | blue | East 圆角 | 东侧板标注 East 圆角（定位框内标注） |
| `src/scenes/NodeLayers.tsx:153` | 13 | sub | West 切角 + 斜纹 | 西侧板标注 West 切角 + 斜纹 |
| `src/scenes/RangeResult.tsx:53` | 13（T.note） | sub | … | 刻度数值 0.60–0.90，数据标签 |
| `src/scenes/RangeResult.tsx:58` | 13（T.note） | sub | in | 单位标签 in |
| `src/scenes/RangeResult.tsx:92` | 13（T.note） | sub | towards the west | 方向英文译文 towards the west |
| `src/t01/GussetTestCard.tsx:42` | 13 | sub | {`scale=$… · bow=$… · markers=$… · 仅 | 测试卡参数读数（scale / bow / markers）与用途说明，承载实测参数信息，按注记口径判定（13px ≥ T.note 13px）；补正说明：V1.0 判为 deco 属误分类 |

## 7. 违规项与最终结果

- 改前违规 **28** 项（分类表 v2 口径；V1.0 分类表口径为 25 项，差额 3 项见第 8 节），改后 **0** 项。
- 未登记分类：改前 0，改后 0。
- `C.dim` 引用：改前 39 处（其中文字节点 22 处），改后 15 处（其中文字节点 0 处）。
- 结论：不存在低于 13px 的信息性文字；不存在低于 15px 的事实 / 免责文字；不存在 `C.dim` 承载信息性文字。

## 8. 补正记录（V1.1）：3 个信息性节点由 deco 修正为 note

复核发现 3 个承载信息性内容的文字节点被 V1.0 分类表判为 deco（装饰），并因此仍在使用 `C.dim`。
分类修正为 note（信息性注记），颜色改为 `C.sub`；文字、字号、位置、布局一律未动。

| 文件:行 | 分类 v1 | 颜色 改前 | 字号 改前 | 分类 v2 | 颜色 改后 | 字号 改后 |
|---|---|---|---|---|---|---|
| `src/components/Gusset.tsx:191` | deco | C.dim | 14 | note | C.sub | 14 |
| `src/scenes/MeasureSteps.tsx:23` | deco | C.dim | 15 | note | C.sub | 15 |
| `src/t01/GussetTestCard.tsx:42` | deco | C.dim | 13 | note | C.sub | 13 |

口径说明：同一份扫描数据套用 v2 分类表复判后，改前违规数为 28（25 + 上述 3 个节点均属「`C.dim` 承载信息性文字」）。
本文档前后两列统一使用 v2 分类表，避免两份文件各用一套口径。
