import subprocess, numpy as np
FF=r"C:\Users\lms89\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"
W,H=960,540
def diffs(path,ss=0,t=0):
    cmd=[FF,"-v","error"]
    if ss: cmd+=["-ss",str(ss)]
    cmd+=["-i",path]
    if t: cmd+=["-t",str(t)]
    cmd+=["-vf",f"scale={W}:{H},format=gray","-f","rawvideo","-"]
    p=subprocess.Popen(cmd,stdout=subprocess.PIPE)
    n=W*H; prev=None; out=[]
    while True:
        b=p.stdout.read(n)
        if len(b)<n: break
        f=np.frombuffer(b,dtype=np.uint8).reshape(H,W).astype(np.int16)
        if prev is not None: out.append(float(np.abs(f-prev).mean()))
        prev=f
    p.wait(); return np.array(out)
q=r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10"
for name,path in [("S01","preview/t16_2/S01_preview_t16_2.mp4"),("S02","preview/t16_2/S02_preview_t16_2.mp4")]:
    d=diffs(q+"\\"+path)
    print(f"{name} n={len(d)+1} median={np.median(d):.3f} max={d.max():.2f}@f{d.argmax()+1}")
    print("  curve:", " ".join(f"{v:.2f}" for v in d[:40]))
for name,ss,t in [("S07",690/30,90/30),("S09",870/30,150/30),("S04",360/30,150/30)]:
    d=diffs(q+r"\preview\batchA_final_1200f_40s.mp4",ss,t)
    print(f"{name} n={len(d)+1} median={np.median(d):.3f} max={d.max():.2f}@local{f.argmax()+1}" if False else f"{name} n={len(d)+1} median={np.median(d):.3f} max={d.max():.2f}@f{d.argmax()+1}")
    print("  curve:", " ".join(f"{v:.2f}" for v in d[:40]))
