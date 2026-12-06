import hashlib
from pathlib import Path

ROOT = Path(r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase3\03_批次A_S01-S10")
EV = ROOT / "test-evidence" / "t07"

files = [
    "src/scenes/MeasureSteps.tsx",
    "src/Root.tsx",
    "src/theme.ts",
    "src/components/Gusset.tsx",
    "src/components/gusset-b0.ts",
    "src/scenes/NodeLayers.tsx",
]
for p in sorted(EV.rglob("*")):
    if p.is_file() and p.name != "SHA256_T07.txt":
        files.append(str(p.relative_to(ROOT)).replace("\\", "/"))
for p in sorted((ROOT / "report").glob("批次A_T07_*.md")):
    files.append(str(p.relative_to(ROOT)).replace("\\", "/"))

lines = []
for f in files:
    h = hashlib.sha256((ROOT / f).read_bytes()).hexdigest().upper()
    lines.append(f"{h}  {f}")

(EV / "SHA256_T07.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("files", len(lines))
print("MeasureSteps", hashlib.sha256((ROOT / "src/scenes/MeasureSteps.tsx").read_bytes()).hexdigest().upper())
for f in files:
    if f.startswith("report/"):
        print(hashlib.sha256((ROOT / f).read_bytes()).hexdigest().upper(), f)
