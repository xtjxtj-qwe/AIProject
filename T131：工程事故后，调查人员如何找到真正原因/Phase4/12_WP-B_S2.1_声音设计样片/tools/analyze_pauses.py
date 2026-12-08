# -*- coding: utf-8 -*-
"""S2.1 工作包A：全片无旁白停顿诊断。

输入（只读）：
  Phase4/11_.../audio/preview/S2_288s_旁白整轨_48k24.wav
  Phase4/11_.../manifest/44Cue_voice_manifest.csv
输出：
  logs/01_pause_intervals.json      机器可读明细
  report/_pause_table.csv           诊断表（画面列留待人工填写）
方法：
  20 ms 帧 RMS，-45 dBFS 为有声阈值；闭运算填补 <120 ms 空隙，剔除 <80 ms 短脉冲；
  连续无有声帧 >= 2.0 s 记为一次停顿；同时判定该区间是否严格数字零。
"""
from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
FRAME = 960          # 20 ms
THRESH_DB = -45.0
GAP_CLOSE_S = 0.12
MIN_SPEECH_S = 0.08
MIN_PAUSE_S = 2.0


def tc(frames: int, fps: int = 30) -> str:
    f = frames % fps
    s = frames // fps
    return f"{s // 3600:02d}:{(s % 3600) // 60:02d}:{s % 60:02d}:{f:02d}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--track", required=True)
    ap.add_argument("--cues", required=True)
    ap.add_argument("--out-json", required=True)
    ap.add_argument("--out-csv", required=True)
    args = ap.parse_args()

    x, sr = sf.read(args.track, dtype="float64", always_2d=False)
    if x.ndim > 1:
        x = x.mean(axis=1)
    assert sr == SR, sr
    n_frames = len(x) // FRAME
    rms = np.sqrt(np.mean(x[: n_frames * FRAME].reshape(n_frames, FRAME) ** 2, axis=1))
    db = 20 * np.log10(np.maximum(rms, 1e-12))
    speech = db > THRESH_DB

    # 闭运算：填补短空隙（语音内部停顿不算停顿）
    close_n = int(GAP_CLOSE_S * SR / FRAME)
    i = 0
    while i < len(speech):
        if not speech[i]:
            j = i
            while j < len(speech) and not speech[j]:
                j += 1
            if i > 0 and j < len(speech) and (j - i) <= close_n:
                speech[i:j] = True
            i = j
        else:
            i += 1
    # 剔除极短语音脉冲
    min_sp = int(MIN_SPEECH_S * SR / FRAME)
    i = 0
    while i < len(speech):
        if speech[i]:
            j = i
            while j < len(speech) and speech[j]:
                j += 1
            if (j - i) < min_sp:
                speech[i:j] = False
            i = j
        else:
            i += 1

    min_pause = int(round(MIN_PAUSE_S * SR / FRAME))
    intervals = []
    i = 0
    while i < len(speech):
        if not speech[i]:
            j = i
            while j < len(speech) and not speech[j]:
                j += 1
            if (j - i) >= min_pause:
                s, e = i * FRAME, min(j * FRAME, len(x))
                seg = x[s:e]
                peak = float(np.max(np.abs(seg))) if seg.size else 0.0
                intervals.append({
                    "start_s": round(s / SR, 3),
                    "end_s": round(e / SR, 3),
                    "duration_s": round((e - s) / SR, 3),
                    "start_frame": int(round(s / SR * 30)),
                    "end_frame": int(round(e / SR * 30)),
                    "start_tc": tc(int(round(s / SR * 30))),
                    "end_tc": tc(int(round(e / SR * 30))),
                    "max_abs": peak,
                    "max_dbfs": round(20 * np.log10(peak), 2) if peak > 0 else -999.0,
                    "digital_silence": bool(peak == 0.0 or 20 * np.log10(max(peak, 1e-12)) < -90),
                })
            i = j
        else:
            i += 1

    cues = list(csv.DictReader(Path(args.cues).open(encoding="utf-8-sig")))
    for it in intervals:
        # 按"实际音频位置"判定前后 Cue，而不是 Cue 窗口：音频可能短于窗口
        # 以 Cue 起始时刻定位：prev = 起点早于停顿起点的最后一条，next = 起点不早于停顿起点的第一条
        prev = [c for c in cues if float(c["start_frame"]) / 30 < it["start_s"]]
        nxt = [c for c in cues if float(c["start_frame"]) / 30 >= it["start_s"]]
        it["prev_cue"] = prev[-1]["cue_id"] if prev else ""
        it["prev_cue_end_s"] = (round(float(prev[-1]["start_frame"]) / 30 + float(prev[-1]["std_duration_s"]), 3)
                                if prev else None)
        it["next_cue"] = nxt[0]["cue_id"] if nxt else ""
        it["next_cue_start_s"] = round(float(nxt[0]["start_frame"]) / 30, 3) if nxt else None
        it["segment"] = (prev[-1]["segment"] if prev else "") + "→" + (nxt[0]["segment"] if nxt else "")
        # 数字静音：只看区间中间 50%，避开前后 Cue 的尾音/前导噪声
        dur = it["duration_s"]
        s = int((it["start_s"] + 0.25 * dur) * SR)
        e = int((it["end_s"] - 0.25 * dur) * SR)
        inner = x[max(s, 0):max(e, s + 1)]
        it["zero_ratio"] = round(float(np.mean(np.abs(inner) < 1e-9)), 4) if inner.size else 0.0
        it["inner_max_dbfs"] = (round(20 * np.log10(max(float(np.max(np.abs(inner))), 1e-12)), 2)
                                if inner.size else -999.0)
        it["digital_silence"] = bool(it["zero_ratio"] > 0.995 and it["inner_max_dbfs"] < -80)

    Path(args.out_json).write_text(
        json.dumps({"track": str(args.track), "fps": 30, "threshold_dbfs": THRESH_DB,
                    "count": len(intervals), "intervals": intervals},
                   ensure_ascii=False, indent=2), encoding="utf-8")

    with Path(args.out_csv).open("w", newline="", encoding="utf-8-sig") as fh:
        w = csv.writer(fh)
        w.writerow(["序号", "起(s)", "止(s)", "时长(s)", "起点TC", "终点TC", "前一条Cue",
                    "后一条Cue", "段落", "是否数字静音", "内部零样本占比", "内部峰值dBFS",
                    "对应画面", "判断", "理由"])
        for k, it in enumerate(intervals, 1):
            w.writerow([k, it["start_s"], it["end_s"], it["duration_s"], it["start_tc"], it["end_tc"],
                        it["prev_cue"], it["next_cue"], it["segment"],
                        "是" if it["digital_silence"] else "否", it["zero_ratio"], it["inner_max_dbfs"],
                        "", "", ""])

    print(json.dumps({"count": len(intervals),
                      "ge4s": sum(1 for i in intervals if i["duration_s"] >= 4.0),
                      "longest": max((i["duration_s"] for i in intervals), default=0),
                      "digital_silence": sum(1 for i in intervals if i["digital_silence"])},
                     ensure_ascii=False, indent=2))
    for it in intervals:
        print(f"{it['start_tc']} → {it['end_tc']}  {it['duration_s']:5.2f}s  "
              f"{it['prev_cue']:>7s} → {it['next_cue']:>7s}  digital={it['digital_silence']}  "
              f"peak={it['max_dbfs']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
