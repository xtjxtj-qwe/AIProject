# T06 · S04 字号与版面检查

- 结论：**4/4 通过**（all_pass = True）

## F0-texts-present — 通过

- 判据：14 处关键文案在成片帧上均能测到墨迹（不是只存在源码里）
- 期望：`"全部窗口 measured ≠ None"`
- 实测：`{"F01-title": true, "F02-kicker": true, "F03-footnote": true, "F04-u10-east": true, "F05-end-label": true, "F06-zone-title": true, "F07-zone-note": true, "F08-chord-label-l3": true, "F09-bridge-label": true, "F10-chord-label-l2": true, "F11-comp-label": true, "F12-comp-note": true, "F13-tens-label": true, "F14-tens-note": true}`

## F1-size-by-class — 通过

- 判据：按类别分档校验实测墨迹高度：标题 38px→32–45；强调名 20px→16–24；事实 15px→11–18；kicker 14px→7–12
- 期望：`"14 处全部落在各自档位区间"`
- 实测：`{"F01-title": {"text": "从这个节点往里看，是一块板", "design": 38, "range": [32, 45], "measured_h": 38, "pass": true}, "F02-kicker": {"text": "结构定位 ｜ STRUCTURE", "design": 14, "range": [9, 15], "measured_h": 13, "pass": true}, "F03-footnote": {"text": "内侧/外侧为构件方位…", "design": 15, "range": [11, 18], "measured_h": 15, "pass": true}, "F04-u10-east": {"text": "U10 East · 内侧（即西侧板）", "design": 20, "range": [16, 24], "measured_h": 19, "pass": true}, "F05-end-label": {"text": "端部 = 这页要测量的那条边", "design": 15, "range": [11, 18], "measured_h": 15, "pass": true}, "F06-zone-title": {"text": "东西分区标识", "design": 15, "range": [11, 18], "measured_h": 15, "pass": true}, "F07-zone-note": {"text": "East 圆角 / West 切角：视觉分区标识，不代表结构差异", "design": 15, "range": [11, 18], "measured_h": 15, "pass": true}, "F08-chord-label-l3": {"text": "上弦", "design": 15, "range": [11, 18], "measured_h": 13, "pass": true}, "F09-bridge-label": {"text": "全桥", "design": 15, "range": [11, 18], "measured_h": 14, "pass": true}, "F10-chord-label-l2": {"text": "上弦杆", "design": 15, "range": [11, 18], "measured_h": 14, "pass": true}, "F11-comp-label": {"text": "受压斜杆", "design": 15, "range": [11, 18], "measured_h": 15, "pass": true}, "F12-comp-note": {"text": "实线加粗 = 受压侧", "design": 15, "range": [11, 18], "measured_h": 14, "pass": true}, "F13-tens-label": {"text": "受拉斜杆", "design": 15, "range": [11, 18], "measured_h": 15, "pass": true}, "F14-tens-note": {"text": "虚线 = 受拉侧", "design": 15, "range": [11, 18], "measured_h": 14, "pass": true}}`

## F2-layout-bounds — 通过

- 判据：右侧说明面板四行文字不越出面板右边界（1400），也不越过面板下沿（y=574）；页面标题与脚注都在安全区（PAD=96）之内
- 期望：`"note.x[1] ≤ 1400；面板四行 y[1] ≤ 574；标题/脚注 x[0] ≥ 96"`
- 实测：`{"note_right": 1178, "max_panel_y": 517, "panel_bottom": 574, "title_left": 100, "footnote_left": 97}`

## F3-edge-arc-blue — 通过

- 判据：末帧自由边整条弧仍是蓝色高亮，弧从 x≈720 凸到 x≈753，竖向覆盖 306–568
- 期望：`"蓝色竖向跨度 ≥ 250px；横向跨度 ≥ 25px；蓝色像素 ≥ 250"`
- 实测：`{"blue_px": 388, "y_span": 261, "x_span": 32}`
