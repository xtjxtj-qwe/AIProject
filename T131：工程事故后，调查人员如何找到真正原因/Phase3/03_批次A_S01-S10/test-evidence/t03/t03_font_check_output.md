# T03 · S01 字号 / 颜色检查

检查文件：`src/scenes/PhotoArchive.tsx`、`src/Root.tsx`

- 文字节点：4
- 违规：0
- `C.dim` 引用：0

| 文件:行 | 字号 | 颜色 | 文字 | 分类 | 理由 | 判定 |
|---|---|---|---|---|---|---|
| `src/scenes/PhotoArchive.tsx:38` | T.minFact | sub | … | note | 档案表字段名（拍摄时间/摄制单位/…），注记，15px | 通过 |
| `src/scenes/PhotoArchive.tsx:41` | 17 | text | … | fact | 档案表字段值，事实信息，17px | 通过 |
| `src/scenes/PhotoArchive.tsx:81` | T.minFact | sub | C1 档案照片 · 待置入 | note | 素材槽单行状态说明「C1 档案照片 · 待置入」，注记，15px | 通过 |
| `src/scenes/PhotoArchive.tsx:92` | T.note | sub | MVC-010F · Figure 3 | note | 照片编号行「MVC-010F · Figure 3」，注记，13px | 通过 |

结论：全部通过，无低于下限的信息文字，无 `C.dim` 承载文字。
