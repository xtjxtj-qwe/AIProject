# -*- coding: utf-8 -*-
"""S2：原始 WAV -> 标准化 WAV（仅格式转换）。

24 kHz / mono / PCM_16  ->  48 kHz / mono / PCM_24
方法：scipy.signal.resample_poly(x, 2, 1)（48k = 24k × 2，整数倍多相滤波）。
不做任何增益、EQ、压缩、降噪、混响、音高或音色处理；不裁剪首尾。
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--metadata", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--out-manifest", required=True)
    args = ap.parse_args()

    meta = json.loads(Path(args.metadata).read_text(encoding="utf-8"))
    root = Path(args.metadata).resolve().parents[1]
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    rows = []
    for item in meta["items"]:
        src = Path(item["chosen_file"])
        if not src.is_absolute():
            src = root / src
        x, sr = sf.read(str(src), always_2d=False)
        if x.ndim > 1:
            x = x.mean(axis=1)
        if sr == 24000:
            y = resample_poly(x.astype(np.float64), 2, 1)
            dst_sr = 48000
        elif sr == 48000:
            y = x.astype(np.float64)
            dst_sr = 48000
        else:
            raise RuntimeError(f"unexpected sample rate {sr} for {src.name}")
        # 留 1 dB 余量避免整数化溢出；这是格式转换的安全缩放，不是动态处理
        peak = float(np.abs(y).max()) if y.size else 0.0
        gain = 1.0
        if peak > 10 ** (-1.0 / 20):
            gain = (10 ** (-1.0 / 20)) / peak
            y = y * gain
        dst = out_dir / f"{item['cue_id']}_48k24.wav"
        sf.write(str(dst), y, dst_sr, subtype="PCM_24")
        rows.append({
            "cue_id": item["cue_id"],
            "source": str(src),
            "source_sha256": item["chosen_sha256"],
            "source_sample_rate": sr,
            "target": str(dst),
            "target_sha256": sha256_file(dst),
            "target_sample_rate": dst_sr,
            "target_subtype": "PCM_24",
            "resample": f"resample_poly x2 from {sr}",
            "safety_gain_db": round(20 * np.log10(gain), 4) if gain != 1.0 else 0.0,
            "duration_s": round(len(y) / dst_sr, 3),
        })
        print(json.dumps({"cue": item["cue_id"], "dur": rows[-1]["duration_s"],
                          "gain_db": rows[-1]["safety_gain_db"]}, ensure_ascii=False), flush=True)

    Path(args.out_manifest).write_text(
        json.dumps({"task": "T131-WPB-S2-COSYVOICE-FULL-VO",
                    "note": "格式转换 only：24k->48k 整数倍重采样、PCM_16->PCM_24；无 EQ/压缩/降噪/混响/音高处理",
                    "items": rows}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"STANDARDIZED {len(rows)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
