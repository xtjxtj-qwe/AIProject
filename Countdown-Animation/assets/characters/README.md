# assets/characters

角色源资产目录（本轮没有外部设计稿/glTF；ASSET-01 的占位角色由 `src/characters/CharacterFigure.tsx` 代码生成，数据在 `src/data/character-assets.json`）。

后续风格版本把角色设计稿、glTF、SVG 分层文件放在这里，命名建议：

```
assets/characters/protagonist/{design.png, rig.glb, manifest.json}
assets/characters/target-woman/{design.png, rig.glb, manifest.json}
assets/characters/crowd/{variants.json}
```

要求：

- 每个角色必须有一份 manifest，写明部件 ID、枢轴、单位、朝向（与 `docs/角色与表演规范.md` §2.2 对齐）。
- 素材必须记录来源与许可；不得使用未授权的影视/游戏角色。
- 不要在这里放渲染产物（那是 `out/`）。
