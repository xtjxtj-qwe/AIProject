# -*- coding: utf-8 -*-
"""S2 工作包C：ASR 辅助核对（提示性，不替代人耳）。

Whisper small（本地缓存，GPU）逐条转写 44 段标准化 WAV，
与 V1.3 锁定正文做归一化字符级相似度比较，并检查关键术语是否出现。
输出：similarity / asr_text / 关键词命中 / flag。
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
import whisper
from scipy.signal import resample_poly

PUNCT = r"[\s，。！？、；：,.!?;:\"'“”‘’（）()《》<>—\-–]"


def norm(t: str) -> str:
    return re.sub(PUNCT, "", t).lower()


KEY_TERMS = {
    "P03-S01": ["桁架"], "P03-S02": ["一百四十米", "主跨"],
    "P06-S01": ["桁架桥"], "P06-S03": ["节点", "节点板"],
    "P07-S01": ["u10", "u十", "节点板"],
    "P09-S01": ["零点六九", "零点八一", "两厘米"],
    "P10-S02": ["十六", "七个", "五个", "两个"],
    "P16-S01": ["ntsb"],
    "P16-S02": ["u10", "u十", "节点板"],
    "P16-S03": ["改造", "荷载"],
    "P16-S04": ["设计审查", "质量控制"],
    "P16-S05": ["检查", "荷载评级"],
}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--metadata", required=True)
    ap.add_argument("--std-dir", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--model", default="small")
    ap.add_argument("--download-root", default=str(Path.home() / ".cache" / "whisper"))
    args = ap.parse_args()

    meta = json.loads(Path(args.metadata).read_text(encoding="utf-8"))
    model = whisper.load_model(args.model, download_root=args.download_root, device="cuda")
    rows = []
    for item in meta["items"]:
        cue = item["cue_id"]
        p = Path(args.std_dir) / f"{cue}_48k24.wav"
        audio, sr = sf.read(str(p), dtype="float32", always_2d=True)
        mono = audio.mean(axis=1)
        if sr != 16000:
            g = np.gcd(int(sr), 16000)
            mono = resample_poly(mono, 16000 // g, int(sr) // g).astype("float32")
        res = model.transcribe(mono, language="zh", fp16=False, verbose=False)
        text = res.get("text", "").strip()
        ref = norm(item["text"])
        hyp = norm(text)
        sim = round(difflib.SequenceMatcher(None, ref, hyp).ratio(), 3)
        missing = [k for k in KEY_TERMS.get(cue, []) if norm(k) not in hyp]
        flag = "ok"
        if sim < 0.6:
            flag = "low_similarity"
        elif missing:
            flag = "term_missing"
        rows.append({
            "cue_id": cue, "segment": item["segment"], "ref_text": item["text"],
            "asr_text": text, "similarity": sim, "missing_terms": missing,
            "flag": flag, "duration_s": round(len(mono) / 16000, 3),
        })
        print(json.dumps({k: rows[-1][k] for k in ("cue_id", "similarity", "flag", "asr_text")},
                         ensure_ascii=False), flush=True)

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"n": len(rows), "flagged": [r["cue_id"] for r in rows if r["flag"] != "ok"]},
                     ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
