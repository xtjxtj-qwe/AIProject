# -*- coding: utf-8 -*-
"""T131 WP-B S2：44 Cue 正式旁白生成（CosyVoice3 + P01 参考音）。

路线与 R7/R8 完全一致，只把"一条样音"换成"44 条 Cue"：
  inference_zero_shot(tts_text, prompt_text, prompt_wav, stream=False,
                      speed=..., text_frontend=False)
固定：同一模型 Fun-CosyVoice3-0.5B-2512、同一 P01 参考音、同一参考文本、
seed 131、float32、HiFiGAN 在 CPU、wetext 本地直通 stub。

两轮生成策略（每条 Cue 最多两次）：
  take1: speed = 1.00（P03 段落 1.10、P16 段落 1.20，沿用 R8 已听过的速度）
         用于实测自然时长 D0，不当作交付件；
  take2: 仅当 take1 超过 Cue 窗口时才做，speed = D0 / (窗口 × 0.97)，
         按 mel 帧轴 int(frames/speed)×20 ms 估算后向上取两位小数。
  选件优先级：窗口内且 take2 存在 -> take2；否则 take1（若在窗口内）；
  两次都超窗 -> 取更接近窗口的一条并标 over_window，绝不剪词尾/删字/压停顿。

不做：重采样变速、time-stretch、EQ/压缩/降噪/混响、音高变换、换模型。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import platform
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

# --- GTX 1060 SDPA fallback（同 R3/R7/R8）---
if torch.cuda.is_available():
    torch.backends.cuda.enable_flash_sdp(False)
    torch.backends.cuda.enable_mem_efficient_sdp(False)
    torch.backends.cuda.enable_math_sdp(True)

# --- HiFiGAN STFT/ISTFT 走 CPU（cuFFT 0xC0000005 绕行，同 R3/R7/R8）---
_ORIG_STFT = torch.stft
_ORIG_ISTFT = torch.istft


def _cpu_stft(input, *args, **kwargs):
    if input.is_cuda:
        args = tuple(a.cpu() if torch.is_tensor(a) else a for a in args)
        kwargs = {k: (v.cpu() if torch.is_tensor(v) else v) for k, v in kwargs.items()}
        return _ORIG_STFT(input.float().cpu(), *args, **kwargs).to(input.device)
    return _ORIG_STFT(input, *args, **kwargs)


def _cpu_istft(input, *args, **kwargs):
    if input.is_cuda:
        args = tuple(a.cpu() if torch.is_tensor(a) else a for a in args)
        kwargs = {k: (v.cpu() if torch.is_tensor(v) else v) for k, v in kwargs.items()}
        x = input.to(torch.complex64).cpu() if input.is_complex() else input.float().cpu()
        return _ORIG_ISTFT(x, *args, **kwargs).to(input.device)
    return _ORIG_ISTFT(input, *args, **kwargs)


torch.stft = _cpu_stft
torch.istft = _cpu_istft

THIS = Path(__file__).resolve()
S2_ROOT = THIS.parents[1]
T131 = S2_ROOT.parents[1]
R3_EVAL_DIR = T131 / "Phase4/10_WP-B_S1-R3_本地免费TTS模型评估"

MEL_HOP_S = 0.02      # 24 kHz, hop 480, token_mel_ratio 2 -> 20 ms / mel frame
FILL_TARGET = 0.97    # 目标填充率，给帧取整留余量
SPEED_MIN = 1.00
SPEED_MAX = 1.50
SEED = 131


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def plan_speed(take1_duration: float, take1_speed: float, window: float) -> float:
    """由 take1（可能已带 speed）反推 speed=1.0 的等效时长，再算目标 speed。

    speed 是 mel 帧轴线性压缩，近似 duration(speed) = D0 / speed；
    因此 D0 = take1_duration * take1_speed。
    """
    d0 = take1_duration * take1_speed
    need = d0 / (window * FILL_TARGET)
    return round(min(SPEED_MAX, max(SPEED_MIN, need)), 2)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cosy-repo", default=r"E:\t131_r3\repos\CosyVoice")
    ap.add_argument("--model-dir", default=r"E:\t131_r3\models\Fun-CosyVoice3-0.5B-2512")
    ap.add_argument("--prompt-wav", default=str(
        R3_EVAL_DIR / "audio/standardized/qwen3tts_unclefu_P01_48k24.wav"))
    ap.add_argument("--narration-cues", default=str(R3_EVAL_DIR / "config/narration_cues.json"))
    ap.add_argument("--manifest", default=str(S2_ROOT / "manifest/44Cue_authoritative.json"))
    ap.add_argument("--out-root", default=str(S2_ROOT / "audio"))
    ap.add_argument("--only", default="", help="逗号分隔 cue_id；空=全部 44 条")
    ap.add_argument("--pass", dest="which_pass", default="both", choices=["both", "1", "2"])
    args = ap.parse_args()

    cosy_repo = Path(args.cosy_repo)
    sys.path.insert(0, str(cosy_repo))
    sys.path.insert(0, str(cosy_repo / "third_party" / "Matcha-TTS"))
    sys.path.insert(0, str(R3_EVAL_DIR / "tools" / "wetext_stub"))

    from cosyvoice.cli.cosyvoice import AutoModel  # noqa: E402

    man = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    cues = man["cues"]
    if args.only:
        wanted = {s.strip() for s in args.only.split(",") if s.strip()}
        cues = [c for c in cues if c["cue_id"] in wanted]
    if not cues:
        raise RuntimeError("no cues selected")

    nc = json.loads(Path(args.narration_cues).read_text(encoding="utf-8"))
    by_id = {s["id"]: s for s in nc["segments"]}
    prompt_wav = Path(args.prompt_wav)
    prompt_transcript = by_id["P01"]["text"]
    prompt_prefix = "You are a helpful assistant.<|endofprompt|>"
    prompt_text = prompt_prefix + prompt_transcript

    torch.manual_seed(SEED)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(SEED)

    t_load = time.time()
    model = AutoModel(model_dir=args.model_dir, fp16=False)
    load_s = round(time.time() - t_load, 2)
    print(f"LOAD_OK {load_s}s sr={model.sample_rate}", flush=True)

    model.model.hift.to("cpu")
    _orig_hift = model.model.hift.inference

    def _hift_cpu(speech_feat, cache_source=None, **kwargs):
        feat = speech_feat.float().cpu()
        cache = cache_source.float().cpu() if torch.is_tensor(cache_source) else cache_source
        ck = dict(kwargs)
        if cache is not None:
            ck["cache_source"] = cache
        res = _orig_hift(speech_feat=feat, **ck)
        speech, source = res
        return speech.to(speech_feat.device), source.to(speech_feat.device)

    model.model.hift.inference = _hift_cpu

    raw_dir = Path(args.out_root) / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)
    jsonl = S2_ROOT / "logs/03_generation_items.jsonl"
    jsonl.parent.mkdir(parents=True, exist_ok=True)

    meta = {
        "task": "T131-WPB-S2-COSYVOICE-FULL-VO",
        "route": "cosyvoice3.inference_zero_shot (同 R7/R8)",
        "model": "Fun-CosyVoice3-0.5B-2512",
        "model_dir": args.model_dir,
        "repo": str(cosy_repo),
        "repo_commit": "074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc",
        "prompt_wav": str(prompt_wav),
        "prompt_wav_sha256": sha256_file(prompt_wav),
        "prompt_transcript": prompt_transcript,
        "prompt_text_model": prompt_text,
        "prompt_text_model_sha256": sha256_text(prompt_text),
        "prompt_origin": "P01 Qwen3-TTS AI 合成音，非真人录音",
        "seed": SEED,
        "precision": "float32",
        "vocoder_device": "cpu",
        "sample_rate": model.sample_rate,
        "text_frontend": False,
        "mel_frame_ms": MEL_HOP_S * 1000,
        "fill_target": FILL_TARGET,
        "speed_range": [SPEED_MIN, SPEED_MAX],
        "fps": man["fps"],
        "cue_count": len(cues),
        "load_seconds": load_s,
        "system": {
            "platform": platform.platform(),
            "python": sys.version.split()[0],
            "cuda": torch.cuda.is_available(),
            "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
        },
        "items": [],
    }

    def run_one(cue: dict, take: int, speed: float) -> dict:
        torch.manual_seed(SEED)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(SEED)
            torch.cuda.reset_peak_memory_stats()
        t0 = time.time()
        chunks = []
        for out in model.inference_zero_shot(
            tts_text=cue["text"], prompt_text=prompt_text, prompt_wav=str(prompt_wav),
            stream=False, speed=float(speed), text_frontend=False,
        ):
            chunks.append(out["tts_speech"].detach().cpu())
        if not chunks:
            raise RuntimeError(f"empty generation {cue['cue_id']} take{take}")
        wav = torch.cat(chunks, dim=1).squeeze(0).numpy()
        if wav.size == 0:
            raise RuntimeError(f"zero-length {cue['cue_id']} take{take}")
        gen_s = round(time.time() - t0, 2)
        name = f"{cue['cue_id']}_take{take}_speed{speed:.2f}_raw.wav"
        path = raw_dir / name
        sf.write(path, wav, model.sample_rate, subtype="PCM_16")
        rec = {
            "cue_id": cue["cue_id"], "segment": cue["segment"], "take": take,
            "speed": round(float(speed), 2), "text": cue["text"],
            "text_sha256": cue["text_sha256"], "char_count": cue["char_count"],
            "file": str(path), "rel_file": f"audio/raw/{name}",
            "sha256": sha256_file(path), "frames": int(len(wav)),
            "duration_s": round(len(wav) / model.sample_rate, 3),
            "peak_linear": round(float(np.abs(wav).max()), 6),
            "gen_seconds": gen_s,
            "gpu_max_alloc_mb": round(torch.cuda.max_memory_allocated() / 2**20, 1)
            if torch.cuda.is_available() else None,
        }
        with jsonl.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
        print(json.dumps({k: rec[k] for k in ("cue_id", "take", "speed", "duration_s",
                                             "gen_seconds", "sha256")}, ensure_ascii=False), flush=True)
        return rec

    # 读取已有 items（断点续跑用）
    existing: dict[tuple[str, int], dict] = {}
    if jsonl.exists():
        for line in jsonl.read_text(encoding="utf-8").splitlines():
            if line.strip():
                r = json.loads(line)
                existing[(r["cue_id"], r["take"])] = r

    for cue in cues:
        window = float(cue["duration_s"])
        initial = 1.10 if cue["segment"] == "P03" else (1.20 if cue["segment"] == "P16" else 1.00)
        rec1 = existing.get((cue["cue_id"], 1))
        if rec1 is None:
            rec1 = run_one(cue, 1, initial)
        rec2 = existing.get((cue["cue_id"], 2))
        chosen, reason = rec1, "take1_fits"
        if rec1["duration_s"] > window:
            speed2 = plan_speed(rec1["duration_s"], rec1["speed"], window)
            if args.which_pass != "1":
                if rec2 is None:
                    rec2 = run_one(cue, 2, speed2)
                if rec2["duration_s"] <= window:
                    chosen, reason = rec2, "take2_fits"
                else:
                    closer = min((rec1, rec2), key=lambda r: r["duration_s"])
                    chosen = closer
                    reason = "over_window_best_effort"
            else:
                reason = "take1_over_window_pass1_only"
        item = {
            "cue_id": cue["cue_id"], "segment": cue["segment"], "text": cue["text"],
            "window_s": window, "start_s": cue["start_s"], "end_s": cue["end_s"],
            "take1": rec1, "take2": rec2,
            "chosen_take": chosen["take"], "chosen_speed": chosen["speed"],
            "chosen_file": chosen["rel_file"], "chosen_sha256": chosen["sha256"],
            "chosen_duration_s": chosen["duration_s"],
            "within_window": chosen["duration_s"] <= window,
            "slack_s": round(window - chosen["duration_s"], 3),
            "reason": reason,
        }
        meta["items"].append(item)

    out_meta = S2_ROOT / "logs/03_generation_metadata_s2.json"
    out_meta.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

    over = [i["cue_id"] for i in meta["items"] if not i["within_window"]]
    speeds = sorted({i["chosen_speed"] for i in meta["items"]})
    print(json.dumps({"done": len(meta["items"]), "over_window": over, "speeds": speeds,
                      "metadata": str(out_meta)}, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
