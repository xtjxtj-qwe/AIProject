# static_ratio_recheck_intervals.py — batch-a 静止段原表复核（14 段 / 合计秒数）
# 用途：把 results/batch-a-structural.mp4.recheck.json 的 intervals 原样列出，
#   逐段给时长并求和，用于核对《批次A_整体时间轴与镜头接触表_V1.2.md》§4 的表格。
#   只读：不改视频、不改 JSON。
# 运行：python static_ratio_recheck_intervals.py
import json, os

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "results")
FN = "batch-a-structural.mp4.recheck.json"

with open(os.path.join(R, FN), encoding="utf-8") as f:
    d = json.load(f)

total_frames = d["frames"]
fps = float(d["fps"])
duration = total_frames / fps

print(f"[meta] file={d['file']}")
print(f"[meta] frames={total_frames} fps={fps} duration={duration:.3f}s")
print(f"[meta] noise_n={d['noise_n']} d={d['min_duration_d']} pix_fmt={d['decoded_pix_fmt']}")

iv = d.get("intervals", [])
print(f"[intervals] {len(iv)} 段")

tot = 0.0
for i, x in enumerate(iv, 1):
    a, b = (x["start"], x["end"]) if isinstance(x, dict) else (x[0], x[1])
    b = duration if b is None else float(b)
    a = float(a)
    tot += b - a
    print(f"  {i:2d}  {a:7.3f} - {b:7.3f}  {b - a:5.2f}s")

print(f"[intervals] 合计 {tot:.3f}s = {tot / duration * 100:.1f}% of {duration:.3f}s")
print("[intervals] 注：每段 duration 从「最后一个非冻结帧」的 pts 起算，故每段比该段冻结帧数多 1 帧；")
print("            14 段共多 14 帧，与逐帧连段的 26.60s 差 0.467s，见 boundary_check.py")
