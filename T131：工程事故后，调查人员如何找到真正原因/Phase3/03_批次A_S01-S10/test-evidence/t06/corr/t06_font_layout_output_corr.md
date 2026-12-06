# T06 · S04 字号与版面检查

- 结论：**4/4 通过**（all_pass = True）

## F1-text-height — 通过

- 判据：14 处文字在成片帧上逐一测量字高：实测字高 ≥ 源码字号×0.72（纯拉丁大写的 U10 用 0.62，因 cap height 低于中文字面），并核该窗口确有墨迹。逐处对照，不看单一最小值
- 期望：`"14 处全部命中"`
- 实测：`[{"frame": 10, "text": "标题：从这个节点往里看，是一块板", "src_px": 38, "win": [96, 69, 900, 169], "measured_height": 38, "ratio": 1.0, "ink": 6788, "y_band": [91, 128], "x_range": [97, 594], "pass": true}, {"frame": 10, "text": "kicker：结构定位 ｜ STRUCTURE", "src_px": 14, "win": [96, 19, 560, 119], "measured_height": 14, "ratio": 1.0, "ink": 737, "y_band": [62, 75], "x_range": [96, 288], "pass": true}, {"frame": 30, "text": "全桥（L1 标注）", "src_px": 15, "win": [90, 231, 220, 331], "measured_height": 14, "ratio": 0.93, "ink": 153, "y_band": [273, 286], "x_range": [101, 128], "pass": true}, {"frame": 38, "text": "上弦杆（L2 标注）", "src_px": 15, "win": [450, 317, 620, 417], "measured_height": 15, "ratio": 1.0, "ink": 309, "y_band": [359, 373], "x_range": [456, 500], "pass": true}, {"frame": 50, "text": "受压斜杆（L2 标注）", "src_px": 15, "win": [620, 606, 800, 706], "measured_height": 15, "ratio": 1.0, "ink": 530, "y_band": [671, 685], "x_range": [626, 685], "pass": true}, {"frame": 50, "text": "实线加粗 = 受压侧", "src_px": 15, "win": [620, 634, 860, 734], "measured_height": 14, "ratio": 0.93, "ink": 618, "y_band": [699, 712], "x_range": [627, 744], "pass": true}, {"frame": 70, "text": "受拉斜杆（L2 标注）", "src_px": 15, "win": [1040, 622, 1160, 722], "measured_height": 15, "ratio": 1.0, "ink": 482, "y_band": [677, 691], "x_range": [1046, 1105], "pass": true}, {"frame": 70, "text": "虚线 = 受拉侧", "src_px": 15, "win": [1040, 650, 1200, 750], "measured_height": 14, "ratio": 0.93, "ink": 479, "y_band": [705, 718], "x_range": [1046, 1134], "pass": true}, {"frame": 149, "text": "U10（面板 mono）", "src_px": 15, "win": [1108, 283, 1190, 383], "measured_height": 10, "ratio": 0.67, "ink": 72, "y_band": [328, 337], "x_range": [1113, 1138], "pass": true}, {"frame": 149, "text": "U10 East · 内侧（即西侧板）", "src_px": 20, "win": [1108, 317, 1540, 417], "measured_height": 19, "ratio": 0.95, "ink": 2136, "y_band": [355, 373], "x_range": [1113, 1367], "pass": true}, {"frame": 149, "text": "端部 = 这页要测量的那条边", "src_px": 15, "win": [1108, 375, 1560, 475], "measured_height": 15, "ratio": 1.0, "ink": 1579, "y_band": [417, 431], "x_range": [1112, 1291], "pass": true}, {"frame": 149, "text": "东西分区标识", "src_px": 15, "win": [1108, 431, 1300, 531], "measured_height": 15, "ratio": 1.0, "ink": 723, "y_band": [473, 487], "x_range": [1113, 1207], "pass": true}, {"frame": 149, "text": "East 圆角 / West 切角：视觉分区标识，不代表结构差异", "src_px": 15, "win": [1108, 461, 1720, 561], "measured_height": 16, "ratio": 1.07, "ink": 1790, "y_band": [503, 518], "x_range": [1113, 1478], "pass": true}, {"frame": 149, "text": "上弦（板侧标注）", "src_px": 15, "win": [470, 291, 580, 391], "measured_height": 13, "ratio": 0.87, "ink": 139, "y_band": [334, 346], "x_range": [545, 572], "pass": true}]`

## F2-min-font — 通过

- 判据：本镜所有文字的字号清单；最小字号不低于 13px（任务单底线），事实性说明统一 15px、强调名 20px、标题 38px、版面 kicker 14px（来自 Sheet 公共组件，不由本镜改动）
- 期望：`"min(sizes) ≥ 13 且 事实类文字无 13px"`
- 实测：`{"sizes": [14, 15, 20, 38], "min": 14}`

## F3-safe-area — 通过

- 判据：所有文字的墨迹落在 PAD=96 安全区内（left ≥ 94、right ≤ 1826）；图形元素（全桥）按设计出血到画布外，单独记录、不混入文字判据
- 期望：`"14 处文字全部在安全区；图形出血如实记录"`
- 实测：`{"text_out_of_safe_area": [], "graphic_extent_per_frame": {"0": {"left": 97, "right": 601}, "30": {"left": 0, "right": 1717}, "62": {"left": 96, "right": 1463}, "96": {"left": 96, "right": 1494}, "138": {"left": 96, "right": 1478}, "149": {"left": 96, "right": 1478}}}`

## F4-panel-vs-plate — 通过

- 判据：右侧说明面板与节点板不重叠：面板内容左缘在板右缘之外并留出空隙（面板矩形底边为 C.rule 0.75px，像素亮度与背景过近，故以面板内文字左缘作为可测边界，口径更保守）；面板在 f138 已有内容；末帧板区无蓝边残留
- 期望：`"面板内容左缘 − 板右缘 ≥ 8px；面板区墨迹 > 2000；末帧蓝色像素 = 0"`
- 实测：`{"panel_text_left": 1117, "plate_right": 1060, "gap": 57, "panel_ink": 6300, "blue_tail": 0}`
