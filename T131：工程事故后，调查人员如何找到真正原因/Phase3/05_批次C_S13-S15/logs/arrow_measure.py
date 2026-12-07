import subprocess, numpy as np, sys, json

FF = r"C:\Users\lms89\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"

def band_counts(path, x, y, w, h, f0, f1, thr=150):
    cmd = [FF, "-v", "error", "-i", path,
           "-vf", f"crop={w}:{h}:{x}:{y},format=gray",
           "-f", "rawvideo", "-y", "pipe:1"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w)
    a = a[f0:f1 + 1]
    cnt = (a >= thr).sum(axis=(1, 2))
    return cnt

def report(name, path, x, y, w, h, f0, f1):
    cnt = band_counts(path, x, y, w, h, f0, f1)
    on = cnt > 5
    idx = [i for i, v in enumerate(on) if v]
    first = f0 + idx[0] if idx else None
    last = f0 + idx[-1] if idx else None
    print(json.dumps({
        "band": name, "sample_range": [f0, f1],
        "first_bright_frame": first, "last_bright_frame": last,
        "bright_frames": int(on.sum()),
        "count_at_first": int(cnt[idx[0]]) if idx else 0,
        "count_at_last": int(cnt[idx[-1]]) if idx else 0,
        "counts": [int(v) for v in cnt],
    }, ensure_ascii=False))

if __name__ == "__main__":
    # S13: 箭头带（节点左侧）
    report("S13-arrow", r"C:\t131_stage\c_preview\s13.mp4", 740, 530, 200, 40, 45, 105)
    # S14: 箭头带（节点右侧）
    report("S14-arrow", r"C:\t131_stage\c_preview\s14.mp4", 1020, 530, 200, 40, 45, 105)
    # S15: 中间列箭头带
    report("S15-arrow-mid", r"C:\t131_stage\c_preview\s15.mp4", 980, 455, 120, 30, 50, 90)
