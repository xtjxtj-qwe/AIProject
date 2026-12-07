$ErrorActionPreference = 'Stop'
$root = 'G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase4\05_WP-A_第三幕与结尾P11-P16'
Set-Location -LiteralPath $root
$ff = 'C:\Users\lms89\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe'
$ffp = 'C:\Users\lms89\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe'
$logs = Join-Path $root 'logs'
$preview = Join-Path $root 'preview'
$report = Join-Path $root 'report'
$files = @('P11.mp4','P12.mp4','P13.mp4','P14.mp4','P15.mp4','P16.mp4','A3_act3_02-58_04-24.mp4','A4_end_04-24_04-48.mp4','full_288s_silent.mp4')

$summary = [System.Collections.Generic.List[string]]::new()
$summary.Add("# 技术检查摘要 $(Get-Date -Format o)")

# Specs + audio streams
$specLines = [System.Collections.Generic.List[string]]::new()
$specLines.Add('file|codec|width|height|fps|frames|duration|pix_fmt|bytes|audio_streams|sha256')
foreach ($n in $files) {
  $f = Join-Path $preview $n
  $j = & $ffp -v error -show_entries stream=index,codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt,nb_frames,duration -show_entries format=size,duration -of json $f | ConvertFrom-Json
  $v = $j.streams | Where-Object { $_.codec_type -eq 'video' } | Select-Object -First 1
  $a = @($j.streams | Where-Object { $_.codec_type -eq 'audio' })
  $hash = (Get-FileHash -LiteralPath $f -Algorithm SHA256).Hash
  $specLines.Add(($n,$v.codec_name,$v.width,$v.height,$v.r_frame_rate,$v.nb_frames,$v.duration,$v.pix_fmt,(Get-Item -LiteralPath $f).Length,$a.Count,$hash) -join '|')
  $summary.Add("SPEC $n frames=$($v.nb_frames) dur=$($v.duration) size=$((Get-Item -LiteralPath $f).Length) audio=$($a.Count) sha256=$hash")
}
Set-Content -LiteralPath (Join-Path $logs 'ffprobe_specs.txt') -Value $specLines -Encoding utf8

# A1/A2 baseline
$a1='G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase4\02_WP-A_第一幕P01-P05\preview\A1_act1_00-00_01-26.mp4'
$a2='G:\mywork\AI\Motion\project\T131：工程事故后，调查人员如何找到真正原因\Phase4\04_WP-A_第二幕P06-P10\preview\A2_act2_01-26_02-58.mp4'
$h1=(Get-FileHash -LiteralPath $a1 -Algorithm SHA256).Hash
$h2=(Get-FileHash -LiteralPath $a2 -Algorithm SHA256).Hash
$summary.Add("A1_BASELINE_SHA256=$h1")
$summary.Add("A2_BASELINE_SHA256=$h2")
$summary.Add("A1_BYTES=$((Get-Item -LiteralPath $a1).Length)")
$summary.Add("A2_BYTES=$((Get-Item -LiteralPath $a2).Length)")

# Decode every deliverable
$decodeLines = [System.Collections.Generic.List[string]]::new()
foreach ($n in $files) {
  $f = Join-Path $preview $n
  $lg = Join-Path $logs ("decode_" + ($n -replace '\.[^.]+$','') + ".log")
  & $ff -y -hide_banner -loglevel error -i $f -map 0:v:0 -f null - 2> $lg
  $code = $LASTEXITCODE
  $decodeLines.Add("$n|$code|$lg")
  $summary.Add("DECODE $n exit=$code")
}
Set-Content -LiteralPath (Join-Path $logs 'decode_exit_codes.txt') -Value $decodeLines -Encoding utf8

# blackdetect on A3, A4, full
$bdLines = [System.Collections.Generic.List[string]]::new()
foreach ($n in @('P11.mp4','P12.mp4','P13.mp4','P14.mp4','P15.mp4','P16.mp4','A3_act3_02-58_04-24.mp4','A4_end_04-24_04-48.mp4','full_288s_silent.mp4')) {
  $f = Join-Path $preview $n
  $lg = Join-Path $logs ("blackdetect_" + ($n -replace '\.[^.]+$','') + ".log")
  & $ff -y -hide_banner -nostats -i $f -vf "blackdetect=d=0.05:pix_th=0.10" -an -f null - 2> $lg
  $code = $LASTEXITCODE
  $hits = @(Select-String -LiteralPath $lg -Pattern 'blackdetect' -SimpleMatch)
  $bdLines.Add("$n|exit=$code|events=$($hits.Count)|$lg")
  foreach ($h in $hits) { $bdLines.Add('  ' + $h.Line.Trim()) }
  $summary.Add("BLACKDETECT $n exit=$code events=$($hits.Count)")
}
Set-Content -LiteralPath (Join-Path $logs 'blackdetect_summary.txt') -Value $bdLines -Encoding utf8

# pure blackframe count on A3/A4/full
$bfLines = [System.Collections.Generic.List[string]]::new()
foreach ($n in @('A3_act3_02-58_04-24.mp4','A4_end_04-24_04-48.mp4','full_288s_silent.mp4')) {
  $f = Join-Path $preview $n
  $lg = Join-Path $logs ("blackframe_" + ($n -replace '\.[^.]+$','') + ".log")
  & $ff -y -hide_banner -nostats -i $f -vf "blackframe=amount=100:threshold=16" -an -f null - 2> $lg
  $code = $LASTEXITCODE
  $count = @(Select-String -LiteralPath $lg -Pattern 'frame:' -SimpleMatch).Count
  $bfLines.Add("$n|exit=$code|blackframe_frames=$count|$lg")
  $summary.Add("BLACKFRAME100/16 $n exit=$code frames=$count")
}
Set-Content -LiteralPath (Join-Path $logs 'blackframe_summary.txt') -Value $bfLines -Encoding utf8

# per-frame luma on full
$lumaTxt = Join-Path $logs 'luma_full.txt'
& $ff -y -hide_banner -nostats -i (Join-Path $preview 'full_288s_silent.mp4') -vf "signalstats,metadata=print:file=logs/luma_full.txt" -an -f null - 2> (Join-Path $logs 'luma_full_ffmpeg.log')
$lumaExit = $LASTEXITCODE
$summary.Add("LUMA full exit=$lumaExit")
$rows = [System.Collections.Generic.List[object]]::new()
$cur = -1
$pending = @{}
foreach ($line in Get-Content -LiteralPath $lumaTxt) {
  if ($line -match '^frame:(\d+)') {
    if ($cur -ge 0 -and $pending.ContainsKey('YAVG') -and $pending.ContainsKey('YMIN') -and $pending.ContainsKey('YMAX')) {
      if ($rows.Count -eq $cur) { $rows.Add([pscustomobject]@{frame=$cur;YAVG=$pending.YAVG;YMIN=$pending.YMIN;YMAX=$pending.YMAX}) }
    }
    $cur = [int]$matches[1]
    $pending = @{}
  }
  elseif ($line -match 'lavfi\.signalstats\.YAVG=([0-9.]+)') { $pending.YAVG=[double]$matches[1] }
  elseif ($line -match 'lavfi\.signalstats\.YMIN=([0-9.]+)') { $pending.YMIN=[double]$matches[1] }
  elseif ($line -match 'lavfi\.signalstats\.YMAX=([0-9.]+)') { $pending.YMAX=[double]$matches[1] }
}
if ($cur -ge 0 -and $pending.ContainsKey('YAVG') -and $pending.ContainsKey('YMIN') -and $pending.ContainsKey('YMAX')) {
  if ($rows.Count -eq $cur) { $rows.Add([pscustomobject]@{frame=$cur;YAVG=$pending.YAVG;YMIN=$pending.YMIN;YMAX=$pending.YMAX}) }
}
$rows | Export-Csv -LiteralPath (Join-Path $logs 'luma_full.csv') -NoTypeInformation -Encoding utf8
$vals = @($rows | ForEach-Object { $_.YAVG })
$summary.Add("LUMA rows=$($rows.Count) YAVG_MIN=$(($vals | Measure-Object -Minimum).Minimum) YAVG_MAX=$(($vals | Measure-Object -Maximum).Maximum) YAVG_MEAN=$([math]::Round(($vals | Measure-Object -Average).Average,4))")
$low = @($rows | Where-Object { $_.YAVG -lt 16 })
$summary.Add("LUMA_LT16_COUNT=$($low.Count)")
$summary.Add("LUMA_LT16_FRAMES=" + (($low | Select-Object -First 40 | ForEach-Object { $_.frame }) -join ','))
# contiguous ranges below 16
$ranges = @()
if ($low.Count -gt 0) {
  $start=$low[0].frame; $prev=$start
  if ($low.Count -eq 1) { $ranges += "$start-$prev" }
  else {
    foreach ($r in $low[1..($low.Count-1)]) {
      if ($r.frame -ne $prev+1) { $ranges += "$start-$prev"; $start=$r.frame }
      $prev=$r.frame
    }
    $ranges += "$start-$prev"
  }
}
$summary.Add("LUMA_LT16_RANGES=" + ($ranges -join ';'))
# P16 last 24 frames in full (P16 starts 7920)
$p16last = @($rows | Where-Object { $_.frame -ge 8616 -and $_.frame -le 8639 })
$summary.Add("FULL_P16_LAST24 YAVG_MIN=$(($p16last | Measure-Object YAVG -Minimum).Minimum) YAVG_MAX=$(($p16last | Measure-Object YAVG -Maximum).Maximum)")

# P16 last 24 direct
$p16Txt = Join-Path $logs 'luma_p16_last24.txt'
& $ff -y -hide_banner -nostats -i (Join-Path $preview 'P16.mp4') -vf "trim=start_frame=696:end_frame=720,setpts=PTS-STARTPTS,signalstats,metadata=print:file=logs/luma_p16_last24.txt" -an -f null - 2> (Join-Path $logs 'luma_p16_last24_ffmpeg.log')
$p16Exit=$LASTEXITCODE
$p16vals = @()
foreach ($line in Get-Content -LiteralPath $p16Txt) { if ($line -match 'lavfi\.signalstats\.YAVG=([0-9.]+)') { $p16vals += [double]$matches[1] } }
$summary.Add("P16_LAST24 exit=$p16Exit count=$($p16vals.Count) YAVG_MIN=$(($p16vals | Measure-Object -Minimum).Minimum) YAVG_MAX=$(($p16vals | Measure-Object -Maximum).Maximum)")

# source-level geometry / P16 checks
$src = Join-Path $root 'src'
$model = Get-Content -LiteralPath (Join-Path $src 'components\ModelPanelWpa.tsx') -Raw
$cond = Get-Content -LiteralPath (Join-Path $src 'scenes\ConditionShot.tsx') -Raw
$p13 = Get-Content -LiteralPath (Join-Path $src 'scenes\P13FlatCondition.tsx') -Raw
$p14 = Get-Content -LiteralPath (Join-Path $src 'scenes\P14BowedCondition.tsx') -Raw
$p16 = Get-Content -LiteralPath (Join-Path $src 'scenes\P16Conclusion.tsx') -Raw
$checks = [System.Collections.Generic.List[string]]::new()
$checks.Add("HERO_COUNT=" + ([regex]::Matches($model,'x:\s*414,\s*y:\s*58,\s*k:\s*1\.95').Count))
$checks.Add("P13_BOWED_FALSE=" + ($p13 -match 'bowed=\{false\}'))
$checks.Add("P14_BOWED_SHORTHAND=" + ($p14 -match '(?m)^\s*bowed\s*$'))
$checks.Add("P14_HAS_NO_FALSE=" + (-not ($p14 -match 'bowed=\{false\}')))
$checks.Add("P13_CONDITIONSHOT=" + ($p13 -match '<ConditionShot'))
$checks.Add("P14_CONDITIONSHOT=" + ($p14 -match '<ConditionShot'))
$checks.Add("P13_HAS_BRIDGE_EAST=" + ($p13 -match '桥内侧'))
$checks.Add("P14_HAS_BRIDGE_WEST=" + ($p14 -match '桥外侧'))
$checks.Add("P16_HAS_PROBABLE=" + ($p16 -match '可能原因'))
$checks.Add("P16_HAS_DESIGN_FACTORS=" + ($p16 -match '促成设计错误的因素'))
$checks.Add("P16_HAS_ACCIDENT_FACTORS=" + ($p16 -match '促成事故的因素'))
$checks.Add("P16_FORBIDDEN_ROOT=" + ($p16 -match '根本原因'))
$checks.Add("P16_FORBIDDEN_ONLY=" + ($p16 -match '唯一原因'))
$checks.Add("P16_FORBIDDEN_DIRECT=" + ($p16 -match '直接原因'))
$checks.Add("P16_HAS_F28=" + ($p16 -match 'F28'))
$checks.Add("P16_HAS_F24=" + ($p16 -match 'F24'))
$checks.Add("P16_HAS_F25=" + ($p16 -match 'F25'))
$summary.AddRange([string[]]$checks)
Set-Content -LiteralPath (Join-Path $logs 'source_checks.txt') -Value $checks -Encoding utf8

# write summary
Set-Content -LiteralPath (Join-Path $logs 'tech_check_summary.txt') -Value $summary -Encoding utf8
$summary | ForEach-Object { $_ }
