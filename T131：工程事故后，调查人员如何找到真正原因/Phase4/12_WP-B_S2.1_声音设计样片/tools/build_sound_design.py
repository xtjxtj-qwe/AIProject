# -*- coding: utf-8 -*-
"""T131 S2.1 声音设计样片｜原创声音层合成与混音（全部本地合成，无第三方素材）。

样片段落：206.400–240.400 s（34.000 s），取自 288 s 静音片的 P12 尾 / P13 / P14 头。
输出：
  audio/layers/01_amb_room.wav      极弱连续环境底音（立体声）
  audio/layers/02_mus_pad.wav       低存在感氛围垫（立体声）
  audio/layers/03_sfx_*.wav         画面同步拟音（单声道，按需声像）
  audio/preview/声音设计样片_音频.wav 48k/24bit/立体声
"""
import json
import math
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
SEG_START = 206.400
SEG_END = 240.400
DUR = SEG_END - SEG_START
N = int(round(DUR * SR))
RNG = np.random.default_rng(20261208)

ROOT = Path(__file__).resolve().parents[1]
T131 = ROOT.parents[1]
S2_TRACK = T131 / "Phase4/11_WP-B_S2_CosyVoice3正式旁白制作/audio/preview/S2_288s_旁白整轨_48k24.wav"

LAYERS = ROOT / "audio/layers"
PREVIEW = ROOT / "audio/preview"
LOGS = ROOT / "logs"
for d in (LAYERS, PREVIEW, LOGS):
    d.mkdir(parents=True, exist_ok=True)


def db(x):
    return 10 ** (x / 20.0)


def t_axis():
    return np.arange(N) / SR


def pink_noise(n, rng):
    """Voss-McCartney 近似粉红噪声。"""
    white = rng.standard_normal(n)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    return signal.lfilter(b, a, white)


def env_from_points(points, n=N, sr=SR):
    """points: [(t, db), ...] -> 线性幅度包络，余弦插值。"""
    ts = np.array([p[0] for p in points], dtype=float)
    vs = np.array([db(p[1]) for p in points], dtype=float)
    t = np.arange(n) / sr
    return np.interp(t, ts, vs)


def smooth_fade(x, fade_in=0.0, fade_out=0.0, sr=SR):
    y = x.copy()
    if fade_in > 0:
        k = int(fade_in * sr)
        ramp = 0.5 - 0.5 * np.cos(np.linspace(0, math.pi, k))
        y[:k] *= ramp[:, None] if y.ndim == 2 else ramp
    if fade_out > 0:
        k = int(fade_out * sr)
        ramp = 0.5 + 0.5 * np.cos(np.linspace(0, math.pi, k))
        y[-k:] *= ramp[:, None] if y.ndim == 2 else ramp
    return y


def band(x, lo, hi, order=2):
    sos = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band", output="sos")
    return signal.sosfilt(sos, x)


def hp(x, f, order=2):
    sos = signal.butter(order, f / (SR / 2), btype="high", output="sos")
    return signal.sosfilt(sos, x)


# ---------------------------------------------------------------- 1 环境底音
def build_ambience():
    t = t_axis()
    out = []
    for ch in range(2):
        n = pink_noise(N, RNG)
        n = band(n, 55, 5200)
        n /= max(np.sqrt(np.mean(n ** 2)), 1e-9)
        # 极慢起伏（0.03–0.05 Hz），避免"死噪"
        lfo = 1.0 + 0.10 * np.sin(2 * math.pi * (0.031 + 0.011 * ch) * t + ch * 1.7)
        bed = n * lfo
        # 低频体感：45 Hz 与 67 Hz 极弱正弦，仅给"空间"不构成音高
        sub = 0.35 * np.sin(2 * math.pi * 45.0 * t + ch) + 0.2 * np.sin(2 * math.pi * 67.0 * t + 0.5 * ch)
        out.append(bed * 0.85 + sub * 0.15)
    amb = np.stack(out, axis=1)
    amb = smooth_fade(amb, 0.6, 1.2)
    amb *= db(-52.0) / max(np.sqrt(np.mean(amb ** 2)), 1e-9)  # 目标 RMS -52 dBFS
    return amb


# ---------------------------------------------------------------- 2 氛围垫
def build_music():
    t = t_axis()
    # D 小调空五度：D2 73.42 / A2 110.00 / D3 146.83，附加极弱 D4 泛音
    partials = [(73.42, 0.55), (110.00, 0.30), (146.83, 0.18), (293.66, 0.05)]
    left = np.zeros(N)
    right = np.zeros(N)
    for i, (f, g) in enumerate(partials):
        det = 0.12 + 0.05 * i
        lfo = 0.6 + 0.4 * np.sin(2 * math.pi * (0.07 + 0.013 * i) * t + i)
        left += g * lfo * np.sin(2 * math.pi * (f - det) * t + i)
        right += g * lfo * np.sin(2 * math.pi * (f + det) * t + 0.7 * i)
    # 气声层：带通噪声，给垫子"呼吸"
    air = band(pink_noise(N, RNG), 900, 3800)
    air /= max(np.sqrt(np.mean(air ** 2)), 1e-9)
    left += 0.05 * air
    right += 0.05 * np.roll(air, 311)

    # 叙事包络：旁白下压，停顿处抬升，结尾收
    env = env_from_points([
        (0.0, -120), (3.10, -120), (4.60, -46), (7.60, -44), (8.00, -44),
        (8.60, -55), (15.90, -55), (16.80, -45), (23.50, -43), (24.30, -43),
        (25.00, -54), (32.30, -54), (32.60, -42), (34.00, -120),
    ])
    music = np.stack([left * env, right * env], axis=1)
    music = smooth_fade(music, 0.2, 0.4)
    return music


# ---------------------------------------------------------------- 3 拟音
def whoosh(dur=0.55, f_lo=70, f_hi=900, peak_db=-34.0):
    n = int(dur * SR)
    x = RNG.standard_normal(n)
    # 频带随时间由低到高再落下
    out = np.zeros(n)
    seg = 32
    for i in range(seg):
        s, e = int(i * n / seg), int((i + 1) * n / seg)
        c = i / (seg - 1)
        fc = f_lo + (f_hi - f_lo) * math.sin(math.pi * c)
        sos = signal.butter(2, [max(fc * 0.55, 25) / (SR / 2), min(fc * 1.8, 16000) / (SR / 2)],
                            btype="band", output="sos")
        out[s:e] = signal.sosfilt(sos, x)[s:e]
    env = np.sin(np.linspace(0, math.pi, n)) ** 1.6
    out *= env
    out *= db(peak_db) / max(np.max(np.abs(out)), 1e-9)
    return out


def sweep(dur=1.6, f0=180, f1=520, peak_db=-40.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = np.linspace(f0, f1, n)
    phase = 2 * math.pi * np.cumsum(f) / SR
    tone = np.sin(phase) * 0.6
    noise = band(RNG.standard_normal(n), f0 * 0.8, f1 * 2.2)
    noise /= max(np.max(np.abs(noise)), 1e-9)
    x = tone + 0.45 * noise
    x *= np.linspace(0, 1, n) ** 1.4  # 渐强，跟随箭头绘制
    x *= db(peak_db) / max(np.max(np.abs(x)), 1e-9)
    return x


def tick(peak_db=-38.0):
    n = int(0.09 * SR)
    x = RNG.standard_normal(n) * np.exp(-np.linspace(0, 12, n))
    x = band(x, 1200, 6000)
    x *= db(peak_db) / max(np.max(np.abs(x)), 1e-9)
    return x


def place(buf, x, t, gain_db=0.0, pan=0.0):
    s = int(round(t * SR))
    e = min(s + len(x), len(buf))
    if s >= len(buf):
        return
    seg = x[: e - s] * db(gain_db)
    l = math.sqrt(0.5 * (1 - pan))
    r = math.sqrt(0.5 * (1 + pan))
    buf[s:e, 0] += seg * l
    buf[s:e, 1] += seg * r


def build_sfx():
    # 事件时间（局部秒）= 全局 - 206.4：214.0 切镜、215.6–217.2 箭头、217.2 注记条、
    # 230.0 切镜、231.6–233.2 箭头、233.2 注记条
    events = {
        "cut_214": (whoosh(0.55, 65, 800, -34.0), 214.0 - SEG_START, 0.0, -0.15),
        "arrow_215": (sweep(1.60, 180, 520, -40.0), 215.6 - SEG_START, 0.0, 0.10),
        "note_217": (tick(-38.0), 217.2 - SEG_START, 0.0, -0.15),
        "cut_230": (whoosh(0.55, 65, 760, -35.0), 230.0 - SEG_START, 0.0, 0.15),
        "arrow_231": (sweep(1.60, 170, 500, -40.0), 231.6 - SEG_START, 0.0, -0.10),
        "note_233": (tick(-38.0), 233.2 - SEG_START, 0.0, 0.15),
    }
    bus = np.zeros((N, 2))
    rendered = {}
    for name, (x, t, g, pan) in events.items():
        place(bus, x, t, g, pan)
        rendered[name] = (x, t)
    return bus, rendered


# ---------------------------------------------------------------- 主流程
def main():
    narration, sr = sf.read(S2_TRACK, dtype="float64", always_2d=True)
    assert sr == SR, sr
    narration = narration[:, 0]
    s = int(round(SEG_START * SR))
    mono = narration[s: s + N]
    assert len(mono) == N, (len(mono), N)
    voice = np.stack([mono, mono], axis=1)

    amb = build_ambience()
    mus = build_music()
    sfx, rendered = build_sfx()

    gains = {"voice": 1.0, "amb": 1.26, "mus": 2.82, "sfx": 1.0}
    mix = voice * gains["voice"] + amb * gains["amb"] + mus * gains["mus"] + sfx * gains["sfx"]

    peak = float(np.max(np.abs(mix)))
    if peak > db(-1.8):
        mix *= db(-1.8) / peak
        gains["master_trim"] = round(db(-1.8) / peak, 6)

    # 落盘：各层 + 总混音
    def w(path, data, subtype="PCM_24"):
        sf.write(path, data, SR, subtype=subtype)

    w(LAYERS / "01_amb_room.wav", amb * gains["amb"])
    w(LAYERS / "02_mus_pad.wav", mus * gains["mus"])
    w(LAYERS / "03_sfx_bus.wav", sfx * gains["sfx"])
    w(PREVIEW / "声音设计样片_音频.wav", mix)

    stats = {
        "segment": [SEG_START, SEG_END, DUR],
        "sample_rate": SR,
        "channels": 2,
        "subtype": "PCM_24",
        "gains": gains,
        "layers": {
            "amb_rms_dbfs": round(20 * math.log10(max(float(np.sqrt(np.mean(amb ** 2))), 1e-12)), 2),
            "mus_peak_dbfs": round(20 * math.log10(max(float(np.max(np.abs(mus))), 1e-12)), 2),
            "sfx_peak_dbfs": round(20 * math.log10(max(float(np.max(np.abs(sfx))), 1e-12)), 2),
        },
        "events_local_s": {k: round(v[1], 3) for k, v in rendered.items()},
        "mix_peak_dbfs": round(20 * math.log10(max(peak, 1e-12)), 3),
    }
    (LOGS / "03_mix_params.json").write_text(json.dumps(stats, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(stats, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
