Add-Type -AssemblyName System.Speech

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'public\audio\09\vo'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$lines = @(
  @{id='vo09-01-clerk'; text='要袋子吗？'; voice='Microsoft Kangkang'; rate=1; volume=96},
  @{id='vo09-02-chen'; text='那是什么？'; voice='Microsoft Kangkang'; rate=0; volume=100},
  @{id='vo09-03-chen'; text='别看上面！'; voice='Microsoft Kangkang'; rate=-1; volume=100},
  @{id='vo09-04-su'; text='什么？'; voice='Microsoft Huihui'; rate=1; volume=94},
  @{id='vo09-05-voice'; text='轮到你了。'; voice='Microsoft Huihui'; rate=-3; volume=88},
  @{id='vo09-06-chen'; text='我抓住你了。'; voice='Microsoft Kangkang'; rate=-2; volume=100}
)

$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(
  48000,
  [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,
  [System.Speech.AudioFormat.AudioChannel]::Mono
)

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
foreach ($line in $lines) {
  $synth.SelectVoice($line.voice)
  $synth.Rate = $line.rate
  $synth.Volume = $line.volume
  $path = Join-Path $outDir ($line.id + '.wav')
  $synth.SetOutputToWaveFile($path, $format)
  $synth.Speak($line.text)
  $synth.SetOutputToNull()
  $info = Get-Item $path
  Write-Output ("{0} {1} bytes" -f $info.Name, $info.Length)
}
$synth.Dispose()
