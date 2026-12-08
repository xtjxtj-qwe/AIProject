#!/usr/bin/env python3
"""
ANIM-COUNTDOWN / ASSET-01
纯 Python 标准库 + FFmpeg 的确定性音频合成器。

- 不联网、不使用 API Key、不使用付费服务、不使用任何采样库。
- BGM / 城市环境音 / 5 组 SFX 全部由代码合成。
- VO 来自本机 Windows SAPI 的干声（scripts/generate-voice.ps1），本脚本只做
  去首尾静音后的轻处理与时间线放置。
- 所有 cue 文件都是 15.000s / 48kHz / 24-bit / 立体声，内容出现在与 cue 对应的
  绝对时间点；因此 Remotion 侧从 0 帧播放整个文件即可，不需要改 hard-cut 规则。

运行： python scripts/generate-audio.py
"""

from __future__ import annotations

import array
import json
import math
import os
import re
import shutil
import struct
import subprocess
import sys
import wave
from pathlib import Path

SR = 48_000
DURATION = 15.0
N = int(SR * DURATION)
ZERO_FRAME = 330
N11 = int(SR * 11.0)
FPS = 30

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public" / "audio"
STEMS = PUBLIC / "stems"
PREVIEWS = PUBLIC / "previews"
REPORTS = ROOT / "reports" / "audio"
DRY = PUBLIC / "dry"

for folder in (PUBLIC, STEMS, PREVIEWS, REPORTS):
    folder.mkdir(parents=True, exist_ok=True)

FILES: dict[str, Path] = {}


def db_to_amp(db: float) -> float:
    return 10.0 ** (db / 20.0)


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def pan_gains(pan: float) -> tuple[float, float]:
    angle = (clamp(pan, -1.0, 1.0) + 1.0) * math.pi / 4.0
    return math.cos(angle), math.sin(angle)


class Stereo:
    __slots__ = ("l", "r", "n")

    def __init__(self, n: int = N):
        self.n = n
        self.l = [0.0] * n
        self.r = [0.0] * n

    def add(self, index: int, value: float, pan: float = 0.0) -> None:
        if index < 0 or index >= self.n:
            return
        gl, gr = pan_gains(pan)
        self.l[index] += value * gl
        self.r[index] += value * gr

    def add_stereo(self, index: int, left: float, right: float) -> None:
        if 0 <= index < self.n:
            self.l[index] += left
            self.r[index] += right

    def peak(self) -> float:
        return max(max(abs(v) for v in self.l), max(abs(v) for v in self.r), 0.0)

    def normalize_peak(self, target_db: float = -3.0) -> None:
        peak = self.peak()
        if peak <= 0:
            return
        gain = db_to_amp(target_db) / peak
        self.l = [v * gain for v in self.l]
        self.r = [v * gain for v in self.r]

    def extend_to_cue_end(self, end_sample: int, anti_click_ms: float = 5.0) -> None:
        """素材末端 ≤5ms 防爆音；只作用于结尾，不提前淡出。"""
        ramp = int(SR * anti_click_ms / 1000.0)
        for i in range(max(0, end_sample - ramp), min(end_sample, self.n)):
            # 半余弦，末端严格到 0；5ms 内完成。
            phase = (end_sample - i) / ramp
            gain = 0.5 - 0.5 * math.cos(math.pi * clamp(phase, 0.0, 1.0))
            self.l[i] *= gain
            self.r[i] *= gain


def write_raw_f32(path: Path, audio: Stereo) -> None:
    values = array.array("f")
    for left, right in zip(audio.l, audio.r):
        values.append(float(left))
        values.append(float(right))
    with path.open("wb") as handle:
        values.tofile(handle)


def f32_to_wav(raw: Path, out: Path, codec: str = "pcm_s24le") -> None:
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(raw),
        "-c:a", codec, str(out),
    ]
    subprocess.run(cmd, check=True)


def write_wav(name: str, audio: Stereo, codec: str = "pcm_s24le") -> Path:
    raw = REPORTS / f".{name}.f32"
    out = PUBLIC / f"{name}.wav"
    write_raw_f32(raw, audio)
    f32_to_wav(raw, out, codec)
    raw.unlink(missing_ok=True)
    FILES[name] = out
    return out


def read_mono_wav(path: Path) -> list[float]:
    with wave.open(str(path), "rb") as handle:
        channels = handle.getnchannels()
        width = handle.getsampwidth()
        frames = handle.getnframes()
        raw = handle.readframes(frames)
    if width == 2:
        values = struct.unpack("<%dh" % (len(raw) // 2), raw)
        scale = 32768.0
    elif width == 3:
        values = []
        for i in range(0, len(raw), 3):
            chunk = raw[i:i + 3]
            value = int.from_bytes(chunk, "little", signed=True)
            values.append(value)
        scale = 8388608.0
    elif width == 4:
        values = struct.unpack("<%di" % (len(raw) // 4), raw)
        scale = 2147483648.0
    else:
        raise ValueError(f"unsupported wav width: {width}")
    mono = []
    for index in range(0, len(values), channels):
        mono.append(sum(values[index:index + channels]) / channels / scale)
    return mono


def trim_silence(samples: list[float], threshold_ratio: float = 0.01) -> list[float]:
    peak = max((abs(v) for v in samples), default=0.0)
    if peak <= 0:
        return samples
    threshold = peak * threshold_ratio
    start = 0
    end = len(samples) - 1
    while start < len(samples) and abs(samples[start]) <= threshold:
        start += 1
    while end > start and abs(samples[end]) <= threshold:
        end -= 1
    return samples[start:end + 1]


def process_voice(samples: list[float], reverb: bool = False) -> list[float]:
    # 80Hz 高通 + 11kHz 低通；只用一阶滤波器，避免引入不可复现的依赖。
    hp_alpha = 1.0 - math.exp(-2.0 * math.pi * 80.0 / SR)
    lp_alpha = 1.0 - math.exp(-2.0 * math.pi * 11000.0 / SR)
    low = 0.0
    high = 0.0
    out: list[float] = []
    for value in samples:
        low += hp_alpha * (value - low)
        highpassed = value - low
        high += lp_alpha * (highpassed - high)
        out.append(high)
    if reverb:
        wet = list(out)
        for delay_ms, gain in ((28.0, 0.14), (46.0, 0.08), (73.0, 0.04)):
            delay = int(SR * delay_ms / 1000.0)
            for index in range(delay, len(out)):
                wet[index] += out[index - delay] * gain
        out = wet
    peak = max((abs(v) for v in out), default=1.0)
    gain = 0.80 / peak if peak > 0 else 1.0
    return [v * gain for v in out]


def place_voice(target: Stereo, samples: list[float], start_frame: int) -> None:
    offset = int(round(start_frame / FPS * SR))
    for index, value in enumerate(samples):
        if offset + index >= target.n:
            break
        target.add(offset + index, value, 0.0)


def compress(
    audio: Stereo,
    threshold_db: float,
    ratio: float,
    attack_ms: float,
    release_ms: float,
    makeup_db: float = 0.0,
) -> Stereo:
    """保留给后续风格版本的温和压缩接口；本轮母带不使用，避免影响 330 硬切。"""
    attack = math.exp(-1.0 / (SR * attack_ms / 1000.0))
    release = math.exp(-1.0 / (SR * release_ms / 1000.0))
    threshold = db_to_amp(threshold_db)
    makeup = db_to_amp(makeup_db)
    envelope = 0.0
    out = Stereo(audio.n)
    for i in range(audio.n):
        level = max(abs(audio.l[i]), abs(audio.r[i]))
        coeff = attack if level > envelope else release
        envelope = coeff * envelope + (1.0 - coeff) * level
        gain = 1.0
        if envelope > threshold and envelope > 0:
            over = envelope / threshold
            gain = over ** (1.0 / ratio - 1.0)
        out.l[i] = audio.l[i] * gain * makeup
        out.r[i] = audio.r[i] * gain * makeup
    return out


def soft_limit(audio: Stereo, ceiling_db: float = -1.3) -> None:
    """无记忆的软限幅：只压峰值，不引入 release，因此不会在 330 之后拖尾。"""
    ceiling = db_to_amp(ceiling_db)
    audio.l = [ceiling * math.tanh(value / ceiling) for value in audio.l]
    audio.r = [ceiling * math.tanh(value / ceiling) for value in audio.r]


def apply_gain(audio: Stereo, gain_db: float) -> None:
    gain = db_to_amp(gain_db)
    audio.l = [value * gain for value in audio.l]
    audio.r = [value * gain for value in audio.r]


# ---------------------------------------------------------------- BGM


def make_bgm() -> Stereo:
    audio = Stereo(N)
    noise_l = 0
    noise_r = 0
    low_l = 0.0
    low_r = 0.0
    air_l = 0.0
    air_r = 0.0
    phase_l = 0.0
    phase_r = 0.0
    drone_phase = 0.0

    for i in range(N11):
        t = i / SR
        pulse = 0.5 + 0.5 * math.sin(2.0 * math.pi * 0.55 * t - math.pi / 2.0)
        # 低频脉动：48Hz + 96Hz；左右轻微失谐制造宽度。
        phase_l += 2.0 * math.pi * 48.0 / SR
        phase_r += 2.0 * math.pi * 48.18 / SR
        drone_phase += 2.0 * math.pi * 55.0 / SR
        low = (math.sin(phase_l) + 0.42 * math.sin(2.0 * phase_l + 0.3)) * (0.15 + 0.10 * pulse)
        low_r = (math.sin(phase_r) + 0.42 * math.sin(2.0 * phase_r + 0.3)) * (0.15 + 0.10 * pulse)
        drone = 0.035 * math.sin(drone_phase)

        # 确定性噪声 → 低通做空气层。
        noise_l = (1664525 * noise_l + 1013904223) & 0xFFFFFFFF
        noise_r = (1664525 * noise_r + 1013904223) & 0xFFFFFFFF
        n_l = (noise_l / 2147483648.0) - 1.0
        n_r = (noise_r / 2147483648.0) - 1.0
        low_l += 0.0025 * (n_l - low_l)
        low_r += 0.0025 * (n_r - low_r)
        air_l += 0.08 * ((n_l - low_l) - air_l)
        air_r += 0.08 * ((n_r - low_r) - air_r)

        audio.l[i] = low + drone + air_l * 0.05
        audio.r[i] = low_r + drone + air_r * 0.05

    # 稀疏高频点：每 2–3 秒一次，短、轻、无旋律。
    for start, freq, amp in (
        (1.9, 2380.0, 0.035),
        (4.35, 2860.0, 0.030),
        (6.8, 2130.0, 0.028),
        (9.15, 2650.0, 0.025),
        (10.55, 2260.0, 0.020),
    ):
        begin = int(start * SR)
        length = int(0.26 * SR)
        for j in range(length):
            env = math.exp(-j / (0.055 * SR))
            value = math.sin(2.0 * math.pi * freq * j / SR) * env * amp
            audio.add(begin + j, value, 0.25 if freq > 2400 else -0.2)

    audio.extend_to_cue_end(N11, 5.0)
    audio.normalize_peak(-6.0)
    return audio


# ---------------------------------------------------------------- AMBIENCE


def make_ambience() -> Stereo:
    audio = Stereo(N)
    noise = 0
    traffic_l = 0.0
    traffic_r = 0.0
    wind_l = 0.0
    wind_r = 0.0
    crowd_l = 0.0
    crowd_r = 0.0
    next_foot = 0.4
    next_construction = 1.4
    car_events = [(2.2, 0.55, -0.55), (6.7, 0.45, 0.65), (9.4, 0.35, -0.35)]

    for i in range(N11):
        t = i / SR
        noise = (1664525 * noise + 1013904223) & 0xFFFFFFFF
        n = (noise / 2147483648.0) - 1.0
        # 车流：极低频棕噪。
        traffic_l += 0.0018 * (n - traffic_l)
        traffic_r += 0.0018 * (n - traffic_r)
        # 风：中低频，缓慢起伏。
        wind_l += 0.006 * (n - wind_l)
        wind_r += 0.006 * (n - wind_r)
        wind_mod = 0.55 + 0.45 * math.sin(2.0 * math.pi * 0.08 * t)
        # 人群：中频噪声，轻微起伏。
        crowd_l += 0.02 * (n - crowd_l)
        crowd_r += 0.02 * (n - crowd_r)
        crowd_mod = 0.5 + 0.5 * math.sin(2.0 * math.pi * 0.31 * t + 1.0)

        left = traffic_l * 0.42 + wind_l * 0.13 * wind_mod + (crowd_l - traffic_l) * 0.075 * crowd_mod
        right = traffic_r * 0.42 + wind_r * 0.13 * wind_mod + (crowd_r - traffic_r) * 0.075 * crowd_mod

        # 车辆经过：宽包络 + 带通噪声。
        for start, amp, pan in car_events:
            delta = t - start
            if -1.2 < delta < 1.6:
                env = math.exp(-((delta / 0.65) ** 2))
                left += (crowd_l - traffic_l) * amp * env * 0.26
                right += (crowd_r - traffic_r) * amp * env * 0.26

        # 脚步：轻、短，左右交替。
        if t >= next_foot:
            pan = -0.25 if int(t * 10) % 2 == 0 else 0.25
            for j in range(int(0.035 * SR)):
                env = math.exp(-j / (0.008 * SR))
                value = (n * 0.5 + math.sin(2.0 * math.pi * 1800.0 * j / SR) * 0.3) * env * 0.065
                audio.add(i + j, value, pan)
            next_foot += 0.43 + 0.07 * math.sin(t * 2.1)

        # 远景施工：低频闷响。
        if t >= next_construction:
            for j in range(int(0.22 * SR)):
                env = math.exp(-j / (0.045 * SR))
                value = math.sin(2.0 * math.pi * 52.0 * j / SR) * env * 0.10
                audio.add(i + j, value, 0.1)
            next_construction += 2.75

        audio.l[i] += left
        audio.r[i] += right

    audio.extend_to_cue_end(N11, 5.0)
    audio.normalize_peak(-2.5)
    return audio


# ---------------------------------------------------------------- SFX


def add_tick(audio: Stereo, start_frame: int, freq: float, amp: float, pan: float = 0.0) -> None:
    begin = int(round(start_frame / FPS * SR))
    length = int(0.14 * SR)
    for j in range(length):
        t = j / SR
        attack = min(1.0, j / (0.002 * SR))
        env = attack * math.exp(-j / (0.022 * SR))
        value = (
            math.sin(2.0 * math.pi * freq * t) * 0.75
            + math.sin(2.0 * math.pi * 190.0 * t) * 0.25
        ) * env * amp
        audio.add(begin + j, value, pan)


def make_sfx_01() -> Stereo:
    audio = Stereo()
    for frame, freq in ((102, 2280.0), (140, 2520.0), (168, 2760.0)):
        add_tick(audio, frame, freq, 0.45, 0.18 if frame != 140 else -0.18)
    audio.normalize_peak(-6.0)
    return audio


def make_sfx_02() -> Stereo:
    audio = Stereo()
    main = [180, 210, 240, 270, 300, 330]
    for index, frame in enumerate(main):
        add_tick(audio, frame, 1820.0 + index * 35.0, 0.42 + index * 0.035, 0.0)
    add_tick(audio, 315, 2460.0, 0.32, 0.12)
    # 330 末拍只给短促 tick，低频冲击留给 SFX-03，避免同频遮盖。
    audio.normalize_peak(-4.0)
    return audio


def make_sfx_03() -> Stereo:
    audio = Stereo()
    begin = int(round(330 / FPS * SR))
    length = int(0.40 * SR)
    phase = 0.0
    for j in range(length):
        t = j / SR
        freq = 96.0 * (38.0 / 96.0) ** (t / 0.40)
        phase += 2.0 * math.pi * freq / SR
        env = min(1.0, j / (0.004 * SR)) * math.exp(-t / 0.115)
        value = (math.sin(phase) * 0.85 + math.sin(phase * 0.5) * 0.15) * env * 0.95
        audio.add(begin + j, value, 0.0)
    # 极短的空气瞬态，不做爆炸。
    noise = 0
    for j in range(int(0.06 * SR)):
        noise = (1664525 * noise + 1013904223) & 0xFFFFFFFF
        n = (noise / 2147483648.0) - 1.0
        env = math.exp(-j / (0.008 * SR))
        audio.add(begin + j, n * env * 0.10, 0.0)
    audio.normalize_peak(-3.0)
    return audio


def make_sfx_04() -> Stereo:
    audio = Stereo()
    begin = int(round(372 / FPS * SR))
    end = int(round((420 + 1) / FPS * SR))
    length = end - begin
    phase1 = 0.0
    phase2 = 0.0
    noise = 0
    lp = 0.0
    for j in range(length):
        t = j / SR
        phase1 += 2.0 * math.pi * 55.0 / SR
        phase2 += 2.0 * math.pi * 82.5 / SR
        env = math.sin(math.pi * clamp(j / length, 0.0, 1.0)) ** 2
        noise = (1664525 * noise + 1013904223) & 0xFFFFFFFF
        n = (noise / 2147483648.0) - 1.0
        lp += 0.01 * (n - lp)
        value = (math.sin(phase1) * 0.55 + math.sin(phase2) * 0.20 + lp * 0.25) * env * 0.45
        audio.add(begin + j, value, 0.0)
    audio.normalize_peak(-12.0)
    return audio


def make_sfx_05() -> Stereo:
    audio = Stereo()
    add_tick(audio, 435, 2450.0, 0.55, 0.0)
    # 两次短反射，保留到片尾。
    for delay_ms, gain, freq in ((110.0, 0.20, 2450.0), (230.0, 0.09, 1900.0)):
        begin = int(round(435 / FPS * SR + delay_ms / 1000.0 * SR))
        length = int(0.50 * SR)
        for j in range(length):
            t = j / SR
            env = math.exp(-j / (0.12 * SR))
            audio.add(begin + j, math.sin(2.0 * math.pi * freq * t) * env * gain, 0.0)
    audio.normalize_peak(-6.0)
    return audio


# ---------------------------------------------------------------- stems / mix


def cue_by_id(cues: dict, cue_id: str) -> dict:
    return next(item for item in cues["cues"] if item["id"] == cue_id)


def apply_cue(audio: Stereo, cue: dict, stem: Stereo) -> None:
    start = cue["from"]
    end = cue["to"]
    begin = int(round(start / FPS * SR))
    finish = int(round((end + 1) / FPS * SR)) - 1
    gain_start = db_to_amp(cue["gainStartDb"])
    gain_end = db_to_amp(cue["gainEndDb"])
    span = max(1, finish - begin)
    for i in range(begin, min(finish + 1, audio.n)):
        progress = clamp((i - begin) / span, 0.0, 1.0)
        gain = gain_start + (gain_end - gain_start) * progress
        stem.l[i] += audio.l[i] * gain
        stem.r[i] += audio.r[i] * gain


def cue_slice(audio: Stereo, cue: dict, start_frame: int, end_frame: int) -> list[float]:
    begin = int(round(start_frame / FPS * SR))
    end = min(int(round((end_frame + 1) / FPS * SR)), audio.n)
    left: list[float] = []
    start = cue["from"]
    finish = cue["to"]
    cue_begin = int(round(start / FPS * SR))
    cue_finish = int(round((finish + 1) / FPS * SR)) - 1
    gain_start = db_to_amp(cue["gainStartDb"])
    gain_end = db_to_amp(cue["gainEndDb"])
    span = max(1, cue_finish - cue_begin)
    for i in range(begin, end):
        if i < cue_begin or i > cue_finish:
            left.append(0.0)
            continue
        progress = clamp((i - cue_begin) / span, 0.0, 1.0)
        gain = gain_start + (gain_end - gain_start) * progress
        left.append(audio.l[i] * gain)
    return left


def rms_db(samples: list[float], start_frame: int, end_frame: int) -> float:
    begin = int(round(start_frame / FPS * SR))
    end = min(len(samples), int(round((end_frame + 1) / FPS * SR)))
    if end <= begin:
        return -120.0
    total = sum(v * v for v in samples[begin:end])
    rms = math.sqrt(total / (end - begin))
    return 20.0 * math.log10(max(rms, 1e-12))


def peak_db(samples: list[float]) -> float:
    peak = max((abs(v) for v in samples), default=0.0)
    return 20.0 * math.log10(max(peak, 1e-12))


def measure_file(path: Path) -> dict:
    result = subprocess.run(
        [
            "ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
            "-filter_complex", "ebur128=peak=true", "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    text = result.stderr
    integrated = re.findall(r"I:\s*(-?[\d.]+)\s*LUFS", text)
    peaks = re.findall(r"Peak:\s*(-?[\d.]+)\s*dBFS", text)
    duration = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return {
        "integratedLufs": float(integrated[-1]) if integrated else None,
        "truePeakDbfs": float(peaks[-1]) if peaks else None,
        "durationSeconds": float(duration),
    }


def apply_duck(stem: Stereo, start_frame: int, end_frame: int, depth_db: float, ramp_ms: float = 200.0) -> None:
    """对 BGM/AMB 做手动对白避让；只作用于 stem，不改变 330 硬切。"""
    begin = int(round(start_frame / FPS * SR))
    finish = int(round((end_frame + 1) / FPS * SR))
    ramp = int(round(SR * ramp_ms / 1000.0))
    depth = db_to_amp(-abs(depth_db))
    for i in range(max(0, begin - ramp), min(N, finish + ramp)):
        if i < begin:
            progress = (i - (begin - ramp)) / max(1, ramp)
            gain = 1.0 + (depth - 1.0) * progress
        elif i <= finish:
            gain = depth
        else:
            progress = (i - finish) / max(1, ramp)
            gain = depth + (1.0 - depth) * progress
        stem.l[i] *= gain
        stem.r[i] *= gain


def write_preview(wav: Path, out: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "192k", str(out)],
        check=True,
    )


def main() -> None:
    cues = json.loads((ROOT / "src/data/cues.json").read_text(encoding="utf-8"))
    # 读取默认干声并轻处理。
    vo1 = process_voice(trim_silence(read_mono_wav(DRY / "vo-01-zh.wav")), reverb=False)
    vo2 = process_voice(trim_silence(read_mono_wav(DRY / "vo-02-zh.wav")), reverb=True)
    vo1_buf = Stereo()
    vo2_buf = Stereo()
    place_voice(vo1_buf, vo1, 126)
    place_voice(vo2_buf, vo2, 390)

    bgm = make_bgm()
    amb = make_ambience()
    # 城市底噪在混音里只比 BGM 低约 2–5dB；峰值用无记忆软限幅守住 -1.3dB。
    apply_gain(amb, 4.0)
    soft_limit(amb, -1.3)
    sfx = {
        "SFX-01": make_sfx_01(),
        "SFX-02": make_sfx_02(),
        "SFX-03": make_sfx_03(),
        "SFX-04": make_sfx_04(),
        "SFX-05": make_sfx_05(),
    }

    # cue 文件（15s 时间线，内容在绝对位置）。
    write_wav("bgm-01", bgm)
    write_wav("amb-01", amb)
    write_wav("vo-01-zh", vo1_buf)
    write_wav("vo-02-zh", vo2_buf)
    for cue_id, audio in sfx.items():
        write_wav(cue_id.lower(), audio)

    # 四轨 stems（应用 cue 增益后的预母带电平）。
    stem_vo = Stereo()
    stem_bgm = Stereo()
    stem_amb = Stereo()
    stem_sfx = Stereo()
    apply_cue(vo1_buf, cue_by_id(cues, "VO-01"), stem_vo)
    apply_cue(vo2_buf, cue_by_id(cues, "VO-02"), stem_vo)
    apply_cue(bgm, cue_by_id(cues, "BGM-01"), stem_bgm)
    apply_cue(amb, cue_by_id(cues, "AMB-01"), stem_amb)
    # 对白优先：VO-01 期间 BGM -4dB、AMB -3dB，200ms 软进入/退出。
    # VO-02 位于 390 帧，BGM/AMB 已在 330 硬切，因此不需要二次避让。
    apply_duck(stem_bgm, 126, 158, 4.0)
    apply_duck(stem_amb, 126, 158, 3.0)
    for cue_id, audio in sfx.items():
        apply_cue(audio, cue_by_id(cues, cue_id), stem_sfx)

    write_wav("stem-vo", stem_vo)
    write_wav("stem-bgm", stem_bgm)
    write_wav("stem-ambience", stem_amb)
    write_wav("stem-sfx", stem_sfx)

    master = Stereo()
    for stem in (stem_vo, stem_bgm, stem_amb, stem_sfx):
        for i in range(N):
            master.l[i] += stem.l[i]
            master.r[i] += stem.r[i]

    raw_master = REPORTS / ".master-pre.f32"
    pre_master = PUBLIC / ".master-pre.wav"
    write_raw_f32(raw_master, master)
    f32_to_wav(raw_master, pre_master)
    raw_master.unlink(missing_ok=True)
    pre = measure_file(pre_master)
    # 线性增益 + 无记忆软限幅：优先命中 -14 LUFS，同时保持 330 的阶跃切断。
    gain_lufs = -14.0 - (pre["integratedLufs"] if pre["integratedLufs"] is not None else -18.0)
    gain = db_to_amp(gain_lufs)
    for i in range(N):
        master.l[i] *= gain
        master.r[i] *= gain
    soft_limit(master, -1.3)
    master_gain_db = gain_lufs
    write_wav("countdown-15s-master", master)
    pre_master.unlink(missing_ok=True)

    # 预览 MP3。
    write_preview(PUBLIC / "countdown-15s-master.wav", PREVIEWS / "countdown-15s-preview.mp3")
    for name in ("stem-vo", "stem-bgm", "stem-ambience", "stem-sfx"):
        write_preview(PUBLIC / f"{name}.wav", PREVIEWS / f"{name}-preview.mp3")

    # 测量与硬切/静默证据。
    measurements = {
        "sampleRate": SR,
        "bitDepth": 24,
        "channels": 2,
        "masterGainDb": round(master_gain_db, 3),
        "preMaster": pre,
        "cues": {},
        "stems": {},
        "boundary": {},
        "silenceWindow": {},
        "overlap330": {},
        "ducking": {
            "bgmDbDuringVo01": -4.0,
            "ambDbDuringVo01": -3.0,
            "rampMs": 200.0,
            "vo01Window": "126-158",
        },
    }
    for name in ("bgm-01", "amb-01", "vo-01-zh", "vo-02-zh", "sfx-01", "sfx-02", "sfx-03", "sfx-04", "sfx-05"):
        measurements["cues"][name] = measure_file(PUBLIC / f"{name}.wav")
    for name in ("stem-vo", "stem-bgm", "stem-ambience", "stem-sfx", "countdown-15s-master"):
        measurements["stems"][name] = measure_file(PUBLIC / f"{name}.wav")

    measurements["boundary"] = {
        "bgm_rms_324_329_dbfs": round(rms_db(stem_bgm.l, 324, 329), 2),
        "bgm_rms_330_341_dbfs": round(rms_db(stem_bgm.l, 330, 341), 2),
        "amb_rms_324_329_dbfs": round(rms_db(stem_amb.l, 324, 329), 2),
        "amb_rms_330_341_dbfs": round(rms_db(stem_amb.l, 330, 341), 2),
        "bgm_max_330_449": round(max(abs(v) for v in stem_bgm.l[int(330 / FPS * SR):]), 12),
        "amb_max_330_449": round(max(abs(v) for v in stem_amb.l[int(330 / FPS * SR):]), 12),
    }
    measurements["silenceWindow"] = {
        "vo_rms_342_371_dbfs": round(rms_db(stem_vo.l, 342, 371), 2),
        "bgm_rms_342_371_dbfs": round(rms_db(stem_bgm.l, 342, 371), 2),
        "amb_rms_342_371_dbfs": round(rms_db(stem_amb.l, 342, 371), 2),
        "sfx_rms_342_371_dbfs": round(rms_db(stem_sfx.l, 342, 371), 2),
        "master_rms_342_371_dbfs": round(rms_db(master.l, 342, 371), 2),
    }
    start330 = int(round(330 / FPS * SR))
    end342 = int(round(342 / FPS * SR))
    sfx02_330 = cue_slice(sfx["SFX-02"], cue_by_id(cues, "SFX-02"), 330, 341)
    sfx03_330 = cue_slice(sfx["SFX-03"], cue_by_id(cues, "SFX-03"), 330, 341)
    overlap_sum = [a + b for a, b in zip(sfx02_330, sfx03_330)]
    measurements["overlap330"] = {
        "sfx02_peak_330_341_dbfs": round(peak_db(sfx02_330), 2),
        "sfx03_peak_330_341_dbfs": round(peak_db(sfx03_330), 2),
        "sum_peak_330_341_dbfs": round(peak_db(overlap_sum), 2),
        "clipped_samples_330_341": sum(1 for value in overlap_sum if abs(value) >= 0.999),
    }
    (REPORTS / "measurements.json").write_text(
        json.dumps(measurements, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(measurements, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
