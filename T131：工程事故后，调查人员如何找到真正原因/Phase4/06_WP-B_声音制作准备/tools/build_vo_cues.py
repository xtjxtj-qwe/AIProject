#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""T131 WP-B VO cue sheet builder.

只做文本时间轴、字数、帧号与静音窗口校验；不生成任何音频。
输入为项目内已登记的 V1.2 旁白稿与本轮建议的 V1.3 最小修订。
"""

from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FPS = 30

# 288 秒画面的 16 段边界（秒），来自正式版分镜时间线 V1.2
SEGMENTS = [
    {"id": "P01", "start": 0.0, "end": 12.0, "rate": 4.40, "lead_frames": 90,
     "v12": "2007 年 8 月 1 日，明尼阿波利斯。一座每天都有车流经过的桥，塌了。",
     "v13": "2007 年 8 月 1 日，明尼阿波利斯。一座每天都有车流经过的桥，塌了。",
     "cues": [
         ("2007 年 8 月 1 日，明尼阿波利斯。", 12, "日期平读；不拖腔", "2007→二〇〇七；8月1日→八月一日"),
         ("一座每天都有车流经过的桥，塌了。", 0, "“塌了”轻，不戏剧化", "无"),
     ]},
    {"id": "P02", "start": 12.0, "end": 32.0, "rate": 4.40, "lead_frames": 15,
     "v12": "这是 I-35W 公路桥，横跨密西西比河，全长近六百米。它经历过加固和改造，也一直按制度接受检查。",
     "v13": "这是 I-35W 公路桥，横跨密西西比河，全长近六百米。它经历过加固和改造，也一直按制度接受检查。",
     "cues": [
         ("这是 I-35W 公路桥，横跨密西西比河，全长近六百米。", 12, "“六百米”落稳", "I-35W→I 三十五 W；600→六百"),
         ("它经历过加固和改造，也一直按制度接受检查。", 0, "放平，不暗示“检查没用”", "无"),
     ]},
    {"id": "P03", "start": 32.0, "end": 50.0, "rate": 4.20, "lead_frames": 3,
     "v12": "大约三百米的桥面桁架塌了下去；落进河里的，是其中约一百四十米的主跨，落差三十多米。",
     "v13": "约三百米的桥面桁架塌了；落进河里的，是其中约一百四十米的主跨，落差三十多米。",
     "cues": [
         ("约三百米的桥面桁架塌了；", 9, "“三百米”与“桥面桁架”绑定", "305 m→三百米；不读三百零五"),
         ("落进河里的，是其中约一百四十米的主跨，落差三十多米。", 0, "“一百四十米”与“主跨”绑定；“落差”后微停", "139 m→一百四十米；33 m→三十多米"),
     ]},
    {"id": "P04", "start": 50.0, "end": 68.0, "rate": 4.40, "lead_frames": 15,
     "v12": "附近的摄像头拍下了坍塌。但视频没有拍到最初破坏的那一瞬间——它记录的是结果，不是起点。",
     "v13": "附近的摄像头拍下了坍塌。但视频没有拍到最初破坏的那一瞬间——它记录的是结果，不是起点。",
     "cues": [
         ("附近的摄像头拍下了坍塌。", 12, "陈述，不悬疑", "无"),
         ("但视频没有拍到最初破坏的那一瞬间——它记录的是结果，不是起点。", 0, "“不是起点”压低、放慢", "无"),
     ]},
    {"id": "P05", "start": 68.0, "end": 86.0, "rate": 4.40, "lead_frames": 15,
     "v12": "调查人员于是回到残骸。每一块构件来自哪里、断口在什么位置、变形朝哪个方向，都要先标出来。视频给出时间，残骸给出顺序，两者必须对得上。",
     "v13": "调查人员于是回到残骸。每一块构件来自哪里、断口在什么位置、变形朝哪个方向，都要先标出来。视频给出时间，残骸给出顺序，两者必须对得上。",
     "cues": [
         ("调查人员于是回到残骸。", 12, "平稳", "无"),
         ("每一块构件来自哪里、断口在什么位置、变形朝哪个方向，都要先标出来。", 12, "三个“哪里/什么位置/哪个方向”均匀", "无"),
         ("视频给出时间，残骸给出顺序，两者必须对得上。", 0, "稍快，收在“对得上”", "无"),
     ]},
    {"id": "P06", "start": 86.0, "end": 104.0, "rate": 4.00, "lead_frames": 15,
     "v12": "这是一座桁架桥。桥面下面，一榀一榀的钢桁架把荷载传到桥墩。杆件交汇的地方叫节点；把杆件连在节点上的，是一块钢板——节点板。",
     "v13": "这是一座桁架桥。桥面下面，一榀一榀的钢桁架把荷载传到桥墩。杆件交汇的地方叫节点；把杆件连在节点上的，是一块钢板——节点板。",
     "cues": [
         ("这是一座桁架桥。", 9, "教学段起句，放慢", "无"),
         ("桥面下面，一榀一榀的钢桁架把荷载传到桥墩。", 9, "“一榀一榀”清楚", "无"),
         ("杆件交汇的地方叫节点；把杆件连在节点上的，是一块钢板——节点板。", 0, "“节点板”前后各停 0.3 s", "无"),
     ]},
    {"id": "P07", "start": 104.0, "end": 122.0, "rate": 4.40, "lead_frames": 15,
     "v12": "在 U10 节点，调查人员注意到一块板。1999 年和 2003 年的照片里，它的端部已经向外鼓出；四年之间，几乎没有变化。它不是事故当天才弯的。",
     "v13": "在 U10 节点，调查人员注意到一块板。1999 年和 2003 年的照片里，它的端部已经向外鼓出；四年之间，几乎没有变化。它不是事故当天才弯的。",
     "cues": [
         ("在 U10 节点，调查人员注意到一块板。", 12, "“U10”清楚，不抢", "U10→U 十"),
         ("1999 年和 2003 年的照片里，它的端部已经向外鼓出；四年之间，几乎没有变化。", 12, "“向外鼓出”轻；“几乎没有变化”落稳", "1999→一九九九；2003→二〇〇三"),
         ("它不是事故当天才弯的。", 0, "“不是”重读", "无"),
     ]},
    {"id": "P08", "start": 122.0, "end": 140.0, "rate": 4.40, "lead_frames": 15,
     "v12": "照片是斜着拍的。要先立一条参考线，做透视校正，再用图纸上已知的跨度标定比例，才能量出端部到底偏了多少。",
     "v13": "照片是斜着拍的。要先立一条参考线，做透视校正，再用图纸上已知的板边尺寸标定比例，才能量出端部到底偏了多少。",
     "cues": [
         ("照片是斜着拍的。", 9, "陈述", "无"),
         ("要先立一条参考线，", 9, "步骤一", "无"),
         ("做透视校正，", 9, "步骤二", "无"),
         ("再用图纸上已知的板边尺寸标定比例，才能量出端部到底偏了多少。", 0, "步骤三；“板边尺寸”是比例尺，不是桥跨", "无"),
     ]},
    {"id": "P09", "start": 140.0, "end": 158.0, "rate": 4.45, "lead_frames": 6,
     "v12": "量出来是 0.69 到 0.81 英寸，大约两厘米。这是一个范围，不是一个精确的点。",
     "v13": "量出来是 0.69 到 0.81 英寸，大约两厘米。这是一个范围，不是一个点。",
     "cues": [
         ("量出来是 0.69 到 0.81 英寸，大约两厘米。", 12, "数字慢读；“大约两厘米”轻", "0.69→零点六九；0.81→零点八一；不读“至”"),
         ("这是一个范围，不是一个点。", 0, "“范围”重读；“不是”后微停", "无"),
     ]},
    {"id": "P10", "start": 158.0, "end": 178.0, "rate": 4.40, "lead_frames": 15,
     "v12": "他们把能找到的板端都量了一遍：十六个端部，七个能看出位移，五个看不出，两个照片太模糊，两个没有照片。能看出的位移，全部集中在受压斜杆和上弦之间。",
     "v13": "他们把能找到的板端都量了一遍：十六个端部，七个能看出位移，五个未检出可辨位移，两个照片太模糊，两个没有照片。能看出的位移，全部集中在受压斜杆和上弦之间。",
     "cues": [
         ("他们把能找到的板端都量了一遍：", 12, "引出统计", "无"),
         ("十六个端部，七个能看出位移，五个未检出可辨位移，两个照片太模糊，两个没有照片。", 12, "四类数字像点名；不合并；“未检出可辨位移”留宾语", "16→十六；7→七；5→五；2→两"),
         ("能看出的位移，全部集中在受压斜杆和上弦之间。", 0, "放慢；“受压斜杆和上弦之间”逐词", "无"),
     ]},
    {"id": "P11", "start": 178.0, "end": 196.0, "rate": 4.40, "lead_frames": 15,
     "v12": "照片只能说明弯了。要说明这点弯曲有没有意义，得回到设计文件。主桁节点板的计算并不完整——斜杆和竖杆带来的剪切作用，没有被充分算进去。",
     "v13": "照片只能说明弯了。要说明这点弯曲有没有意义，得回到设计文件。主桁节点板的计算并不完整——斜杆和竖杆带来的剪切作用，没有被充分算进去。",
     "cues": [
         ("照片只能说明弯了。", 12, "陈述", "无"),
         ("要说明这点弯曲有没有意义，得回到设计文件。", 12, "“回到设计文件”落稳", "无"),
         ("主桁节点板的计算并不完整——斜杆和竖杆带来的剪切作用，没有被充分算进去。", 0, "“并不完整”稳；“没有被充分”是限定，不加重成“完全没算”", "无"),
     ]},
    {"id": "P12", "start": 196.0, "end": 214.0, "rate": 4.40, "lead_frames": 15,
     "v12": "模型里有两个数字。照片测量的是 0.69 到 0.81 英寸；模型设定的初始偏移，是半英寸。它们属于不同的节点，不能互相代入。",
     "v13": "模型里有两个数字。照片测量的是 0.69 到 0.81 英寸；模型设定的初始偏移，是半英寸。它们属于不同的节点，不能互相代入。",
     "cues": [
         ("模型里有两个数字。", 15, "引出对照", "无"),
         ("照片测量的是 0.69 到 0.81 英寸；模型设定的初始偏移，是半英寸。", 15, "两组数字之间停 0.5 s；“半英寸”清楚", "0.5 in→半英寸；0.69/0.81 读零点六九/零点八一"),
         ("它们属于不同的节点，不能互相代入。", 0, "“不能互相代入”重读", "无"),
     ]},
    {"id": "P13", "start": 214.0, "end": 230.0, "rate": 4.40, "lead_frames": 15,
     "v12": "先做一个假设：板面是平的。模型显示，失稳时，斜杆上端会向桥内侧偏移。",
     "v13": "先做一个假设：板面是平的。模型显示，失稳时，斜杆上端会向桥内侧偏移。",
     "cues": [
         ("先做一个假设：板面是平的。", 12, "“假设”轻", "无"),
         ("模型显示，失稳时，斜杆上端会向桥内侧偏移。", 0, "“内侧”重；说完停住", "无"),
     ]},
    {"id": "P14", "start": 230.0, "end": 246.0, "rate": 4.40, "lead_frames": 15,
     "v12": "再把照片里的弯曲方向输入进去。同一个视角、同一个尺度，上端转向了桥外侧。",
     "v13": "再把照片里的弯曲方向输入进去。同一个视角、同一个尺度，上端转向了桥外侧。",
     "cues": [
         ("再把照片里的弯曲方向输入进去。", 12, "承接 P13，同一条件句", "无"),
         ("同一个视角、同一个尺度，上端转向了桥外侧。", 0, "两句连读成对照；“外侧”重", "无"),
     ]},
    {"id": "P15", "start": 246.0, "end": 264.0, "rate": 4.40, "lead_frames": 15,
     "v12": "残骸给出的方向，是外侧。含弯曲的模型，预测方向与它相同；这支持把初始几何取为含弯曲，但不能说明失稳之后的全过程——那需要动态求解。",
     "v13": "残骸给出的方向，是外侧。含弯曲的模型，预测方向与它相同；这支持把初始几何取为含弯曲，但不能说明失稳之后的全过程——那需要动态求解。",
     "cues": [
         ("残骸给出的方向，是外侧。", 12, "“外侧”清楚，不升级", "无"),
         ("含弯曲的模型，预测方向与它相同；", 12, "“相同”轻读，不读成“证明”", "无"),
         ("这支持把初始几何取为含弯曲，但不能说明失稳之后的全过程——那需要动态求解。", 0, "“支持”后停 0.3 s；“但不能说明”放慢", "无"),
     ]},
    {"id": "P16", "start": 264.0, "end": 288.0, "rate": 4.55, "lead_frames": 0,
     "v12": "NTSB 认定的可能原因是：U10 节点板承载力不足，源于设计错误；桥梁改造增重，加上当天交通与集中施工荷载，共同让它失效。设计审查与质量控制不足，促成了这个错误；检查与荷载评级的不足，促成了事故。",
     "v13": "NTSB 认定的可能原因是：U10 节点板承载力不足，源于设计错误；改造增重，加上当天交通与集中施工荷载，使它失效。设计审查与质量控制不足，促成了这个错误；检查与荷载评级的不足，促成了事故。",
     "cues": [
         ("NTSB 认定的可能原因是：", 3, "“可能原因”是术语，不省略", "NTSB→英文逐字母 N-T-S-B；备选中文全称需 +1.6 s，待确认"),
         ("U10 节点板承载力不足，源于设计错误；", 3, "“设计错误”落稳", "U10→U 十"),
         ("改造增重，加上当天交通与集中施工荷载，使它失效。", 12, "“组合”含义，不读成“材料压垮”", "无"),
         ("设计审查与质量控制不足，促成了这个错误；", 12, "第一层促成因素，不与事故层混读", "无"),
         ("检查与荷载评级的不足，促成了事故。", 0, "第二层促成因素，收住；不写成“检查没用”", "无"),
     ]},
]

FULL_SILENCE = [
    ("SIL-01", 0, 90, "00:00–00:03"),
    ("SIL-02", 1260, 1440, "00:42–00:48"),
    ("SIL-03", 4470, 4650, "02:29–02:35"),
    ("SIL-04", 6720, 6900, "03:44–03:50"),
    ("SIL-05", 8580, 8640, "04:46–04:48"),
]
MUSIC_SILENCE = [("MUS-01", 960, 1020, "00:32–00:34（音乐静音，旁白保留）")]


def tc(frame: int) -> str:
    h, rem = divmod(frame, 108000)
    m, rem = divmod(rem, 1800)
    s, f = divmod(rem, 30)
    return f"{h:02d}:{m:02d}:{s:02d}:{f:02d}"


def no_space_len(text: str) -> int:
    return len(text.replace(" ", "").replace("\u3000", ""))


def frame_from_sec(sec: float) -> int:
    return int(round(sec * FPS))


def build_rows() -> tuple[list[dict], list[dict], list[dict]]:
    rows: list[dict] = []
    summaries: list[dict] = []
    diffs: list[dict] = []
    for seg in SEGMENTS:
        assert "".join(c[0] for c in seg["cues"]) == seg["v13"], f"{seg['id']} cue split does not match v13"
        start_frame = frame_from_sec(seg["start"])
        end_frame = frame_from_sec(seg["end"])
        cursor = start_frame + seg["lead_frames"]
        first_cue_frame = cursor
        speech_chars = 0
        speech_frames = 0
        pause_frames_total = 0
        for i, (text, pause_after, stress, number) in enumerate(seg["cues"]):
            chars = no_space_len(text)
            dur_frames = max(1, int(round(chars / seg["rate"] * FPS)))
            cue_start = cursor
            cue_end = cue_start + dur_frames
            rows.append({
                "cue_id": f"{seg['id']}-S{i+1:02d}",
                "segment": seg["id"],
                "sentence_no": i + 1,
                "text": text,
                "start_tc": tc(cue_start),
                "end_tc": tc(cue_end),
                "start_frame": cue_start,
                "end_frame": cue_end,
                "duration_s": f"{dur_frames / FPS:.3f}",
                "duration_frames": dur_frames,
                "pause_after_frames": pause_after,
                "pause_after_s": f"{pause_after / FPS:.3f}",
                "rate_cps": f"{seg['rate']:.2f}",
                "stress": stress,
                "number_reading": number,
                "char_count": chars,
            })
            speech_chars += chars
            speech_frames += dur_frames
            cursor = cue_end
            if i < len(seg["cues"]) - 1:
                cursor += pause_after
                pause_frames_total += pause_after
        remaining = end_frame - cursor
        # 把“末字到段末”的剩余空间拆成三段：可听尾音、设计全轨静音、静音后画面余量。
        silence_overlaps = []
        for sid, ws, we, label in FULL_SILENCE:
            a, b = max(cursor, ws), min(end_frame, we)
            if b > a:
                silence_overlaps.append((a, b))
        design_silence_frames = sum(b - a for a, b in silence_overlaps)
        first_silence = min((a for a, b in silence_overlaps), default=end_frame)
        audible_tail_frames = max(0, first_silence - cursor)
        post_silence_frames = max(0, remaining - audible_tail_frames - design_silence_frames)
        summaries.append({
            "segment": seg["id"],
            "segment_start": tc(start_frame),
            "segment_end": tc(end_frame),
            "first_cue": tc(first_cue_frame),
            "last_cue": tc(cursor),
            "chars_v12": no_space_len(seg["v12"]),
            "chars_v13": speech_chars,
            "speech_frames": speech_frames,
            "speech_s": f"{speech_frames / FPS:.3f}",
            "pauses_frames": pause_frames_total,
            "pauses_s": f"{pause_frames_total / FPS:.3f}",
            "tail_remaining_frames": remaining,
            "tail_remaining_s": f"{remaining / FPS:.3f}",
            "audible_tail_frames": audible_tail_frames,
            "audible_tail_s": f"{audible_tail_frames / FPS:.3f}",
            "design_silence_frames": design_silence_frames,
            "design_silence_s": f"{design_silence_frames / FPS:.3f}",
            "post_silence_frames": post_silence_frames,
            "post_silence_s": f"{post_silence_frames / FPS:.3f}",
            "rate": f"{seg['rate']:.2f}",
        })
        diffs.append({
            "segment": seg["id"],
            "v12_chars": no_space_len(seg["v12"]),
            "v13_chars": no_space_len(seg["v13"]),
            "delta_chars": no_space_len(seg["v13"]) - no_space_len(seg["v12"]),
            "v12_speech_s": f"{no_space_len(seg['v12']) / seg['rate']:.3f}",
            "v13_speech_s": f"{no_space_len(seg['v13']) / seg['rate']:.3f}",
            "changed": "是" if seg["v12"] != seg["v13"] else "否",
        })
    return rows, summaries, diffs


def check(rows: list[dict], summaries: list[dict]) -> list[str]:
    errors: list[str] = []
    for s in summaries:
        if int(s["tail_remaining_frames"]) < 0:
            errors.append(f"{s['segment']} 段末剩余空间为负：{s['tail_remaining_frames']}")
        if int(s["audible_tail_frames"]) < 0 or int(s["design_silence_frames"]) < 0 or int(s["post_silence_frames"]) < 0:
            errors.append(f"{s['segment']} 尾音/静音拆分出现负值")
        if (int(s["audible_tail_frames"]) + int(s["design_silence_frames"]) + int(s["post_silence_frames"])
                != int(s["tail_remaining_frames"])):
            errors.append(f"{s['segment']} 尾音/静音拆分不等于段末剩余空间")
        if int(s["first_cue"][-2:]) < 0:
            errors.append(f"{s['segment']} 入点异常")
    for r in rows:
        a, b = r["start_frame"], r["end_frame"]
        for sid, ws, we, label in FULL_SILENCE:
            if a < we and b > ws:
                errors.append(f"{r['cue_id']} 与全轨静音 {sid} {label} 重叠：{r['start_tc']}–{r['end_tc']}")
    # 段边界连续性
    for i in range(1, len(summaries)):
        if summaries[i]["segment_start"] != summaries[i-1]["segment_end"]:
            errors.append(f"{summaries[i-1]['segment']}→{summaries[i]['segment']} 段边界不连续")
    return errors


def write_csv(path: Path, rows: list[dict]) -> None:
    fields = ["cue_id", "segment", "sentence_no", "text", "start_tc", "end_tc", "start_frame", "end_frame",
              "duration_s", "duration_frames", "pause_after_frames", "pause_after_s", "rate_cps",
              "stress", "number_reading", "char_count"]
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)


def write_md(path: Path, rows: list[dict], summaries: list[dict], diffs: list[dict], errors: list[str]) -> None:
    total_chars_v12 = sum(s["chars_v12"] for s in summaries)
    total_chars_v13 = sum(s["chars_v13"] for s in summaries)
    total_speech = sum(s["speech_frames"] for s in summaries)
    total_pauses = sum(s["pauses_frames"] for s in summaries)
    total_remaining = sum(s["tail_remaining_frames"] for s in summaries)
    total_audible = sum(s["audible_tail_frames"] for s in summaries)
    total_silence = sum(s["design_silence_frames"] for s in summaries)
    total_post = sum(s["post_silence_frames"] for s in summaries)
    first = min(r["start_frame"] for r in rows)
    last = max(r["end_frame"] for r in rows)
    lines = [
        "# 正式版旁白逐句时间轴｜VO_CueSheet_P01–P16",
        "",
        "- **任务编号**：`T131-WPB-SOUND-PREP-01`（FIX01 补正）",
        "- **对应画面**：`Phase4/05_WP-A_第三幕与结尾P11-P16/preview/full_288s_silent.mp4`（8640 帧 / 288.000 s / 30 fps）",
        "- **对应文本**：V1.2（保留）与本轮 V1.3 最小修订建议稿（未锁定，见 `script/正式版旁白稿_V1.3_建议稿.md`）",
        "- **性质**：估算时间轴，不是录音实测；所有秒数按字数和基准语速计算，试录后必须重算。",
        "- **总字数**：V1.2 = **%d** 字（不含空格，含标点）；V1.3 = **%d** 字。" % (total_chars_v12, total_chars_v13),
        "- **声段跨度**：从 %s 到 %s；含段内停顿的总声段跨度 **%.3f s**。" % (tc(first), tc(last), (last - first) / FPS),
        "- **纯讲述**：**%.3f s**；段内计划停顿 **%.3f s**。" % (total_speech / FPS, total_pauses / FPS),
        "- **段末剩余空间**：**%.3f s**；其中**可听尾音** **%.3f s**、**设计全轨静音** **%.3f s**、**静音后画面余量** **%.3f s**。" % (total_remaining / FPS, total_audible / FPS, total_silence / FPS, total_post / FPS),
        "- **校验结果**：**%s**。" % ("通过" if not errors else "失败（见文末）"),
        "",
        "> 读法：`HH:MM:SS:FF` 为 30 fps 时间码；`帧`为 0 起算的绝对帧号。入点/出点只描述声轨，不代表画面剪辑点。",
        "> 统计口径：`段末剩余空间 = 可听尾音 + 设计全轨静音 + 静音后画面余量`；设计静音不得称为尾音。",
        "",
        "## 1. 逐段汇总",
        "",
        "| 段 | 画面区间 | 入点 | 末字出点 | 字数 V1.2→V1.3 | 纯讲述 | 段内停顿 | 段末剩余 | 可听尾音 | 设计静音 | 静音后余量 | 语速 |",
        "|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|",
    ]
    for s in summaries:
        lines.append("| {segment} | {segment_start}–{segment_end} | {first_cue} | {last_cue} | {chars_v12}→{chars_v13} | {speech_s} s | {pauses_s} s | {tail_remaining_s} s | {audible_tail_s} s | {design_silence_s} s | {post_silence_s} s | {rate} 字/s |".format(**s))
    lines += [
        "",
        "## 2. 逐句时间轴",
        "",
        "| Cue | 段 | 句 | 文字 | 入点 | 出点 | 帧 | 时长 | 后停 | 重音/表演 | 数字读法 |",
        "|---|---|---:|---|---|---|---|---:|---:|---|---|",
    ]
    for r in rows:
        text = r["text"].replace("|", "\\|")
        lines.append("| {cue_id} | {segment} | {sentence_no} | {text} | {start_tc} | {end_tc} | {start_frame}–{end_frame} | {duration_s} s | {pause_after_s} s | {stress} | {number_reading} |".format(**{**r, "text": text}))
    lines += [
        "",
        "## 3. 静音窗口核对（30 fps 帧号）",
        "",
        "| 窗口 | 帧号 | 时间码 | 类型 | 与旁白关系 |",
        "|---|---:|---|---|---|",
        "| SIL-01 | 0–90 | 00:00:00:00–00:00:03:00 | 全轨静音 | P01 入点 90 帧，边界相接，不覆盖 |",
        "| MUS-01 | 960–1020 | 00:00:32:00–00:00:34:00 | 音乐静音，旁白保留 | P03 正在讲述，允许；只停音乐 |",
        "| SIL-02 | 1260–1440 | 00:00:42:00–00:00:48:00 | 全轨静音 | P03 末字 00:41.47 前结束；00:42–00:48 为设计静音，不计尾音 |",
        "| SIL-03 | 4470–4650 | 00:02:29:00–00:02:35:00 | 全轨静音 | P09 末字 00:02:28.47 前结束；02:29–02:35 为设计静音，不计尾音 |",
        "| SIL-04 | 6720–6900 | 00:03:44:00–00:03:50:00 | 全轨静音 | P13 末字 00:03:42.63 前结束；03:44–03:50 为设计静音，不计尾音 |",
        "| SIL-05 | 8580–8640 | 00:04:46:00–00:04:48:00 | 全轨静音 | P16 末字 00:04:45.43；可听尾音至 04:46:00（约 0.57 s）；04:46–04:48 为设计静音，不计尾音 |",
        "",
        "**统计口径**：全轨静音 5 处 = 23 s；音乐静音（旁白保留）1 处 = 2 s。段末剩余空间 = 可听尾音 + 设计全轨静音 + 静音后画面余量；P16 的 2.567 s 段末剩余中，只有约 0.567 s 是可听尾音。",
        "",
        "## 4. V1.2→V1.3 字数与时长差异",
        "",
        "| 段 | V1.2 字数 | V1.3 字数 | 增减 | V1.2 估算讲述 | V1.3 估算讲述 | 是否改字 |",
        "|---|---:|---:|---:|---:|---:|---|",
    ]
    for d in diffs:
        lines.append("| {segment} | {v12_chars} | {v13_chars} | {delta_chars:+d} | {v12_speech_s} s | {v13_speech_s} s | {changed} |".format(**d))
    lines += [
        "",
        "## 5. 使用限制",
        "",
        "1. 本表是**准备用估算**，不能当作真实录音长度；试录后必须按实际波形重算，尤其 P03/P09/P16 三段贴近静音窗口。",
        "2. P01 的 V1.2 注记写“0–3 s、9–12 s 无旁白”，但 33 字按 4.4 字/秒需 7.5 s；3.0 s 起读只能到 10.5 s（加句内停顿约 10.9 s）。本表以 0–3 s 固定全轨静音为准，P01 尾音改为 10.9–12 s，文字不改。",
        "3. P03 若按 V1.2 的“数字句 3.8 字/秒”执行，会超过 00:42 全轨静音；本表采用 V1.3 的 38 字版本并整体 4.2 字/秒，先保两个范围与 0.3 s 分句停顿，不机械加速。",
        "4. P09 的数字句若慢到 3.8 字/秒，会侵入 02:29 全轨静音；本表按 4.45 字/秒估算，试录时优先压缩“大约两厘米”后的停顿，不删两个数字。",
        "5. P16 必须让三层在 04:46 前收完；V1.3 将“桥梁改造增重”缩为“改造增重”、将“共同让它失效”缩为“使它失效”，并用 4.55 字/秒估算。末字 04:45.43 后只有约 0.567 s 可听尾音；04:46–04:48 是设计全轨静音，不计入尾音。",
        "6. 所有数字读法均为建议；P16 的 NTSB 读法、P03 的一百四十米口播、P09 的“大约两厘米”仍是待确认项。",
    ]
    if errors:
        lines += ["", "## 6. 校验错误", ""] + [f"- {e}" for e in errors]
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> int:
    rows, summaries, diffs = build_rows()
    errors = check(rows, summaries)
    out = ROOT / "script"
    logs = ROOT / "logs"
    out.mkdir(parents=True, exist_ok=True)
    logs.mkdir(parents=True, exist_ok=True)
    write_csv(out / "VO_CueSheet_P01-P16.csv", rows)
    write_md(out / "VO_CueSheet_P01-P16.md", rows, summaries, diffs, errors)
    with (logs / "V1.3_字数差异.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(diffs[0].keys()))
        w.writeheader()
        w.writerows(diffs)
    total_chars_v12 = sum(s["chars_v12"] for s in summaries)
    total_chars_v13 = sum(s["chars_v13"] for s in summaries)
    total_speech = sum(s["speech_frames"] for s in summaries)
    total_pauses = sum(s["pauses_frames"] for s in summaries)
    total_remaining = sum(s["tail_remaining_frames"] for s in summaries)
    total_audible = sum(s["audible_tail_frames"] for s in summaries)
    total_silence = sum(s["design_silence_frames"] for s in summaries)
    total_post = sum(s["post_silence_frames"] for s in summaries)
    report = [
        "T131 WP-B 旁白时间轴校验日志（FIX01）",
        "任务编号：T131-WPB-SOUND-PREP-FIX01",
        "生成时间：2026-12-07 (Asia/Shanghai)",
        "画面基线：full_288s_silent.mp4 / 8640 帧 / 288.000 s / 30 fps",
        f"V1.2 字数（不含空格，含标点）：{total_chars_v12}",
        f"V1.3 字数（不含空格，含标点）：{total_chars_v13}",
        f"纯讲述估算：{total_speech / FPS:.3f} s",
        f"段内停顿估算：{total_pauses / FPS:.3f} s",
        f"段末剩余空间合计：{total_remaining / FPS:.3f} s",
        f"其中可听尾音合计：{total_audible / FPS:.3f} s",
        f"其中设计全轨静音合计：{total_silence / FPS:.3f} s",
        f"其中静音后画面余量合计：{total_post / FPS:.3f} s",
        f"声段跨度：{tc(min(r['start_frame'] for r in rows))}–{tc(max(r['end_frame'] for r in rows))}",
        "",
        "统计口径：段末剩余空间 = 可听尾音 + 设计全轨静音 + 静音后画面余量；设计静音不计入尾音。",
        "",
        "静音窗口：",
    ]
    for sid, ws, we, label in FULL_SILENCE:
        report.append(f"- {sid} {label} 帧 {ws}–{we}（全轨静音）")
    for sid, ws, we, label in MUSIC_SILENCE:
        report.append(f"- {sid} {label} 帧 {ws}–{we}（音乐静音，旁白保留）")
    report += ["", "逐句校验："]
    for r in rows:
        report.append(
            f"- {r['cue_id']} {r['start_tc']}–{r['end_tc']} 帧 {r['start_frame']}–{r['end_frame']} "
            f"{r['duration_s']}s 字数{r['char_count']} {r['rate_cps']}字/s | {r['text']}"
        )
    report += ["", "段汇总："]
    for s in summaries:
        report.append(
            f"- {s['segment']} 画面{s['segment_start']}–{s['segment_end']} 入点{s['first_cue']} "
            f"末字{s['last_cue']} 字数{s['chars_v12']}→{s['chars_v13']} "
            f"讲述{s['speech_s']}s 停顿{s['pauses_s']}s "
            f"段末剩余{s['tail_remaining_s']}s 可听尾音{s['audible_tail_s']}s "
            f"设计静音{s['design_silence_s']}s 静音后余量{s['post_silence_s']}s"
        )
    report += ["", f"结果：{'PASS' if not errors else 'FAIL'}"]
    if errors:
        report += ["错误："] + [f"- {e}" for e in errors]
    report += [
        "",
        "边界说明：",
        "1) 本日志是字数/帧号估算，不是录音实测。",
        "2) P01 的 V1.2 9–12 s 无旁白与 33 字冲突；本表以 0–3 s 固定静音为准，尾音 10.9–12 s。",
        "3) P03 的数字句 3.8 字/s 会超过 00:42 静音；本表采用 V1.3 38 字、4.2 字/s。",
        "4) P09 的数字句 3.8 字/s 会超过 02:29 静音；本表采用 4.45 字/s。",
        "5) P10 采用 FIX01 的“五个未检出可辨位移”，7/5/2/2 统计不变；如末字后移，优先压缩段内停顿。",
        "6) P16 采用 V1.3 93 字、4.55 字/s；末字 04:45.43，可听尾音至 04:46 约 0.567 s；04:46–04:48 为设计全轨静音，不计尾音。",
    ]
    (logs / "时间轴校验日志.txt").write_text("\n".join(report) + "\n", encoding="utf-8")
    summary_json = {
        "v12_chars": total_chars_v12,
        "v13_chars": total_chars_v13,
        "speech_s": round(total_speech / FPS, 3),
        "pauses_s": round(total_pauses / FPS, 3),
        "tail_remaining_s": round(total_remaining / FPS, 3),
        "audible_tail_s": round(total_audible / FPS, 3),
        "design_silence_s": round(total_silence / FPS, 3),
        "post_silence_s": round(total_post / FPS, 3),
        "first": tc(min(r["start_frame"] for r in rows)),
        "last": tc(max(r["end_frame"] for r in rows)),
        "pass": not errors,
        "errors": errors,
    }
    (logs / "时间轴校验摘要.json").write_text(json.dumps(summary_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary_json, ensure_ascii=False, indent=2))
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
