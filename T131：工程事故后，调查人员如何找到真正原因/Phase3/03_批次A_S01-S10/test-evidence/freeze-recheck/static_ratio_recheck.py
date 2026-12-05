# static_ratio_recheck.py — 批次 A 静止比例统一口径复核（可移植版 V1.2 补正）
# 用途：直接读同目录 results/*.recheck.json 的逐帧 MAFD，分别按
#   ① 帧级：MAFD <= noise 的帧数（含任意短段）
#   ② 段级：只计 >= d 秒的连续段（与 freezedetect d=0.8 报告口径对应）
# 统计，用于解释"帧级 85.7% / 34.27 s"与"段级 66.5% / 26.60 s"的差异来源。
#
# V1.2 补正（2026-12-05）：
#   删除写死的 G:\ 本机绝对路径，改为按脚本所在目录定位 results/；
#   阈值、状态机、统计定义与输出行格式均未改动，仅在开头打印实际使用的结果目录。
# 运行：python static_ratio_recheck.py   （在任意目录执行均可，数据取自脚本同级 results/）
# 注：本脚本只读，不改任何视频与 JSON。
import json, glob, os

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(HERE, "results")

# 阈值与最短段自动取自 batch-a 的 JSON（缺省与检测参数一致）
DEFAULT_N = 5e-4
DEFAULT_D = 0.8


def load(name):
    with open(os.path.join(R, name), encoding="utf-8") as f:
        return json.load(f)


def series(d):
    out = []
    for x in d["mafd_series"]:
        v = x.get("mafd") if isinstance(x, dict) else x
        out.append(float("nan") if v is None else float(v))
    return out


def runs(flags, min_len=1):
    out, s = [], None
    for i, f in enumerate(flags):
        if f and s is None:
            s = i
        elif not f and s is not None:
            out.append((s, i)); s = None
    if s is not None:
        out.append((s, len(flags)))
    return [(a, b) for a, b in out if b - a >= min_len]


def flags_of(m, n):
    return [(v == v and v <= n) for v in m]


ba = load("batch-a-structural.mp4.recheck.json")
N = float(ba.get("noise_n", DEFAULT_N))
FPS = float(ba["fps"])
MIN_LEN = max(1, round(float(ba.get("min_duration_d", DEFAULT_D)) * FPS))  # 0.8 s -> 24 帧

m = series(ba)
fl = flags_of(m, N)
print(f"[env] results dir = {R}")
print(f"[batch] frames={len(m)} n={N} d={ba['min_duration_d']} fps={FPS} min_len={MIN_LEN}f")
iv = ba.get("intervals", [])
def ivs(i):
    if isinstance(i, dict):
        return i.get("start"), i.get("end")
    return i[0], i[1]
tot = 0.0
print(f"[batch] intervals {len(iv)} 段")
for i in iv:
    a, b = ivs(i)
    tot += (len(m) / FPS if b is None else b) - a
print(f"[batch] intervals 合计 {tot:.2f}s")
cnt = sum(fl)
print(f"[batch] 帧级 <= {N}: {cnt}/{len(m)} = {cnt/len(m)*100:.1f}% -> {cnt/FPS:.2f}s")
lg = runs(fl, MIN_LEN)
print(f"[batch] 帧级连续>=0.8s: {len(lg)} 段 / {sum(b-a for a,b in lg)/FPS:.2f}s")
alr = runs(fl, 1)
print(f"[batch] 帧级连续>=1帧: {len(alr)} 段 / {sum(b-a for a,b in alr)/FPS:.2f}s  (短于0.8s: {len([1 for a,b in alr if (b-a)/FPS<0.8])} 段 / {sum(b-a for a,b in alr if (b-a)/FPS<0.8)/FPS:.2f}s)")

shots = sorted(glob.glob(os.path.join(R, "shot-*.recheck.json")))
tf = tc = losum = 0
print("\n[per-shot]")
for p in shots:
    d = load(os.path.basename(p)); mm = series(d); c = sum(flags_of(mm, N))
    f = flags_of(mm, N)
    l2 = runs(f, MIN_LEN); losum += sum(b-a for a,b in l2)
    print(f"  {os.path.basename(p).replace('.recheck.json',''):30s} {len(mm):4d}f  <=N {c:4d} ({c/len(mm)*100:5.1f}%)={c/FPS:5.2f}s  >=0.8s段={[(round(a/FPS,3),round(b/FPS,3)) for a,b in l2]}")
    tf += len(mm); tc += c
print(f"\n[sum shots] {tc}/{tf} = {tc/tf*100:.1f}% -> {tc/FPS:.2f}s")
print(f"[sum shots, >=0.8s only] {losum/FPS:.2f}s ({losum/1200*100:.1f}%)")

ef = ec = 0
for p in shots:
    b = os.path.basename(p)
    if b.startswith(("shot-01", "shot-02")):
        continue
    d = load(b); mm = series(d); ef += len(mm); ec += sum(flags_of(mm, N))
print(f"[excl S01,S02] {ec}/{ef} = {ec/ef*100:.1f}% -> {ec/FPS:.2f}s")
