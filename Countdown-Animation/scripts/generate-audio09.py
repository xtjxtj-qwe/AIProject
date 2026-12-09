"""COUNTDOWN-09 / 10 — 180 s master audio.

Pure synthesis (numpy) + the six SAPI dialogue takes in public/audio/09/vo.
No video-generation model, no external music library. The output is a single
48 kHz / 16-bit stereo WAV that Remotion plays from frame 0.
"""
from __future__ import annotations

import math
import wave
from pathlib import Path

import numpy as np

SR = 48_000
DURATION = 180.0
N = int(SR * DURATION)
FPS = 30
rng = np.random.default_rng(20261209)
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "09" / "countdown-09-master.wav"


def sec(frame: int) -> float:
    return frame / FPS


def db(value: float) -> float:
    return 10 ** (value / 20)


def stereo() -> np.ndarray:
    return np.zeros((2, N), dtype=np.float32)


def place(bus: np.ndarray, signal: np.ndarray, start: float, gain: float = 1.0, pan: float = 0.0) -> None:
    if signal.ndim == 1:
        left = signal
        right = signal
    else:
        left, right = signal[0], signal[1]
    start_i = max(0, int(start * SR))
    end_i = min(N, start_i + len(left))
    if end_i <= start_i:
        return
    length = end_i - start_i
    angle = (pan + 1.0) * math.pi / 4.0
    bus[0, start_i:end_i] += left[:length] * gain * math.cos(angle)
    bus[1, start_i:end_i] += right[:length] * gain * math.sin(angle)


def env(n: int, attack: float, release: float, sustain: float = 1.0) -> np.ndarray:
    a = min(n, max(1, int(attack * SR)))
    r = min(n - a, max(1, int(release * SR)))
    out = np.ones(n, dtype=np.float32) * sustain
    out[:a] *= np.linspace(0.0, 1.0, a, dtype=np.float32)
    if r > 0:
        out[-r:] *= np.linspace(1.0, 0.0, r, dtype=np.float32)
    return out


def sine(freq: float, dur: float, amp: float = 1.0, detune: float = 0.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    return (amp * np.sin(2 * np.pi * (freq + detune) * t)).astype(np.float32)


def shaped_note(freq: float, dur: float, amp: float, attack: float, release: float, detune: float = 0.0) -> np.ndarray:
    sig = sine(freq, dur, amp, detune)
    sig += 0.42 * sine(freq * 2, dur, amp, detune * 1.7)
    sig += 0.19 * sine(freq * 3, dur, amp, detune * 2.3)
    sig += 0.08 * sine(freq * 4.01, dur, amp, detune * 3.1)
    return (sig * env(len(sig), attack, release)).astype(np.float32)


def filtered_noise(dur: float, kind: str, cutoff: float, slope: float = 2.0) -> np.ndarray:
    n = int(dur * SR)
    white = rng.standard_normal(n).astype(np.float32)
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    if kind == "low":
        shape = 1.0 / (1.0 + (freqs / max(1.0, cutoff)) ** slope)
    elif kind == "high":
        shape = (freqs / max(1.0, cutoff)) ** slope / (1.0 + (freqs / max(1.0, cutoff)) ** slope)
    else:
        shape = np.exp(-0.5 * (np.log2(np.maximum(freqs, 1.0) / max(1.0, cutoff)) / 0.7) ** 2)
    return np.fft.irfft(spec * shape, n=n).astype(np.float32)


def tick(freq: float, amp: float, dur: float = 0.055) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    body = np.sin(2 * np.pi * freq * t) * np.exp(-t * 46)
    click = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 180) * 0.35
    return ((body + click) * amp).astype(np.float32)


def thud(freq: float, amp: float, dur: float = 0.28) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    body = np.sin(2 * np.pi * freq * t) * np.exp(-t * 13)
    return (body * amp).astype(np.float32)


def footstep(amp: float = 0.12) -> np.ndarray:
    n = int(0.14 * SR)
    noise = filtered_noise(0.14, "low", 420, 2.4)[:n]
    return (noise * np.exp(-np.arange(n) / (0.035 * SR)) * amp).astype(np.float32)


def chime(amp: float = 0.12) -> np.ndarray:
    a = shaped_note(880, 0.55, amp, 0.005, 0.5)
    b = np.zeros_like(a)
    off = int(0.16 * SR)
    b[off:] = shaped_note(1320, 0.55, amp * 0.8, 0.005, 0.5)[: len(a) - off]
    return (a + b).astype(np.float32)


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as f:
        channels = f.getnchannels()
        width = f.getsampwidth()
        rate = f.getframerate()
        frames = f.readframes(f.getnframes())
    if width != 2:
        raise ValueError(f"{path}: expected 16-bit, got {width * 8}-bit")
    data = np.frombuffer(frames, dtype="<i2").astype(np.float32) / 32768.0
    if channels > 1:
        data = data.reshape(-1, channels).mean(axis=1)
    if rate != SR:
        # simple linear resample; SAPI is generated at 48 kHz already.
        old_t = np.arange(len(data)) / rate
        new_t = np.arange(int(len(data) * SR / rate)) / SR
        data = np.interp(new_t, old_t, data).astype(np.float32)
    return data


def lowpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    n = len(x)
    spec = np.fft.rfft(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    shape = 1.0 / (1.0 + (freqs / cutoff) ** 2)
    return np.fft.irfft(spec * shape, n=n).astype(np.float32)


# ---------------------------------------------------------------------------
# buses
# ---------------------------------------------------------------------------
music = stereo()
ambience = stereo()
sfx = stereo()
vo = stereo()

# ---------------------------------------------------------------------------
# score — sparse neo-noir chamber cues, five functional sections
# ---------------------------------------------------------------------------
D2, F2, A2 = 73.42, 87.31, 110.0
BB1, BB2, D3, F3 = 58.27, 116.54, 146.83, 174.61
G2, BB3, D4 = 98.0, 233.08, 293.66
A2s, C3s, E3 = 110.0, 138.59, 164.81

CHORDS = {
    "Dm": [D2, F2, A2, D3],
    "Bb": [BB1, BB2, D3, F3],
    "Gm": [G2, BB2, D3, G2 * 2],
    "A": [A2s, C3s, E3, A2s * 2],
}


def chord(name: str, start: float, dur: float, gain: float, attack: float = 1.4, release: float = 2.4) -> None:
    notes = CHORDS[name]
    for index, freq in enumerate(notes):
        left = shaped_note(freq, dur, gain * (0.9 - index * 0.1), attack, release, detune=-0.12)
        right = shaped_note(freq, dur, gain * (0.9 - index * 0.1), attack, release, detune=0.12)
        place(music, np.stack([left, right]), start, 1.0, 0.0)


# A 0–35: Dm → Bb → Gm → A, very low, almost a room drone.
for i, name in enumerate(["Dm", "Bb", "Gm", "A"]):
    chord(name, i * 8.75, 9.0, 0.11)

# B 35–96: same cycle, add a slow cello line and a pulse every 8 s.
for i, name in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "Gm", "A"]):
    chord(name, 35.0 + i * 7.625, 7.9, 0.13)
    place(music, thud(55, 0.14, 0.5), 35.0 + i * 7.625, 0.7)

# C 96–108: tighten to two chords, add high string harmonic.
for i, name in enumerate(["Bb", "A"]):
    chord(name, 96.0 + i * 6.0, 6.2, 0.15)
    place(music, shaped_note(1174.66, 5.5, 0.03, 1.0, 2.2), 96.0 + i * 6.0, 1.0)

# D 108–122: no score. The freeze is absolute silence; only a sub return at 114.
# E 122–176: low pulse, heartbeat, drag.
for i, name in enumerate(["Dm", "Bb", "Gm", "A", "Dm"]):
    chord(name, 122.0 + i * 10.8, 11.0, 0.12)
for beat in np.arange(122.0, 176.0, 1.2):
    place(music, thud(48, 0.11, 0.5), float(beat), 0.42)
# F 176–180: a single high shimmer after the second silence, cut by black.
place(music, shaped_note(1567.98, 3.8, 0.04, 0.02, 3.4), 179.0, 1.0)

# ---------------------------------------------------------------------------
# ambience — rain, city hum, store room tone, frozen vacuum
# ---------------------------------------------------------------------------
rain_l = filtered_noise(DURATION, "low", 2600, 1.6)
rain_r = filtered_noise(DURATION, "low", 2600, 1.6)
rain_env = np.ones(N, dtype=np.float32) * 0.17
# store interiors: rain muffled
for a, b in [(20.0, 35.0), (126.0, 138.0)]:
    i0, i1 = int(a * SR), int(b * SR)
    rain_env[i0:i1] *= 0.28
# post-freeze: no rain at all
rain_env[int(108.0 * SR):] = 0.0
place(ambience, np.stack([rain_l * rain_env, rain_r * rain_env]), 0.0, 1.0, 0.0)

city = (sine(60, DURATION, 0.02) + sine(120, DURATION, 0.012) + sine(180, DURATION, 0.006)).astype(np.float32)
city_env = np.ones(N, dtype=np.float32) * 0.55
city_env[int(108.0 * SR):] *= 0.1
place(ambience, city * city_env, 0.0, 1.0, 0.0)

# store room tone: fridge compressor + fluorescent hum
store = (sine(50, 14.5, 0.014) + sine(100, 14.5, 0.007) + filtered_noise(14.5, "low", 220, 2.0) * 0.018).astype(np.float32)
place(ambience, store, 20.0, 1.0, 0.15)
store2 = (sine(50, 12.0, 0.012) + sine(100, 12.0, 0.006) + filtered_noise(12.0, "low", 220, 2.0) * 0.014).astype(np.float32)
place(ambience, store2, 126.0, 1.0, 0.15)

# frozen vacuum: 28 Hz sub + a thin 1.2 kHz line, from 114 s to 176 s
vac_dur = 176.0 - 114.0
vac = (sine(28, vac_dur, 0.05) + sine(56, vac_dur, 0.012) + sine(1200, vac_dur, 0.0035)).astype(np.float32)
place(ambience, vac * env(len(vac), 3.0, 1.0, 0.8), 114.0, 1.0, 0.0)

# ---------------------------------------------------------------------------
# SFX — her 47 ticks, his 9 ticks, footsteps, doors, taxi, drag, CCTV
# ---------------------------------------------------------------------------
# Her countdown: 47 audible ticks from 1500 to 3210, one every 30 frames.
for index, frame in enumerate(range(1500, 3240, 30)):
    value = 47 - index
    freq = 760 + (47 - value) * 9.0
    place(sfx, tick(freq, 0.16, 0.07), sec(frame), 0.55, -0.12)

# His countdown: 9 ticks at 4200..5160. 5280 is deliberately silent.
for index, frame in enumerate(range(4200, 5280, 120)):
    freq = 320 + index * 18
    place(sfx, tick(freq, 0.18, 0.11), sec(frame), 0.8, 0.05)
    place(sfx, thud(54, 0.12, 0.32), sec(frame), 0.6, 0.0)

# Footsteps: walk/run windows. Each step is a low thud with a small grit layer.
foot_windows = [(0, 20.0, 0.9), (35.0, 50.0, 1.0), (80.0, 88.0, 1.1), (122.0, 126.0, 0.8), (152.0, 170.0, 1.15)]
step_index = 0
for a, b, gain in foot_windows:
    for t in np.arange(a, b, 0.42):
        pan = math.sin(step_index * 1.7) * 0.22
        place(sfx, footstep(0.1), float(t), gain * 0.7, pan)
        step_index += 1

# Convenience store door chime at entry and exit.
place(sfx, chime(0.1), 20.0, 0.8, 0.2)
place(sfx, chime(0.08), 33.0, 0.7, 0.2)

# Coffee can hits the wet pavement.
place(sfx, thud(210, 0.08, 0.18), 80.0, 0.9, 0.1)
place(sfx, thud(120, 0.06, 0.3), 80.02, 0.7, 0.1)

# Taxi approach / brake.
engine = filtered_noise(28.0, "low", 180, 1.4) * 0.045
place(sfx, engine, 80.0, 1.0, -0.3)
for t in np.arange(84.0, 108.0, 0.7):
    place(sfx, thud(70, 0.06, 0.24), float(t), 0.5, -0.35)
# brake screech at 104–108; cut by the freeze
screech = filtered_noise(4.0, "high", 2200, 1.2) * env(int(4.0 * SR), 0.1, 0.6, 0.55)
place(sfx, screech, 104.0, 0.55, -0.2)
place(sfx, sine(1800, 4.0, 0.018) * env(int(4.0 * SR), 0.2, 0.8, 0.8), 104.0, 1.0, -0.2)

# CCTV room: camera switch clicks + electronic hum.
place(sfx, tick(1200, 0.12, 0.08), 130.0, 0.6, 0.2)
place(sfx, tick(980, 0.1, 0.08), 134.0, 0.55, 0.2)
place(sfx, sine(100, 8.0, 0.007), 130.0, 1.0, 0.2)

# Drag: coat friction, a low scrape, and a few short pulls.
for t in np.arange(156.0, 172.0, 0.55):
    grit = filtered_noise(0.5, "high", 1800, 1.4) * env(int(0.5 * SR), 0.02, 0.35, 0.20)
    place(sfx, grit, float(t), 0.7, 0.15)
for t in np.arange(156.0, 170.0, 2.2):
    place(sfx, thud(48, 0.13, 0.5), float(t), 0.65, 0.0)

# All-city flip at 5370: a single high, almost inaudible confirmation.
place(sfx, tick(1760, 0.12, 0.06), 179.0, 0.7, 0.0)
place(sfx, shaped_note(880, 1.0, 0.02, 0.01, 0.9), 179.0, 1.0, 0.0)

# ---------------------------------------------------------------------------
# dialogue — six lines, placed on the story beats
# ---------------------------------------------------------------------------
VO = [
    ("vo09-01-clerk.wav", 31.0, 0.72, 0.15),
    ("vo09-02-chen.wav", 47.0, 0.82, -0.05),
    ("vo09-03-chen.wav", 88.0, 0.92, -0.05),
    ("vo09-04-su.wav", 92.0, 0.82, 0.1),
    ("vo09-05-voice.wav", 140.0, 0.9, -0.25),
    ("vo09-06-chen.wav", 172.0, 0.92, -0.02),
]
for filename, start, gain, pan in VO:
    path = ROOT / "public" / "audio" / "09" / "vo" / filename
    signal = read_wav(path)
    # gentle de-esser / low-pass to take the SAPI edge off
    signal = lowpass(signal, 7800)
    peak = float(np.max(np.abs(signal))) or 1.0
    signal = signal / peak * 0.74
    if filename == "vo09-05-voice.wav":
        # left-ear placement + short dark reflection
        delay = int(0.19 * SR)
        tail = np.zeros(len(signal) + delay, dtype=np.float32)
        tail[delay:] = signal * 0.24
        signal = signal + lowpass(tail[: len(signal)], 1800)
    place(vo, signal, start, gain, pan)

# ---------------------------------------------------------------------------
# duck music/ambience under dialogue, mix, silence windows
# ---------------------------------------------------------------------------
duck = np.ones(N, dtype=np.float32)
for _, start, _, _ in VO:
    i0 = int((start - 0.15) * SR)
    i1 = int((start + 2.7) * SR)
    i0, i1 = max(0, i0), min(N, i1)
    duck[i0:i1] = np.minimum(duck[i0:i1], 0.42)

music *= duck
ambience *= np.clip(duck + 0.25, 0, 1)

mix = (music * 0.9) + (ambience * 0.85) + (sfx * 0.9) + (vo * 1.4)

# Absolute silence: 3240–3420 (6 s) and 5280–5370 (3 s). No breaths, no tails.
mix[:, int(108.0 * SR) : int(114.0 * SR)] = 0.0
mix[:, int(176.0 * SR) : int(179.0 * SR)] = 0.0

# Master: gentle bus glue, soft clip, -1.5 dBFS.
mix = np.tanh(mix * 0.9)
peak = float(np.max(np.abs(mix))) or 1.0
mix *= (10 ** (-1.5 / 20)) / peak
mix = np.clip(mix, -1.0, 1.0)

pcm = (mix.T * 32767.0).astype("<i2")
OUT.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(OUT), "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(pcm.tobytes())

print(f"wrote {OUT} {OUT.stat().st_size / 1024 / 1024:.1f} MB, {N / SR:.3f} s, peak {20 * math.log10(peak):.2f} dBFS")
