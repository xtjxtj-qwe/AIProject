# S1 Git 提交与推送记录

- **任务编号**：`T131-WPB-S1-VOICE-AUDITION`
- **执行起点**：`52cd0bc50139a953114ee921fe241ebbed9b4d54`
- **分支**：`main`
- **远端**：`https://github.com/xtjxtj-qwe/AIProject.git`

## 1. 分批推送

| 顺序 | 提交 SHA | 内容 |
|---:|---|---|
| 1 | `8e260609d8ff7a6585a7d3b8aff3123b5b0cf99f` | S1 试音文本、Cue 表、空白表、录音指南 |
| 2 | `8b408de3c8debc47c19cf724f0146d6393e25675` | S1 试音报告、录音环境与设备记录 |
| 3 | `13e9c123554004c1f36392c3f265ccd3de79b332` | 真人授权状态、回收与验收规范 |
| 4 | `c26efbf3763439e1ae7477b739132506706f5a45` | 设备探测、峰值检查、执行日志 |
| 5 | `12e07fc08fafbc03944f11f2d51fa38c20f404c7` | 校验工具与中间哈希清单 |
| 6 | `6250c0c9d4d5820350019f73fd8a657e4701abea` | **主提交**：任务报告与 STATUS |
| 7 | `9807884a05ea5fbd5490cffa9ec44e9199a27f1b` | 回填主提交 SHA、刷新 26 条校验清单 |
| 8 | `929e08914996f79c1769fc5c7c5db387c31fbcb4` | 按 GitHub LF 字节统一校验清单 |
| 9 | `54be8d87a3d5cc9dd24e09a091cd12551782ec9f` | 修正校验工具哈希、完成最终清单 |

> 第 5 个提交的 `checksums/SHA256SUMS.txt` 是中间版本，不是最终 26 条清单；回填提交首次刷新，后续校验修正提交完成与 GitHub 原文逐文件一致的最终清单。不得把中间版本当作最终证据。

## 2. 主提交、回填与最终记录

- **主提交 SHA**：`6250c0c9d4d5820350019f73fd8a657e4701abea`
- **回填提交 SHA**：`9807884a05ea5fbd5490cffa9ec44e9199a27f1b`
- **最终记录/校验提交 SHA**：`007fea342daab0c071ac596d05965e75bfce430b`
- **最终校验修正提交 SHA**：`54be8d87a3d5cc9dd24e09a091cd12551782ec9f`
- 回填提交信息：`S1: backfill main commit SHA and refresh checksums`
- 最终记录提交信息：`S1: record backfill SHA and finalize checksums`
- 说明：回填提交已把主提交 SHA 写入任务报告与 STATUS；最终记录提交刷新 26 条清单并记录回填 SHA；最终校验修正提交把清单统一到 GitHub 原文的 LF 字节，并修正 `build_checksums.py` 自身哈希。

## 3. 未完成

- 尚未产生真人 WAV；状态仍为 `WAITING_FOR_HUMAN_AUDIO`。
- 没有技术/听感测试数据；没有推荐 take。
- 不把“已推送准备包”写成“样音已交付”或“试音通过”。
