# -*- coding: utf-8 -*-
"""生成 Phase 2 八张资产的总览板（单张图）"""
import base64, os

DIR = r"G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\资产\Phase2"

ITEMS = [
    ("A01", "A01_全桥空间定位图", "全桥空间定位图", "全桥侧视 · 两榀桁架 · U10 定位"),
    ("A02", "A02_桁架与U10层级定位图", "桁架与 U10 层级定位图", "L1 全桥 → L2 单榀 → L3 节点"),
    ("A03", "A03_U10方位与内外侧关系图", "U10 方位与内外侧关系图", "East 的内侧板在西；West 的在内"),
    ("A04", "A04_节点板既有弯曲示意图", "节点板既有弯曲示意图", "0.69–0.81 in · 朝西 · 静态状态"),
    ("A05", "A05_16端部位移分布图", "16 端部位移分布图", "7/16 可检出 · 只在受压一侧"),
    ("A06", "A06_照片测量四步图", "照片测量四步图", "参考线 → 透视 → 比例 → 偏移"),
    ("A07", "A07_照片参数进入模型图", "照片参数进入模型图", "照片实测 ≠ 模型设定值，两者不同节点"),
    ("A08", "A08_双模型预测方向对照图", "双模型预测方向对照图", "平板向内 / 含弯曲向外 / 残骸向外"),
]

def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode()

tiles = []
for code, stem, name, sub in ITEMS:
    png = os.path.join(DIR, stem + ".png")
    data = b64(png)
    tiles.append(f"""
      <div class="tile">
        <div class="shot"><img src="data:image/png;base64,{data}" alt="{name}"></div>
        <div class="cap"><span class="code">{code}</span><span class="nm">{name}</span></div>
      </div>""")

html = """<!doctype html><html><head><meta charset="utf-8"><style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { width:1920px; height:760px; background:#0E1116;
         font-family:"Noto Sans SC","Microsoft YaHei UI",sans-serif;
         color:#EDEFF2; overflow:hidden; }
  .wrap { padding:44px 48px 0 48px; }
  .head { display:flex; align-items:flex-end; justify-content:space-between;
          border-bottom:1px solid #2A313A; padding-bottom:14px; }
  .kicker { font-size:12px; letter-spacing:2.6px; color:#8C97A6; }
  h1 { font-size:27px; font-weight:500; margin-top:7px; letter-spacing:0.4px; }
  h1 em { font-style:normal; color:#D8A23B; }
  .meta { text-align:right; font-size:11px; color:#454F5C; line-height:1.7;
          font-family:Consolas,monospace; }
  .grid { display:grid; grid-template-columns:repeat(4,1fr); gap:18px 18px; margin-top:20px; }
  .tile { }
  .shot { border:1px solid #2A313A; border-radius:2px; overflow:hidden; line-height:0; }
  .shot img { width:100%; display:block; }
  .cap { padding-top:8px; display:flex; align-items:baseline; gap:9px; }
  .code { font-family:Consolas,monospace; font-size:11px; color:#2E6FA8; letter-spacing:1px; }
  .nm { font-size:12.5px; color:#C9D0D8; }
  .foot { margin-top:16px; padding-top:10px; border-top:1px solid #1C2229;
          display:flex; justify-content:space-between; font-size:10.5px; color:#454F5C; }
</style></head><body><div class="wrap">
  <div class="head">
    <div>
      <div class="kicker">T131 ｜ PHASE 2.1 ｜ KEY VISUAL ASSETS V1.2</div>
      <h1>I-35W 事故调查：八张资产，一条证据链</h1>
    </div>
    <div class="meta">A01–A08 · 8 ASSETS · REV V1.2<br>1920×1080 design / 3840×2160 out<br>2026-12-04</div>
  </div>
  <div class="grid">__TILES__</div>
  <div class="foot">
    <div>全部为矢量重绘 · 未使用任何第三方照片、NTSB 动画或标志 · 细节与核验依据见《T131_Phase2_资产事实核验表》</div>
    <div>依据：NTSB HWY07MH024 · #38 / #20 / HAR-08/03</div>
  </div>
</div></body></html>""".replace("__TILES__", "".join(tiles))

out = os.path.join(DIR, "T131_Phase2_资产总览_A01-A08.html")
with open(out, "w", encoding="utf-8") as f:
    f.write(html)
print("written", out, round(os.path.getsize(out) / 1024 / 1024, 2), "MB")
