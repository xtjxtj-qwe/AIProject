# T06 · S04 静态与边界检查

- 结论：**14/14 通过**（all_pass = True）

## T1-composition — 通过

- 判据：04-node 仍为 150 帧；batch-a 仍为 1200 帧；十段 from/时长完全不变
- 期望：`"timeline == 十段原表，node=150，batch=1200"`
- 实测：`{"timeline": [[0, 90], [90, 150], [240, 120], [360, 150], [510, 90], [600, 90], [690, 90], [780, 90], [870, 150], [1020, 180]], "total": 1200, "node_150": true, "batch_1200": true}`

## T2-l1-inherit-s03 — 通过

- 判据：L1 沿用 S03 末帧取景（x=−50 / w=1760 / y=306 / h=164），U10 锚点 x 与 S03 末帧一致
- 期望：`"Truss 参数命中；S03 BX=100 BW=1760 pan 终点 −150；U10 锚点 955.71"`
- 实测：`{"l1_truss": true, "s03_consts": true, "node_x": 955.71, "s03_node_x": 955.71}`

## T3-u10-box — 通过

- 判据：U10 框以 NODE_X 为锚、尺寸 132×173、y=297…470，与 S03 末帧同框
- 期望：`"x={NODE_X - 66}、y=297、w=132、h=173"`
- 实测：`"命中"`

## T4-l3-reuse-b0 — 通过

- 判据：L3 与 S05 共用 T01 的 GussetB0 与 gusset-b0 坐标换算（同一 FREE_EDGE、同一 b0ToLocal），不自建板件轮廓
- 期望：`"两文件同一条 gusset-b0 import；S04 用 <GussetB0 camera={cam} …>；两文件 L() 定义逐字相同；无自建板路径"`
- 实测：`{"import": true, "gusset_b0_s04": true, "gusset_b0_s05": true, "local_same": true, "no_own_plate": true}`

## T5-camera — 通过

- 判据：相机推进：camT 线性 78→138；倍率 0.86→1.00；锚点为自由边上端 B(760,280)，屏幕锚 (955.71,400)→(1060,430)；L2 用同一平移跟随；末帧 translate/scale 与 S05 首帧逐项相等
- 期望：`"camT/s/B0_B/anchorScreen 两条/xf 命中；L2 transform 跟随；末帧 cameraTransform == S05 首帧 cameraTransform"`
- 实测：`{"camT": true, "s": true, "anchorB0": true, "anc_x": true, "anc_y": true, "xf": true, "l2_follow": true, "tf_s04_last": [600.0, 300.0, 1.0], "tf_s05_first": [600.0, 300.0, 1.0], "tf_equal": true}`

## T6-gussetend-defaults — 通过

- 判据：GussetEnd 新增的铆钉可选参数默认值 = 历史硬编码（列 108+40c 且 rx>266 跳过 → 4 列；行 162+26r ×9；r=2.6；列不透明度 1）；默认分支仍走同一套绘制
- 期望：`"四组默认值命中；rx>EDGE_X−34 过滤保留；opacity 0.9 保留"`
- 实测：`{"cols": true, "rows": true, "r": true, "filter": true, "opacity": true}`

## T7-rivets-same-as-s05 — 通过

- 判据：铆钉阵列与 S05 逐点同源：8 列 × 9 行、等距 32/32（B0）、r=3.2；常量无帧依赖（不增减、不换半径）；旧「8→4 列过渡」常量已删除
- 期望：`"RV_COLS/RV_ROWS/RV_R 三条常量在 S04 与 S05 逐字相同；无 frame 依赖；旧 rvT/P8/P4/rivetColOpacity 0 命中；双层 map 生成圆点"`
- 实测：`{"same": true, "no_frame_dep": true, "old_gone": true, "ring_map": true, "cols": 8, "rows": 9, "r": 3.2}`

## T8-highlight-schedule — 通过

- 判据：上弦 30–46 / 受压 46–62 / 受拉 62–74：进入后退出，结束即恢复普通状态
- 期望：`"30/38/40/46、46/52/56/62、62/68/70/74"`
- 实测：`{"hiChord": [30, 38, 40, 46], "hiComp": [46, 52, 56, 62], "hiTens": [62, 68, 70, 74]}`

## T9-edge-highlight — 通过

- 判据：端部蓝边 122–132 沿自由边升起、132–138 退回白色描边；蓝色为叠加描边，屏幕线宽恒 2px；138 帧起不再变化（末 12 帧静止）
- 期望：`"edgeHi 表达式命中；stroke=C.blue 且 strokeWidth=2/s；138 帧与 149 帧 edgeHi 均为 0"`
- 实测：`{"edgeHi": true, "blue_2px": true, "edgeHi_at_138": 0.0, "edgeHi_at_149": 0.0}`

## T10-comp-leg — 通过

- 判据：受压斜杆由 B0 顶点生成（起点 405,272 / 435,304 贴板左上角 A(420,288)），与下弦段、上弦带同为 B0 同源三角形，全程显示、无「先出现再退出」
- 期望：`"COMP_LEG / CHORD_LOW / CHORD_TOP 三条 polygon 命中；起点距 A ≤20px；旧 compLeg 淡出表达式 0 命中"`
- 实测：`{"COMP_LEG": true, "CHORD_LOW": true, "CHORD_TOP": true, "start_near_A": true, "no_exit_fade": true}`

## T11-copy — 通过

- 判据：分区标识口径、构件标签与全桥/上弦标注齐全；禁用旧写法；画面不出现铆钉数量说明
- 期望：`"11 条必现全部命中；5 条禁用 0 命中"`
- 实测：`{"missing": [], "forbidden": []}`

## T12-typography — 通过

- 判据：事实 15px、强调名 20px；不使用 13px 注记；C.dim 不承载文字
- 期望：`"最小字号 = 15；C.dim 文字 = 0"`
- 实测：`{"sizes": [15, 20], "tokens": [15], "dim_text": []}`

## T13-motion-api — 通过

- 判据：只用 useCurrentFrame + interpolate（帧驱动），无 CSS 动画/定时器
- 期望：`"0 命中"`
- 实测：`"0 命中"`

## T14-frozen-files — 通过

- 判据：Root 时间线 / theme / 依赖 / T01 几何 / 共用组件 / S01–S03·S05–S10 源码逐字节未改（17 份，含本轮补入的 Gusset.tsx）。MeasureSteps.tsx 一项已由 T06 开工基线的 209613E8… 更新为 T07 交付值 BF21E57…（T07 已验收并提交 eaa021b/b1b2cc1），本轮 S04 补正未再触碰；GussetEnd 默认行为由 B 组 B7（末帧 vs S05 首帧结构区 0 差异）与本轮 14 项动态回归共同证明
- 期望：`"17 份哈希与各自已验收基线一致"`
- 实测：`"一致"`
