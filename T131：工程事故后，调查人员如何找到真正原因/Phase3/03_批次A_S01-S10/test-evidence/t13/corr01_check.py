#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T13-CORR-01 · S02→S03 六帧交叉淡出：切点窗口度量

读 test-evidence/t13/corr01/ 下已有的渲染产物，逐帧给出：
  alpha 统计       —— 有没有背景透过（alpha < 255 的区域在 h264 里会被合成到黑）
  平均亮度 L       —— 叠化过程中有没有亮度下陷（黑场式闪烁）
  与理想线性混叠差值 —— 理想 = (1-t)·S02(局部149) + t·S03(局部k)，t = k/6
  与纯 S02 / 纯 S03 的差 —— 判断重叠帧到底是"两层都在"还是"已只剩一层"

输出 corr01_check.json（可复算）+ corr01_strip.png（238-247 十帧条图）。
"""

import glob
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t13" / "corr01"

LUMA = np.array([0.2126, 0.7152, 0.0722])


def load(p):
    return np.asarray(Image.open(p).convert("RGBA"), dtype=np.float64)


def mean_luma(rgb):
    return float((rgb.reshape(-1, 3) @ LUMA).mean())


def frame_map(d):
    m = {}
    for p in glob.glob(str(d / "*.png")):
        n = int("".join(ch for ch in Path(p).stem if ch.isdigit()))
        m[n] = p
    return m


def variant_metrics(dst):
    fm = frame_map(dst)
    if not fm:
        return None
    ref = frame_map(OUT / "ref_S03")
    s02 = load(fm[239])          # 局部 149：S02 末帧（150 之后画面静止）
    res = {"dir": dst.name, "frames": {}}
    for f in sorted(fm):
        im = load(fm[f])
        a = im[:, :, 3]
        rgb = im[:, :, :3]
        over_black = rgb * (a[:, :, None] / 255.0)
        rec = {
            "alpha_min": int(a.min()), "alpha_mean": round(float(a.mean()), 3),
            "alpha_lt250_px": int((a < 250).sum()),
            "L_raw": round(mean_luma(rgb), 3),
            "L_over_black": round(mean_luma(over_black), 3),
        }
        k = f - 240
        if 0 <= k <= 5 and k in ref:
            s03 = load(ref[k])[:, :, :3]
            t = k / 6.0
            ideal = (1 - t) * s02[:, :, :3] + t * s03
            for tag, cand in (("raw", rgb), ("over_black", over_black)):
                d = np.abs(cand - ideal)
                rec[f"diff_ideal_{tag}_mean"] = round(float(d.mean()), 4)
                rec[f"diff_ideal_{tag}_p99"] = round(float(np.percentile(d, 99)), 3)
            rec["t"] = round(t, 4)
            d2 = np.abs(rgb - s02[:, :, :3])
            rec["diff_vs_S02_mean"] = round(float(d2.mean()), 3)
            d3 = np.abs(rgb - s03)
            rec["diff_vs_S03_mean"] = round(float(d3.mean()), 3)
        # 切点两端：239/240 必须是纯 S02，246 必须是纯 S03（局部 6）
        if f == 240:
            rec["diff_vs_S02_local150"] = round(float(np.abs(rgb - s02[:, :, :3]).mean()), 4)
        if f == 239:
            rec["diff_vs_S02_local149"] = 0.0
        if f == 246 and 6 in ref:
            rec["diff_vs_S03_local6"] = round(float(np.abs(rgb - load(ref[6])[:, :, :3]).mean()), 4)
        res["frames"][f] = rec
    # 亮度下陷：重叠帧最低亮度相对两端直连线的下探幅度
    if 239 in res["frames"] and 246 in res["frames"]:
        for key in ("L_raw", "L_over_black"):
            l0 = res["frames"][239][key]
            l1 = res["frames"][246][key]
            dip = 0.0
            for k in range(1, 6):
                f = 240 + k
                if f in res["frames"]:
                    lin = l0 + (l1 - l0) * (k / 6.0)
                    dip = min(dip, res["frames"][f][key] - lin)
            res[f"max_dip_{key}"] = round(float(dip), 3)
    return res


def strip(dst, path, rows=1):
    fm = frame_map(dst)
    if not fm:
        return
    frames = [fm[f] for f in sorted(fm)]
    small = [Image.open(p).convert("RGB").resize((320, 180), Image.LANCZOS) for p in frames]
    sheet = Image.new("RGB", (320 * len(small), 180), (0, 0, 0))
    for i, im in enumerate(small):
        sheet.paste(im, (320 * i, 0))
    sheet.save(path)


out = {"task": "T13-CORR-01", "note": "t=k/6，k=0..5 对应全局帧 240..245；239 是 S02 末帧，246 是 S03 独帧"}
for name in ("A_literal", "B_mix"):
    m = variant_metrics(OUT / name)
    if m:
        out[name] = m
        strip(OUT / name, OUT / f"corr01_strip_{name}.png")
        print(f"[{name}] frames={list(m['frames'])} dip_raw={m.get('max_dip_L_raw')} "
              f"dip_black={m.get('max_dip_L_over_black')}", flush=True)
        for f, r in m["frames"].items():
            print(f"  f{f} a_min={r['alpha_min']} a_mean={r['alpha_mean']} "
                  f"a<250={r['alpha_lt250_px']} L={r['L_raw']} Lb={r['L_over_black']} "
                  f"dIdeal={r.get('diff_ideal_raw_mean')} dIdealBlack={r.get('diff_ideal_over_black_mean')} "
                  f"dS02={r.get('diff_vs_S02_mean')} dS03={r.get('diff_vs_S03_mean')}", flush=True)

if not out.keys() - {"task", "note"}:
    print("没有任何变体产物", flush=True)
    sys.exit(1)
(OUT / "corr01_check.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
print("written:", OUT / "corr01_check.json", flush=True)
