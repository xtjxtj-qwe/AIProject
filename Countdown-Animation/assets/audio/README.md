# assets/audio

音频源资产目录（ASSET-01 起有内容）。

- `vo-src/`：Windows SAPI 5 合成的原始 WAV（4 个候选/默认），保留以便复现与重新筛选。
- 成品 cue / 分轨 / 母带放 `public/audio/`，并在 `src/data/audio-manifest.json` 登记后才能被渲染读取。
- 采样源：本轮没有使用外部采样库；BGM/AMB/SFX 全部由 `scripts/generate-audio.py` 代码合成。
- 许可与测量：`docs/声音资产与混音记录.md`、`reports/audio/measurements.json`、`reports/audio/asset-manifest.csv`。
- 原始 SAPI 输出仅用于本项目；不是真人配音，不得对外宣称真人声源。
