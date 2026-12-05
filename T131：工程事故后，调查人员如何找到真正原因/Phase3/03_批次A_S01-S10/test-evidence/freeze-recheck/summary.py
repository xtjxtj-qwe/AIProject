import json,os
d=r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10\test-evidence\freeze-recheck\results"
j=json.load(open(os.path.join(d,"batch-a-structural.mp4.recheck.json"),encoding="utf-8"))
ser=[x for x in j["mafd_series"] if x["mafd"] is not None]
print("阈值 n =",j["noise_n"],"样本/帧 =",j["samples_per_frame"],"帧数 =",j["frames"])
print("| 段 | 区间(s) | 帧区间 | 段内 mafd 最大 | 中位数 | 最大/阈值 | 前一帧 mafd |")
print("|---|---|---|---|---|---|---|")
for i,iv in enumerate(j["intervals"],1):
    a,b=iv["start_frame"],iv["end_frame"]
    seg=[x["mafd"] for x in ser if a<=x["frame"]<=b]
    pre=[x["mafd"] for x in ser if x["frame"]==a-1]
    mx=max(seg); med=sorted(seg)[len(seg)//2]
    end=f"{iv['end']:.3f}" if iv["end"] is not None else "EOF"
    print(f"| {i} | {iv['start']:.3f}–{end} | {a}–{b} | {mx:.6f} | {med:.6f} | {mx/j['noise_n']:.2f}x | {(pre[0] if pre else float('nan')):.6f} |")
print()
for name in ["shot-01-photo-a","shot-02-photo-b","shot-03-bridge","shot-04-node","shot-05-refline","shot-06-perspective","shot-07-scale","shot-08-deflection","shot-09-range","shot-10-grid"]:
    jj=json.load(open(os.path.join(d,name+".mp4.recheck.json"),encoding="utf-8"))
    mine=[(round(x["start"],3),(round(x["end"],3) if x["end"] is not None else "EOF")) for x in jj["intervals"]]
    print(f"  {name}: {mine}")
