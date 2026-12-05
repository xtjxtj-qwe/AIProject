# T05 · S03 静态与边界检查

- 结论：**10/10 通过**（all_pass = True）

## S1-composition — 通过

- 判据：03-bridge 仍为 120 帧；batch-a 仍为 1200 帧；十段 from/时长完全不变
- 期望：`"timeline == 十段原表，bridge=120，batch=1200"`
- 实测：`{"timeline": [[0, 90], [90, 150], [240, 120], [360, 150], [510, 90], [600, 90], [690, 90], [780, 90], [870, 150], [1020, 180]], "total": 1200, "bridge_120": true, "batch_1200": true}`

## S2-frame-constants — 通过

- 判据：桁架构图常量与任务单 §五.1 目标一致，上弦顶边 = DECK − TH = 306
- 期望：`{"BX": 100, "BW": 1760, "DECK": 470, "TH": 164}`
- 实测：`{"BX": 100, "BW": 1760, "DECK": 470, "TH": 164, "top_edge": 306}`

## S3-pan-linear — 通过

- 判据：pan 用 [0,100] → [0,-150]，且该 interpolate 不带 easing（线性）
- 期望：`"命中 [0,100] / -150，且无 easing"`
- 实测：`"命中"`

## S4-water — 通过

- 判据：河面线 4 条，C.sub，opacity 0.30
- 期望：`"4 条 / C.sub / 0.3"`
- 实测：`{"count": 4, "sub": true, "opacity_0_3": true}`

## S5-minimap — 通过

- 判据：minimap 384×150，走 size="large"，区域框中心/宽度由坍塌段换算
- 期望：`"w=384 h=150 size=large center/span 由 CRASH 计算"`
- 实测：`{"w384": true, "h150": true, "large": true, "center_by_crash": true, "span_by_crash": true}`

## S6-minimap-backward — 通过

- 判据：Minimap 新增 size/highlight 均为可选且有默认值，默认路径与原实现逐值一致（S04 不受影响）
- 期望：`"默认 30px 高 / y+44，边框 C.dim 0.75"`
- 实测：`{"default_geometry": true, "default_stroke": true}`

## S7-frozen-files — 通过

- 判据：Root / theme / 依赖 / T01 几何 / S01·S02·S04–S10 源码逐字节未改
- 期望：`"16 份文件哈希与开工基线一致"`
- 实测：`"一致"`

## S8-facts — 通过

- 判据：七条事实文案齐全；不出现里程/GPS/坐标类未支持数值
- 期望：`"0 缺失 / 0 命中"`
- 实测：`{"missing": [], "forbidden": []}`

## S9-typography — 通过

- 判据：场景内文字字号 ≥13（13/15/20），事实文字不使用 C.dim
- 期望：`"min ≥ 13；C.dim 承载文字 = 0"`
- 实测：`{"sizes": [13, 15, 20], "tokens": [13, 15], "dim_text": []}`

## S10-motion-api — 通过

- 判据：只用 useCurrentFrame + interpolate（帧驱动），无 CSS 动画/定时器
- 期望：`"0 命中"`
- 实测：`"0 命中"`
