# T07 静态检查输出

all_pass: **True**

| 项 | 结果 | 说明 |
|---|---|---|
| T1-timeline | 通过 | 05-refline=90f, batch-a=1200f, batch 位置 510 帧起 |
| T2-use-gussetb0 | 通过 | RefLine 引用 GussetB0；GussetEnd 只保留给 S08（Deflection） |
| T3-camera | 通过 | 锚点 P2@(1060,580)，1.00→1.04，52–90 帧 |
| T4-refline-geom | 通过 | 间距 46px、y=200–820、虚线 6/4 |
| T5-cap | 通过 | 短横 x±7 = 14px，箭头 8px 高 1px 描边 |
| T6-zero-dot | 通过 | 自由边下端 P3 处 4px 空心圆 |
| T7-rivets-8x9 | 通过 | 列=8 行=9 r=3.2 |
| T8-copy | 通过 | 缺失行=[] 金句=True 标题=True 禁用词=[] |
| T9-font-size | 通过 | 三行 17px、金句 18px |
| T10-motion-api | 通过 | 帧驱动；无 transition/animation/setTimeout/rAF |
| T11-frozen-files | 通过 | 17 份逐字节一致 |
| T12-schedule | 通过 | 6–40 生长、30–52 引线、52–90 推近 |
| T13-safe-area | 通过 | 三行最右约 1420+374=1794 < 1824（PAD 96） |
| T14-no-dim-text | 通过 | RefLine 内无 C.dim 承载文字 |
