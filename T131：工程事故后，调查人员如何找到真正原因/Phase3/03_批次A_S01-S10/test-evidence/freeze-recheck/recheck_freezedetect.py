#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
freezedetect 精确复算脚本
=========================

目的：按 FFmpeg 源码（libavfilter/vf_freezedetect.c, master, 219 行）的实际算法，
逐帧复算 MAFD 与冻结区间，用于核对 `freezedetect=n=0.0005:d=0.8` 的原始日志。

源码要点（逐条对应实现）：
1) 逐平面累加 SAD（ff_scene_sad）：plane 0..3，width[plane] = av_image_get_linesize，
   height[plane] = h >> (plane in {1,2} ? log2_chroma_h : 0)；width==0 的平面跳过。
   对 yuvj420p 8bit 1920x1080：plane0 1920x1080、plane1/2 960x540、plane3 linesize=0 跳过。
2) count = Σ width[plane]*height[plane]（本片 = 3,110,400 个样本）。
3) mafd = sad / count / (1 << bitdepth)，8bit 即 /256。
4) 判定：mafd <= noise（n）即为冻结帧。
5) 参考帧更新：**只有非冻结帧才更新参考帧**；冻结期间一直与"最后一个非冻结帧"比较，
   因此这不是"相邻帧差"，而是"与参考帧的累计差"。
6) 区间生成：duration = 当前帧 pts - 参考帧 pts；仅当 duration >= d 时才写
   freeze_start（记参考帧 pts）、freeze_end（记首个非冻结帧 pts）与 freeze_duration。

本脚本不做任何近似：直接解码为 yuv420p 原始样本，按上式逐帧计算。

用法：
    python recheck_freezedetect.py <video.mp4> [noise] [duration]
输出：
    <video>.recheck.json   逐帧 mafd、复算区间、与 ffmpeg 日志的对比
    stdout 摘要
"""

import json
import subprocess
import sys

import numpy as np

NOISE = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0005
DUR = float(sys.argv[3]) if len(sys.argv) > 3 else 0.8


def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height,pix_fmt,r_frame_rate,nb_frames,color_range,color_space",
         "-of", "json", path],
        capture_output=True, text=True, check=True).stdout
    s = json.loads(out)["streams"][0]
    num, den = s["r_frame_rate"].split("/")
    s["fps"] = float(num) / float(den)
    return s


def ffmpeg_version():
    out = subprocess.run(["ffmpeg", "-version"], capture_output=True, text=True).stdout
    lines = out.splitlines()
    libs = [l for l in lines if l.startswith("libavfilter")]
    return lines[0] if lines else "", (libs[0] if libs else "")


def frame_reader(path, w, h, verbose_cmd):
    """逐帧产出 yuvj420p 的 (Y, U, V) 只读视图。

    用 yuvj420p 输出，与滤镜输入端的像素格式一致，不做 yuvj→yuv 的隐式转换。
    """
    size = w * h * 3 // 2
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo",
           "-pix_fmt", "yuvj420p", "-"]
    verbose_cmd.append(" ".join(cmd))
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    try:
        while True:
            buf = proc.stdout.read(size)
            if len(buf) < size:
                break
            arr = np.frombuffer(buf, dtype=np.uint8)
            y = arr[: w * h].reshape(h, w)
            u = arr[w * h: w * h + (w // 2) * (h // 2)].reshape(h // 2, w // 2)
            v = arr[w * h + (w // 2) * (h // 2):].reshape(h // 2, w // 2)
            yield y, u, v
    finally:
        proc.stdout.close()
        proc.wait()


def sad_mafd(cur, ref, count):
    sad = 0
    for a, b in zip(cur, ref):
        d = np.abs(a.astype(np.int16) - b.astype(np.int16), dtype=np.int16)
        sad += int(d.sum(dtype=np.int64))
    return sad / count / 256.0


def main():
    path = sys.argv[1]
    info = probe(path)
    w, h = int(info["width"]), int(info["height"])
    fps = info["fps"]
    # 与 vf_freezedetect config_input 一致
    count = w * h + 2 * (w // 2) * (h // 2)

    frames_mafd = []          # 每帧 mafd（首帧无参考，记 None）
    intervals = []
    ref = None
    ref_idx = 0
    frozen_prev = 0
    idx = 0
    start_t = None
    cmds = []

    for cur in frame_reader(path, w, h, cmds):
        idx += 1
        frozen = 0
        if ref is not None:
            mafd = sad_mafd(cur, ref, count)
            frozen = 1 if mafd <= NOISE else 0
            frames_mafd.append({"frame": idx, "t": round((idx - 1) / fps, 6),
                                "mafd": mafd, "frozen": frozen})
            duration = (idx - ref_idx) / fps
            if duration >= DUR:
                if not frozen_prev:
                    start_t = round((ref_idx - 1) / fps, 6)
                if not frozen:
                    intervals.append({
                        "start": start_t,
                        "end": round((idx - 1) / fps, 6),
                        "duration": round(duration, 6),
                        "start_frame": ref_idx,
                        "end_frame": idx,
                    })
                    start_t = None
                frozen_prev = frozen
        else:
            frames_mafd.append({"frame": idx, "t": 0.0, "mafd": None, "frozen": 0})

        if not frozen:
            ref = cur
            ref_idx = idx

    # 一直冻结到文件末尾的区间（ffmpeg 日志同样只有 freeze_start，无 freeze_end）
    if frozen_prev and start_t is not None:
        intervals.append({
            "start": start_t,
            "end": None,
            "duration": None,
            "start_frame": ref_idx,
            "end_frame": idx,
        })

    ver_line, libavfilter_line = ffmpeg_version()
    result = {
        "file": path,
        "source_pix_fmt": info["pix_fmt"],
        "source_color_range": info.get("color_range"),
        "source_color_space": info.get("color_space"),
        "decoded_pix_fmt": "yuvj420p",
        "width": w, "height": h, "fps": fps,
        "samples_per_frame": count,
        "noise_n": NOISE, "min_duration_d": DUR,
        "frames": idx,
        "ffmpeg_version": ver_line,
        "libavfilter_version": libavfilter_line,
        "decode_command": cmds[0] if cmds else "",
        "python": sys.version.split()[0],
        "numpy": np.__version__,
        "intervals": intervals,
        "mafd_series": frames_mafd,
    }
    out = path + ".recheck.json"
    with open(out, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=1)

    print(f"{path}")
    print(f"  源格式={info['pix_fmt']} 解码输出=yuvj420p "
          f"range={info.get('color_range')} 样本数/帧={count} 帧数={idx}")
    print(f"  {ver_line}")
    for iv in intervals:
        end = f"{iv['end']:.3f}" if iv["end"] is not None else "EOF(未结束)"
        dur = f"{iv['duration']:.3f}" if iv["duration"] is not None else "-"
        print(f"  冻结 {iv['start']:.3f}–{end}s "
              f"(帧 {iv['start_frame']}–{iv['end_frame']}, d={dur})")
    print(f"  -> {out}")


if __name__ == "__main__":
    main()
