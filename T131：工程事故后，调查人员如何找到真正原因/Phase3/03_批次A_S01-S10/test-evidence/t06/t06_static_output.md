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

## T4-l3-reuse-gussetend — 通过

- 判据：L3 复用 S05 同一个 GussetEnd（同 OX/OY/挠度），不自建板件
- 期望：`"S04 的 OX/OY/BOW 与 S05 的 420/176/64 相等；<GussetEnd bow={BOW} …>；无自建板路径与写死 r"`
- 实测：`{"import": true, "s04": [420.0, 176.0, 64.0], "s05": [420.0, 176.0, 64.0], "gusset_use": true, "no_own_plate": true}`

## T5-camera — 通过

- 判据：相机推进：camT 线性 78→138；倍率 0.86→1.00；自由边端点从节点 (955.71,400) 移到 (720,306)；L2 用同一平移跟随（杆件与板相对关系恒定）
- 期望：`"camT/s/Px/PyTop 四条表达式命中；L2 transform 跟随；L3 transform 以自由边端点为锚"`
- 实测：`{"camT": true, "s": true, "Px": true, "PyTop": true, "l2_follow": true, "l3_transform": true}`

## T6-gussetend-defaults — 通过

- 判据：GussetEnd 新增的铆钉可选参数默认值 = 历史硬编码（列 108+40c 且 rx>266 跳过 → 4 列；行 162+26r ×9；r=2.6；列不透明度 1）；默认分支仍走同一套绘制
- 期望：`"四组默认值命中；rx>EDGE_X−34 过滤保留；opacity 0.9 保留"`
- 实测：`{"cols": true, "rows": true, "r": true, "filter": true, "opacity": true}`

## T7-rivet-transition — 通过

- 判据：铆钉阵列在同一块板上变化：8 列（等距 25，r=3.2）→ 4 列（等距 40，r=2.6）；偶数位保留并向目标位插值，奇数位淡出；区间 104–138
- 期望：`"rvT/P8/P4/rivetR/opacity 五条表达式命中；P4 与 S05 默认列 108/148/188/228 完全相同"`
- 实测：`{"rvT": true, "P8": true, "P4": true, "rivetR": true, "opacity": true, "p4_equals_s05": true}`

## T8-highlight-schedule — 通过

- 判据：上弦 30–46 / 受压 46–62 / 受拉 62–74：进入后退出，结束即恢复普通状态
- 期望：`"30/38/40/46、46/52/56/62、62/68/70/74"`
- 实测：`{"hiChord": [30, 38, 40, 46], "hiComp": [46, 52, 56, 62], "hiTens": [62, 68, 70, 74]}`

## T9-edge-highlight — 通过

- 判据：端部蓝弧 126–136 升起、138–149 退回到下层白色描边；蓝色为叠加弧，屏幕线宽恒 2px
- 期望：`"edgeHi 双段表达式命中；stroke=C.blue 且 strokeWidth=2/s；末帧 edgeHi=0"`
- 实测：`{"edgeHi": true, "blue_2px": true, "edgeHi_at_149": 0.0}`

## T10-comp-leg — 通过

- 判据：受压斜杆接在板左上角 (74, EDGE_TOP=130)，向左下延伸到 (−150, 330)；78 帧起显示、118–136 收束退出，末帧为 0
- 期望：`"compLeg 表达式与两端点均命中；端点落在板轮廓上（不悬空）"`
- 实测：`{"compLeg": true, "line": true}`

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

- 判据：Root / theme / 依赖 / T01 几何 / 共用组件 / S01–S03·S05–S10 源码逐字节未改（16 份）。Gusset.tsx 按任务单 §八 授权扩展可选参数，其默认行为由 M14 的 S05 首帧像素回归证明（0 差异）
- 期望：`"16 份哈希与 T06 开工基线一致"`
- 实测：`"一致"`
