$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = 'G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase4\05_WP-A_第三幕与结尾P11-P16'
$ff = 'C:\Users\lms89\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe'
$preview = Join-Path $root 'preview'
$ev = Join-Path $root 'evidence'
$kf = Join-Path $ev 'keyframes'
$cut = Join-Path $ev 'cut_points'
$logs = Join-Path $root 'logs'
New-Item -ItemType Directory -Force -Path $kf, $cut, $logs | Out-Null
$log = Join-Path $logs 'evidence_build.log'
Set-Content -LiteralPath $log -Value "evidence build $(Get-Date -Format o)" -Encoding utf8

function Log([string]$text) {
  Add-Content -LiteralPath $log -Value $text -Encoding utf8
}

function ExtractFrame([string]$video, [int]$frame, [string]$out) {
  & $ff -y -hide_banner -loglevel error -i $video -vf "select=eq(n\,$frame)" -fps_mode passthrough -frames:v 1 $out
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg frame extract failed: $video f$frame" }
  Log "OK frame $frame -> $out"
}

function NewCanvas([int]$w, [int]$h, [string]$bg = '#0E1720') {
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml($bg))
  return @($bmp, $g)
}

function DrawText($g, [string]$text, [int]$x, [int]$y, [int]$size, [string]$color = '#EAF2F8', [string]$fontName = 'Microsoft YaHei') {
  $font = New-Object System.Drawing.Font($fontName, $size, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($color))
  $g.DrawString($text, $font, $brush, [float]$x, [float]$y)
  $font.Dispose(); $brush.Dispose()
}

function DrawImageFit($g, [string]$path, [int]$x, [int]$y, [int]$w, [int]$h) {
  $img = [System.Drawing.Image]::FromFile($path)
  $g.DrawImage($img, $x, $y, $w, $h)
  $img.Dispose()
}

function SavePng($bmp, $g, [string]$out) {
  $g.Dispose(); $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
  Log "OK image $out"
}

# 1) keyframes
$shots = @(
  @{id='P11'; file='P11.mp4'; frames=@(0,270,539); labels=@('开场','图纸桌','结尾')},
  @{id='P12'; file='P12.mp4'; frames=@(0,270,539); labels=@('开场','对照','结论')},
  @{id='P13'; file='P13.mp4'; frames=@(0,240,479); labels=@('开场','箭头','结尾')},
  @{id='P14'; file='P14.mp4'; frames=@(0,240,479); labels=@('开场','箭头','结尾')},
  @{id='P15'; file='P15.mp4'; frames=@(0,270,539); labels=@('开场','三列','结论')},
  @{id='P16'; file='P16.mp4'; frames=@(0,200,500,719); labels=@('三层出现','三层保持','片名','黑场')}
)
foreach ($s in $shots) {
  for ($i=0; $i -lt $s.frames.Count; $i++) {
    $f = $s.frames[$i]
    $out = Join-Path $kf ("{0}_f{1:D3}.png" -f $s.id, $f)
    ExtractFrame (Join-Path $preview $s.file) $f $out
  }
}

# 2) contact sheet 3x2
$sheetItems = @(
  @{path=(Join-Path $kf 'P11_f270.png'); label='P11 图纸与计算书'},
  @{path=(Join-Path $kf 'P12_f270.png'); label='P12 实测 vs 设定'},
  @{path=(Join-Path $kf 'P13_f240.png'); label='P13 条件 A 平板'},
  @{path=(Join-Path $kf 'P14_f240.png'); label='P14 条件 B 含弯曲'},
  @{path=(Join-Path $kf 'P15_f270.png'); label='P15 方向对照'},
  @{path=(Join-Path $kf 'P16_f500.png'); label='P16 片名卡'}
)
$cw=1920; $ch=840; $tw=640; $th=360; $top=90
$c=NewCanvas $cw $ch; $bmp=$c[0]; $g=$c[1]
DrawText $g 'WPA 第三幕与结尾 P11–P16 · 联络图（每镜代表帧）' 24 18 30 '#EAF2F8'
DrawText $g 'A3 02:58–04:24 / 86 s · A4 04:24–04:48 / 24 s · 1920×1080 · 30 fps · 静音' 24 56 17 '#8FA6B8'
for ($i=0; $i -lt $sheetItems.Count; $i++) {
  $col=$i%3; $row=[math]::Floor($i/3)
  $x=$col*$tw; $y=$top+$row*375
  DrawImageFit $g $sheetItems[$i].path $x $y $tw 360
  $pen=New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#2B3B4A'),2)
  $g.DrawRectangle($pen,$x,$y,$tw-1,359); $pen.Dispose()
  DrawText $g $sheetItems[$i].label ($x+12) ($y+8) 18 '#FFFFFF'
}
$outSheet=Join-Path $ev 'contact_sheet_P11_P16.png'
SavePng $bmp $g $outSheet

# 3) P13/P14 side-by-side
$c=NewCanvas 1920 700; $bmp=$c[0]; $g=$c[1]
DrawText $g 'P13 / P14 同尺度同视角对照：唯一变量是板面初始几何' 24 14 28 '#EAF2F8'
DrawImageFit $g (Join-Path $kf 'P13_f240.png') 0 64 960 540
DrawImageFit $g (Join-Path $kf 'P14_f240.png') 960 64 960 540
$pen=New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#6FE3C1'),3)
$g.DrawLine($pen,959,64,959,604); $pen.Dispose()
DrawText $g 'P13 条件 A：平板 → 位移朝桥内侧' 18 72 22 '#6FE3C1'
DrawText $g 'P14 条件 B：含弯曲 → 位移朝桥外侧' 978 72 22 '#F0A868'
DrawText $g '共用 HERO x=414 / y=58 / k=1.95 ｜ 面板 560×480 ｜ 箭头时序 [48,96] ｜ 两镜同一 ConditionShot' 18 624 18 '#B9CAD8'
DrawText $g '方向相反；不把示意写成“真实事故复现”或“已证明失稳路径”' 18 654 17 '#8FA6B8'
$outCmp=Join-Path $ev 'P13_P14_same_scale.png'
SavePng $bmp $g $outCmp

# 4) P16 three-layer checklist
$c=NewCanvas 2560 1080; $bmp=$c[0]; $g=$c[1]
DrawImageFit $g (Join-Path $kf 'P16_f200.png') 0 0 1920 1080
DrawText $g 'P16 三层结论核对（f200）' 1950 26 24 '#EAF2F8'
DrawText $g '屏幕文字按 F28 / F24 / F25 分层' 1950 62 15 '#8FA6B8'
$y=112
$items=@(
  @{t='可能原因（probable cause）'; s='F28'; body=@('U10 节点板承载力不足，源于设计错误；','改造增重 + 当日交通与集中施工荷载'); col='#F0A868'},
  @{t='促成设计错误的因素'; s='F24'; body=@('设计单位质量控制不足；','联邦与州设计审查不足'); col='#7CC7E8'},
  @{t='促成事故的因素'; s='F25'; body=@('检查对节点板变形关注不足；','荷载评级排除节点板'); col='#6FE3C1'}
)
foreach ($it in $items) {
  $pen=New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml($it.col),4)
  $g.DrawLine($pen,1950,$y,2520,$y); $pen.Dispose()
  DrawText $g $it.t 1964 ($y+10) 18 '#EAF2F8'
  DrawText $g $it.s 1964 ($y+38) 16 $it.col
  $yy=$y+66
  foreach ($line in $it.body) { DrawText $g $line 1964 $yy 14 '#C7D6E2'; $yy += 26 }
  $y += 154
}
$pen=New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#52677A'),1)
$g.DrawLine($pen,1950,606,2520,606); $pen.Dispose()
DrawText $g '边界' 1964 628 18 '#EAF2F8'
DrawText $g '不写“根本原因 / 唯一原因 / 直接原因”' 1964 656 14 '#F0A868'
DrawText $g '不把三层合并为一条因果链' 1964 686 14 '#F0A868'
DrawText $g 'F23 只作背景：计算不完整' 1964 730 14 '#B9CAD8'
DrawText $g 'F28 来源：NTSB 官方页 + HAR-08/03 p.152 锚点；' 1964 764 13 '#8FA6B8'
DrawText $g '本机 PDF 文本层未读，不声称逐页回读。' 1964 788 13 '#8FA6B8'
$outChk=Join-Path $ev 'P16_three_layer_check.png'
SavePng $bmp $g $outChk

# 5) six cut-point sheets
function NewCutSheet([string]$id, [string[]]$frames, [string[]]$labels, [string]$out) {
  $c=NewCanvas 1920 500; $bmp=$c[0]; $g=$c[1]
  DrawText $g "$id · 段首 / 交界 / 结尾证据" 24 14 26 '#EAF2F8'
  DrawText $g '1920×1080 / 30 fps / 静音；交界处为硬切，未做重叠转场' 24 50 15 '#8FA6B8'
  for ($i=0; $i -lt 3; $i++) {
    $x=$i*640; $y=88
    DrawImageFit $g $frames[$i] $x $y 640 360
    $pen=New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#2B3B4A'),2)
    $g.DrawRectangle($pen,$x,$y,639,359); $pen.Dispose()
    DrawText $g $labels[$i] ($x+10) 454 16 '#C7D6E2'
  }
  SavePng $bmp $g $out
}
NewCutSheet 'P11' @((Join-Path $kf 'P11_f000.png'),(Join-Path $kf 'P11_f539.png'),(Join-Path $kf 'P12_f000.png')) @('P11 段首 f0','P11 段尾 f539','P12 段首 f0（硬切）') (Join-Path $cut 'P11_cut.png')
NewCutSheet 'P12' @((Join-Path $kf 'P12_f000.png'),(Join-Path $kf 'P12_f539.png'),(Join-Path $kf 'P13_f000.png')) @('P12 段首 f0','P12 段尾 f539','P13 段首 f0（硬切）') (Join-Path $cut 'P12_cut.png')
NewCutSheet 'P13' @((Join-Path $kf 'P13_f000.png'),(Join-Path $kf 'P13_f479.png'),(Join-Path $kf 'P14_f000.png')) @('P13 段首 f0','P13 段尾 f479','P14 段首 f0（硬切）') (Join-Path $cut 'P13_cut.png')
NewCutSheet 'P14' @((Join-Path $kf 'P14_f000.png'),(Join-Path $kf 'P14_f479.png'),(Join-Path $kf 'P15_f000.png')) @('P14 段首 f0','P14 段尾 f479','P15 段首 f0（硬切）') (Join-Path $cut 'P14_cut.png')
NewCutSheet 'P15' @((Join-Path $kf 'P15_f000.png'),(Join-Path $kf 'P15_f539.png'),(Join-Path $kf 'P16_f000.png')) @('P15 段首 f0','P15 段尾 f539','P16 段首 f0（硬切）') (Join-Path $cut 'P15_cut.png')
NewCutSheet 'P16' @((Join-Path $kf 'P16_f000.png'),(Join-Path $kf 'P16_f500.png'),(Join-Path $kf 'P16_f719.png')) @('P16 段首 f0','P16 片名 f500','P16 结尾黑场 f719') (Join-Path $cut 'P16_cut.png')

# 6) full 288s boundaries
$full=Join-Path $preview 'full_288s_silent.mp4'
if (Test-Path -LiteralPath $full) {
  $fb=Join-Path $ev 'full_boundaries'
  New-Item -ItemType Directory -Force -Path $fb | Out-Null
  $pairs=@(@(0,'A1 00:00'),@(2580,'A2 01:26'),@(5340,'A3 02:58'),@(7920,'A4 04:24'),@(8639,'END 04:47.97'))
  foreach ($p in $pairs) { ExtractFrame $full ([int]$p[0]) (Join-Path $fb ("full_f{0:D4}.png" -f [int]$p[0])) }
  $c=NewCanvas 1920 330; $bmp=$c[0]; $g=$c[1]
  DrawText $g '完整 288 秒静音版 · 四段边界' 24 12 26 '#EAF2F8'
  for ($i=0; $i -lt 5; $i++) {
    $x=$i*384; $y=58
    DrawImageFit $g (Join-Path $fb ("full_f{0:D4}.png" -f [int]$pairs[$i][0])) $x $y 384 216
    $pen=New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#2B3B4A'),2)
    $g.DrawRectangle($pen,$x,$y,383,215); $pen.Dispose()
    DrawText $g ([string]$pairs[$i][1]) ($x+8) 284 15 '#C7D6E2'
  }
  SavePng $bmp $g (Join-Path $ev 'full_288_boundaries.png')
} else {
  Log 'SKIP full boundaries: full_288s_silent.mp4 not found'
}

Log 'DONE evidence build'
