# 日志索引（批次 B）

所有文件均为本轮实际运行产生，未做美化或截断（体积过大的 `signalstats` 为 FFmpeg 原样输出）。

| 文件 | 产生命令 | 关键结论 |
| --- | --- | --- |
| `tsc_noEmit.log` | `npx --no-install tsc --noEmit -p tsconfig.json` | 无诊断输出，退出码 0 |
| `render_s11.log` | `remotion render … 11-bow-input …` | `Encoded 180/180`，退出码 0，33s |
| `render_s12.log` | `remotion render … 12-measured-vs-set …` | `Encoded 240/240`，退出码 0，40s |
| `render_batchB.log` | `remotion render … batch-b …` | `Encoded 420/420`，退出码 0，58s |
| `ffprobe_batchB.json` | `ffprobe -show_entries stream/format -of json` | h264 / 1920×1080 / 30fps / 420 帧 / 14.000s / 404,902 B / 无音轨 |
| `blackdetect_batchB_full.log` | `ffmpeg -vf blackdetect=d=0.1:pix_th=0.02` | 无 `black_start`，0 段黑帧 |
| `freezedetect_batchB_full.log` | `ffmpeg -vf freezedetect=n=0.003:d=0.5` | 4 段；默认阈值对本风格误报，见质检报告 4.1 |
| `freezedetect_sensitive_batchB.log` | `ffmpeg -vf freezedetect=n=0.0005:d=0.4` | 低阈值复核，仍误报；证明该指标不适用 |
| `signalstats_batchB.txt` | `ffmpeg -vf signalstats,metadata=print` | 逐帧 YAVG 18.17–20.84，无黑帧 |
| `frame_diff_report.txt` | `python diff_analyze.py` | 逐帧差分与静止段判定 |
| `extra_stats_output.txt` | `python extra_stats.py` | S11 76–130、S12 128–200 的分段差分 + 亮度统计 |
| `diff_analyze.py` / `extra_stats.py` | — | 上述两份报告的生成脚本，可复跑 |
| `root_tsx_diff.txt` | `git diff --no-index`（基线与当前 Root.tsx） | `21 insertions(+), 0 deletions(-)` |

## 复跑方法

```
cd T131：工程事故后，调查人员如何找到真正原因/Phase3/03_批次A_S01-S10
npx --no-install tsc --noEmit -p tsconfig.json
npx --no-install remotion render src/index.ts batch-b <out>.mp4 --codec=h264 --crf=18

ffmpeg -i <out>.mp4 -vf "blackdetect=d=0.1:pix_th=0.02" -an -f null NUL
ffmpeg -i <out>.mp4 -vf "freezedetect=n=0.003:d=0.5" -an -f null NUL
ffmpeg -v error -i <out>.mp4 -vf "scale=480:270,format=gray" -f rawvideo -y frames_gray_480x270.raw
python diff_analyze.py
```

注：`blackdetect` 的 `pix_th` 必须降到 0.02，否则深色背景会被整体判为黑帧；`ffmpeg` 读图片序列时需显式 `-start_number`。
