"""T01 像素级验证：五帧一致性 + P1–P4 锚点定位误差。

运行（工程根目录）：
    python test-evidence/t01/t01_verify.py
输出：
    test-evidence/t01/t01_verify_output.json   机器可读结果
    test-evidence/t01/t01_verify_output.md     人工复核表
退出码：0 全部通过；1 有项失败。
"""

import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
STILLS = OUT / "stills"

AMBER = np.array([216, 162, 59])  # #D8A23B
TOL = np.array([26, 26, 40])

# B0 锚点（与 src/components/gusset-b0.ts 一致）
ANCHORS = {
    "P1": (620, 300),
    "P2": (760, 430),
    "P3": (760, 580),
    "P4": (700, 640),
}
# 相机 1.9×：锚点 P2 固定，其余按倍率放大
CAM19_ANCHOR_B0 = (760, 430)
CAM19_SCREEN = (760, 430)
CAM19 = 1.9


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    h.update(path.read_bytes())
    return h.hexdigest()


def amber_mask(img: np.ndarray) -> np.ndarray:
    diff = np.abs(img[:, :, :3].astype(np.int16) - AMBER)
    return np.all(diff <= TOL, axis=2)


def centroid(mask: np.ndarray, cx: float, cy: float, half: int = 4):
    """锚点中心是一个 5×5 实心琥珀方块，取 ±4px 窗口内的琥珀质心。"""
    x0, x1 = max(0, int(cx) - half), min(mask.shape[1], int(cx) + half + 1)
    y0, y1 = max(0, int(cy) - half), min(mask.shape[0], int(cy) + half + 1)
    win = mask[y0:y1, x0:x1]
    ys, xs = np.nonzero(win)
    if len(xs) == 0:
        return None
    return (x0 + xs.mean(), y0 + ys.mean(), int(len(xs)))


def main() -> int:
    results = {"task": "T01 pixel verify", "checks": {}, "anchors": {}, "frames": {}}

    # ---- 测试 A：五帧一致性 ----
    frames = ["f00.png", "f15.png", "f30.png", "f45.png", "f59.png"]
    hashes = {}
    for f in frames:
        p = STILLS / f
        if not p.exists():
            print(f"MISSING {p}")
            return 1
        hashes[f] = sha256(p)
    uniq = sorted(set(hashes.values()))
    # 帧号文字（scale/bow 说明行未变）不影响一致性；画面中唯一随帧变化的是无 → 应完全相同
    results["frames"] = hashes
    results["checks"]["A_五帧一致"] = {
        "ok": len(uniq) == 1,
        "unique_sha256": uniq,
        "detail": f"{len(frames)} 帧渲染结果 SHA-256 唯一值 {len(uniq)} 个",
    }

    # ---- 测试 B：默认相机 P1–P4 定位 ----
    img = np.array(Image.open(STILLS / "f30.png").convert("RGB"))
    mask = amber_mask(img)
    rows = []
    ok_default = True
    for name, (ex, ey) in ANCHORS.items():
        got = centroid(mask, ex, ey)
        if got is None:
            rows.append({"anchor": name, "expected": [ex, ey], "measured": None, "error_px": None})
            ok_default = False
            continue
        gx, gy, n = got
        err = float(np.hypot(gx - ex, gy - ey))
        ok_default = ok_default and err <= 2.0
        rows.append(
            {
                "anchor": name,
                "expected": [ex, ey],
                "measured": [round(gx, 2), round(gy, 2)],
                "error_px": round(err, 2),
                "pixels": n,
            }
        )
    results["anchors"]["default_camera"] = rows
    results["checks"]["B_默认相机锚点"] = {"ok": ok_default, "detail": "误差阈值 ≤2px"}

    # ---- 测试 B2：1.9× 相机下锚点投影 ----
    img19 = np.array(Image.open(STILLS / "cam190.png").convert("RGB"))
    mask19 = amber_mask(img19)
    rows19 = []
    ok19 = True
    for name, (bx, by) in ANCHORS.items():
        ex = CAM19_SCREEN[0] + (bx - CAM19_ANCHOR_B0[0]) * CAM19
        ey = CAM19_SCREEN[1] + (by - CAM19_ANCHOR_B0[1]) * CAM19
        got = centroid(mask19, ex, ey)
        if got is None:
            rows19.append({"anchor": name, "expected": [round(ex, 1), round(ey, 1)], "measured": None, "error_px": None})
            ok19 = False
            continue
        gx, gy, n = got
        err = float(np.hypot(gx - ex, gy - ey))
        ok19 = ok19 and err <= 2.0
        rows19.append(
            {
                "anchor": name,
                "expected": [round(ex, 1), round(ey, 1)],
                "measured": [round(gx, 2), round(gy, 2)],
                "error_px": round(err, 2),
                "pixels": n,
            }
        )
    results["anchors"]["camera_1_9"] = rows19
    results["checks"]["B2_1.9倍相机锚点"] = {"ok": ok19, "detail": "误差阈值 ≤2px"}

    # ---- 测试 C：标记层可关闭（正式层不含标记）----
    off = np.array(Image.open(STILLS / "layer-off.png").convert("RGB"))
    off_mask = amber_mask(off)
    amber_on_off = int(off_mask.sum())
    results["checks"]["C_标记层可关闭"] = {
        "ok": amber_on_off == 0,
        "detail": f"markers=off 时琥珀像素 {amber_on_off} 个（应为 0）",
    }

    results["passed"] = sum(1 for v in results["checks"].values() if v["ok"])
    results["failed"] = sum(1 for v in results["checks"].values() if not v["ok"])

    (OUT / "t01_verify_output.json").write_text(
        json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    lines = ["# T01 像素级验证结果", "", f"- 通过 {results['passed']} / 失败 {results['failed']}", ""]
    lines.append("## 测试 A · 五帧一致性")
    lines.append("")
    lines.append("| 帧文件 | SHA-256 |")
    lines.append("|---|---|")
    for f, h in hashes.items():
        lines.append(f"| {f} | `{h}` |")
    lines.append("")
    lines.append("## 测试 B · 默认相机锚点误差")
    lines.append("")
    lines.append("| 锚点 | 期望 (B0) | 实测 (px) | 误差 (px) | 判定 |")
    lines.append("|---|---|---|---|---|")
    for r in rows:
        ok = r["error_px"] is not None and r["error_px"] <= 2.0
        lines.append(
            f"| {r['anchor']} | ({r['expected'][0]}, {r['expected'][1]}) | "
            f"{'(' + str(r['measured'][0]) + ', ' + str(r['measured'][1]) + ')' if r['measured'] else '未检出'} | "
            f"{r['error_px'] if r['error_px'] is not None else '-'} | {'通过' if ok else '不通过'} |"
        )
    lines.append("")
    lines.append("## 测试 B2 · 1.9× 相机锚点误差")
    lines.append("")
    lines.append("| 锚点 | 期望 (投影) | 实测 (px) | 误差 (px) | 判定 |")
    lines.append("|---|---|---|---|---|")
    for r in rows19:
        ok = r["error_px"] is not None and r["error_px"] <= 2.0
        lines.append(
            f"| {r['anchor']} | ({r['expected'][0]}, {r['expected'][1]}) | "
            f"{'(' + str(r['measured'][0]) + ', ' + str(r['measured'][1]) + ')' if r['measured'] else '未检出'} | "
            f"{r['error_px'] if r['error_px'] is not None else '-'} | {'通过' if ok else '不通过'} |"
        )
    lines.append("")
    lines.append("## 判定汇总")
    lines.append("")
    for k, v in results["checks"].items():
        lines.append(f"- {'通过' if v['ok'] else '不通过'} · {k} — {v['detail']}")
    lines.append("")
    (OUT / "t01_verify_output.md").write_text("\n".join(lines), encoding="utf-8")

    print(json.dumps({k: v["ok"] for k, v in results["checks"].items()}, ensure_ascii=False))
    return 0 if results["failed"] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
