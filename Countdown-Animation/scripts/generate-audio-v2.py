"""
COUNTDOWN-ANIMATION · VISUAL-02 音频合成
纯 numpy + 标准库生成，无任何第三方音频库；全部声音为程序化合成，
另加两段本地 TTS 旁白（Windows SAPI 中文男声），不含任何外部采样。

输出：public/audio/v2/countdown-v2-master.wav（48kHz / 16bit / 立体声 / 20.000s）
"""

from __future__ import annotations

import os
import wave

import numpy as np

SR = 48000
DUR = 20.0
N = int(SR * DUR)
T = np.arange(N) / SR
FREEZE = 13.0

rng = np.random.default_rng(20260409)


# ---------------------------------------------------------------- 基础工具


def db(x: float) -> float:
    return 10 ** (x / 20)


def env(points: list[tuple[float, float]]) -> np.ndarray:
    """分段线性包络。points = [(time, gain), ...]"""
    ts = np.array([p[0] for p in points], dtype=np.float64)
    gs = np.array([p[1] for p in points], dtype=np.float64)
    return np.interp(T, ts, gs)


def onepole_lp(x: np.ndarray, fc: float) -> np.ndarray:
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(x.shape[0]):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def onepole_hp(x: np.ndarray, fc: float) -> np.ndarray:
    return x - onepole_lp(x, fc)


def fft_band(x: np.ndarray, lo: float, hi: float, slope: float = 2.0) -> np.ndarray:
    """FFT 域带通，边缘用 slope 次方滚降，比一阶滤波干净。"""
    spec = np.fft.rfft(x)
    freqs = np.fft.rfftfreq(x.shape[0], 1 / SR)
    mask = np.ones_like(freqs)
    if lo > 0:
        mask *= 1.0 / (1.0 + (lo / np.maximum(freqs, 1e-6)) ** slope)
    if hi < SR / 2:
        mask *= 1.0 / (1.0 + (freqs / hi) ** slope)
    return np.fft.irfft(spec * mask, n=x.shape[0])


def reverb(x: np.ndarray, decay: float = 1.6, mix: float = 0.3, pre: float = 0.02) -> np.ndarray:
    """用指数衰减噪声做 IR 的卷积混响（FFT 实现，够用且便宜）。"""
    ir_len = int(SR * decay)
    ir_t = np.arange(ir_len) / SR
    ir = rng.normal(0, 1, ir_len) * np.exp(-ir_t * (6.0 / decay))
    ir = fft_band(ir, 180, 6000)
    ir[: int(SR * 0.004)] = 0.0
    ir /= np.max(np.abs(ir)) + 1e-9
    n = x.shape[0] + ir_len
    size = 1 << (n - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), n=size)[: x.shape[0]]
    wet /= np.max(np.abs(wet)) + 1e-9
    dry_delay = int(pre * SR)
    wet = np.concatenate([np.zeros(dry_delay), wet[:-dry_delay]])
    return x * (1 - mix) + wet * mix * np.max(np.abs(x)) / (np.max(np.abs(wet)) + 1e-9)


def read_wav(path: str) -> np.ndarray:
    with wave.open(path, "rb") as f:
        ch = f.getnchannels()
        sw = f.getsampwidth()
        sr = f.getframerate()
        raw = f.readframes(f.getnframes())
    assert sw == 2, path
    data = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        # 线性重采样（只在必要时用）
        k = SR / sr
        idx = np.arange(int(len(data) * k)) / k
        data = np.interp(idx, np.arange(len(data)), data)
    return data


def place(buf: np.ndarray, clip: np.ndarray, at: float, gain: float = 1.0) -> None:
    i0 = int(at * SR)
    if i0 >= buf.shape[0]:
        return
    n = min(clip.shape[0], buf.shape[0] - i0)
    buf[i0 : i0 + n] += clip[:n] * gain


# ---------------------------------------------------------------- 1. 雨


def rain_bed() -> np.ndarray:
    """三层雨：低频雨幕、中频沙沙、高频雨滴颗粒；左右轻微去相关。"""
    def layer(seed: int, lo: float, hi: float, mod: float) -> np.ndarray:
        r = np.random.default_rng(seed)
        base = r.normal(0, 1, N)
        out = fft_band(base, lo, hi, 2.2)
        # 阵风：极慢的幅度起伏 + 快速抖动
        slow = 0.72 + 0.28 * np.sin(2 * np.pi * 0.11 * T + seed * 0.7)
        fast = 0.9 + 0.1 * np.sin(2 * np.pi * mod * T + seed)
        return out * slow * fast

    low = layer(11, 90, 420, 7.0) * 0.55
    mid = layer(12, 420, 3200, 9.0) * 0.45
    high = layer(13, 3200, 11000, 13.0) * 0.22

    return low + mid + high


rain_l = rain_bed()
rain_r = rain_bed()  # 不同种子 → 立体声自然展开
rain_l = fft_band(rain_l, 80, 12000, 2.0)
rain_r = fft_band(rain_r, 80, 12000, 2.0)
rain_norm = max(np.max(np.abs(rain_l)), np.max(np.abs(rain_r))) + 1e-9
rain_l /= rain_norm
rain_r /= rain_norm

# 雨的整体动态：开场最湿，冻结瞬间被“抽走”，之后只剩悬停的余响
rain_gain = env([(0, 0.62), (3.0, 0.5), (9.0, 0.46), (12.4, 0.5), (13.0, 0.16), (13.6, 0.1), (20, 0.09)])


# ---------------------------------------------------------------- 2. 城市低频与远处车流

hum = (
    np.sin(2 * np.pi * 58 * T) * 0.5
    + np.sin(2 * np.pi * 87 * T) * 0.25
    + np.sin(2 * np.pi * 116 * T) * 0.12
)
hum *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * T)
hum = fft_band(np.pad(hum, (0, 0)), 30, 400, 1.6)
hum_gain = env([(0, 0.13), (12.5, 0.13), (13.2, 0.05), (20, 0.06)])


# ---------------------------------------------------------------- 3. 脚步（湿地）

step_len = int(0.42 * SR)
st = np.arange(step_len) / SR


def footstep(seed: int, weight: float = 1.0) -> np.ndarray:
    r = np.random.default_rng(seed)
    # 鞋底接触：短促的低频冲击
    thump = np.sin(2 * np.pi * (58 + r.uniform(-6, 6)) * st) * np.exp(-st * 26)
    # 湿地：中高频的挤压噪声
    splash = fft_band(r.normal(0, 1, step_len), 700, 5200, 1.8) * np.exp(-st * 14)
    splash /= np.max(np.abs(splash)) + 1e-9
    # 水花尾巴
    tail = fft_band(r.normal(0, 1, step_len), 1800, 9000, 2.0) * np.exp(-st * 6)
    tail /= np.max(np.abs(tail)) + 1e-9
    sig = thump * 0.85 * weight + splash * 0.5 * weight + tail * 0.18 * weight
    return sig


foot = np.zeros(N)
# 4.0s 起，每 0.62s 一步，走到 12.9s 停下（约 14 步）
step_t = 4.05
i = 0
while step_t < 12.9:
    place(foot, footstep(500 + i, 1.0 if i % 2 == 0 else 0.82), step_t)
    step_t += 0.62 + 0.01 * np.sin(i)
    i += 1
foot = fft_band(foot, 45, 12000, 1.8)
foot_gain = env([(0, 0), (4.0, 0.42), (12.4, 0.42), (13.0, 0.0), (20, 0.0)])


# ---------------------------------------------------------------- 4. 倒计时滴答

tick = np.zeros(N)
tick_times = [0.42 + 1.0 * k for k in range(13)]  # 0.42 … 12.42
for k, tt in enumerate(tick_times):
    f = 1180 + k * 46
    dur = int(0.09 * SR)
    tt_axis = np.arange(dur) / SR
    body = np.sin(2 * np.pi * f * tt_axis) * np.exp(-tt_axis * 78)
    click = np.random.default_rng(900 + k).normal(0, 1, dur) * np.exp(-tt_axis * 240)
    sig = body * 0.6 + click * 0.4
    place(tick, sig, tt, gain=0.55 + 0.02 * k)
tick_gain = env([(0, 0.0), (0.3, 0.16), (6.0, 0.26), (12.3, 0.4), (12.5, 0.05), (20, 0)])


# ---------------------------------------------------------------- 5. 上升张力（8.5 → 13.0）

riser_len = int(4.6 * SR)
rt = np.arange(riser_len) / SR
noise = np.random.default_rng(77).normal(0, 1, riser_len)
sweep_curve = np.linspace(0, 1, riser_len) ** 2.2
riser = np.zeros(riser_len)
# 用一串逐渐升高的窄带噪声近似上扫
seg = 2400
for s in range(0, riser_len, seg):
    centre = 260 + 5200 * (s / riser_len) ** 2
    chunk = fft_band(noise[s : s + seg], centre * 0.62, centre * 1.6, 3.0)
    riser[s : s + seg] = chunk[: riser.shape[0] - s]
riser *= sweep_curve ** 1.4
riser /= np.max(np.abs(riser)) + 1e-9
riser = np.concatenate([np.zeros(int((FREEZE - 4.6) * SR)), riser])
riser = np.pad(riser, (0, max(0, N - riser.shape[0])))[:N] * 0.5


# ---------------------------------------------------------------- 6. 归零冲击

def impact() -> tuple[np.ndarray, np.ndarray]:
    n = int(3.2 * SR)
    t_ = np.arange(n) / SR
    # 低频下潜
    sub = np.sin(2 * np.pi * (78 * np.exp(-t_ * 1.4) + 26) * t_) * np.exp(-t_ * 2.9)
    sub = np.concatenate([sub, np.zeros(N - n)])
    # 冲击噪声
    burst = np.random.default_rng(31).normal(0, 1, n)
    burst = fft_band(burst, 240, 9000, 1.5) * np.exp(-t_ * 7.5)
    burst /= np.max(np.abs(burst)) + 1e-9
    burst = np.concatenate([burst, np.zeros(N - n)])
    return sub * 1.0, burst * 0.5


sub_hit, noise_hit = impact()
impact_gain = env([(0, 0), (FREEZE, 1.0), (FREEZE + 0.5, 0.42), (14.6, 0.12), (17.0, 0.05), (20, 0.0)])

# 冲击前的“反向吸入”
suck_len = int(0.9 * SR)
st_ = np.arange(suck_len) / SR
suck = np.random.default_rng(53).normal(0, 1, suck_len) * (st_ / suck_len) ** 3.2
suck = fft_band(suck, 300, 8000, 2.0)
suck /= np.max(np.abs(suck)) + 1e-9
suck_full = np.concatenate([np.zeros(int((FREEZE - 0.9) * SR)), suck])
suck_full = np.pad(suck_full, (0, max(0, N - suck_full.shape[0])))[:N] * 0.3


# ---------------------------------------------------------------- 7. 冻结后的耳鸣 / 悬停余响

tinnitus = np.sin(2 * np.pi * 5920 * T) * 0.06 + np.sin(2 * np.pi * 8890 * T) * 0.03
tinnitus_gain = env([(0, 0), (FREEZE + 0.05, 0), (FREEZE + 0.35, 1.0), (17.4, 0.75), (20, 0.0)])

# 悬停的雨：极轻的高频嘶声，带缓慢的拍频（像被按了暂停键的世界）
hover = fft_band(np.random.default_rng(61).normal(0, 1, N), 2600, 12000, 2.0)
hover *= 0.5 + 0.5 * np.sin(2 * np.pi * 0.28 * T)
hover /= np.max(np.abs(hover)) + 1e-9
hover_gain = env([(0, 0), (FREEZE, 0), (FREEZE + 0.2, 1.0), (19, 0.8), (20, 0.6)])


# ---------------------------------------------------------------- 8. 呼吸

def breath(seed: int, length: float) -> np.ndarray:
    n = int(length * SR)
    t_ = np.arange(n) / SR
    r = np.random.default_rng(seed)
    noise = fft_band(r.normal(0, 1, n), 320, 2400, 1.8)
    shape = np.sin(np.pi * t_ / length) ** 1.6
    return (noise / (np.max(np.abs(noise)) + 1e-9)) * shape


breaths = np.zeros(N)
place(breaths, breath(71, 0.78), 14.15, 0.5)  # 吸气
place(breaths, breath(72, 0.95), 15.05, 0.34)  # 呼气
place(breaths, breath(73, 0.7), 16.5, 0.26)
place(breaths, breath(74, 0.9), 17.4, 0.18)
breath_gain = env([(0, 0), (14.0, 0), (14.2, 1.0), (18.4, 0.6), (20, 0.3)])


# ---------------------------------------------------------------- 9. 结尾和声（A 小调）

def pad(freqs: list[float], at: float, fade: float, gain: float, cutoff: float) -> np.ndarray:
    out = np.zeros(N)
    for i, f in enumerate(freqs):
        for detune in (-0.0016, 0.0, 0.0019):
            ph = rng.uniform(0, 2 * np.pi)
            out += np.sin(2 * np.pi * f * (1 + detune) * T + ph) / len(freqs)
    out = fft_band(out, 40, cutoff, 2.2)
    # 先归一，再乘增益包络——顺序反了会让 gain 失效
    out /= np.max(np.abs(out)) + 1e-9
    out *= env([(0, 0), (at, 0), (at + fade, gain), (DUR, gain * 0.55)])
    return out


bed_pad = pad([110.0, 164.8, 220.0, 329.6], 0.0, 3.4, 0.30, 900)
bed_pad *= env([(0, 0), (9.0, 1.0), (12.7, 0.9), (13.0, 0.0), (20, 0.0)])  # 冻结时被切断
end_pad = pad([110.0, 164.8, 261.6, 329.6, 440.0], 16.4, 2.1, 0.34, 2600)


# ---------------------------------------------------------------- 10. 旁白

def load_vo(name: str) -> np.ndarray:
    path = os.path.join("assets", "audio", "v2", name)
    if not os.path.exists(path):
        print(f"[warn] 缺少 {path}，该段旁白跳过")
        return np.zeros(int(0.1 * SR))
    return read_wav(path)


vo_a = reverb(load_vo("vo-01.wav"), decay=1.5, mix=0.22)
vo_b = reverb(load_vo("vo-02.wav"), decay=2.6, mix=0.34)
vo = np.zeros(N)
place(vo, vo_a, 3.95, 0.55)
place(vo, vo_b, 13.30, 0.78)
vo = fft_band(vo, 70, 9000, 1.6)
vo_gain = np.ones(N)


# ---------------------------------------------------------------- 混音

def to_mix(sig: np.ndarray, gain: np.ndarray | float) -> np.ndarray:
    return sig * (gain if isinstance(gain, np.ndarray) else np.full(N, gain))


left = (
    rain_l * rain_gain * 0.9
    + hum * hum_gain
    + foot * foot_gain * 1.05
    + tick * tick_gain
    + riser * 0.9
    + sub_hit * impact_gain
    + noise_hit * impact_gain
    + suck_full
    + tinnitus * tinnitus_gain
    + hover * hover_gain * 0.12
    + breaths * breath_gain
    + bed_pad
    + end_pad
    + vo * vo_gain
)
right = (
    rain_r * rain_gain * 0.9
    + hum * hum_gain
    + foot * foot_gain * 1.05
    + tick * tick_gain
    + riser * 0.9
    + sub_hit * impact_gain
    + noise_hit * impact_gain
    + suck_full
    + np.sin(2 * np.pi * 5920 * T) * 0.06 * tinnitus_gain
    + np.sin(2 * np.pi * 8890 * T) * 0.03 * tinnitus_gain
    + hover * hover_gain * 0.12
    + breaths * breath_gain
    + bed_pad
    + end_pad
    + vo * vo_gain
)

mix = np.stack([left, right], axis=1)

# 整体动态自动化：把“平静 → 累积 → 爆炸 → 真空 → 余韵”写成一条母线曲线
shape = env(
    [
        (0.0, 0.62),
        (3.0, 0.66),
        (6.0, 0.74),
        (9.0, 0.84),
        (12.4, 0.92),
        (13.0, 1.0),
        (13.15, 1.0),
        (13.9, 0.30),
        (15.8, 0.34),
        (17.6, 0.46),
        (20.0, 0.50),
    ]
)
mix = mix * shape[:, None]

# 轻微的房间感，把各层粘在一起
mix = np.stack(
    [reverb(mix[:, 0], decay=1.1, mix=0.09), reverb(mix[:, 1], decay=1.1, mix=0.09)], axis=1
)

# 母线：软饱和 + 峰值归一
peak = np.max(np.abs(mix)) + 1e-9
mix = mix / peak
mix = np.tanh(mix * 1.25) / np.tanh(1.25)
mix *= db(-1.2) / (np.max(np.abs(mix)) + 1e-9)
# 电影混音留足余量：整轨回落到约 -15 LUFS / 峰值 -5 dBFS
mix *= 0.62

out_path = os.path.join("public", "audio", "v2", "countdown-v2-master.wav")
os.makedirs(os.path.dirname(out_path), exist_ok=True)
pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
with wave.open(out_path, "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(pcm.tobytes())

print(f"写出 {out_path}  {pcm.shape[0] / SR:.3f}s  峰值 {np.max(np.abs(mix)):.4f}")
