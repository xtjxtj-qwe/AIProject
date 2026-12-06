# -*- coding: utf-8 -*-
"""生成 SHA256_T06_CORR.txt：本轮 T06-CORR-01 交付物清单（代码 1 + 测试/回归脚本 4 + corr 证据全量）。"""
import hashlib
from pathlib import Path

ROOT = Path(r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10")
targets = [ROOT / "src" / "scenes" / "NodeLayers.tsx",
           ROOT / "test-evidence" / "t06" / "t06_static.py",
           ROOT / "test-evidence" / "t06" / "t06_motion.py",
           ROOT / "test-evidence" / "t06" / "t06_font_layout.py",
           ROOT / "test-evidence" / "t06" / "_run_regression.py"]
targets += sorted(p for p in (ROOT / "test-evidence" / "t06" / "corr").rglob("*") if p.is_file())

lines = []
for p in targets:
    h = hashlib.sha256(p.read_bytes()).hexdigest().upper()
    lines.append(f"{h}  {p.relative_to(ROOT).as_posix()}")

out = ROOT / "test-evidence" / "t06" / "SHA256_T06_CORR.txt"
out.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
print("items", len(lines))
print(out)
