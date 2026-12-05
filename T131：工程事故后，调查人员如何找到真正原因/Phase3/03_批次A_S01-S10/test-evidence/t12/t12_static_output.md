# T12 · S10 静态检查结果

- 检查对象：`src/scenes/EndGrid.tsx`、`src/Root.tsx`、`src/theme.ts`
- 结论：**全部通过**

| # | 检查项 | 期望 | 实测 | 结论 |
|---|---|---|---|---|
| S1-title | 主标题为新口径，全片无旧标题 | ['16 个端部，7 处检出位移', '无旧标题'] | [True, []] | 通过 |
| S2-grid | 网格 4×4 参数 | CELL=104 GAP=20 X0=420 Y0=300 | CELL=104 GAP=20 X0=420 Y0=300 | 通过 |
| S3-counts | 四类计数 7/5/2/2，合计 16 | [7, 5, 2, 2, 16] | [7, 5, 2, 2, 16] | 通过 |
| S4-conclusion | 结论条：蓝 2px 竖条 + 20px 文本 | ['y=908', 'width=2', '20px', '7 处检出位移；未见可检出 ≠ 无变形'] | ['y=908', 'width=2', '20', True] | 通过 |
| S5-note | 事实注记保留且 ≥15px（T.minFact） | ['T.minFact', '15'] | [True, '15'] | 通过 |
| S6-total | 合计：28px，y=124，右端对齐 x=1824 | ['28px', 'y=124', 'x=1824', 'textAnchor=end'] | [True, True, True, True] | 通过 |
| S7-legend | 图例：起点 1180、色块 22×22、说明 13px、计数 24px 粗体 | ['LX=1180', 'BLOCK=22', 'T.note=13', '24/700'] | [1180.0, 22.0, '13', True] | 通过 |
| S8-dim | 无文字使用 C.dim（dim 只用于描边/装饰） | 0 | 0 | 通过 |
| S9-timeline | S10 时间线 1020+180 与 Composition 10-grid 180 未动 | ['from=1020', '180', '10-grid 180'] | [True, True] | 通过 |
