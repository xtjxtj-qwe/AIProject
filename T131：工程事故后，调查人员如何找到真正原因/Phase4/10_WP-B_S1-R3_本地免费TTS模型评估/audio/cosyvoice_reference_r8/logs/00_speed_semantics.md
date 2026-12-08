# R8 工作包A：speed 参数真实行为核验（源码级，非参数名推断）

核验对象：本机 `E:\t131_r3\repos\CosyVoice`，commit `074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc`；
模型 `E:\t131_r3\models\Fun-CosyVoice3-0.5B-2512`。

## 1. 入口签名

`cosyvoice/cli/cosyvoice.py:91`

```
def inference_zero_shot(self, tts_text, prompt_text, prompt_wav, zero_shot_spk_id='', stream=False, speed=1.0, text_frontend=True):
```

`speed` 一路透传到 `self.model.tts(..., speed=speed)`，最终进入 `token2wav`。

## 2. 实际生效位置（CosyVoice3）

`cosyvoice/cli/model.py:425` 定义 `CosyVoice3Model.token2wav(..., speed=1.0)`；生效代码在 `model.py:444-446`：

```
if speed != 1.0:
    assert token_offset == 0 and finalize is True, 'speed change only support non-stream inference mode'
    tts_mel = F.interpolate(tts_mel, size=int(tts_mel.shape[2] / speed), mode='linear')
```

关键判定：

1. **作用对象是 mel 频谱帧轴，不是文本、不是 LLM 采样**。flow 正常生成完整 mel 后，才对时间轴做线性插值，再交给 HiFiGAN 声码器。
2. **只在非流式整段推理时生效**（`token_offset == 0 and finalize is True`）。本轮全部使用 `stream=False`，满足条件；若改流式，speed 会被断言拒绝，不会静默失效。
3. **不改变采样率、不改变每帧频谱**，因此不产生整体移调（不是 pitch shift），也不改变音色基频包络；变化是“帧序列被压缩”，停顿、辅音过渡、瞬态一并被压缩。
4. **时长落在 mel 帧栅格上**：`cosyvoice3.yaml` 中 `sample_rate: 24000`、`hop_size: 480`、`token_mel_ratio: 2`，即 1 mel 帧 = 480/24000 = **20 ms**；输出长度 = `int(帧数 / speed) × 20 ms`，存在向下取整，实测必须复核，不能按时长估算。
5. **线性插值会带来瞬态平滑**：倍率越大，齿音、爆破音越容易发闷；这是本参数唯一的自然度代价来源，不能在后期用 EQ/压缩掩盖。

## 3. 可用范围

源码没有对 speed 做上下限校验（无 clamp、无断言范围），实际可用范围由自然度决定，而不是由代码限制。
本轮按任务书只测试 Cue 硬上限所需的最低合理倍率，不做倍率扫描。

## 4. 与 R7 的差异

R7 使用 `speed=1.0`，走 `speed != 1.0` 分支之外，即完全不插值；R8 仅改变该参数，模型、权重、参考音频、参考文本、seed、精度、workaround 全部保持不变。

## 5. 结论

`speed` 是**真实的、非流式的 mel 时间轴压缩**，保音高、不保瞬态；能满足 Cue 时长，但自然度必须由人耳判定，不能由指标宣布通过。
