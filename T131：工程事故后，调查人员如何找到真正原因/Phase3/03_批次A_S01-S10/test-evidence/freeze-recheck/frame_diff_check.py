# frame_diff_check.py — 整条 / 单镜"同一帧"解码像素差异实测（V1.2 补正）
# 只读。目的：解释为什么整条与逐镜的逐帧 MAFD 判定会出现阈值边缘翻转。
#   做法：对 boundary_check.py 找出的每一处判定不一致的帧，
#         分别从 batch-a-structural.mp4 与对应 shot-*.mp4 解码同一时刻画面，
#         按 yuvj420p 平面逐像素求差（Y / UV 分开），并打印两文件的编码参数。
# 运行：python frame_diff_check.py
import json, glob, os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(HERE, "results")
PREVIEW = os.path.abspath(os.path.join(HERE, "..", "..", "preview"))
N = 5e-4
W, H = 1920, 1080
SIZE = W * H * 3 // 2

def load(n):
    with open(os.path.join(R, n), encoding="utf-8") as f:
        return json.load(f)

def flags(d):
    return [(x["mafd"] is not None and x["mafd"] <= N) for x in d["mafd_series"]]

def dump_frames(path, idxs):
    """一次解码取出指定 0-based 帧号，返回 {idx: (Y, UV)}"""
    sel = "+".join(f"eq(n\\,{i})" for i in idxs)
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"select='{sel}'",
           "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-"]
    out = subprocess.run(cmd, capture_output=True, check=True).stdout
    res = {}
    for k, i in enumerate(idxs):
        chunk = out[k * SIZE:(k + 1) * SIZE]
        if len(chunk) < SIZE:
            break
        a = np.frombuffer(chunk, dtype=np.uint8)
        res[i] = (a[:W * H], a[W * H:])
    return res

def plane_diff(a, b):
    d = np.abs(a.astype(np.int16) - b.astype(np.int16))
    return int(d.sum()), float(d.mean()), int((d > 0).sum()), int(d.max())

def enc(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                          "-show_entries", "stream=codec_name,pix_fmt,bit_rate,nb_frames",
                          "-show_entries", "format=size", "-of", "json", path],
                         capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    s = j["streams"][0]
    return s.get("codec_name"), s.get("pix_fmt"), s.get("bit_rate"), s.get("nb_frames"), j["format"].get("size")

# 1) 找出不一致帧
b = load("batch-a-structural.mp4.recheck.json")
FB = flags(b)
fps = float(b["fps"])
shots = sorted(glob.glob(os.path.join(R, "shot-*.recheck.json")))
off = 0
mismatch = []
for p in shots:
    name = os.path.basename(p).replace(".recheck.json", "")
    d = load(os.path.basename(p)); f = flags(d)
    for i in range(len(f)):
        g = off + i
        if f[i] != FB[g]:
            mismatch.append((g, name, i))
    off += len(f)

print("=" * 78)
print("编码参数（同一批工程，各自独立导出编码）")
print("=" * 78)
for fn in ["batch-a-structural.mp4"] + sorted({m[1] for m in mismatch}):
    p = os.path.join(PREVIEW, fn)
    c, pf, br, nf, size = enc(p)
    print(f"  {fn:32s} codec={c} pix={pf} bitrate={br} bps frames={nf} size={size} B")
print()

# 2) 按文件分批解码比对
print("=" * 78)
print("逐帧像素实测（同一帧号在两版中的解码结果）")
print("=" * 78)
print("术语：末列“全样本归一化差异（MAFD 尺度）”=")
print("      (Y-SAD + UV-SAD) / 3,110,400 / 256，与 recheck_freezedetect.py 的 MAFD 同分母、同除子。")
print("      它是“跨版本同时间帧的全帧像素差异”，不是任一版视频自身的 MAFD。")
print()
print(f"{'全局帧':>6} {'时间(s)':>8} {'镜头':28s} {'镜内帧':>6} {'Y-SAD':>9} {'Y均差':>7} {'Y差异点':>8} {'Y最大差':>7} {'UV-SAD':>8} {'全样本归一化':>13}")
by_batch = [m[0] for m in mismatch]
bfr = dump_frames(os.path.join(PREVIEW, "batch-a-structural.mp4"), by_batch)
norm = []
for (g, name, si) in mismatch:
    sfr = dump_frames(os.path.join(PREVIEW, name), [si])
    y1, uv1 = bfr[g]; y2, uv2 = sfr[si]
    ysad, ymean, ydiff, ymax = plane_diff(y1, y2)
    usad = plane_diff(uv1, uv2)[0]
    full = (ysad + usad) / (W * H * 3 // 2) / 256.0
    norm.append(full)
    print(f"{g+1:>6d} {g/fps:>8.3f} {name:28s} {si+1:>6d} {ysad:>9d} {ymean:>7.4f} {ydiff:>8d} {ymax:>7d} {usad:>8d} {full:>13.9f}")
print()
print("九处全样本归一化差异范围：%.9f–%.9f（均值 %.9f）" % (min(norm), max(norm), sum(norm) / len(norm)))
print()
print("判读：同一帧在两版中的解码像素并非逐比特相同：Y 平面 3.0–7.2 万个像素不同，")
print("      Y 平均绝对差 0.022–0.070 级；按全帧（Y+U+V）归一化后为 %.9f–%.9f。" % (min(norm), max(norm)))
print("      两版为独立编码（batch 292,641 bps；shot-04 237,532 / shot-05 189,058 / shot-09 133,737），")
print("      差异集中在细线/文字边缘（单像素最大差 15–58 级）。")
print()
print("该差异的作用范围（见 ref_trace.py 与 origin_causal_check.py）：")
print("  · 3 处「参考帧相同的直接分歧」（410 / 521 / 882）：两侧参考帧相同，两版解码像素存在可测差异；")
print("    2×2 对照表明当前帧版本与参考帧版本都会影响判定，但翻转只在冻结侧基准上成立：")
print("    410、521 以整条判定为基准、882 以单镜判定为基准，只替换任一侧即翻转；反向基准下任一侧替换均不翻转。")
print("    见 origin_causal_check.py（0.000466→0.000632 / 0.000498→0.000543 / 0.000490→0.000540）。")
print("  · 其余 6 处不一致：成因是参考帧编号分叉（传播），与上表数值无直接关系。")
print("  · 统一表述：直接分歧发生在两侧参考帧相同的情况下，且两版解码像素存在可测差异。")
print("    2×2 对照表明当前帧版本和参考帧版本均会影响阈值判定。")
print("    但像素差异的根源究竟是编码量化还是渲染阶段差异，仍待核实。")
