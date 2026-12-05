# static_ratio_recheck.py — 批次 A 静止比例统一口径复核
# 用途：直接读同目录 results/*.recheck.json 的逐帧 MAFD，分别按
#   ① 帧级：MAFD <= 0.0005 的帧数（含任意短段）
#   ② 段级：只计 >= 0.8 s 的连续段（与 freezedetect d=0.8 报告口径对应）
# 统计，用于解释"帧级 85.7% / 34.27 s"与"段级 66.5% / 26.60 s"的差异来源。
# 运行：python static_ratio_recheck.py（需先有 results/ 下的 11 个 JSON）
# 注：本脚本只读，不改任何视频与 JSON。
import json, glob, os

R = r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10\test-evidence\freeze-recheck\results"
N = 5e-4
FPS = 30.0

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

def flags_of(m):
    return [(v == v and v <= N) for v in m]

ba = load("batch-a-structural.mp4.recheck.json")
m = series(ba)
fl = flags_of(m)
print(f"[batch] frames={len(m)} n={ba['noise_n']} d={ba['min_duration_d']} fps={ba['fps']}")
iv = ba.get("intervals", [])
def ivs(i):
    if isinstance(i, dict):
        return i.get("start"), i.get("end")
    return i[0], i[1]
tot = 0.0
print(f"[batch] intervals {len(iv)} 段")
for i in iv:
    a, b = ivs(i)
    tot += (40.0 if b is None else b) - a
print(f"[batch] intervals 合计 {tot:.2f}s")
cnt = sum(fl)
print(f"[batch] 帧级 <= {N}: {cnt}/{len(m)} = {cnt/len(m)*100:.1f}% -> {cnt/FPS:.2f}s")
lg = runs(fl, 24)
print(f"[batch] 帧级连续>=0.8s: {len(lg)} 段 / {sum(b-a for a,b in lg)/FPS:.2f}s")
alr = runs(fl, 1)
print(f"[batch] 帧级连续>=1帧: {len(alr)} 段 / {sum(b-a for a,b in alr)/FPS:.2f}s  (短于0.8s: {len([1 for a,b in alr if (b-a)/FPS<0.8])} 段 / {sum(b-a for a,b in alr if (b-a)/FPS<0.8)/FPS:.2f}s)")

shots = sorted(glob.glob(os.path.join(R, "shot-*.recheck.json")))
tf = tc = losum = 0
print("\n[per-shot]")
for p in shots:
    d = load(os.path.basename(p)); mm = series(d); f = flags_of(mm); c = sum(f)
    l2 = runs(f, 24); losum += sum(b-a for a,b in l2)
    print(f"  {os.path.basename(p).replace('.recheck.json',''):30s} {len(mm):4d}f  <=N {c:4d} ({c/len(mm)*100:5.1f}%)={c/FPS:5.2f}s  >=0.8s段={[(round(a/FPS,3),round(b/FPS,3)) for a,b in l2]}")
    tf += len(mm); tc += c
print(f"\n[sum shots] {tc}/{tf} = {tc/tf*100:.1f}% -> {tc/FPS:.2f}s")
print(f"[sum shots, >=0.8s only] {losum/FPS:.2f}s ({losum/1200*100:.1f}%)")

ef = ec = 0
for p in shots:
    b = os.path.basename(p)
    if b.startswith(("shot-01", "shot-02")):
        continue
    d = load(b); mm = series(d); ef += len(mm); ec += sum(flags_of(mm))
print(f"[excl S01,S02] {ec}/{ef} = {ec/ef*100:.1f}% -> {ec/FPS:.2f}s")

