# public/audio 说明

ASSET-01 起不是空目录。当前包含：

- 9 条 cue：`vo-01-zh.wav`、`vo-02-zh.wav`、`bgm-01.wav`、`amb-01.wav`、`sfx-01.wav`…`sfx-05.wav`
- 4 条预母带分轨：`stem-vo.wav`、`stem-bgm.wav`、`stem-ambience.wav`、`stem-sfx.wav`
- 完整混音：`countdown-15s-master.wav`
- 试听/候选：`dry/`、`candidates/`、`previews/`

全部为 `15.000s / 48kHz / 24-bit / 立体声`。`src/data/audio-manifest.json` 同时登记 9 条 cue 与 `master`：

```json
{
  "master": "audio/countdown-15s-master.wav",
  "files": {
    "VO-01": "audio/vo-01-zh.wav",
    "BGM-01": "audio/bgm-01.wav"
  }
}
```

`src/audio/AudioLayer.tsx` 的交付默认 `mix="master"`，直接播放完整母带；`mix="stems"` 只用于 Studio 分轨试听。未登记不会报错，也不会出声。
