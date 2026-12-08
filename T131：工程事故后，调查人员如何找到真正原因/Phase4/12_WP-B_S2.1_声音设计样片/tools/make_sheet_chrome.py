# -*- coding: utf-8 -*-
"""用本机 Chrome headless 截图生成联系图（ffmpeg 精简版无 tile/overlay，环境无 Pillow）。"""
import argparse
import html
import json
import subprocess
import tempfile
from pathlib import Path

CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")


def build_html(items, cols, cell_w, cell_h, title):
    rows = []
    for i, (src, label) in enumerate(items):
        rows.append(
            f'<figure><img src="{Path(src).as_uri()}" width="{cell_w}" height="{cell_h}">'
            f'<figcaption>{html.escape(label)}</figcaption></figure>'
        )
    grid = "\n".join(rows)
    return f"""<!doctype html><html><head><meta charset="utf-8"><title>{html.escape(title)}</title>
<style>
 body{{margin:0;background:#f2f2f2;font-family:"Microsoft YaHei",sans-serif}}
 h1{{font-size:18px;margin:10px 12px 4px}}
 .grid{{display:grid;grid-template-columns:repeat({cols},{cell_w}px);gap:6px;padding:8px 12px 14px}}
 figure{{margin:0;background:#fff;padding:2px}}
 img{{display:block;object-fit:cover}}
 figcaption{{font-size:11px;color:#333;padding:2px 0 1px;white-space:nowrap;overflow:hidden}}
</style></head><body><h1>{html.escape(title)}</h1><div class="grid">{grid}</div></body></html>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--items-json", required=True, help='[["path","label"],...]')
    ap.add_argument("--title", required=True)
    ap.add_argument("--cols", type=int, default=6)
    ap.add_argument("--cell-w", type=int, default=320)
    ap.add_argument("--cell-h", type=int, default=180)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    items = json.loads(Path(a.items_json).read_text(encoding="utf-8"))
    page = build_html(items, a.cols, a.cell_w, a.cell_h, a.title)
    tmp = Path(a.out).with_suffix(".html")
    tmp.write_text(page, encoding="utf-8")

    rows = (len(items) + a.cols - 1) // a.cols
    width = a.cols * a.cell_w + (a.cols - 1) * 6 + 24
    height = rows * (a.cell_h + 22) + (rows - 1) * 6 + 60
    cmd = [str(CHROME), "--headless=new", "--disable-gpu", "--hide-scrollbars",
           "--force-device-scale-factor=1", f"--window-size={width},{height}",
           f"--screenshot={a.out}", tmp.as_uri()]
    subprocess.run(cmd, check=True, capture_output=True, timeout=180)
    print(f"items={len(items)} grid={a.cols}x{rows} png={a.out} size={width}x{height}")


if __name__ == "__main__":
    main()
