# -*- coding: utf-8 -*-
"""S2 工作包D：288 秒时间轴整轨 + 试听包组装。

输入：44 条标准化 WAV（48 kHz / mono / PCM_24）+ 权威 Cue 帧位（30 fps）。
输出：
  audio/preview/S2_288s_旁白整轨_48k24.wav    精确 288.000 s（13,824,000 样本）
  audio/preview/S2_44Cue连续试听_48k24.wav    段间 0.5 s 标识静音，不改各段音频
  audio/preview/S2_关键片段_P01-P03-P16_48k24.wav
规则：
  - 每段按 start_frame/30 放置，不挪动入点；
  - 若某段长于 Cue 窗口，如实记录 overlap，不覆盖邻段、不做静默裁切；
  - 全轨只做叠加与补零，不压缩、不归一化、不混响。
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

SR = 48000
TOTAL_S = 288.0
TOTAL_N = int(round(SR * TOTAL_S))

KEY_CUES = ["P01-S01", "P01-S02", "P03-S01", "P03-S02",
            "P16-S01", "P16-S02", "P16-S03", "P16-S04", "P16-S05"]


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def db(x: float) -> float:
    return round(20 * np.log10(max(x, 1e-12)), 3)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--metadata", required=True)
    ap.add_argument("--std-dir", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--out-log", required=True)
    args = ap.parse_args()

    meta = json.loads(Path(args.metadata).read_text(encoding="utf-8"))
    std_dir = Path(args.std_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    track = np.zeros(TOTAL_N, dtype=np.float64)
    occupied = np.zeros(TOTAL_N, dtype=bool)
    rows, overlaps = [], []

    for item in meta["items"]:
        cue = item["cue_id"]
        p = std_dir / f"{cue}_48k24.wav"
        x, sr = sf.read(str(p), dtype="float64")
        if sr != SR:
            raise RuntimeError(f"{p.name} sr={sr}")
        if x.ndim > 1:
            x = x.mean(axis=1)
        start = int(round(item["start_s"] * SR))
        end = start + len(x)
        placed_end = min(end, TOTAL_N)
        seg = x[: max(0, placed_end - start)]
        hit = occupied[start:placed_end]
        overlap_n = int(hit.sum())
        if overlap_n:
            overlaps.append({"cue_id": cue, "overlap_samples": overlap_n,
                             "overlap_s": round(overlap_n / SR, 3),
                             "cause": "cue audio longer than its window / previous tail"})
        track[start:placed_end] += seg
        occupied[start:placed_end] = True
        rows.append({
            "cue_id": cue, "start_s": item["start_s"], "start_frame": int(round(item["start_s"] * 30)),
            "audio_duration_s": round(len(x) / SR, 3), "window_s": item["window_s"],
            "placed_end_s": round(placed_end / SR, 3), "truncated_by_track_end": end > TOTAL_N,
            "overlap_samples": overlap_n,
        })

    # 整轨技术指标
    peak = float(np.abs(track).max())
    tp = float(np.abs(resample_poly(track, 4, 1)).max())
    clip = int(np.sum(np.abs(track) >= 0.999))
    lufs = float(pyln.Meter(SR).integrated_loudness(track))
    rms = float(np.sqrt(np.mean(track ** 2)))
    track_path = out_dir / "S2_288s_旁白整轨_48k24.wav"
    sf.write(str(track_path), track, SR, subtype="PCM_24")

    # 44 Cue 连续试听（0.5 s 标识静音）
    gap = np.zeros(int(0.5 * SR), dtype=np.float64)
    chunks = []
    for item in meta["items"]:
        x, _ = sf.read(str(std_dir / f"{item['cue_id']}_48k24.wav"), dtype="float64")
        chunks.extend([x if x.ndim == 1 else x.mean(axis=1), gap])
    cont = np.concatenate(chunks)
    cont_path = out_dir / "S2_44Cue连续试听_48k24.wav"
    sf.write(str(cont_path), cont, SR, subtype="PCM_24")

    # 关键片段
    key_chunks = []
    for cue in KEY_CUES:
        x, _ = sf.read(str(std_dir / f"{cue}_48k24.wav"), dtype="float64")
        key_chunks.extend([x if x.ndim == 1 else x.mean(axis=1), gap])
    key = np.concatenate(key_chunks)
    key_path = out_dir / "S2_关键片段_P01-P03-P16_48k24.wav"
    sf.write(str(key_path), key, SR, subtype="PCM_24")

    def qc(p: Path, arr: np.ndarray) -> dict:
        pk = float(np.abs(arr).max())
        tpx = float(np.abs(resample_poly(arr, 4, 1)).max())
        return {
            "file": p.name, "sha256": sha256_file(p), "sample_rate": SR,
            "subtype": "PCM_24", "channels": 1, "frames": int(arr.size),
            "duration_s": round(arr.size / SR, 3),
            "peak_dbfs": db(pk), "true_peak_dbtp": db(tpx), "rms_dbfs": db(float(np.sqrt(np.mean(arr ** 2)))),
            "lufs_i": round(float(pyln.Meter(SR).integrated_loudness(arr)), 3),
            "clip_samples": int(np.sum(np.abs(arr) >= 0.999)),
            "dc_offset": round(float(np.mean(arr)), 8),
        }

    tracks = [qc(track_path, track), qc(cont_path, cont), qc(key_path, key)]

    log = {
        "task": "T131-WPB-S2-COSYVOICE-FULL-VO",
        "fps": 30, "total_frames": 8640, "expected_duration_s": TOTAL_S,
        "track": {
            "frames": TOTAL_N, "duration_s": round(TOTAL_N / SR, 6),
            "exact_288s": TOTAL_N == int(SR * TOTAL_S),
            "peak_dbfs": db(peak), "true_peak_dbtp": db(tp), "lufs_i": round(lufs, 3),
            "rms_dbfs": db(rms), "clip_samples": clip,
            "dc_offset": round(float(np.mean(track)), 8),
            "sha256": sha256_file(track_path),
        },
        "placement": rows,
        "overlaps": overlaps,
        "previews": tracks,
        "key_cues": KEY_CUES,
        "gap_between_cues_s": 0.5,
    }
    Path(args.out_log).write_text(json.dumps(log, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"track": log["track"], "overlaps": overlaps,
                      "previews": [(t["file"], t["duration_s"]) for t in tracks]},
                     ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
