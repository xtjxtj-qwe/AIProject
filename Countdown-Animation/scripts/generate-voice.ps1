#requires -Version 7.0
<#
  用 Windows 自带 SAPI 生成两句对白的候选与干声。
  不依赖网络、API Key、付费订阅；音色来自本机已安装的 Microsoft SAPI 5 声音。
  输出：
    assets/audio/vo-src/            原始合成（保留，便于复核）
    public/audio/dry/               去静音后的干声（默认方案）
    public/audio/candidates/        两组候选，均可直接试听
#>
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$srcDir = Join-Path $root 'assets/audio/vo-src'
$dryDir = Join-Path $root 'public/audio/dry'
$candDir = Join-Path $root 'public/audio/candidates'
New-Item -ItemType Directory -Force -Path $srcDir, $dryDir, $candDir | Out-Null

Add-Type -AssemblyName System.Speech

$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(
  48000,
  [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,
  [System.Speech.AudioFormat.AudioChannel]::Mono
)

# name / voice / rate / text / raw output / trimmed output
$jobs = @(
  @{name='vo-01-kang-r2'; voice='Microsoft Kangkang'; rate=-2; text='那是什么？'; out=(Join-Path $srcDir 'vo-01-kang-r2.wav')},
  @{name='vo-01-kang-r1'; voice='Microsoft Kangkang'; rate=-1; text='那是什么？'; out=(Join-Path $srcDir 'vo-01-kang-r1.wav')},
  @{name='vo-02-hui-r3'; voice='Microsoft Huihui'; rate=-3; text='轮到你了。'; out=(Join-Path $srcDir 'vo-02-hui-r3.wav')},
  @{name='vo-02-hui-r2'; voice='Microsoft Huihui'; rate=-2; text='轮到你了。'; out=(Join-Path $srcDir 'vo-02-hui-r2.wav')}
)

foreach ($job in $jobs) {
  $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
  $synth.SelectVoice($job.voice)
  $synth.Rate = $job.rate
  $synth.Volume = 92
  $synth.SetOutputToWaveFile($job.out, $fmt)
  $synth.Speak($job.text)
  $synth.Dispose()
  Write-Host "raw  $($job.name)"
}

# 只去掉首尾静音，不切句内停顿；areverse 两次是为了安全地裁掉尾部。
$trimFilter = 'silenceremove=start_periods=1:start_silence=0.02:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,aresample=48000'

function Trim-Wav([string]$inPath, [string]$outPath) {
  & ffmpeg -y -hide_banner -loglevel error -i $inPath -af $trimFilter -ar 48000 -ac 1 -c:a pcm_s24le $outPath
}

# 默认方案：Kangkang 男声（VO-01）+ Huihui 女声（VO-02），音色/性别清晰区分。
Trim-Wav (Join-Path $srcDir 'vo-01-kang-r2.wav') (Join-Path $dryDir 'vo-01-zh.wav')
Trim-Wav (Join-Path $srcDir 'vo-02-hui-r3.wav') (Join-Path $dryDir 'vo-02-zh.wav')

# 候选：同一本地音色不同语速，仍然合法、可复现，不伪装成不同演员。
Trim-Wav (Join-Path $srcDir 'vo-01-kang-r2.wav') (Join-Path $candDir 'vo-01-candidate-a-kang-r2.wav')
Trim-Wav (Join-Path $srcDir 'vo-01-kang-r1.wav') (Join-Path $candDir 'vo-01-candidate-b-kang-r1.wav')
Trim-Wav (Join-Path $srcDir 'vo-02-hui-r3.wav') (Join-Path $candDir 'vo-02-candidate-a-hui-r3.wav')
Trim-Wav (Join-Path $srcDir 'vo-02-hui-r2.wav') (Join-Path $candDir 'vo-02-candidate-b-hui-r2.wav')

Get-ChildItem $dryDir, $candDir -Filter *.wav | ForEach-Object {
  $d = & ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 $_.FullName
  Write-Host ("{0}: {1:N3}s" -f $_.Name, [double]$d)
}
