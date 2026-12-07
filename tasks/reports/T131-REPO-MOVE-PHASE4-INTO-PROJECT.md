# T131-REPO-MOVE-PHASE4-INTO-PROJECT｜任务交付报告

- **任务编号**：`T131-REPO-MOVE-PHASE4-INTO-PROJECT`
- **任务书**：`tasks/inbox/T131_工程目录归档迁移_根目录Phase4迁入现有项目目录.md`
- **输入基线**：`e8e2e75f2b14ba07fe5147d1bc9f7a66ffe563cb`
- **执行起点 HEAD**：`c4a229d02b60aee084773bc79cdfa01822f546ac`
- **任务主提交**：`9943494dd988f9e37d56beeccfd7659da13a20fb`
- **回填提交**：`a5bfa7b788d009119cf1863228e60fe59846d616`
- **状态**：**待 GPT 审核**（不自行宣布通过）
- **日期**：2026-12-07

---

## 1. 一句话结果

仓库根目录 `Phase4/` 已用 `git mv` 整体迁入 `T131：工程事故后，调查人员如何找到真正原因/Phase4/`；165 个原文件、24 个目录（含根）、38,669,597 字节在迁移时逐文件 SHA-256 一致；14 个文档完成必要的路径修复；`tsc --noEmit` 与 `remotion compositions` 退出码均为 0；未渲染、未重编码、未启动 P06–P10。

## 2. 基线核对

| 项 | 结果 |
|---|---|
| `git fetch` / `git pull --ff-only` | 快进到 `c4a229d` |
| 输入基线是否为祖先 | 是（`git merge-base --is-ancestor` 退出 0） |
| 基线后提交 | `0dee083`（目录归一化任务书）、`c4a229d`（本任务书 + WP-A 审核通过 + STATUS） |
| 开工前工作区 | 干净 |
| 上一轮审核 | WP-A P01–P05 阶段性通过；审核记录 `tasks/reviews/T131_WP-A_第一幕P01-P05_GPT审核通过.md` |
| 保护 | Phase 3、Phase 2、资产、WP-A 视频/静帧未被内容修改 |

仓库另有一份较早的同题任务书 `T131_Phase4整体迁入现有中文项目目录_目录归一化任务书.md`（`T131-DIR-MOVE-PHASE4-01`）。本轮按用户指定的最新任务书执行，未重复迁移。

## 3. 盘点与迁移

### 3.1 迁移前

- `Phase4/`：165 文件、24 目录（含根）、38,669,597 字节
- 目标项目目录：3,043 文件、157 目录（含根）、349,344,232 字节
- 目标顶层：`资产/`、`Phase2/`、`Phase3/`、`README.MD`、`T131_Phase2_资产总览_A01-A08.png`
- 目标内无 `Phase4/`，无冲突

### 3.2 执行

```powershell
git mv Phase4 "T131：工程事故后，调查人员如何找到真正原因/Phase4"
```

- 退出码 0
- Git 识别 165 个 rename
- 根目录 `Phase4/` 已不存在
- 目标 `Phase4/` 存在且唯一
- 未新建第二个 T131 目录
- `tasks/` 仍在仓库根目录

## 4. 路径引用修复

共修改 14 个文档文件：10 个文件 48 处根路径替换，4 个 README/状态文件补充路径约定或重写迁移状态。详见：

`T131：工程事故后，调查人员如何找到真正原因/Phase4/03_工程目录迁移归档/路径引用修复清单.md`

未做全局替换；`Phase4_*.md` 文件名、`checksums/SHA256SUMS.txt` 的相对文件名、日志原文均未改。历史任务书/审核记录中描述“迁移前/旧根目录”的语句保留原意，列入 `残留引用与例外清单.md`。

## 5. 验证结果

| 检查 | 结果 | 证据 |
|---|---|---|
| 结构：根目录无 `Phase4/` | 通过 | `logs/structural_checks.log` |
| 目标有且只有一个 `Phase4/` | 通过 | 同上 |
| Phase2/Phase3/Phase4/资产均存在 | 通过 | 同上 |
| 无第二个 T131 目录 | 通过 | 同上 |
| 迁移文件数/目录数/字节 | 165 / 24 / 38,669,597，均一致 | `完整性验证报告.md` |
| 迁移前/后逐文件 SHA-256 | 165 / 165 一致 | `迁移前后文件清单.csv` |
| 媒体文件 SHA-256 | 76 / 76 一致 | `logs/media_hash_check.log` |
| 6 个 mp4 | 大小/SHA-256 均未变 | `logs/media_hash_check.log` |
| `tsc --noEmit` | 退出码 0 | `logs/engineering_checks.log` |
| Remotion Composition | 退出码 0；6 个 Composition | 同上 |
| Phase4 本地链接 | 33 文件 / 17 链接 / 0 失效 | `logs/link_check_phase4.log` |
| Phase3 源码/预览变更 | 无 | `git status` / `git diff` |
| 重渲 / 重编码 | 未执行 | 本轮无 render/ffmpeg 命令 |

迁移瞬间的 165 个原文件为 38,669,597 字节；路径修复后，其中 160 个文件 Git 相似度 100%，5 个文档发生有意文本变化，当前合计 38,670,622 字节（+1,025），76 个媒体文件哈希仍一致。不能把当前总字节差误判为媒体变化。

工程验证使用实际项目 `Phase3/03_批次A_S01-S10/node_modules` 的临时 Junction；验证后已删除，仓库未留下 `node_modules`。

## 6. 未完成事项与限制

1. 仓库副本没有 `node_modules`；验证不是干净克隆上的 `npm ci`，而是复用实际项目依赖的路径/构建检查。
2. 未做浏览器实际播放或渲染；本轮明确不重渲。
3. 未修改 `Phase4/01_整片审核与成片准备/report/Phase4_补正变更记录.md:159` 中“`Phase4/**` 的 V1.0 原文件”这一历史范围表述；它是历史说明，不是运行时链接。
4. 历史任务书、审核记录中仍有描述“旧根目录 Phase4/”的文字；已列为例外，不代表失效路径。
5. 未启动 P06–P10、WP-B/WP-C、旁白、音乐、混音。

## 7. 交付文件

- 迁移归档：`T131：工程事故后，调查人员如何找到真正原因/Phase4/03_工程目录迁移归档/`
  - `迁移实施报告.md`
  - `迁移前后文件清单.csv`
  - `路径引用修复清单.md`
  - `完整性验证报告.md`
  - `工程路径验证报告.md`
  - `残留引用与例外清单.md`
  - `logs/`
- 仓库 README 与 T131 项目 README 已更新
- `tasks/STATUS.md` 已更新
- 本报告与 `tasks/claimed/T131-REPO-MOVE-PHASE4-INTO-PROJECT.md`

## 8. 提交记录

- 任务主提交：`9943494dd988f9e37d56beeccfd7659da13a20fb`
- 回填提交：`a5bfa7b788d009119cf1863228e60fe59846d616`
- 推送后核验 `git rev-list --left-right --count origin/main...HEAD` = `0 0`
