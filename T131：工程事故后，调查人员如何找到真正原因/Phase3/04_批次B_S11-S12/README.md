# 04_批次B_S11-S12

Phase 3 批次 B：S11（40–46s，180 帧）+ S12（46–54s，240 帧）＝ 420 帧 / 14s。
任务编号 `T131-P3-B-IMPLEMENT`，输入基线 `d71c267`。

## 目录

```
04_批次B_S11-S12/
  src/        本批次源码的同提交快照（权威构建源在 03_批次A_S01-S10/src）
  preview/    S11、S12、批次B 三段预览（H.264 / 1920×1080 / 30fps / 静音）
  stills/     联络图、切点对照、24帧变形序列、13张全分辨率关键帧
  report/     实施报告、事实核对表、技术质检报告、变更记录
  logs/       命令原始输出、ffprobe、黑帧/静止帧、逐帧差分、Root 差异
  checksums/  SHA256SUMS.txt
```

## 看片顺序

1. `preview/batchB_S11-S12_420f_14s.mp4` —— 完整 14 秒（S11 接 S12，硬切）。
2. `preview/s11_bow_input_180f.mp4`、`preview/s12_measured_vs_set_240f.mp4` —— 单镜检查。
3. `stills/contact_sheet_batchB.png` —— 一张图看完全部关键节点。
4. `stills/cut_S10_f179_to_S11_f000.png`、`stills/cut_S11_f179_to_S12_f000.png` —— 两个切点。

## 源码说明

- **权威构建源**：`Phase3/03_批次A_S01-S10/`（共享 Remotion 工程）。批次 B 的两个场景与该工程的 `Root.tsx` 已提交在同一目录，可直接 `remotion render`。
- 本目录 `src/` 是同一提交的**逐字节快照**，便于单独取用与长期归档；如两者出现不一致，以 `03_批次A_S01-S10/src` 为准，并在报告中登记。

## 边界

- 未改批次 A 任何已验收镜头；`Root.tsx` 仅新增 21 行。
- 未改 A07 资产；未重渲 40 秒合集；未安装依赖；未启动批次 C。
- 预览为静音技术预览，不是最终混音成片。

## 状态

**待审核**。审核结论由 GPT 侧给出，本目录任何文件都不等同于"审核通过"。
