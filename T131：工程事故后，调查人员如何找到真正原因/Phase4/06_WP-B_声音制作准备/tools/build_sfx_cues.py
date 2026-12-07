#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""T131 WP-B SFX cue sheet builder. 只生成清单与校验，不生成音频。"""

from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FPS = 30

# timecode in/out are for the audible event; SFX-13 has a separate silence tail.
SFX = [
    dict(id="SFX-01", tc_in="00:00:08:00", tc_out="00:00:09:06", frame_in=240, frame_out=276,
         event_type="one-shot", description="极轻金属应力声（非写实），像远处钢板在受力",
         band="250–1200 Hz", envelope="80 ms attack / 1.2 s decay", space="小房间短混响 0.6 s",
         level="-24 dB", source="项目合成：正弦+带通噪声+短金属共振", license="项目自有（待制作）",
         count="是", notes="开场不安；不得做成爆炸/断裂写实声"),
    dict(id="SFX-02", tc_in="00:00:12:00", tc_out="00:00:32:00", frame_in=360, frame_out=960,
         event_type="ambience", description="水声与远处车流，低通、宽而暗",
         band="80–4000 Hz（低通 4 kHz）", envelope="慢起慢收；每 8 s 轻起伏", space="宽但低，不抢中频",
         level="-30 dB", source="项目合成：滤波噪声+低频调制；可自录远处水流", license="项目自有（待制作）",
         count="是", notes="P02 空间底；旁白下再低 2 dB；不得出现可识别车鸣"),
    dict(id="SFX-03", tc_in="00:00:32:00", tc_out="00:00:34:12", frame_in=960, frame_out=1032,
         event_type="one-shot", description="低频冲击+长混响；克制、非写实，不伪装事故录音",
         band="35–140 Hz + 200–800 Hz 轻击", envelope="5 ms attack / 2.4 s decay", space="大空间但短尾，不超过 2.4 s",
         level="-12 dB", source="项目合成：低频正弦扫频+滤波噪声", license="项目自有（待制作）",
         count="是", notes="00:32–00:34 音乐静音、旁白保留；不得盖住 P03 字头"),
    dict(id="SFX-04", tc_in="00:00:34:00", tc_out="00:00:42:00", frame_in=1020, frame_out=1260,
         event_type="ambience", description="尘雾/空气噪声，低通；余波，不写实",
         band="100–2500 Hz（低通）", envelope="2 s 渐入 / 6 s 渐出；41.5 s 前收干净", space="近场、干声为主",
         level="-28 dB", source="项目合成：滤波噪声+慢调制", license="项目自有（待制作）",
         count="是", notes="**修正 V1.1 的 00:34–00:48**：00:42–00:48 是全轨静音，SFX-04 必须在 00:42 前结束"),
    dict(id="SFX-05", tc_in="00:00:50:00", tc_out="00:01:08:00", frame_in=1500, frame_out=2040,
         event_type="texture", description="硬盘读写/磁带机的机械感；轻、疏、不抢旁白",
         band="200–6000 Hz", envelope="不规则短脉冲；每 1–2 s 一次", space="近场、干声",
         level="-26 dB", source="项目合成或自录自有硬盘/读卡器", license="项目自有（待制作）",
         count="是", notes="只做“机器在取证”的质感；不要真实数据/隐私内容"),
    dict(id="SFX-06", tc_in="00:01:08:00", tc_out="00:01:26:00", frame_in=2040, frame_out=2580,
         event_type="six-ticks", description="六声轻金属响，对应六个物证标签出现",
         band="2000–8000 Hz", envelope="每个 20 ms attack / 120 ms decay；间隔按标签", space="近场",
         level="-30 dB", source="项目合成：短金属共振+高通", license="项目自有（待制作）",
         count="是", notes="以画面标签出现为准，误差 ≤2 帧；不得压旁白字头"),
    dict(id="SFX-07", tc_in="00:01:44:00", tc_out="00:01:45:00", frame_in=3120, frame_out=3150,
         event_type="two-shutter", description="两声轻快门，照片证据进入",
         band="1000–7000 Hz", envelope="每个 5 ms attack / 250 ms decay", space="近场短反射",
         level="-24 dB", source="项目合成：短噪声+带通共振", license="项目自有（待制作）",
         count="是", notes="不要用真实相机连拍；不要形成节奏钩子"),
    dict(id="SFX-08", tc_in="00:02:02:00", tc_out="00:02:20:00", frame_in=3660, frame_out=4200,
         event_type="texture", description="纸面摩擦、尺子轻响；测量动作",
         band="300–5000 Hz", envelope="稀疏、不规则；每 2–4 s 一点", space="近场、干声",
         level="-28 dB", source="项目自录纸张/尺子（如可用）或合成", license="项目自有（待制作）",
         count="是", notes="不要 ASMR；不要盖住 P08 三个步骤"),
    dict(id="SFX-09", tc_in="00:02:38:00", tc_out="00:02:58:00", frame_in=4740, frame_out=5340,
         event_type="sixteen-tones", description="16 声点亮音，均分 18 s，音高缓升",
         band="800–4000 Hz", envelope="每个 10 ms attack / 220 ms decay；间隔 1.125 s", space="近场、窄",
         level="-32 dB", source="项目合成：正弦/电钢短音", license="项目自有（待制作）",
         count="是", notes="统计累积；不要变成旋律；四类数字出现时不得抢字头"),
    dict(id="SFX-10", tc_in="00:02:58:00", tc_out="00:03:16:00", frame_in=5340, frame_out=5880,
         event_type="texture", description="翻纸、铅笔划线；设计文件",
         band="250–6000 Hz", envelope="不规则；每 2–3 s 一点", space="近场",
         level="-26 dB", source="项目自录纸张/铅笔或合成", license="项目自有（待制作）",
         count="是", notes="不要盖住“并不完整/没有被充分”限定语"),
    dict(id="SFX-11a", tc_in="00:03:34:00", tc_out="00:03:35:06", frame_in=6420, frame_out=6456,
         event_type="two-whooshes part 1", description="第一声低频“呼”，箭头生长；第二声高 2 度",
         band="60–400 Hz", envelope="120 ms attack / 1.2 s decay", space="窄、靠近画面",
         level="-20 dB", source="项目合成：低频噪声+共振", license="项目自有（待制作）",
         count="是", notes="03:34 第一声，03:35.2 前收完；03:44–03:50 全轨静音内不得有尾音"),
    dict(id="SFX-11b", tc_in="00:03:50:00", tc_out="00:03:51:06", frame_in=6900, frame_out=6936,
         event_type="two-whooshes part 2", description="第二声低频“呼”，比第一声高 2 度；与 P14 同步",
         band="60–400 Hz", envelope="120 ms attack / 1.2 s decay", space="窄、靠近画面",
         level="-20 dB", source="项目合成：低频噪声+共振（与第一声同源）", license="项目自有（待制作）",
         count="否", notes="03:50 全轨静音结束后起；同一音效的第二声，不另计独立音效"),
    dict(id="SFX-12", tc_in="00:04:06:00", tc_out="00:04:24:00", frame_in=7380, frame_out=7920,
         event_type="three-note", description="三音确认（低频）；与绿徽章同帧，只响一次",
         band="120–800 Hz", envelope="每个 30 ms attack / 900 ms decay；三音间隔 400 ms", space="近场、短混响",
         level="-16 dB", source="项目合成：低频正弦/电钢", license="项目自有（待制作）",
         count="是", notes="不要“胜利和弦”；徽章若延长，不重复；与画面误差 ≤2 帧"),
    dict(id="SFX-13", tc_in="00:04:24:00", tc_out="00:04:48:00", frame_in=7920, frame_out=8640,
         event_type="music-tail + silence", description="M5 音乐尾音（旁白下）→ 04:46–04:48 全轨静音",
         band="40–400 Hz", envelope="尾音在 04:45.5 前收完；之后 2 s 绝对静音", space="—",
         level="—", source="M5 音乐尾音，不是独立音效；不另建 SFX 文件", license="项目自有（待制作）",
         count="否", notes="**归属澄清**：SFX-13 不是第 13 个独立音效，而是 M5 尾音+静音；独立音效共 12 个，音效点位共 13 个"),
]

FULL_SILENCE = [
    ("SIL-01", 0, 90, "00:00–00:03"),
    ("SIL-02", 1260, 1440, "00:42–00:48"),
    ("SIL-03", 4470, 4650, "02:29–02:35"),
    ("SIL-04", 6720, 6900, "03:44–03:50"),
    ("SIL-05", 8580, 8640, "04:46–04:48"),
]


def tc(frame: int) -> str:
    h, rem = divmod(frame, 108000)
    m, rem = divmod(rem, 1800)
    s, f = divmod(rem, 30)
    return f"{h:02d}:{m:02d}:{s:02d}:{f:02d}"


def main() -> int:
    errors = []
    # SFX-13 的可听部分只到 8580；之后是静音。SFX-11a/11b 已拆成两个事件，不再用连续区间。
    audible_spans = {
        "SFX-13": [(7920, 8580)],
    }
    for r in SFX:
        if r["tc_in"] != tc(r["frame_in"]) or r["tc_out"] != tc(r["frame_out"]):
            errors.append(f"{r['id']} 时间码与帧号不一致")
        for a, b in audible_spans.get(r["id"], [(r["frame_in"], r["frame_out"])]):
            for sid, ws, we, label in FULL_SILENCE:
                if a < we and b > ws:
                    errors.append(f"{r['id']} 与全轨静音 {sid} {label} 重叠：{tc(a)}–{tc(b)}")
    fields = ["point_id", "sfx_id", "tc_in", "tc_out", "frame_in", "frame_out", "event_type", "description",
              "band", "envelope", "space", "level", "source", "license", "count_as_independent_sfx", "notes"]
    out = ROOT / "audio" / "SFX_CueSheet.csv"
    with out.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        for r in SFX:
            point_id = "SFX-11" if r["id"].startswith("SFX-11") else r["id"]
            w.writerow({**r, "point_id": point_id, "sfx_id": r["id"], "count_as_independent_sfx": r["count"]})
    independent = sum(1 for r in SFX if r["count"] == "是")
    points = len({("SFX-11" if r["id"].startswith("SFX-11") else r["id"]) for r in SFX})
    result = {
        "event_rows": len(SFX),
        "point_ids": points,
        "independent": independent,
        "music_tail_rows": sum(1 for r in SFX if r["id"] == "SFX-13"),
        "pass": not errors,
        "errors": errors,
    }
    (ROOT / "logs" / "SFX_CueSheet校验.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
