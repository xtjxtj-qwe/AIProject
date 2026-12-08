#!/usr/bin/env python3
"""Diagnostic: regenerate the P01 text with the R3 P01 seed and compare.

If the result matches the archived R3 P01, the sampling path is reproducible
and the P03/P16 register gap is a model/content effect. If it does not match,
the R3 P01 may have been produced under different conditions.
The output is a diagnostic file only; it never replaces the locked P01.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

R5 = Path(__file__).resolve().parents[1]
R3 = R5.parents[1]
TEXT = "2007 年 8 月 1 日，明尼阿波利斯。一座每天都有车流经过的桥，塌了。"
MODEL = r"F:\t131_r3_models\Qwen3-TTS-12Hz-0.6B-CustomVoice"


def main() -> int:
    torch.manual_seed(131)
    torch.cuda.manual_seed_all(131)
    model = Qwen3TTSModel.from_pretrained(
        MODEL, device_map="cuda:0", dtype=torch.float32, attn_implementation="eager"
    )
    wavs, sr = model.generate_custom_voice(
        text=TEXT,
        speaker="Uncle_Fu",
        language="Chinese",
        do_sample=True,
        top_k=50,
        top_p=0.90,
        temperature=0.75,
        repetition_penalty=1.05,
        max_new_tokens=8192,
    )
    wav = np.asarray(wavs[0], dtype=np.float32)
    out = R5 / "wav/raw/repro_P01_seed131_raw.wav"
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out, wav, sr, subtype="PCM_16")
    ref = R3 / "audio/raw/qwen3tts_unclefu_P01_raw.wav"
    rec = {
        "text_sha256": hashlib.sha256(TEXT.encode("utf-8")).hexdigest(),
        "new_file": str(out),
        "new_sha256": hashlib.sha256(out.read_bytes()).hexdigest(),
        "new_duration_s": round(len(wav) / sr, 6),
        "ref_file": str(ref),
        "ref_sha256": hashlib.sha256(ref.read_bytes()).hexdigest(),
        "ref_duration_s": round(sf.info(ref).frames / sf.info(ref).samplerate, 6),
    }
    rec["byte_identical"] = rec["new_sha256"] == rec["ref_sha256"]
    p = R5 / "logs/11_reproduce_P01.json"
    p.write_text(json.dumps(rec, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(rec, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
