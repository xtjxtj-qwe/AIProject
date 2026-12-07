Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$evidence = Join-Path $root "evidence"

function Brush([string]$hex) { [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($hex)) }
function Font([double]$size, [string]$style = "Regular") { [System.Drawing.Font]::new("Microsoft YaHei", $size, [System.Drawing.FontStyle]::$style) }
function Img([System.Drawing.Graphics]$g, [string]$path, [int]$x, [int]$y, [int]$w, [int]$h) {
  $im = [System.Drawing.Image]::FromFile($path); $g.DrawImage($im, $x, $y, $w, $h); $im.Dispose()
}
function Border([System.Drawing.Graphics]$g, [int]$x, [int]$y, [int]$w, [int]$h, [string]$hex = "#3A424D", [float]$thickness = 1.4) {
  $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($hex), $thickness); $g.DrawRectangle($pen, $x, $y, $w, $h); $pen.Dispose()
}
function CutPair([string]$file, [string]$title, [string]$leftLabel, [string]$leftPath, [string]$rightLabel, [string]$rightPath) {
  $bmp = [System.Drawing.Bitmap]::new(1920, 1080)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml("#0B0D10"))
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
  $white = Brush "#F2F5F7"; $sub = Brush "#AEB7C2"; $dim = Brush "#77818D"; $amber = Brush "#F2B84B"
  $g.DrawString($title, (Font 38 "Bold"), $white, 40, 28)
  $g.DrawString("切点证据：两侧均来自最终单镜 mp4；硬切，无叠化、无闪白。", (Font 18), $sub, 42, 89)
  $g.DrawString($leftLabel, (Font 22 "Bold"), $white, 42, 145)
  $g.DrawString($rightLabel, (Font 22 "Bold"), $white, 982, 145)
  Img $g (Join-Path $evidence $leftPath) 40 185 900 506
  Border $g 40 185 900 506 "#3B424C" 1.4
  Img $g (Join-Path $evidence $rightPath) 980 185 900 506
  Border $g 980 185 900 506 "#3B424C" 1.4
  $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml("#F2B84B"), 2)
  $g.DrawLine($pen, 960, 185, 960, 691); $pen.Dispose()
  $g.DrawString("HARD CUT", (Font 28 "Bold"), $amber, 862, 728)
  $g.DrawString("相邻帧：前镜末帧 / 后镜首帧", (Font 18), $sub, 795, 772)
  $g.DrawString("说明：单帧证据用于核对切点连续性，完整运动仍需以 mp4 播放为准。", (Font 17), $dim, 40, 1005)
  $bmp.Save((Join-Path $evidence "cuts/$file"), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

CutPair "CUT_00_start_P06.png" "CUT 00 · P06 开头" "P06 · 首帧 f000 / 01:26.00" "cuts/frames/P06_000.png" "P06 · 首帧 f000（同帧复核）" "cuts/frames/P06_000.png"
CutPair "CUT_01_P06-P07.png" "CUT 01 · P06 → P07" "P06 · 末帧 f539 / 01:43.97" "cuts/frames/P06_539.png" "P07 · 首帧 f000 / 01:44.00" "cuts/frames/P07_000.png"
CutPair "CUT_02_P07-P08.png" "CUT 02 · P07 → P08" "P07 · 末帧 f539 / 02:01.97" "cuts/frames/P07_539.png" "P08 · 首帧 f000 / 02:02.00" "cuts/frames/P08_000.png"
CutPair "CUT_03_P08-P09.png" "CUT 03 · P08 → P09" "P08 · 末帧 f539 / 02:19.97" "cuts/frames/P08_539.png" "P09 · 首帧 f000 / 02:20.00" "cuts/frames/P09_000.png"
CutPair "CUT_04_P09-P10.png" "CUT 04 · P09 → P10" "P09 · 末帧 f539 / 02:37.97" "cuts/frames/P09_539.png" "P10 · 首帧 f000 / 02:38.00" "cuts/frames/P10_000.png"
CutPair "CUT_05_end_P10.png" "CUT 05 · P10 结尾" "P10 · 末帧 f599 / 02:57.97" "cuts/frames/P10_599.png" "P10 · 末帧 f599（同帧复核）" "cuts/frames/P10_599.png"
Write-Output "FIX01 cut evidence written."
