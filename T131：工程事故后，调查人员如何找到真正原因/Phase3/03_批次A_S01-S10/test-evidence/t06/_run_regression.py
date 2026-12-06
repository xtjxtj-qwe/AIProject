#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""T06-CORR-01 回归包装脚本：一次执行跑完三套测试，产出单一运行日志。

日志是本次执行的完整记录：命令、退出码、脚本与 JSON 的 SHA-256、JSON 生成时间、
JSON 里逐项 pass 与 all_pass 的原样快照，并自检
  ① 日志逐项 == JSON 逐项（同源读取，构造上一致）
  ② len(checks) == total、sum(pass) == pass_count、all(pass) == all_pass
  ③ 退出码 0 ⇔ all_pass
任一自检不成立 → 本脚本 exit 1，不掩盖失败。

用法（工程根目录 03_批次A_S01-S10 下）：
  python -X utf8 test-evidence/t06/_run_regression.py
"""

import hashlib
import json
import os
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EV = ROOT / "test-evidence" / "t06"
OUT = EV / "corr"
LOG = OUT / "t06_regression_run.log"
GIT = Path(r"D:\Program Files\Git\cmd\git.exe")
REPO = Path(r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\_github_upload\_work\AIProject")
BASE_SRC = [
    "src/scenes/NodeLayers.tsx",
    "src/scenes/MeasureSteps.tsx",
    "src/components/Gusset.tsx",
    "src/components/gusset-b0.ts",
    "src/Root.tsx",
]

SUITE = [
    ("t06_static.py", OUT / "t06_static_output_corr.json", OUT / "t06_static_output_corr.md"),
    ("t06_motion.py", OUT / "t06_motion_output_corr.json", OUT / "t06_motion_output_corr.md"),
    ("t06_font_layout.py", OUT / "t06_font_layout_output_corr.json", OUT / "t06_font_layout_output_corr.md"),
]


def sha(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest().upper()


def head() -> str:
    if not GIT.exists():
        return "git 不在预期路径（%s）" % GIT
    if not REPO.exists():
        return "未找到工作副本仓库（%s）" % REPO
    try:
        r = subprocess.run([str(GIT), "-C", str(REPO), "rev-parse", "HEAD"], capture_output=True,
                           text=True, encoding="utf-8", errors="replace")
        if r.returncode != 0:
            return "git rev-parse 失败：%s" % (r.stderr or "").strip()[:120]
        h = r.stdout.strip()
        d = subprocess.run([str(GIT), "-C", str(REPO), "rev-list", "--left-right", "--count",
                            "origin/main...HEAD"], capture_output=True, text=True,
                           encoding="utf-8", errors="replace")
        drift = d.stdout.strip() if d.returncode == 0 else "n/a"
        return "%s（origin/main...HEAD = %s）" % (h, drift)
    except Exception as exc:  # noqa: BLE001
        return "git 调用异常：%r" % exc


L = []


def w(s=""):
    L.append(s)


env = dict(os.environ)
env["T06_STATIC_OUT"] = "test-evidence/t06/corr"
env["T06_EV"] = "test-evidence/t06/corr"
env["PYTHONIOENCODING"] = "utf-8"

t0 = datetime.now()
w("T06-CORR-01 回归运行日志（单次执行：三套测试 + 逐项快照 + 一致性自检）")
w("生成方式：python -X utf8 test-evidence/t06/_run_regression.py（包装脚本 subprocess 依次执行，日志一次写成）")
w("开始时间：%s" % t0.strftime("%Y-%m-%d %H:%M:%S"))
w("代码基线 HEAD：%s" % head())
w("Python：%s" % sys.version.split()[0])
w("工作目录：%s" % ROOT)
w("环境变量：T06_STATIC_OUT=%s  T06_EV=%s" % (env["T06_STATIC_OUT"], env["T06_EV"]))
w("")
w("受测源码基线（本轮未修改，逐文件 SHA-256）：")
for rel in BASE_SRC:
    p = ROOT / rel
    w("  %-34s %s" % (rel, sha(p) if p.exists() else "文件缺失"))
w("")

results = []
for name, js, md in SUITE:
    sp = EV / name
    w("=" * 78)
    w("脚本：%s" % name)
    w("脚本 SHA-256：%s" % sha(sp))
    cmd = [sys.executable, "-X", "utf8", str(sp)]
    w("命令：%s" % " ".join(cmd))
    s = datetime.now()
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                       errors="replace", env=env, cwd=str(ROOT))
    e = datetime.now()
    w("起止：%s → %s（%.1f s）" % (s.strftime("%H:%M:%S"), e.strftime("%H:%M:%S"), (e - s).total_seconds()))
    w("退出码：%d" % r.returncode)

    item = {"name": name, "rc": r.returncode, "js": js, "md": md,
            "start": s, "end": e, "problems": []}

    if not js.exists():
        w("JSON：缺失（%s）" % js)
        item["problems"].append("JSON 未生成")
        results.append(item)
        continue

    mt = datetime.fromtimestamp(js.stat().st_mtime)
    w("JSON：%s" % js)
    w("JSON 生成时间（mtime）：%s  大小：%d B  SHA-256：%s" % (mt.strftime("%Y-%m-%d %H:%M:%S"), js.stat().st_size, sha(js)))
    w("MD：%s  存在=%s  mtime=%s" % (md.name, md.exists(), datetime.fromtimestamp(md.stat().st_mtime).strftime("%H:%M:%S") if md.exists() else "-"))
    if not (s.timestamp() - 2 <= mt.timestamp() <= e.timestamp() + 2):
        item["problems"].append("JSON mtime 不在本次运行窗口内（疑似旧文件）")
    if not md.exists():
        item["problems"].append("MD 未生成")

    data = json.loads(js.read_text(encoding="utf-8"))
    checks = data.get("checks", {})
    w("")
    w("逐项快照（直接取自上面这份 JSON，日志与 JSON 同源）：")
    for k, v in checks.items():
        w("  %-28s %s" % (k, "PASS" if v.get("pass") else "FAIL"))
    w("")
    total = data.get("total")
    pc = data.get("pass_count")
    ap = data.get("all_pass")
    w("JSON 汇总：pass_count=%s  total=%s  all_pass=%s" % (pc, total, ap))

    if len(checks) != total:
        item["problems"].append("len(checks)=%d != total=%s" % (len(checks), total))
    if sum(1 for v in checks.values() if v.get("pass")) != pc:
        item["problems"].append("sum(pass) != pass_count")
    if all(v.get("pass") for v in checks.values()) != bool(ap):
        item["problems"].append("all(pass) != all_pass")
    if (r.returncode == 0) != bool(ap):
        item["problems"].append("退出码与 all_pass 不一致")

    out_tail = (r.stdout or "").strip().splitlines()
    err_tail = (r.stderr or "").strip().splitlines()
    w("")
    w("标准输出（尾 %d 行）：" % min(8, len(out_tail)))
    for line in out_tail[-8:]:
        w("  " + line)
    if err_tail:
        w("标准错误（尾 8 行）：")
        for line in err_tail[-8:]:
            w("  " + line)
    w("")
    results.append(item)

w("=" * 78)
w("总表")
ok = True
for it in results:
    state = "OK" if (it["rc"] == 0 and not it["problems"]) else "PROBLEM"
    if state != "OK":
        ok = False
    w("  %-22s exit=%d  %s" % (it["name"], it["rc"], state))
    for p in it["problems"]:
        w("      - %s" % p)
w("")
w("一致性自检：%s" % ("通过（日志逐项与各自 JSON 逐项一致；退出码与 all_pass 一致；JSON 均为本次运行新生成）" if ok else "未通过，见上面 PROBLEM 项"))
w("结束时间：%s" % datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
w("本日志 SHA-256 以落盘后文件为准（自指会改变内容，故不写在日志内）")

OUT.mkdir(parents=True, exist_ok=True)
LOG.write_text("\n".join(L) + "\n", encoding="utf-8")
print("log written:", LOG)
print("self check:", "PASS" if ok else "FAIL")
sys.exit(0 if ok else 1)
