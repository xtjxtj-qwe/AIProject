# public/audio 说明

本轮为空。音频就绪后把 wav 放这里，并在 `src/data/audio-manifest.json` 登记：

```json
{
  "files": {
    "VO-01": "audio/vo-01-zh.wav",
    "BGM-01": "audio/bgm-01.wav"
  }
}
```

`src/audio/AudioLayer.tsx` 只渲染已登记的 cue；未登记不会报错，也不会出声。
