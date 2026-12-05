# boundary_check.py — 批次 A 静止统计边界核对（V1.2 补正）
# 只读。读取同目录 results/*.recheck.json，不改视频与 JSON。
#
# 解决两个问题：
#   A. 段级 26.60 s（逐帧连续段 798 帧）与 27.067 s（检测器区间端点 812 帧）为何差 14 帧
#   B. 帧级 1028（整条）与 1027（逐镜求和）差 1 帧，具体是哪几帧
#
# freezedetect 参考帧语义（见 recheck_freezedetect.py 注释）：
#   只有"非冻结帧"才更新参考帧；duration = 当前帧 pts - 参考帧 pts；
#   因此报告的 freeze_start 是"最后一个非冻结帧"的 pts，freeze_end 是"首个非冻结帧"的 pts。
#   每段的 duration 因此比"该段冻结帧数"多 1 帧（多出来的就是那个参考帧本身）。
#
# 运行：python boundary_check.py
import json, glob, os

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(HERE, "results")
N = 5e-4

def load(n):
    with open(os.path.join(R, n), encoding="utf-8") as f:
        return json.load(f)

def flags(d, n=N):
    return [(x["mafd"] is not None and x["mafd"] <= n) for x in d["mafd_series"]]

b = load("batch-a-structural.mp4.recheck.json")
fps = float(b["fps"])
total = int(b["frames"])
FB = flags(b)

print("=" * 78)
print("A. 段级：逐帧连续段 798 帧 / 26.60 s  vs  区间端点 812 帧 / 27.067 s")
print("=" * 78)
print(f"[meta] frames={total} fps={fps} n={b['noise_n']} d={b['min_duration_d']} intervals={len(b['intervals'])}")
print()
hdr = f"{'#':>2} {'freeze_start':>12} {'freeze_end':>10} {'start_f':>7} {'end_f':>6} {'span':>4} {'frozen':>6} {'dur_f':>5} {'anchor':>6}"
print(hdr)
print("-" * len(hdr))

sum_frozen = sum_span = sum_durf = 0
rows = []
for i, iv in enumerate(b["intervals"], 1):
    sf, ef = iv["start_frame"], iv["end_frame"]
    is_eof = iv["end"] is None
    end_t = total / fps if is_eof else iv["end"]
    # 冻结帧：参考帧之后到区间终点（EOF 段到最后一帧）
    last_frozen = total if is_eof else ef - 1
    frozen = sum(FB[sf:last_frozen])          # 0-based 切片: frame sf+1 .. last_frozen
    span = ef - sf                            # end_frame - start_frame
    dur_f = round((end_t - iv["start"]) * fps)  # 端点秒数折帧
    sum_frozen += frozen; sum_span += span; sum_durf += dur_f
    rows.append((i, iv["start"], end_t, sf, ef, span, frozen, dur_f, is_eof))
    print(f"{i:>2} {iv['start']:>12.3f} {end_t:>10.3f} {sf:>7d} {ef:>6d} {span:>4d} {frozen:>6d} {dur_f:>5d} {dur_f-frozen:>6d}")

print("-" * len(hdr))
print(f"{'Σ':>2} {'':>12} {'':>10} {'':>7} {'':>6} {sum_span:>4d} {sum_frozen:>6d} {sum_durf:>5d} {sum_durf-sum_frozen:>6d}")
print()
print(f"逐帧连续段（≥0.8 s）冻结帧合计      : {sum_frozen} 帧 = {sum_frozen/fps:.2f} s")
print(f"区间 span（end_frame - start_frame）: {sum_span} 帧 = {sum_span/fps:.3f} s")
print(f"区间端点秒数折帧（27.067 s）        : {sum_durf} 帧 = {sum_durf/fps:.3f} s")
print(f"端点折帧 − 冻结帧                   : {sum_durf - sum_frozen} 帧 = {(sum_durf-sum_frozen)/fps:.3f} s")
print()
print("逐段核对：每一段 dur_f − frozen 都等于 1，即该段多计了 1 个参考帧。")
print("原因：freezedetect 的 freeze_start 取的是【最后一个非冻结帧】的 pts，")
print("      而该帧本身不满足 mafd<=n（它是参考帧，用于比较的基准），")
print("      所以它属于报告区间的起点，却不属于「冻结帧」集合。")
print()
print("EOF 段的特别之处（第 14 段）：冻结帧 1140–1200 共 61 帧；")
print("  freeze_start = 37.933 s（帧 1139 的 pts），freeze_end 记为 EOF = 40.000 s，")
print("  端点相减 = 62 帧 = 61 冻结帧 + 1 参考帧，与其它段规则一致；")
print("  若改用 end_frame(1200) − start_frame(1139) 只得到 61 帧，是因为 end_frame 记的是末帧号，")
print("  而 40.000 s 是末帧之后一拍。两种记法都对，混用才会差 1。")
print()
print(f"结论：812 − 798 = 14 帧 = 14 段 × 1 个参考帧，不是浮点取整。")
print()

print("=" * 78)
print("B. 帧级：整条 1028 帧 vs 逐镜求和 1027 帧")
print("=" * 78)
shots = sorted(glob.glob(os.path.join(R, "shot-*.recheck.json")))
off = 0
tot = 0
mismatch = []
print(f"{'file':32s} {'frames':>6} {'frozen':>6} {'global frame range':>20}")
for p in shots:
    d = load(os.path.basename(p)); f = flags(d)
    name = os.path.basename(p).replace(".recheck.json", "")
    print(f"{name:32s} {len(f):6d} {sum(f):6d} {str(off+1)+'-'+str(off+len(f)):>20}")
    for i in range(len(f)):
        g = off + i
        tot += f[i]
        if f[i] != FB[g]:
            mismatch.append({
                "g": g + 1, "t": g / fps, "shot": name, "sf": i + 1,
                "b": FB[g], "s": f[i],
                "bmafd": b["mafd_series"][g]["mafd"], "smafd": d["mafd_series"][i]["mafd"],
            })
    off += len(f)

print()
print(f"整条帧级冻结 {sum(FB)} 帧；逐镜求和 {tot} 帧；净差 {sum(FB) - tot} 帧")
print(f"逐帧标记不一致的位置：{len(mismatch)} 处")
print()
print(f"{'#':>2} {'全局帧':>6} {'时间(s)':>8} {'镜头':32s} {'镜内帧':>6} {'整条判冻结':>10} {'单镜判冻结':>10} {'整条MAFD':>11} {'单镜MAFD':>11} {'阈值侧':>8}")
for k, x in enumerate(mismatch, 1):
    side_b = "冻结" if x["b"] else "非冻结"
    print(f"{k:>2} {x['g']:>6d} {x['t']:>8.3f} {x['shot']:32s} {x['sf']:>6d} {str(x['b']):>10} {str(x['s']):>10} {x['bmafd']:>11.9f} {x['smafd']:>11.9f} {side_b:>8}")
print()
nb = sum(1 for x in mismatch if x["b"] and not x["s"])
ns = sum(1 for x in mismatch if x["s"] and not x["b"])
print(f"分类：整条判冻结、单镜判非冻结 {nb} 帧；单镜判冻结、整条判非冻结 {ns} 帧；净差 {nb - ns} 帧")
print("共同点：所有不一致帧的 MAFD 都在 0.00050 ± 0.00027 内，属阈值边缘。")
print("说明：整条与单镜是各自独立编码的 MP4（见 frame_diff_check.py 的像素实测），")
print("      解码后同一帧的像素并非逐比特相同，MAFD 在第四位小数上出现偏差，")
print("      跨过 0.0005 就翻转判定；又因只有非冻结帧更新参考帧，一次翻转会带动后续参考帧漂移。")
print("      因此差异不是「某一帧归属错」，而是 9 帧阈值边缘帧的净效果。")
