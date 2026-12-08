# R8 执行命令记录（Windows PowerShell 7，工作副本 AIProject）

隔离环境：

- 推理：`E:\t131_r3\envs\cosyvoice\Scripts\python.exe`（torch 2.3.1+cu121，CUDA，GTX 1060 6GB）
- QC / 标准化 / 拼接 / 哈希：`E:\t131_r3\envs\qwen3tts\Scripts\python.exe`（soundfile / numpy / scipy / pyloudnorm）
- ASR：复用 R3 `tools/asr_check.py`，Whisper `small` 本地缓存，跑在 cosyvoice 环境

## 0. 基线复核

```
python tools/audit_baseline_r8.py --t131-root <T131 根> --repo-root <AIProject 根> \
  --out logs/00_baseline_audit.json
```

结果：P01 五候选 5/5、V1.3 blob、288 秒静音视频、R7 raw/std/preview 全部 match；`all_baselines_match=true`。

## 1. speed 语义核验

只读源码 `cosyvoice/cli/model.py:425-450`、`cosyvoice/cli/cosyvoice.py:91`、`cosyvoice3.yaml`，
记录见 `logs/00_speed_semantics.md`。未修改第三方仓库。

## 2. 生成（P03 speed 1.10 / P16 speed 1.20 / 三条 NTSB 探针）

```
python tools/generate_r8.py \
  --cosy-repo E:\t131_r3\repos\CosyVoice \
  --model-dir E:\t131_r3\models\Fun-CosyVoice3-0.5B-2512 \
  --prompt-wav <R3 评估目录>/audio/standardized/qwen3tts_unclefu_P01_48k24.wav \
  --config <R3 评估目录>/config/narration_cues.json \
  --jobs config/r8_jobs.json --seed 131
```

- 输出：`audio/raw/P03_speed1.10_raw.wav`、`audio/raw/P16_speed1.20_raw.wav`
- 探针：`audio/probes/raw/probe_NTSB_{literal,hyphen,space}_raw.wav`
- 元数据：`logs/r8_generation_metadata.json`；控制台：`logs/01_generate_r8.log`

执行过程中的记录修正（不影响音频）：

- 生成脚本按 jobs 的 `out_subdir` 把探针写到了 `audio/probes_raw/`；为与交付清单一致，文件被**字节不变地**移动到 `audio/probes/raw/`，config 的 `out_subdir` 同步改为 `probes/raw`，元数据路径由 `tools/fix_metadata_paths_r8.py` 回写并在 JSON 中留痕。音频未重生成、未修改。

## 3. 标准化（48 kHz / PCM-24 / mono，无响度处理）

```
python tools/standardize_r8.py --root .
```

- 输出：`audio/standardized/*_48k24.wav`、`audio/probes/standardized/*_48k24.wav`
- 清单：`audio/standardization_manifest.json`

## 4. 技术质检

```
python tools/qc_r8.py --root . --r7-metadata <R7>/logs/r7_generation_metadata.json
```

- 输出：`logs/02_qc_metrics_r8.json`、`logs/02_qc_metrics_r8.csv`、`logs/03_qc_r8.log`

## 5. ASR 辅助复核（不替代人耳）

```
python <R3 评估目录>/tools/asr_check.py --input-dir audio/raw --out logs/04_asr_candidates_r8.json
python <R3 评估目录>/tools/asr_check.py --input-dir audio/probes/raw --out logs/04_asr_probes_r8.json
```

## 6. NTSB 探针能量包络分析

```
python tools/probe_analysis_r8.py --dir audio/probes/standardized --out logs/05_probe_nuclei_r8.json
```

## 7. 对照试听拼接（仅拼接 + 数字静音，不做响度/EQ/压缩）

```
python tools/make_preview_r8.py --t131-root <T131 根> --plan config/r8_preview_plan.json --out-dir audio/preview
python tools/qc_preview_r8.py --dir audio/preview --out logs/08_preview_qc_r8.json
```

## 8. 音高保持核验（辅助证据）

```
python tools/pitch_check_r8.py --pairs config/pitch_pairs_r8_resolved.json --out logs/07_pitch_check_r8.json
```

## 9. 音频 SHA256 清单

```
python tools/checksums_r8.py --root . --t131-root <T131 根> --repo-root <AIProject 根>
```

- 输出：`checksums/audio_sha256_r8.json`、`checksums/audio_sha256_r8.csv`
