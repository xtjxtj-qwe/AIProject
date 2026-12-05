# 独立安装验证 · 可复核记录

- 执行日期：2026-12-05
- 执行人：AI 助手（本地 Windows 环境）
- 目的：证明 `package.json` + `package-lock.json` 可在**不含本机 node_modules、不含 Junction** 的隔离目录中独立完成安装、类型检查与合成识别
- 对应任务：批次 A 第二轮针对性验收整改 · Q1

> 本目录只放**原始日志**与执行环境说明，不放结论性改写。结论见 `../测试执行说明.md` 第 7 节。

---

## 1. 执行环境

| 项 | 实测值 |
|---|---|
| 操作系统 | Microsoft Windows NT 10.0.19045.0（DESKTOP-LIUV0SU） |
| Node | v22.23.2 |
| npm | 10.9.8 |
| registry | `https://registry.npmmirror.com/`（**非官方 npmjs**，见第 5 节风险） |
| Shell | PowerShell 7.6.4 |

## 2. 隔离环境说明

- 目录：`<项目根>/Phase3/_deps_check/`，**不在工程目录内、不在 Git 仓库内**，不入仓、不上传。
- 目录内只有：`package.json`、`package-lock.json`、`tsconfig.json`、`remotion.config.ts`、`src/`（从工程复制）。
- `node_modules` 由 `npm ci` **全新生成**，工程目录下的 `node_modules`（Junction 到机器全局缓存）不参与、不被引用。
- 验证前后均未向工程目录写入任何依赖；未上传 `node_modules`；日志内**不含任何 Token 或凭据**（registry 为公开镜像，无认证头）。

## 3. 原始日志

| 文件 | 命令 | 结果 |
|---|---|---|
| `00_env.log` | `node -v` / `npm -v` / `npm config get registry` / OS 版本 | 见上表 |
| `01_npm_ci.log` | `npm ci`（`fund=false`、`audit=false`） | **退出码 0，added 245 packages in 6m，实测 378.7 s**；`node_modules` 顶层目录 150 个（scoped 包计入其父 scope 目录，故少于 245） |
| `02_tsc.log` | `npx tsc --noEmit` | **退出码 0，13.2 s，无输出（无类型错误）** |
| `03_compositions.log` | `npx remotion compositions src/index.ts --bundle-cache=false` | **退出码 0，37.3 s**；缓存被显式删除后重新 bundling，输出 11 个合成 |

## 4. 11 个合成识别结果（摘自 `03_compositions.log`）

| Composition ID | fps | 尺寸 | 帧数 | 时长 |
|---|---:|---|---:|---|
| 01-photo-a | 30 | 1920×1080 | 90 | 3.00 s |
| 02-photo-b | 30 | 1920×1080 | 150 | 5.00 s |
| 03-bridge | 30 | 1920×1080 | 120 | 4.00 s |
| 04-node | 30 | 1920×1080 | 150 | 5.00 s |
| 05-refline | 30 | 1920×1080 | 90 | 3.00 s |
| 06-perspective | 30 | 1920×1080 | 90 | 3.00 s |
| 07-scale | 30 | 1920×1080 | 90 | 3.00 s |
| 08-deflection | 30 | 1920×1080 | 90 | 3.00 s |
| 09-range | 30 | 1920×1080 | 150 | 5.00 s |
| 10-grid | 30 | 1920×1080 | 180 | 6.00 s |
| batch-a | 30 | 1920×1080 | 1200 | 40.00 s |

合计 2250 帧 / 75 s，与帧表一致。

## 5. 已知边界与风险（如实记录）

1. **lockfile 的下载源被写死为镜像**：`package-lock.json` 中全部 `resolved` 指向 `registry.npmmirror.com`。在无法访问该镜像的环境（如境外 CI）执行 `npm ci` 可能失败。若要发布给外部复现，需以官方 registry 重新生成 lockfile —— 本轮按任务单要求**不重做依赖配置与 lockfile**，仅记录该风险。
2. 本轮 `npm ci` 耗时 378.7 s，明显长于首轮的约 108 s，原因是网络与镜像响应差异，非依赖数量变化（同为 245 包）。
3. 本记录只证明"可安装、可编译、合成可识别"，**不包含视频渲染验证**；本轮明确不重渲任何视频，故无渲染日志。
4. `npm ci` 输出中未出现 peer dependency 报错或 deprecated 阻断性警告。
