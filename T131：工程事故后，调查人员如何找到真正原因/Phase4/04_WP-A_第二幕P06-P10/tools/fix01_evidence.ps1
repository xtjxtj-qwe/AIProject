# FIX01 evidence image renderer (PowerShell + System.Drawing)
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$evidence = Join-Path $root "evidence"

function Brush([string]$hex) { [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($hex)) }
function Font([double]$size, [string]$style = "Regular") { [System.Drawing.Font]::new("Microsoft YaHei", $size, [System.Drawing.FontStyle]::$style) }
function Img([System.Drawing.Graphics]$g, [string]$path, [int]$x, [int]$y, [int]$w, [int]$h) {
  $im = [System.Drawing.Image]::FromFile($path)
  $g.DrawImage($im, $x, $y, $w, $h)
  $im.Dispose()
}
function Border([System.Drawing.Graphics]$g, [int]$x, [int]$y, [int]$w, [int]$h, [string]$hex = "#3A424D", [float]$thickness = 1.5) {
  $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($hex), $thickness)
  $g.DrawRectangle($pen, $x, $y, $w, $h)
  $pen.Dispose()
}
function Bg([System.Drawing.Graphics]$g, [int]$w, [int]$h) {
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml("#0B0D10"))
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
}

$white = Brush "#F2F5F7"
$sub = Brush "#AEB7C2"
$dim = Brush "#77818D"
$amber = Brush "#F2B84B"
$blue = Brush "#6DA8C8"
$green = Brush "#8BC9A4"
$panel = Brush "#151A20"

# 1) five-shot contact sheet
$bmp = [System.Drawing.Bitmap]::new(2400, 1080)
$g = [System.Drawing.Graphics]::FromImage($bmp)
Bg $g 2400 1080
$g.DrawString("T131 WP-A 第二幕 P06–P10｜五镜关键帧联络图（FIX01）", (Font 40 "Bold"), $white, 28, 22)
$g.DrawString("1920×1080 / 30fps / H.264 / 静音；P06/P10 为 FIX01 新版，P07–P09 未改；底图为最终 mp4 抽帧。", (Font 18), $sub, 30, 80)

$cols = @(
  @{ name = "P06 · 结构课 / 18s"; frames = @(@(0,"evidence/keyframes/KF_P06_000.png"), @(135,"evidence/keyframes/KF_P06_135.png"), @(500,"evidence/keyframes/KF_P06_500.png")) },
  @{ name = "P07 · 1999/2003 / 18s"; frames = @(@(0,"evidence/keyframes/KF_P07_000.png"), @(270,"evidence/keyframes/KF_P07_270.png"), @(500,"evidence/keyframes/KF_P07_500.png")) },
  @{ name = "P08 · 测量方法 / 18s"; frames = @(@(0,"evidence/keyframes/KF_P08_000.png"), @(270,"evidence/keyframes/KF_P08_270.png"), @(500,"evidence/keyframes/KF_P08_500.png")) },
  @{ name = "P09 · 标定与偏移 / 18s"; frames = @(@(0,"evidence/keyframes/KF_P09_000.png"), @(270,"evidence/keyframes/KF_P09_270.png"), @(500,"evidence/keyframes/KF_P09_500.png")) },
  @{ name = "P10 · 区间与16端 / 20s"; frames = @(@(0,"evidence/keyframes/KF_P10_000.png"), @(270,"evidence/keyframes/KF_P10_270.png"), @(570,"evidence/keyframes/KF_P10_570.png")) }
)
$rowY = @(148, 440, 732)
for ($c = 0; $c -lt 5; $c++) {
  $x = 30 + $c * 470
  $g.DrawString($cols[$c].name, (Font 20 "Bold"), $white, $x, 118)
  for ($r = 0; $r -lt 3; $r++) {
    $y = $rowY[$r]
    $g.FillRectangle($panel, $x, $y, 440, 248)
    Img $g (Join-Path $root $cols[$c].frames[$r][1]) $x $y 440 248
    Border $g $x $y 440 248 "#3B424C" 1.2
    $g.DrawString(("f{0:D3}" -f [int]$cols[$c].frames[$r][0]), (Font 17), $dim, $x, $y + 252)
  }
}
$g.DrawString("抽帧：最终 preview/*.mp4；联络图仅用于审查，不替代完整播放。P06 f500 已清除空心矩形与右下长斜线；P10 f195 网格已完整，f196 起旧图退出。", (Font 16), $dim, 30, 1028)
$bmp.Save((Join-Path $evidence "五镜联络图_P06-P10.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()

# 2) P06 before/after
$bmp = [System.Drawing.Bitmap]::new(1920, 1080)
$g = [System.Drawing.Graphics]::FromImage($bmp)
Bg $g 1920 1080
$g.DrawString("P06 · FIX01 前后对照（末段 f500）", (Font 40 "Bold"), $white, 40, 28)
$g.DrawString("左侧为补正前，右侧为补正后；同一镜头、同一 f500，仅做局部几何清理。", (Font 19), $sub, 42, 91)
$g.DrawString("FIX01 前：节点板上方空心矩形 + 右下长斜线", (Font 20 "Bold"), $amber, 40, 138)
$g.DrawString("FIX01 后：节点板主体干净，保留必要受压斜杆与标签", (Font 20 "Bold"), $green, 1000, 138)
Img $g (Join-Path $evidence "obsolete/KF_P06_500_before_FIX01.png") 40 178 880 495
Border $g 40 178 880 495 "#7A4B32" 2
Img $g (Join-Path $evidence "keyframes/KF_P06_500.png") 1000 178 880 495
Border $g 1000 178 880 495 "#3D6B52" 2
$g.DrawString("旧版：空心矩形与长斜线抢走节点板主体", (Font 18), $amber, 40, 692)
$g.DrawString("新版：节点板、铆钉阵列、受压斜杆与引线关系清楚", (Font 18), $green, 1000, 692)
$g.DrawString("说明：两图均从最终 mp4/旧版 mp4 抽帧；旧版仅作追溯，最终审核以右侧为准。", (Font 18), $dim, 40, 760)
$bmp.Save((Join-Path $evidence "P06修正对照_FIX01.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()

# 3) P10 transition sheet
$bmp = [System.Drawing.Bitmap]::new(1920, 1080)
$g = [System.Drawing.Graphics]::FromImage($bmp)
Bg $g 1920 1080
$g.DrawString("P10 区间图 → 16 端网格｜FIX01 过渡抽查", (Font 38 "Bold"), $white, 34, 26)
$g.DrawString("局部 f186–f205 / 全局 78.20–78.83 s；网格在区间图完全退出前建立，不再出现 0.6 s 空场。", (Font 18), $sub, 36, 85)
$items = @(
  @(186, "f186 / 78.20s"), @(190, "f190 / 78.33s"), @(193, "f193 / 78.43s"),
  @(194, "f194 / 78.47s"), @(195, "f195 / 78.50s"), @(196, "f196 / 78.53s")
)
for ($i = 0; $i -lt 6; $i++) {
  $col = $i % 3; $row = [math]::Floor($i / 3)
  $x = 30 + $col * 630; $y = 145 + $row * 405
  $g.FillRectangle($panel, $x, $y, 600, 338)
  Img $g (Join-Path $evidence "P10_transition_FIX01/f$($items[$i][0]).png") $x $y 600 338
  Border $g $x $y 600 338 "#3B424C" 1.2
  $g.DrawString($items[$i][1], (Font 19 "Bold"), $white, $x, $y + 346)
}
$g.DrawString("最终 mp4 实测：78.23–78.83 s 无 blackdetect 事件；f193–f194 为短暂交叉，f195 仅余极淡色带，f196 起完全退出。", (Font 16), $dim, 34, 1038)
$bmp.Save((Join-Path $evidence "P10过渡对照_FIX01.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()

# 4) P10 counts check
$bmp = [System.Drawing.Bitmap]::new(1920, 1080)
$g = [System.Drawing.Graphics]::FromImage($bmp)
Bg $g 1920 1080
$g.DrawString("P10 · 16 端统计核对｜FIX01 最终帧 f520", (Font 38 "Bold"), $white, 34, 26)
$g.DrawString("最终 mp4 抽帧；四类数字与 4×4 格数逐项核对。", (Font 18), $sub, 36, 84)
Img $g (Join-Path $evidence "P10_transition_FIX01/f520.png") 40 150 1120 630
Border $g 40 150 1120 630 "#3B424C" 1.4
$g.DrawString("四类计数", (Font 26 "Bold"), $white, 1200, 175)
$groups = @(
  @{ label = "检出"; note = "受压侧"; n = "7"; color = "#F2B84B"; fill = "#5A4522" },
  @{ label = "未见"; note = "不等于绝对无变形"; n = "5"; color = "#AEB7C2"; fill = "#222830" },
  @{ label = "无法判定"; note = "画面斜线标记"; n = "2"; color = "#6DA8C8"; fill = "#222830" },
  @{ label = "无影像"; note = "虚线边界"; n = "2"; color = "#77818D"; fill = "#222830" }
)
for ($i = 0; $i -lt 4; $i++) {
  $y = 260 + $i * 130
  $g.FillRectangle((Brush $groups[$i].fill), 1200, $y - 20, 28, 28)
  $g.DrawRectangle([System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($groups[$i].color), 1.5), 1200, $y - 20, 28, 28)
  $g.DrawString($groups[$i].label, (Font 24 "Bold"), $white, 1245, $y - 24)
  $g.DrawString($groups[$i].note, (Font 17), $dim, 1245, $y + 12)
  $g.DrawString($groups[$i].n, (Font 46 "Bold"), (Brush $groups[$i].color), 1770, $y - 32)
}
$g.DrawLine([System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml("#3B424C"), 1), 1200, 770, 1830, 770)
$g.DrawString("7 + 5 + 2 + 2 = 16", (Font 31 "Bold"), $white, 1200, 800)
$g.DrawString("7 处检出均在受压侧", (Font 19), $sub, 1200, 850)
$g.DrawString("每一格对应一个端部；不把「未见」改写成「无变形」。", (Font 18), $dim, 40, 842)
$g.DrawString("区间 0.69–0.81 in 为照片测量范围，不是 16 端同一读数，也不是模型设定值。", (Font 18), $dim, 40, 900)
$bmp.Save((Join-Path $evidence "P10统计格数核对图.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()

Write-Output "FIX01 evidence images written."
