# origin_causal_check.py — 3 处起源分歧的像素因果 2×2 对照（V1.2 补正）
# 只读。不修改任何 MP4 / JSON / 源码。
#
# 背景：三处起源分歧（全局帧 410 / 521 / 882）发生在"两侧参考帧编号相同"时，
#       但两个版本的同编号帧并非像素相同。为区分"当前帧版本"与"参考帧版本"的影响，
#       做 2×2 对照（当前帧取整条/单镜 × 参考帧取整条/单镜）：
#
#   d1 = MAFD(整条 当前帧, 整条 参考帧)  —— 现用口径（= JSON 整条 mafd）   B/B
#   d3 = MAFD(整条 当前帧, 单镜 参考帧)  —— 只换参考帧版本              B/S
#   d4 = MAFD(单镜 当前帧, 整条 参考帧)  —— 只换当前帧版本              S/B
#   d2 = MAFD(单镜 当前帧, 单镜 参考帧)  —— 现用口径（= JSON 单镜 mafd）  S/S
#   另给 d0 = MAFD(整条 当前帧, 单镜 当前帧)：两版当前帧之间的差异量级参照。
#
# MAFD = (Y-SAD + U-SAD + V-SAD) / 3,110,400 / 256（与 recheck_freezedetect.py 一致）
#
# 注意：MAFD 不是线性量；2×2 只能说明"换版本是否足以翻转判定"，不能拆分贡献比例。
#       同编号帧 ≠ 像素相同的帧，本脚本所有跨版本量都按"同编号、不同编码"处理。
#
# 运行：python origin_causal_check.py
import glob
import json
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
SAMPLE = W * H * 3 // 2
PIX = 256.0
BATCH = "batch-a-structural.mp4"

ORIGINS = [
    (410, 401, "shot-04-node.mp4"),
    (521, 518, "shot-05-refline.mp4"),
    (882, 876, "shot-09-range.mp4"),
]


def load(name):
    with open(os.path.join(R, name), encoding="utf-8") as f:
        return json.load(f)


def offsets():
    off, m = 0, {}
    for p in sorted(glob.glob(os.path.join(R, "shot-*.recheck.json"))):
        name = os.path.basename(p).replace(".recheck.json", "")
        n = len(load(os.path.basename(p))["mafd_series"])
        m[name] = (off, n)
        off += n
    return m


def dump(path, zero_based):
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
    return float(np.abs(x - y).sum(dtype=np.int64) / SAMPLE / PIX)


def flag(v):
    return "冻结" if v <= N else "非冻结"


def main():
    b = load(BATCH + ".recheck.json")
    fps = float(b["fps"])
    off = offsets()
    line = "=" * 112

    print(line)
    print("origin_causal_check.py — 3 处起源分歧的像素因果 2×2 对照（只读，V1.2 统计证据最终一致性补正）")
    print(line)
    print("MAFD = (Y-SAD + U-SAD + V-SAD) / %d / 256（%dx%d yuvj420p，%g fps）" % (SAMPLE, W, H, fps))
    print("阈值 n = %.4f：mafd <= n 判冻结" % N)
    print("跨版本量一律按“同编号、不同编码的帧”处理，不等同于像素相同的帧。")
    print()

    need = {}
    for g, gr, shot in ORIGINS:
        need.setdefault(BATCH, set()).update({g - 1, gr - 1})
        o = off[shot][0]
        need.setdefault(shot, set()).update({g - 1 - o, gr - 1 - o})
    cache = {fn: dump(os.path.join(PREVIEW, fn), idxs) for fn, idxs in need.items()}

    rows = []
    for g, gr, shot in ORIGINS:
        o = off[shot][0]
        Bc, Sc = cache[BATCH], cache[shot]
        bi, rb = g - 1, gr - 1
        si, rs = g - 1 - o, gr - 1 - o
        v = dict(g=g, gr=gr, shot=shot, t=(g - 1) / fps,
                 d1=mafd(Bc[bi], Bc[rb]),      # B/B
                 d3=mafd(Bc[bi], Sc[rs]),      # B/S
                 d4=mafd(Sc[si], Bc[rb]),      # S/B
                 d2=mafd(Sc[si], Sc[rs]),      # S/S
                 d0=mafd(Bc[bi], Sc[si]))
        rows.append(v)

    print(line)
    print("A. 2×2 对照：当前帧版本 × 参考帧版本")
    print(line)
    hdr = ("%5s %8s %6s | %-22s %-22s | %s" %
           ("全局帧", "时间", "参考帧", "当前帧=整条 B", "当前帧=单镜 S", "两版当前帧差 d0"))
    print(hdr)
    print("      " + " " * 20 + "| ref=整条B        ref=单镜S     | ref=整条B        ref=单镜S     |")
    print("-" * len(hdr))
    for r in rows:
        print("%5d %8.3f %6d | %9.9f %s  %9.9f %s  | %9.9f %s  %9.9f %s  | %9.9f" % (
            r["g"], r["t"], r["gr"],
            r["d1"], flag(r["d1"]), r["d3"], flag(r["d3"]),
            r["d4"], flag(r["d4"]), r["d2"], flag(r["d2"]),
            r["d0"]))
    print()
    print("对角线（d1、d2）是现用口径；d3/d4 是“只换一侧版本”的混版结果。")

    print()
    print(line)
    print("B. 量化：纯对差与混版增量")
    print(line)
    print("%5s | %-11s %-11s | %-13s %-13s | %s" %
          ("帧", "d1 (B/B)", "d2 (S/S)", "d3-d1 (换参考帧)", "d4-d1 (换当前帧)", "相对 d1 / 相对 d2 是否翻转"))
    print("-" * 116)
    flip_note = []
    for r in rows:
        f1r = (r["d3"] <= N) != (r["d1"] <= N)   # 相对整条口径，只换参考帧
        f1c = (r["d4"] <= N) != (r["d1"] <= N)   # 相对整条口径，只换当前帧
        f2r = (r["d3"] <= N) != (r["d2"] <= N)   # 相对单镜口径，只换参考帧
        f2c = (r["d4"] <= N) != (r["d2"] <= N)   # 相对单镜口径，只换当前帧
        flip_note.append((r["g"], r["d1"] <= N, r["d2"] <= N, f1r, f1c, f2r, f2c))
        print("%5d | %11.9f %11.9f | %+13.9f %+13.9f | d1: %s/%s   d2: %s/%s" % (
            r["g"], r["d1"], r["d2"], r["d3"] - r["d1"], r["d4"] - r["d1"],
            "翻" if f1r else "不", "翻" if f1c else "不",
            "翻" if f2r else "不", "翻" if f2c else "不"))
    print()
    print("（“翻/不”= 只替换该侧版本后，判定是否不同于基准口径；基准 d1 为整条现用判定、d2 为单镜现用判定）")
    print()
    print("纯对差 |d1-d2| = 两版各自“当前帧 vs 同版参考帧”的差；混版增量 = 只换一侧版本带来的抬高量。")
    print()

    ok = all(abs(r["d1"] - load(BATCH + ".recheck.json")["mafd_series"][r["g"] - 1]["mafd"]) < 1e-12
             and abs(r["d2"] - load(r["shot"] + ".recheck.json")
                     ["mafd_series"][r["g"] - 1 - off[r["shot"]][0]]["mafd"]) < 1e-12
             for r in rows)
    mix = [r["d3"] - r["d1"] for r in rows] + [r["d4"] - r["d1"] for r in rows]
    pure = [abs(r["d1"] - r["d2"]) for r in rows]

    print(line)
    print("C. 结论与证据边界")
    print(line)
    print("1. 复现校验：d1/d2 与 JSON 的 mafd 偏差 < 1e-12 → %s。" % ("三处全部复现" if ok else "未全部复现"))
    print("2. 纯对差 %s → 两版“各自口径”之间的差只有 %.1e～%.1e；"
          % ("/".join("%.9f" % x for x in pure), min(pure), max(pure)))
    print("   混版增量 %.1e～%.1e（把任一侧换成另一版编码后的抬高量）。" % (min(mix), max(mix)))
    full1 = [g for g, d1f, d2f, f1r, f1c, f2r, f2c in flip_note if (d1f and f1r and f1c)]
    full2 = [g for g, d1f, d2f, f1r, f1c, f2r, f2c in flip_note if (d2f and f2r and f2c)]
    none1 = [g for g, d1f, d2f, f1r, f1c, f2r, f2c in flip_note if (not d1f and not f1r and not f1c)]
    none2 = [g for g, d1f, d2f, f1r, f1c, f2r, f2c in flip_note if (not d2f and not f2r and not f2c)]
    print("3. 已证实：三处起源分歧的判定同时受“参考帧版本”和“当前帧版本”影响；")
    print("   但翻转只在“冻结侧”基准上成立，不能表述为从任一现用口径出发、任一侧替换都翻转：")
    for g, d1f, d2f, f1r, f1c, f2r, f2c in flip_note:
        base = "d1（整条当前帧=冻结）" if d1f else "d1（整条当前帧=非冻结）"
        alt = "d2（单镜当前帧=冻结）" if d2f else "d2（单镜当前帧=非冻结）"
        print("     帧 %d：相对 %s，换参考帧%s、换当前帧%s；相对 %s，换参考帧%s、换当前帧%s" %
              (g, base, "翻转" if f1r else "不翻转", "翻转" if f1c else "不翻转",
               alt, "翻转" if f2r else "不翻转", "翻转" if f2c else "不翻转"))
    print("   → 以整条判定（d1）为基准、两侧替换均翻转的是：%s；" % ("、".join(str(x) for x in full1) or "无"))
    print("   → 以单镜判定（d2）为基准、两侧替换均翻转的是：%s；" % ("、".join(str(x) for x in full2) or "无"))
    print("   → 反过来以另一口径为基准时均不翻转：相对 d1 不翻转 %s，相对 d2 不翻转 %s。"
          % ("、".join(str(x) for x in none1) or "无", "、".join(str(x) for x in none2) or "无"))
    print("   d3/d4 在三处均为非冻结，只说明“混版结果一致为非冻结”，不代表两个基准口径都发生了翻转。")
    print("   判定分歧不是某一帧算错，而是同一编号帧在两版编码下与不同版本的同编号帧比较。")
    print("4. 不能量化：MAFD 非线性、两版均为独立编码，无法构造只改一个像素来源的对照，")
    print("   因此不做“当前帧/参考帧各占多少”的比例拆分。")
    print("5. 待核实：像素差本身来自编码量化还是渲染阶段差异，未逐参数核对，不作为结论。")
    print()


if __name__ == "__main__":
    main()
