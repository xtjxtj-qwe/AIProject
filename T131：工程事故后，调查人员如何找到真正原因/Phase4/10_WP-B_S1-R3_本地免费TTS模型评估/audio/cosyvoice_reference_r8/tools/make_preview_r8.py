# -*- coding: utf-8 -*-
"""R8: splice contrast preview WAVs (48 kHz / PCM-24 / mono).

No loudness matching, EQ, compression, denoise or time-stretch: only
concatenation with fixed digital silence gaps, so the listener hears exactly the
model output. Peak is checked; a single safety gain is applied only if the sum
would clip (recorded in the manifest).
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly


def load48(path: Path) -> np.ndarray:
    x, sr = sf.read(str(path), dtype="float64", always_2d=True)
    mono = x.mean(axis=1) if x.shape[1] > 1 else x[:, 0]
    if sr != 48000:
        g = math.gcd(int(sr), 48000)
        mono = resample_poly(mono, 48000 // g, int(sr) // g)
    return mono.astype(np.float64)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--t131-root", required=True)
    parser.add_argument("--plan", required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--sr", type=int, default=48000)
    args = parser.parse_args()

    t131 = Path(args.t131_root)
    plan = json.loads(Path(args.plan).read_text(encoding="utf-8"))
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    all_manifests = []

    for prev in plan["previews"]:
        gap = np.zeros(int(round(prev["gap_s"] * args.sr)), dtype=np.float64)
        parts, timeline, cursor = [], [], 0.0
        for i, seg in enumerate(prev["segments"]):
            p = t131 / seg["rel"]
            if not p.exists():
                raise FileNotFoundError(p)
            x = load48(p)
            dur = len(x) / args.sr
            timeline.append({
                "index": i,
                "label": seg["label"],
                "source": str(p),
                "start_s": round(cursor, 3),
                "end_s": round(cursor + dur, 3),
                "duration_s": round(dur, 3),
            })
            parts.append(x)
            cursor += dur
            if i < len(prev["segments"]) - 1:
                parts.append(gap)
                cursor += prev["gap_s"]

        y = np.concatenate(parts)
        peak = float(np.max(np.abs(y))) if y.size else 0.0
        gain = 1.0
        if peak > 0.999:
            gain = 0.999 / peak
            y = y * gain
        out = out_dir / f"{prev['name']}.wav"
        sf.write(str(out), y, args.sr, subtype="PCM_24")
        info = sf.info(str(out))
        manifest = {
            "preview": str(out),
            "sample_rate": info.samplerate,
            "subtype": info.subtype,
            "channels": info.channels,
            "frames": info.frames,
            "duration_s": round(info.frames / info.samplerate, 3),
            "gap_s": prev["gap_s"],
            "peak_linear_before_safety_gain": round(peak, 8),
            "safety_gain": round(gain, 8),
            "processing": "concatenation + digital silence gaps only; no gain/EQ/compression/time-stretch",
            "timeline": timeline,
        }
        all_manifests.append(manifest)
        print(json.dumps({"preview": str(out), "duration_s": manifest["duration_s"], "timeline": timeline}, ensure_ascii=False), flush=True)

    out_json = out_dir / "preview_manifest.json"
    out_json.write_text(json.dumps(all_manifests, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"MANIFEST {out_json}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
