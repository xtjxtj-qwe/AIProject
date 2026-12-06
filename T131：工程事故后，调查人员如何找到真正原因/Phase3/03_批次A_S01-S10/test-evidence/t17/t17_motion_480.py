import subprocess, numpy as np, sys, json
FF=r"C:\Users\lms89\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"
W,H=480,270
def frames(path):
    p=subprocess.Popen([FF,"-v","error","-i",path,"-vf",f"scale={W}:{H},format=gray","-f","rawvideo","-"],
                       stdout=subprocess.PIPE)
    n=W*H
    while True:
        b=p.stdout.read(n)
        if len(b)<n: break
        yield np.frombuffer(b,dtype=np.uint8).reshape(H,W).astype(np.int16)
    p.stdout.close(); p.wait()
def analyse(path,label):
    prev=None; d=[]; ink=[]
    for f in frames(path):
        ink.append(float((f>60).mean()))
        if prev is not None: d.append(float(np.abs(f-prev).mean()))
        prev=f
    d=np.array(d); ink=np.array(ink)
    med=np.median(d)
    print(f"== {label}: frames={len(ink)} diff median={med:.3f} max={d.max():.2f}@f{d.argmax()+1}")
    # top jumps
    idx=np.argsort(d)[-6:][::-1]
    print("  top jumps:", [(int(i+1),round(float(d[i]),2)) for i in idx])
    # static runs
    thr=max(0.05, med*0.15)
    run=0; runs=[]
    for i,v in enumerate(d):
        if v<thr: run+=1
        else:
            if run>=12: runs.append((i-run,run))
            run=0
    if run>=12: runs.append((len(d)-run,run))
    print("  static runs(>=12f):", runs)
    return d,ink
q=r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10"
d,ink=analyse(q+r"\preview\batchA_final_1200f_40s.mp4","batchA_1200f(T14, S01/S02 旧版)")
# per scene boundaries (global frame index 1-based in d = transition from f-1 to f)
bounds=[(0,90,"S01"),(90,246,"S02"),(240,360,"S03"),(360,510,"S04"),(510,600,"S05"),(600,690,"S06"),(690,780,"S07"),(780,870,"S08"),(870,1020,"S09"),(1020,1200,"S10")]
print("\nscene  n  maxjump@  median  staticTail")
for a,b,name in bounds:
    seg=d[max(0,a-1):b-1]
    j=seg.max(); jf=a+int(seg.argmax())
    print(f"{name:4} {len(seg):4} {j:6.2f}@g{jf:<5} {np.median(seg):6.3f}  {float((seg<0.05).mean()*100):5.1f}%")
np.save("d_batch.npy",d); np.save("ink_batch.npy",ink)
print("\ntotal frames",len(ink))
