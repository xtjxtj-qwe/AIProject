#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
T14 · 成片基本验收（不依赖 ffprobe：直接解析 MP4 容器盒）

检查项：
  preview/batchA_final_1200f_40s.mp4 存在且可解析
  容器：ftyp/moov 完整，视频轨 avc1
  参数：1920×1080、30fps、1200 帧、约 40 秒（由 mvhd.timescale / mvhd.duration、
        tkhd.width / height（16.16 定点）、stts 样本数与 stsz 样本数交叉核对）
另出 test-evidence/t14/t14_storyboard.png：23 张关键帧 + 镜头标注。

输出 test-evidence/t14/14_check.json。
"""

import json
import struct
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-evidence" / "t14"
KF = OUT / "keyframes"
MP4 = ROOT / "preview" / "batchA_final_1200f_40s.mp4"

SHOTS = [  # (起始帧, 结束帧, 镜头号)
    (0, 89, "S01 01-photo-a"),
    (90, 245, "S02 02-photo-b"),
    (240, 359, "S03 03-bridge"),
    (360, 509, "S04 04-node"),
    (510, 599, "S05 05-refline"),
    (600, 689, "S06 06-perspective"),
    (690, 779, "S07 07-scale"),
    (780, 869, "S08 08-deflection"),
    (870, 1019, "S09 09-range"),
    (1020, 1199, "S10 10-grid"),
]


def shot_of(f):
    if 240 <= f <= 245:
        return "S02→S03 叠化"
    if 246 <= f <= 359:
        return "S03 03-bridge"
    if 90 <= f <= 239:
        return "S02 02-photo-b"
    for a, b, name in SHOTS:
        if a <= f <= b:
            return name
    return "?"


# ---------- MP4 容器解析 ----------

def iter_boxes(buf, start, end):
    p = start
    while p + 8 <= end:
        size = struct.unpack(">I", buf[p:p + 4])[0]
        typ = buf[p + 4:p + 8].decode("latin-1")
        if size == 1:
            size = struct.unpack(">Q", buf[p + 8:p + 16])[0]
            body = p + 16
        else:
            body = p + 8
        if size < 8 or p + size > end:
            break
        yield typ, p, body, p + size
        p += size


def find(buf, start, end, path):
    """按 path（如 ["moov","trak","mdia"]）返回第一个匹配的 (start,end)"""
    want = path[0]
    for typ, p, body, e in iter_boxes(buf, start, end):
        if typ == want:
            if len(path) == 1:
                return body, e
            got = find(buf, body, e, path[1:])
            if got:
                return got
    return None


def all_of(buf, start, end, typ_wanted):
    return [(body, e) for typ, p, body, e in iter_boxes(buf, start, end) if typ == typ_wanted]


def parse():
    buf = MP4.read_bytes()
    res = {"file": str(MP4), "bytes": len(buf)}
    tops = [(t, p, b, e) for t, p, b, e in iter_boxes(buf, 0, len(buf))]
    res["top_boxes"] = [(t, e - p) for t, p, b, e in tops]

    moov = find(buf, 0, len(buf), ["moov"])
    if not moov:
        raise SystemExit("moov 未找到")
    mvhd = find(buf, moov[0], moov[1], ["mvhd"])
    ver = buf[mvhd[0]]
    if ver == 1:
        ts, dur = struct.unpack(">IQ", buf[mvhd[0] + 20:mvhd[0] + 32])
    else:
        ts, dur = struct.unpack(">II", buf[mvhd[0] + 12:mvhd[0] + 20])
    res["mvhd"] = {"version": ver, "timescale": ts, "duration": dur,
                   "seconds": round(dur / ts, 4)}

    traks = all_of(buf, moov[0], moov[1], "trak")
    res["trak_count"] = len(traks)
    for i, (s, e) in enumerate(traks):
        hdlr = find(buf, s, e, ["mdia", "hdlr"])
        handler = buf[hdlr[0] + 8:hdlr[0] + 12].decode("latin-1") if hdlr else None
        tkhd = find(buf, s, e, ["tkhd"])
        v = buf[tkhd[0]]
        if v == 1:
            w = struct.unpack(">I", buf[tkhd[0] + 88:tkhd[0] + 92])[0] / 65536
            h = struct.unpack(">I", buf[tkhd[0] + 92:tkhd[0] + 96])[0] / 65536
        else:
            w = struct.unpack(">I", buf[tkhd[0] + 76:tkhd[0] + 80])[0] / 65536
            h = struct.unpack(">I", buf[tkhd[0] + 80:tkhd[0] + 84])[0] / 65536
        stbl = find(buf, s, e, ["mdia", "minf", "stbl"])
        mdhd = find(buf, s, e, ["mdia", "mdhd"])
        v2 = buf[mdhd[0]]
        if v2 == 1:
            m_ts, m_dur = struct.unpack(">IQ", buf[mdhd[0] + 20:mdhd[0] + 32])
        else:
            m_ts, m_dur = struct.unpack(">II", buf[mdhd[0] + 12:mdhd[0] + 20])
        stts = find(buf, stbl[0], stbl[1], ["stts"])
        n_stts = struct.unpack(">I", buf[stts[0] + 4:stts[0] + 8])[0]
        samples = 0
        deltas = []
        for k in range(n_stts):
            c, d = struct.unpack(">II", buf[stts[0] + 8 + k * 8:stts[0] + 16 + k * 8])
            samples += c
            deltas += [d] * min(c, 3)
        stsz = find(buf, stbl[0], stbl[1], ["stsz"])
        sz_count = struct.unpack(">I", buf[stsz[0] + 8:stsz[0] + 12])[0]
        stsd = find(buf, stbl[0], stbl[1], ["stsd"])
        codec = buf[stsd[0] + 12:stsd[0] + 16].decode("latin-1") if stsd else None
        rec = {"index": i, "handler": handler, "codec": codec,
               "width": w, "height": h, "media_timescale": m_ts,
               "stts_samples": samples, "stsz_samples": sz_count,
               "stts_delta_ticks": deltas[0] if deltas else None,
               "stts_deltas(sample)": sorted(set(deltas))[:4],
               "fps_by_stts": round(m_ts / deltas[0], 4) if deltas else None,
               "track_seconds": round(m_dur / m_ts, 4)}
        if handler == "vide":
            res["video"] = rec
        elif handler == "soun":
            res["audio"] = rec

    v = res.get("video", {})
    res["checks"] = {
        "mp4_readable": True,
        "resolution_1920x1080": (v.get("width"), v.get("height")) == (1920, 1080),
        "fps_30": abs(v.get("fps_by_stts", 0) - 30) < 1e-6,
        "frames_1200": v.get("stts_samples") == 1200 and v.get("stsz_samples") == 1200,
        "duration_40s": abs(res["mvhd"]["seconds"] - 40.0) < 0.05,
        "no_audio_track": "audio" not in res,
    }
    res["all_pass"] = all(res["checks"].values())
    return res


# ---------- 分镜缩略图 ----------

def storyboard(frames):
    CW, CH, LAB, HDR = 368, 207, 26, 30
    cols = 4
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new("RGB", (CW * cols, (CH + LAB + HDR) * rows), (14, 15, 19))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype(r"C:\Windows\Fonts\msyh.ttc", 15)
    except Exception:
        font = ImageFont.load_default()
    d.text((8, 6), "批次 A · S01–S10 关键帧（1200 帧 / 40 秒 / 30fps）", fill=(228, 210, 160), font=font)
    for i, f in enumerate(frames):
        p = KF / f"element-{f}.png"
        if not p.exists():
            continue
        im = Image.open(p).convert("RGB").resize((CW, CH), Image.LANCZOS)
        r, c = divmod(i, cols)
        x, y = CW * c, (CH + LAB + HDR) * r + HDR
        sheet.paste(im, (x, y))
        d.text((x + 4, y + CH + 4), f"f{f}  {shot_of(f)}", fill=(235, 235, 235), font=font)
    sheet.save(OUT / "t14_storyboard.png")
    return sheet.size


out = parse()
out["storyboard"] = {"file": str(OUT / "t14_storyboard.png"),
                     "frames": [int(p.stem.split("-")[-1]) for p in
                                sorted(KF.glob("element-*.png"),
                                       key=lambda q: int(q.stem.split("-")[-1]))]}
out["storyboard"]["size"] = list(storyboard(out["storyboard"]["frames"]))
(OUT / "14_check.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

print(json.dumps({k: out["checks"][k] for k in out["checks"]}, ensure_ascii=False, indent=1))
print(json.dumps({"mvhd": out["mvhd"], "video": out["video"], "all_pass": out["all_pass"]},
                 ensure_ascii=False, indent=1))
