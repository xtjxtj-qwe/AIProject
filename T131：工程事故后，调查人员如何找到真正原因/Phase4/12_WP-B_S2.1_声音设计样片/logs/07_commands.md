# S2.1 运行命令与工具记录

环境：Windows／PowerShell 7.6.4；Python 3.12（`E:\t131_r3\envs\qwen3tts\Scripts\python.exe`，numpy／scipy／soundfile／pyloudnorm）；ffmpeg n7.1（Remotion 随附构建，仅含 libx264／aac／pcm／mjpeg，无 tile／overlay／drawtext 滤镜，无 rawvideo 封装器）。

## 1. 停顿检测

```powershell
& $py -u tools\analyze_pauses.py `
  --track "...\Phase4\11_WP-B_S2_CosyVoice3正式旁白制作\audio\preview\S2_288s_旁白整轨_48k24.wav" `
  --cues  "...\Phase4\11_WP-B_S2_CosyVoice3正式旁白制作\manifest\44Cue_voice_manifest.csv" `
  --out-json logs\01_pause_intervals.json `
  --out-csv  report\_pause_table.csv
```

输出（`logs/02_pause_analysis.log`）：

```json
{"count": 17, "ge4s": 8, "longest": 10.86, "digital_silence": 17}
```

## 2. 画面抽帧与联系图

```powershell
# 17 个停顿中点帧（640×360）
& $ffmpeg -ss <t> -i full_288s_silent.mp4 -frames:v 1 -vf scale=640:-1 -q:v 3 preview\frames\gapNN.jpg

# 全片联系图（每 8 s 共 36 帧）与 17 帧联系图
& $py tools\make_sheet_chrome.py --items-json ... --cols 6 --cell-w 320 --cell-h 180 `
  --out preview\frames\whole_contact_8s.png
& $py tools\make_sheet_chrome.py --items-json ... --cols 3 --cell-w 640 --cell-h 360 `
  --out preview\frames\gaps_contact.png
```

说明：本机 ffmpeg 精简构建无 `tile`／`hstack`／`drawtext`，QC 环境也无 Pillow，因此联系图改用本机 Chrome headless 对本地 HTML 排版截图；不引入任何新依赖，不上传任何素材。

## 3. 声音合成与混音

```powershell
& $py -u tools\build_sound_design.py
```

输出（`logs/03_mix_params.json`）：样片段 206.4–240.4 s；48 kHz／2 ch／PCM_24；gains voice 1.0／amb 1.26／mus 2.82／sfx 1.0；mix peak −3.81 dBFS。

## 4. 渲染

```powershell
& $ffmpeg -y -ss 206.4 -t 34 `
  -i "...\Phase4\05_WP-A_第三幕与结尾P11-P16\preview\full_288s_silent.mp4" `
  -i "audio\preview\声音设计样片_音频.wav" `
  -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r 30 `
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart `
  "preview\声音设计样片_画面同步.mp4"
```

## 5. 技术 QC

```powershell
& $py -u tools\qc_sample.py
```

关键输出（`logs/05_qc.json`）：1920×1080／30 fps／1020 帧／34.000 s；AAC 48 kHz stereo；`decode_returncode=0`；偏移 0 样本；峰值 −4.08 dBFS；TP −4.08 dBTP；LUFS-I −26.09；削波 0；DC 1.04×10⁻⁵；AAC 往返 SNR 28.65 dB；停顿区间零样本 0%。

## 6. 分段电平与哈希

```powershell
& $py -c "... 分段 RMS/峰值、最大样本差、首尾 50 ms ..."   # → logs/06_section_levels.json
Get-ChildItem -Recurse -File | ForEach-Object { Get-FileHash -Algorithm SHA256 $_ }
```

## 7. 清理

已删除中间产物（非交付）：`preview/frames/_sheet/`、`preview/frames/sample/`、`preview/frames/*.html`、`logs/_items_*.json`、`report/_pause_table.csv`、`tools/make_contact_sheet.py`。
