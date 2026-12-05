import json,os
d=r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10\test-evidence\freeze-recheck\results"
j=json.load(open(os.path.join(d,"batch-a-structural.mp4.recheck.json"),encoding="utf-8"))
m={x["frame"]:x["mafd"] for x in j["mafd_series"] if x["mafd"] is not None}
print("| 段 | 区间(s) | 帧 | 段内(不含端点)最大 mafd | 起点帧 mafd | 终点帧 mafd | 内部是否全部 ≤ n |")
print("|---|---|---|---|---|---|---|")
for i,iv in enumerate(j["intervals"],1):
    a,b=iv["start_frame"],iv["end_frame"]
    inner=[m[f] for f in range(a+1,b) if f in m]
    imax=max(inner) if inner else float('nan')
    ok = "是" if (inner and max(inner)<=j["noise_n"]) else ("无内部帧" if not inner else "否")
    end=f"{iv['end']:.3f}" if iv["end"] is not None else "EOF"
    print(f"| {i} | {iv['start']:.3f}–{end} | {a}–{b} | {imax:.6f} | {m.get(a,float('nan')):.6f} | {m.get(b,float('nan')) if b in m else float('nan'):.6f} | {ok} |")
