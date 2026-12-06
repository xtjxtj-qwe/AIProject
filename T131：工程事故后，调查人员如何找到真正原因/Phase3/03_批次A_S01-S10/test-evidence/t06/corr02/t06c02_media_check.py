#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T06-CORR-02 · 编码产物核验
1) ffprobe 核 preview_S04_150f_c02.mp4 规格
2) 解码全部 150 帧，算 AD 曲线，与 PNG 曲线比对（确认编码没改变时间节奏）
3) 在 f149 上按列/行投影数铆钉，确认仍是 8 列 × 9 行
"""

import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "test-evidence" / "t06" / "corr02"
MP4 = OUT / "preview_S04_150f_c02.mp4"
FFMPEG = Path(r"D:\Programs\JianyingPro\11.8.0.14778\ffmpeg.exe")
FFPROBE = Path(r"D:\Programs\JianyingPro\11.8.0.14778\ffprobe.exe")
TMP = Path(__import__("os").environ["TEMP"]) / "t06c02_mp4"
TMP.mkdir(parents=True, exist_ok=True)

# ---- 1) ffprobe ----
p = subprocess.run([str(FFPROBE), "-v", "error", "-select_streams", "v:0",
                    "-count_frames", "-show_entries",
                    "stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration,pix_fmt",
                    "-show_entries", "format=duration,size", "-of", "json", str(MP4)],
                   capture_output=True, text=True, encoding="utf-8")
probe = json.loads(p.stdout)
st = probe["streams"][0]
spec = {
    "codec": st["codec_name"],
    "wxh": f'{st["width"]}x{st["height"]}',
    "fps": st["r_frame_rate"],
    "pix_fmt": st["pix_fmt"],
    "nb_read_frames": int(st["nb_read_frames"]),
    "duration_s": round(float(probe["format"]["duration"]), 3),
    "size_bytes": int(probe["format"]["size"]),
}

# ---- 2) 解码 + AD ----
for f in TMP.glob("*.png"):
    f.unlink()
subprocess.run([str(FFMPEG), "-v", "error", "-i", str(MP4), "-vsync", "0",
                str(TMP / "m%03d.png")], check=True)
files = sorted(TMP.glob("m*.png"))
frames = [np.asarray(Image.open(f).convert("L"), dtype=np.float32) for f in files]
ad_mp4 = [0.0] + [float(np.abs(frames[i] - frames[i - 1]).mean()) for i in range(1, len(frames))]

curves = json.loads((OUT / "_curves.json").read_text(encoding="utf-8"))
ad_png = curves["ad_after"]
delta = [round(ad_mp4[i] - ad_png[i], 3) for i in range(150)]
max_abs_delta = max(abs(v) for v in delta)
worst = int(np.argmax([abs(v) for v in delta]))

# ---- 3) 铆钉投影 ----
last = np.asarray(Image.open(OUT / "frames" / "element-149.png").convert("L"), dtype=np.float32)
# 板面内部，避开板边框与杆件：铆钉 8 列 x=780..1004 step32、9 行 y=470..726 step32
sub = last[440:760, 750:1040]
ink = sub > 24


def peaks(profile, thr):
    out, run, acc = [], 0, 0.0
    for v in profile:
        if v > thr:
            run += 1
            acc += v
        else:
            if run >= 1:
                out.append(acc / run)
            run, acc = 0, 0.0
    if run:
        out.append(acc / run)
    return out


# 行方向：只在铆钉列中心取 5px 窄带，避免斜杆干扰
col_profile = []
for cx in range(780, 1005, 32):
    band = ink[:, cx - 750 - 2: cx - 750 + 3].max(axis=1)
    col_profile.append(int(band.sum()))
row_profile = []
for cy in range(470, 727, 32):
    band = ink[cy - 440 - 2: cy - 440 + 3, :].max(axis=0)
    row_profile.append(int(band.sum()))

# 用"每个候选列中心 ±2 有墨迹"来确认存在性
cols_hit = [int(ink[:, cx - 750 - 2: cx - 750 + 3].any()) for cx in range(780, 1005, 32)]
rows_hit = [int(ink[cy - 440 - 2: cy - 440 + 3, :].any()) for cy in range(470, 727, 32)]

res = {
    "task": "T06-CORR-02",
    "mp4_spec": spec,
    "decoded_frames": len(frames),
    "ad_mp4": [round(v, 3) for v in ad_mp4],
    "ad_peak": {
        "f034->f035": round(ad_mp4[35], 3),
        "f078->f079": round(ad_mp4[79], 3),
        "max_after_f004": round(max(ad_mp4[4:]), 3),
        "tail_f139_149_all_zero": all(ad_mp4[i] == 0.0 for i in range(139, 150)),
    },
    "mp4_vs_png_ad_max_abs_delta": round(max_abs_delta, 3),
    "mp4_vs_png_ad_worst_frame": worst,
    "rivets": {
        "columns_tested": 8, "columns_hit": sum(cols_hit),
        "rows_tested": 9, "rows_hit": sum(rows_hit),
        "col_profile": col_profile, "row_profile": row_profile,
    },
}
(OUT / "t06c02_media_check.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({k: res[k] for k in ("mp4_spec", "decoded_frames", "ad_peak",
                                      "mp4_vs_png_ad_max_abs_delta", "mp4_vs_png_ad_worst_frame",
                                      "rivets")}, ensure_ascii=False, indent=1))
