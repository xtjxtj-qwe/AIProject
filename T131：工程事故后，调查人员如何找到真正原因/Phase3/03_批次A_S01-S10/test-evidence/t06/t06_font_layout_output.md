# T06 · S04 字号与版面检查

- 结论：**4/4 通过**（all_pass = True）

## F0-texts-present — 通过

- 判据：七处关键文案在成片帧上均能测到墨迹（不是只存在源码里）
- 期望：`"全部窗口 measured ≠ None"`
- 实测：`{"F1-u10-east-inside": true, "F2-end-label": true, "F3-zone-title": true, "F4-zone-note": true, "F5-chord-label": true, "F6-comp-label": true, "F7-chord-label-l2": true, "F8-comp-note-l2": true}`

## F1-fact-size — 通过

- 判据：事实性文字实测墨迹高度落在设计字号对应区间（15px → 11–18，20px → 16–24）
- 期望：`"八处全部落在区间内"`
- 实测：`{"F1-u10-east-inside": {"design": 20, "measured_h": 19, "pass": true}, "F2-end-label": {"design": 15, "measured_h": 15, "pass": true}, "F3-zone-title": {"design": 15, "measured_h": 15, "pass": true}, "F4-zone-note": {"design": 15, "measured_h": 15, "pass": true}, "F5-chord-label": {"design": 15, "measured_h": 13, "pass": true}, "F6-comp-label": {"design": 15, "measured_h": 14, "pass": true}, "F7-chord-label-l2": {"design": 15, "measured_h": 14, "pass": true}, "F8-comp-note-l2": {"design": 15, "measured_h": 13, "pass": true}}`

## F2-layout-bounds — 通过

- 判据：右上说明面板内文字不越出面板右边界（1400），且整体位于页脚分隔线（y=1004）之上
- 期望：`"note.x[1] ≤ 1400；所有窗口 y[1] < 1004"`
- 实测：`{"note_right": 1178, "max_y": 713}`

## F3-edge-not-covered — 通过

- 判据：末帧自由边（x=720）整段仍是蓝色高亮，未被文字/面板覆盖
- 期望：`"蓝色覆盖 y 跨度 ≥ 250px"`
- 实测：`{"blue_rows": 262}`
