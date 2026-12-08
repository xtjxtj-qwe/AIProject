# -*- coding: utf-8 -*-
"""T131 S2.1 样片技术 QC：容器/流参数、可解码性、音画时长、AAC 往返一致性、响度与间隙检查。"""
import json
import subprocess
from pathlib import Path

import numpy as np
import pyloudnorm
import soundfile as sf
from scipy import signal

FFMPEG = Path(r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因"
              r"\Phase3\_deps_check\node_modules\@remotion\compositor-win32-x64-msvc\ffmpeg.exe")
FFPROBE = FFMPEG.with_name("ffprobe.exe")

ROOT = Path(__file__).resolve().parents[1]
MP4 = ROOT / "preview/声音设计样片_画面同步.mp4"
SRC = ROOT / "audio/preview/声音设计样片_音频.wav"
LOGS = ROOT / "logs"
TMP = LOGS / "_qc_decoded.wav"


def run(cmd):
    return subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding="utf-8", errors="replace")


def probe():
    r = run([FFPROBE, "-v", "error", "-show_entries",
             "format=duration,size,bit_rate:stream=index,codec_name,codec_type,width,height,"
             "r_frame_rate,avg_frame_rate,nb_frames,duration,sample_rate,channels,channel_layout",
             "-of", "json", MP4])
    return json.loads(r.stdout)


def decode_check():
    r = run([FFMPEG, "-v", "error", "-i", MP4, "-map", "0:v", "-c:v", "rawvideo",
             "-map", "0:a", "-c:a", "pcm_s16le", "-f", "null", "-"])
    return r.returncode, (r.stderr or "").strip()


def true_peak_db(x, sr, oversample=4):
    y = signal.resample_poly(x, oversample, 1)
    return 20 * np.log10(max(float(np.max(np.abs(y))), 1e-12))


def main():
    p = probe()
    v = next(s for s in p["streams"] if s["codec_type"] == "video")
    a = next(s for s in p["streams"] if s["codec_type"] == "audio")
    rc, err = decode_check()

    run([FFMPEG, "-v", "error", "-y", "-i", MP4, "-vn", "-c:a", "pcm_s24le", TMP])
    dec, sr = sf.read(TMP, dtype="float64", always_2d=True)
    src, sr2 = sf.read(SRC, dtype="float64", always_2d=True)
    assert sr == sr2 == 48000

    n = min(len(dec), len(src))
    lag = None
    if n > sr:
        seg = slice(sr, sr * 6)  # 1–6 s 有旁白
        corr = signal.correlate(dec[seg, 0], src[seg, 0], mode="full")
        lag = int(np.argmax(np.abs(corr))) - (len(src[seg, 0]) - 1)
    # 用对齐后的残差衡量 AAC 往返误差
    off = abs(lag or 0)
    m = min(len(dec), len(src)) - off
    if lag and lag > 0:
        d, s = dec[lag:lag + m], src[:m]
    elif lag and lag < 0:
        d, s = dec[:m], src[-lag:-lag + m]
    else:
        d, s = dec[:m], src[:m]
    err_rms = 20 * np.log10(max(float(np.sqrt(np.mean((d - s) ** 2))), 1e-12))
    snr = 20 * np.log10(max(float(np.sqrt(np.mean(s ** 2))), 1e-12)) - err_rms

    mono = dec.mean(axis=1)
    peak = 20 * np.log10(max(float(np.max(np.abs(dec))), 1e-12))
    tp = true_peak_db(mono, sr)
    lufs = pyloudnorm.Meter(sr).integrated_loudness(mono)
    lra_short = pyloudnorm.Meter(sr).integrated_loudness(mono)  # 占位：短片段不做 LRA 结论
    rms = 20 * np.log10(max(float(np.sqrt(np.mean(mono ** 2))), 1e-12))
    dc = float(np.mean(mono))
    clip = int(np.sum(np.abs(dec) >= 0.999))

    gaps = {"gap_210.34-214.60(局部3.94-8.20)": (3.94, 8.20), "gap_222.38-230.66(局部15.98-24.26)": (15.98, 24.26)}
    gap_stats = {}
    for k, (s0, s1) in gaps.items():
        seg = dec[int((s0 + 0.25 * (s1 - s0)) * sr): int((s1 - 0.25 * (s1 - s0)) * sr)]
        gap_stats[k] = {
            "rms_dbfs": round(20 * np.log10(max(float(np.sqrt(np.mean(seg ** 2))), 1e-12)), 2),
            "peak_dbfs": round(20 * np.log10(max(float(np.max(np.abs(seg))), 1e-12)), 2),
            "zero_ratio": round(float(np.mean(np.abs(seg) < 1e-9)), 4),
        }

    out = {
        "mp4": {
            "video": {"codec": v["codec_name"], "w": v["width"], "h": v["height"],
                      "fps": v["avg_frame_rate"], "frames": v["nb_frames"], "duration_s": float(v["duration"])},
            "audio": {"codec": a["codec_name"], "sr": a["sample_rate"], "channels": a["channels"],
                      "layout": a["channel_layout"], "duration_s": float(a["duration"])},
            "format_duration_s": float(p["format"]["duration"]),
            "size_bytes": int(p["format"]["size"]),
            "decode_returncode": rc,
            "decode_stderr": err[:400],
        },
        "sync": {"decoded_offset_samples": lag, "offset_ms": round((lag or 0) / sr * 1000, 3),
                 "aac_roundtrip_snr_db": round(snr, 2)},
        "loudness": {"peak_dbfs": round(peak, 2), "true_peak_dbtp": round(tp, 2),
                     "lufs_i": round(lufs, 2), "rms_dbfs": round(rms, 2),
                     "dc_offset": dc, "clip_samples": clip},
        "gaps_after_mix": gap_stats,
    }
    (LOGS / "05_qc.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    TMP.unlink(missing_ok=True)
    print(json.dumps(out, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
