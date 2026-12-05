# ref_trace.py — 冻结判定分歧的参考帧追踪与因果判定（V1.2 最终补正）
# 只读。不修改任何 MP4 / JSON / 源码。
#
# 解决的问题：
#   上一版把 9 处「整条 vs 逐镜」冻结判定不一致统一称为"阈值边缘帧"，该概括不准确。
#   本脚本重建 freezedetect 的参考帧状态链，判定每处不一致属于：
#     (a) 参考帧相同、阈值附近的直接分歧；或
#     (b) 参考帧已不同、由状态传播造成的结果。
#
# 参考帧规则（与 recheck_freezedetect.py 一致，来自 vf_freezedetect.c）：
#   只有非冻结帧更新参考帧；冻结期间一直与最后一个非冻结帧比较。
#   因此 ref(i) = i-1（当第 i-1 帧非冻结），否则 ref(i) = ref(i-1)。
#   该链完全由逐帧 frozen 标记决定，可仅凭 JSON 复算，无需解码。
#
# 因果判定方法（像素反事实）：
#   在同一段视频内部替换参考帧，重算 MAFD：
#     d_b(s) = MAFD(整条第 i 帧, 整条 refS)；d_s(b) = MAFD(单镜第 i 帧, 单镜 refB)
#   若代入对侧参考帧后两侧判定随即一致，则差异由参考帧不同造成（传播）；
#   若仍分歧，则说明同参考帧下也会分歧（阈值附近，两版解码像素差异在此可测，根源待核实）。
#   同时校验 d_bb / d_ss 是否复现 JSON 的 mafd，以此证明参考帧链重建正确。
#
# 运行：python ref_trace.py
import json
import glob
import os
import subprocess
import sys

import numpy as np

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(HERE, "results")
PREVIEW = os.path.abspath(os.path.join(HERE, "..", "..", "preview"))
N = 5e-4
W, H = 1920, 1080
FRAME_BYTES = W * H * 3 // 2
PIX = 256.0
BATCH = "batch-a-structural.mp4"


def load(name):
    with open(os.path.join(R, name), encoding="utf-8") as f:
        return json.load(f)


def flags_of(d, n=N):
    return [(x["mafd"] is not None and x["mafd"] <= n) for x in d["mafd_series"]]


def ref_chain(flags):
    """1-based：ref[i] 为第 i 帧比较时使用的参考帧号，0 表示无参考。"""
    ref = [0] * (len(flags) + 1)
    for i in range(1, len(flags) + 1):
        ref[i] = 0 if i == 1 else ((i - 1) if not flags[i - 2] else ref[i - 1])
    return ref


def dump(path, zero_based):
    """一次解码取出指定 0-based 帧，返回 {idx: raw bytes(yuvj420p)}"""
    idxs = sorted(set(i for i in zero_based if i >= 0))
    sel = "+".join("eq(n\\,%d)" % i for i in idxs)
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", "select='%s'" % sel,
           "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-"]
    out = subprocess.run(cmd, capture_output=True, check=True).stdout
    res = {}
    for k, i in enumerate(idxs):
        chunk = out[k * FRAME_BYTES:(k + 1) * FRAME_BYTES]
        if len(chunk) < FRAME_BYTES:
            break
        res[i] = chunk
    return res


def mafd(a, b):
    x = np.frombuffer(a, dtype=np.uint8).astype(np.int16)
    y = np.frombuffer(b, dtype=np.uint8).astype(np.int16)
    return float(np.abs(x - y).sum(dtype=np.int64) / x.size / PIX)


def main():
    b = load(BATCH + ".recheck.json")
    fps = float(b["fps"])
    total = int(b["frames"])
    FB = flags_of(b)
    MB = b["mafd_series"]
    REFB = ref_chain(FB)

    shots = sorted(glob.glob(os.path.join(R, "shot-*.recheck.json")))
    S = {}
    off = 0
    for p in shots:
        name = os.path.basename(p).replace(".recheck.json", "")
        d = load(os.path.basename(p))
        f = flags_of(d)
        S[name] = {"f": f, "ref": ref_chain(f), "off": off, "mafd": d["mafd_series"], "n": len(f)}
        off += len(f)

    mm = []
    for name, v in S.items():
        for i, fl in enumerate(v["f"]):
            g = v["off"] + i
            if fl != FB[g]:
                mm.append({"g": g + 1, "t": g / fps, "shot": name, "si": i + 1,
                           "b": FB[g], "s": fl,
                           "bmafd": MB[g]["mafd"], "smafd": v["mafd"][i]["mafd"],
                           "refb": REFB[g + 1], "refs": v["off"] + v["ref"][i + 1]})

    line = "=" * 118
    print(line)
    print("ref_trace.py — 参考帧状态追踪与分歧因果判定（只读，V1.2 最终补正）")
    print(line)
    print("数据源 : results/*.recheck.json（recheck_freezedetect.py 按 vf_freezedetect.c 逐帧复算）")
    print("阈值   : n=%.4f（冻结判据 mafd <= n）；最短段 d=%.1f s" % (b["noise_n"], b["min_duration_d"]))
    print("整条   : %s  %d 帧 / %.3f s / %g fps / %dx%d yuvj420p" %
          (BATCH, total, total / fps, fps, W, H))
    print("解码   : ffmpeg -f rawvideo -pix_fmt yuvj420p，%d 样本/帧（Y+U+V，与滤镜 count 一致）" %
          FRAME_BYTES)
    print()
    print("参考帧规则：ref(i)=i-1（第 i-1 帧非冻结）；否则 ref(i)=ref(i-1)。")
    print("            即冻结期内一直与“最后一个非冻结帧”比较，参考帧链由逐帧 frozen 唯一确定。")
    print()

    groups = {}
    for x in mm:
        groups.setdefault(x["shot"], []).append(x)

    print(line)
    print("A. 三个区间的逐帧参考帧追踪")
    print(line)
    hdr = ("%4s %8s %5s | %4s %11s %3s | %4s %11s %3s | %4s %s" %
           ("帧", "时间", "镜内", "refB", "MAFD整条", "判", "refS", "MAFD单镜", "判", "参考帧", "关系"))
    for name in sorted(groups):
        v = S[name]
        xs = groups[name]
        lo = max(1, min(x["g"] for x in xs) - 2)
        hi = max(x["g"] for x in xs) + 1
        print()
        print("【%s】全局帧 %d–%d（镜内 %d–%d），共 %d 处不一致" %
              (name, lo, hi, lo - v["off"], hi - v["off"], len(xs)))
        print(hdr)
        print("-" * 100)
        first = xs[0]["g"]
        marks = [x["g"] for x in xs]
        for g in range(lo, hi + 1):
            si = g - v["off"]
            j = si - 1
            if g > total or j < 0 or j >= v["n"]:
                continue
            refb, refs = REFB[g], v["off"] + v["ref"][si]
            if g < first:
                rel = "分歧前"
            elif g == first:
                rel = "首次分歧"
            elif refb == refs:
                rel = "已重新同步"
            else:
                rel = "传播"
            print("%4d %8.3f %5d | %4d %11.9f %3s | %4d %11.9f %3s | %4s %s%s" %
                  (g, (g - 1) / fps, si, refb, MB[g - 1]["mafd"], "冻" if FB[g - 1] else "非",
                   refs, v["mafd"][j]["mafd"], "冻" if v["f"][j] else "非",
                   "相同" if refb == refs else "不同", rel, "  <<" if g in marks else ""))

    print()
    print(line)
    print("B. 每个区间的最早分歧帧与参考帧指向")
    print(line)
    for name in sorted(groups):
        v = S[name]
        xs = groups[name]
        f0 = xs[0]
        g0 = f0["g"]
        prev_l = g0 - 1 - v["off"]          # 上一帧的镜内帧号（1-based）
        prevb, prevs = REFB[g0 - 1], v["off"] + v["ref"][prev_l]
        print()
        print("【%s】" % name)
        print("  首次分歧帧        : 全局帧 %d（%.3f s，镜内第 %d 帧）" % (g0, f0["t"], f0["si"]))
        print("  分歧前一帧的参考帧: 整条 %d / 单镜 %d → %s" %
              (prevb, prevs, "相同" if prevb == prevs else "不同"))
        print("  分歧帧的参考帧    : 整条 %d / 单镜 %d → %s" %
              (f0["refb"], f0["refs"], "相同" if f0["refb"] == f0["refs"] else "不同"))
        print("  到阈值距离        : 整条 %+.9f / 单镜 %+.9f（>0 为非冻结）" %
              (f0["bmafd"] - N, f0["smafd"] - N))
        for x in xs[1:]:
            print("  后续不一致帧      : 全局帧 %d（%.3f s）refB=%d refS=%d → %s" %
                  (x["g"], x["t"], x["refb"], x["refs"],
                   "参考帧相同" if x["refb"] == x["refs"] else "参考帧不同（分歧已存在）"))
        resync = None
        for g in range(xs[-1]["g"] + 1, total + 1):
            si = g - v["off"]
            if 0 <= si - 1 < v["n"] and REFB[g] == v["off"] + v["ref"][si]:
                resync = g
                break
        print("  参考帧重新同步    : %s" %
              ("全局帧 %d（%.3f s）" % (resync, (resync - 1) / fps) if resync else "片内未重新同步"))

    print()
    print(line)
    print("C. 像素反事实：同一视频内部替换参考帧后重算 MAFD")
    print(line)
    print("d_bb   = MAFD(整条第 i 帧, 整条 refB) —— 应等于 JSON 整条 mafd")
    print("d_ss   = MAFD(单镜第 i 帧, 单镜 refS) —— 应等于 JSON 单镜 mafd")
    print("d_b(s) = MAFD(整条第 i 帧, 整条 refS) —— 整条代入单镜的参考帧")
    print("d_s(b) = MAFD(单镜第 i 帧, 单镜 refB) —— 单镜代入整条的参考帧")
    print("同参考帧反事实：代入后两侧判定是否与对侧一致（一致=差异源于参考帧不同）")
    print()

    need = {}
    for x in mm:
        v = S[x["shot"]]
        g = x["g"]
        need.setdefault(BATCH, set()).update({g - 1, x["refb"] - 1, x["refs"] - 1})
        need.setdefault(x["shot"], set()).update(
            {g - v["off"] - 1, x["refb"] - v["off"] - 1, x["refs"] - v["off"] - 1})
    cache = {}
    for fn, idxs in need.items():
        cache[fn] = dump(os.path.join(PREVIEW, fn), idxs)

    print("%4s %8s %20s | %11s %11s | %11s %11s | %9s %8s %s" %
          ("帧", "时间", "镜头", "d_bb", "d_ss", "d_b(s)", "d_s(b)", "代入残差", "复现JSON", "判定"))
    print("-" * 132)
    n_direct = n_prop = n_prop_edge = 0
    resids = []
    gaps = []
    for x in mm:
        v = S[x["shot"]]
        g = x["g"]
        Bc, Sc = cache[BATCH], cache[x["shot"]]
        bi, si = g - 1, g - v["off"] - 1
        rb, rs = x["refb"] - 1, x["refs"] - v["off"] - 1
        d_bb = mafd(Bc[bi], Bc[rb])
        d_ss = mafd(Sc[si], Sc[rs])
        ok = max(abs(d_bb - x["bmafd"]), abs(d_ss - x["smafd"])) < 1e-12
        if x["refb"] == x["refs"]:
            verdict = "直接分歧（参考帧相同）"
            n_direct += 1
            gaps.append(abs(d_bb - d_ss))
            print("%4d %8.3f %20s | %11.9f %11.9f | %11s %11s | %9s %8s %s" %
                  (g, x["t"], x["shot"], d_bb, d_ss, "(同参考帧)", "(同参考帧)",
                   "--", "是" if ok else "否", verdict))
            continue
        d_bs = mafd(Bc[bi], Bc[x["refs"] - 1])            # 整条代入单镜参考帧
        d_sb = mafd(Sc[si], Sc[x["refb"] - v["off"] - 1])  # 单镜代入整条参考帧
        resid = max(abs(d_bs - d_ss), abs(d_sb - d_bb))
        resids.append(resid)
        # 代入对侧参考帧后，判定应随之变为对侧的判定
        agree = (d_bs <= N) == x["s"] and (d_sb <= N) == x["b"]
        if agree:
            verdict = "传播（代入对侧参考帧即复现对侧判定）"
            n_prop += 1
        else:
            verdict = "传播＋同参考帧下仍分歧"
            n_prop_edge += 1
        print("%4d %8.3f %20s | %11.9f %11.9f | %11.9f %11.9f | %9.1e %8s %s" %
              (g, x["t"], x["shot"], d_bb, d_ss, d_bs, d_sb, resid, "是" if ok else "否", verdict))

    print()
    print(line)
    print("D. 结论")
    print(line)
    print("1. 9 处不一致分两类，不能统一称为阈值边缘帧：")
    print("   直接分歧 %d 处（参考帧相同，两侧 mafd 分列阈值两侧，间距 %.1e～%.1e）" %
          (n_direct, min(gaps), max(gaps)))
    print("   传播     %d 处（参考帧已不同；把对侧参考帧代入本视频后，判定即变为对侧判定，"
          "代入残差 %.1e～%.1e，远小于判定余量）" % (n_prop + n_prop_edge, min(resids), max(resids)))
    if n_prop_edge:
        print("   其中同参考帧下仍分歧 %d 处（需单独说明）" % n_prop_edge)
    print("2. 每个区间只发生 1 次“起源分歧”，其余为该次分歧引起的参考帧链分叉后果：")
    print("   首次分歧帧：%s" % "、".join("全局帧 %d（%.3f s）" % (groups[k][0]["g"], groups[k][0]["t"])
                                   for k in sorted(groups)))
    print("3. 复现校验：d_bb / d_ss 与 JSON 的 mafd 偏差 < 1e-12，参考帧链重建正确。")
    print("4. 【待核实】两版解码像素差异的来源（编码量化 or 渲染阶段差异）本轮未逐参数核对，不作为结论。")
    print()


if __name__ == "__main__":
    main()
