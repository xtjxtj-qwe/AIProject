import subprocess, numpy as np, json, sys, os

FF = r"C:\Users\lms89\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"
W, H = 960, 540
THR = 6          # 单像素灰度差阈值
MOV_PIX = 150    # 判定“有运动”的变化像素数

def gray_frames(path):
    cmd = [FF, "-v", "error", "-i", path, "-vf", f"scale={W}:{H},format=gray",
           "-f", "rawvideo", "-y", "pipe:1"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W)

def analyze(path):
    a = gray_frames(path).astype(np.int16)
    d = np.abs(np.diff(a, axis=0))
    changed = (d > THR).sum(axis=(1, 2))
    n = a.shape[0]
    moving = changed > MOV_PIX
    segs, i = [], 0
    while i < len(moving):
        if moving[i]:
            j = i
            while j + 1 < len(moving) and moving[j + 1]:
                j += 1
            segs.append([i + 1, j + 1, int(changed[i:j + 1].max())])
            i = j + 1
        else:
            i += 1
    last_move = max([s[1] for s in segs]) if segs else 0
    res = {
        "file": os.path.basename(path),
        "frames": int(n),
        "changed_max": int(changed.max()),
        "changed_argmax": int(changed.argmax()) + 1,
        "moving_segments": segs,
        "last_move_frame": int(last_move),
        "tail_static_frames": int(n - last_move),
        "tail_changed_max": int(changed[last_move:].max()) if last_move < n else 0,
    }
    # signalstats
    cmd = [FF, "-v", "error", "-i", path, "-vf",
           "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-f", "null", "-"]
    out = subprocess.run(cmd, capture_output=True, text=True).stdout
    vals = [float(l.split("=")[1]) for l in out.splitlines() if "YAVG" in l]
    if vals:
        res["yavg_min"], res["yavg_max"] = round(min(vals), 2), round(max(vals), 2)
    with open(os.path.join(r"C:\t131_stage\c_logs", "changed_" + os.path.basename(path) + ".csv"), "w") as f:
        f.write("frame_from,changed_px\n")
        for k, v in enumerate(changed, start=1):
            f.write(f"{k},{int(v)}\n")
    return res

if __name__ == "__main__":
    out = [analyze(p) for p in sys.argv[1:]]
    for r in out:
        print(json.dumps(r, ensure_ascii=False))
    with open(r"C:\t131_stage\c_logs\diff_summary2.json", "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
