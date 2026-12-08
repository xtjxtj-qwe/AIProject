# -*- coding: utf-8 -*-
"""T131 WP-B S1-R8: CosyVoice3 speed / Cue-fit candidates + pronunciation probes.

Route is unchanged from R7: official `inference_zero_shot` on the local
Fun-CosyVoice3-0.5B-2512 weights, same P01 reference audio and reference
transcript. Only the `speed` argument differs between candidates.

speed semantics (verified in cosyvoice/cli/model.py:167-169, non-stream path):
    if speed != 1.0:
        tts_mel = F.interpolate(tts_mel, size=int(tts_mel.shape[2] / speed), mode='linear')
It is a mel-spectrogram time-axis interpolation applied AFTER flow and BEFORE
HiFiGAN. It does not retime the LLM/flow, does not add/remove text, and does not
shift pitch or formants (each mel frame keeps its spectrum); it compresses the
frame sequence, including pauses, and can smear transients. Duration therefore
lands on the mel frame grid (hop = 10 ms at 24 kHz -> 20 ms output granularity
per frame pair), so measured duration must be checked, never estimated.

Workarounds retained from R3/R7:
- GTX 1060 + torch 2.3.1: force math SDPA fallback.
- HiFiGAN STFT/ISTFT on CPU (cuFFT 0xC0000005 workaround); LLM/flow on CUDA.
- Local wetext pass-through stub; text_frontend=False.
No model download, no paid API, no cloud upload.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import platform
import sys
import time
from pathlib import Path

import soundfile as sf
import torch

# --- GTX 1060 SDPA fallback (same as R3/R7) ---
if torch.cuda.is_available():
    torch.backends.cuda.enable_flash_sdp(False)
    torch.backends.cuda.enable_mem_efficient_sdp(False)
    torch.backends.cuda.enable_math_sdp(True)

# --- HiFiGAN STFT/ISTFT CPU workaround (same as R3/R7) ---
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
R8_ROOT = THIS.parents[1]
AUDIO_DIR = R8_ROOT.parent
R3_EVAL_DIR = AUDIO_DIR.parent
REPO_ROOT = R3_EVAL_DIR.parent.parent.parent


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--cosy-repo", default=r"E:\t131_r3\repos\CosyVoice")
    parser.add_argument("--model-dir", default=r"E:\t131_r3\models\Fun-CosyVoice3-0.5B-2512")
    parser.add_argument("--prompt-wav", default=str(
        R3_EVAL_DIR / "audio" / "standardized" / "qwen3tts_unclefu_P01_48k24.wav"
    ))
    parser.add_argument("--config", default=str(R3_EVAL_DIR / "config" / "narration_cues.json"))
    parser.add_argument("--jobs", default=str(R8_ROOT / "config" / "r8_jobs.json"))
    parser.add_argument("--out-root", default=str(R8_ROOT / "audio"))
    parser.add_argument("--seed", type=int, default=131)
    parser.add_argument("--only", default="", help="comma separated job names; empty = all")
    args = parser.parse_args()

    cosy_repo = Path(args.cosy_repo)
    third_party = cosy_repo / "third_party" / "Matcha-TTS"
    sys.path.insert(0, str(cosy_repo))
    sys.path.insert(0, str(third_party))
    sys.path.insert(0, str(R3_EVAL_DIR / "tools" / "wetext_stub"))

    from cosyvoice.cli.cosyvoice import AutoModel  # noqa: E402

    out_root = Path(args.out_root)
    jobs = json.loads(Path(args.jobs).read_text(encoding="utf-8"))["jobs"]
    if args.only:
        wanted = {s.strip() for s in args.only.split(",") if s.strip()}
        jobs = [j for j in jobs if j["job"] in wanted]

    cue_config = json.loads(Path(args.config).read_text(encoding="utf-8"))
    by_id = {seg["id"]: seg for seg in cue_config["segments"]}

    prompt_wav = Path(args.prompt_wav)
    if not prompt_wav.exists():
        raise FileNotFoundError(f"prompt wav not found: {prompt_wav}")
    prompt_transcript = by_id["P01"]["text"]
    prompt_prefix = "You are a helpful assistant.<|endofprompt|>"
    prompt_text = prompt_prefix + prompt_transcript

    torch.manual_seed(args.seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(args.seed)

    t_load0 = time.time()
    model = AutoModel(model_dir=args.model_dir, fp16=False)
    load_seconds = round(time.time() - t_load0, 2)
    print(f"LOAD_OK seconds={load_seconds} sample_rate={model.sample_rate}", flush=True)

    model.model.hift.to("cpu")
    _orig_hift_inference = model.model.hift.inference

    def _hift_cpu(speech_feat, cache_source=None, **kwargs):
        feat = speech_feat.float().cpu()
        cache = cache_source.float().cpu() if torch.is_tensor(cache_source) else cache_source
        call_kwargs = dict(kwargs)
        if cache is not None:
            call_kwargs["cache_source"] = cache
        speech, source = _orig_hift_inference(speech_feat=feat, **call_kwargs)
        return speech.to(speech_feat.device), source.to(speech_feat.device)

    model.model.hift.inference = _hift_cpu

    metadata = {
        "task": "T131-WPB-S1-R8-COSYVOICE-CUE-FIT",
        "route": "cosyvoice3.inference_zero_shot (same as R7)",
        "model": "Fun-CosyVoice3-0.5B-2512",
        "model_dir": args.model_dir,
        "repo": str(cosy_repo),
        "repo_commit": "074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc",
        "prompt_wav": str(prompt_wav),
        "prompt_wav_sha256": sha256_file(prompt_wav),
        "prompt_transcript": prompt_transcript,
        "prompt_transcript_sha256": sha256_text(prompt_transcript),
        "prompt_prefix": prompt_prefix,
        "prompt_text_model": prompt_text,
        "prompt_text_model_sha256": sha256_text(prompt_text),
        "prompt_origin": "P01 Qwen3-TTS AI-synthetic voice; not a real person recording",
        "precision": "float32",
        "vocoder_device": "cpu",
        "vocoder_note": "HiFiGAN moved to CPU (cuFFT workaround); LLM and flow remain on CUDA",
        "sample_rate": model.sample_rate,
        "text_frontend": False,
        "text_frontend_note": "wetext local pass-through stub; no ModelScope/network resource",
        "seed": args.seed,
        "speed_semantics": "mel time-axis F.interpolate after flow, before HiFiGAN; pitch/formant unchanged; pauses compressed",
        "speed_source": "cosyvoice/cli/model.py:167-169",
        "load_seconds": load_seconds,
        "system": {
            "platform": platform.platform(),
            "python": sys.version.split()[0],
            "cuda_available": torch.cuda.is_available(),
            "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
        },
        "items": [],
    }

    for job in jobs:
        if job["text_source"] == "cue":
            seg = by_id[job["id"]]
            text = seg["text"]
            cue_fields = {
                "cue_start": seg.get("cue_start"),
                "cue_target_end": seg.get("cue_target_end"),
                "cue_hard_end": seg.get("cue_hard_end"),
                "char_count_no_spaces": seg.get("char_count_no_spaces"),
            }
        else:
            seg = None
            text = job["text"]
            cue_fields = {}

        torch.manual_seed(args.seed)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(args.seed)
            torch.cuda.reset_peak_memory_stats()

        t0 = time.time()
        chunks = []
        for output in model.inference_zero_shot(
            tts_text=text,
            prompt_text=prompt_text,
            prompt_wav=str(prompt_wav),
            stream=False,
            speed=float(job["speed"]),
            text_frontend=False,
        ):
            chunks.append(output["tts_speech"].detach().cpu())
        if not chunks:
            raise RuntimeError(f"empty generation for {job['job']}")

        wav_t = torch.cat(chunks, dim=1).squeeze(0)
        elapsed = round(time.time() - t0, 2)
        wav = wav_t.numpy()
        if wav.size == 0:
            raise RuntimeError(f"zero-length audio for {job['job']}")

        out_dir = out_root / job["out_subdir"]
        out_dir.mkdir(parents=True, exist_ok=True)
        filename = f"{job['job']}_raw.wav"
        path = out_dir / filename
        sf.write(path, wav, model.sample_rate, subtype="PCM_16")
        duration = round(len(wav) / model.sample_rate, 3)
        record = {
            "job": job["job"],
            "id": job["id"],
            "kind": job["kind"],
            "text_source": job["text_source"],
            "text": text,
            "text_sha256": sha256_text(text),
            "speed": job["speed"],
            "note": job.get("note"),
            "file": str(path),
            "sample_rate": model.sample_rate,
            "subtype": "PCM_16",
            "frames": int(len(wav)),
            "duration_s": duration,
            "peak_linear": round(float(abs(wav).max()), 6),
            "generation_seconds": elapsed,
            "gpu_max_allocated_mb": round(torch.cuda.max_memory_allocated() / 1024 / 1024, 1) if torch.cuda.is_available() else None,
            "gpu_max_reserved_mb": round(torch.cuda.max_memory_reserved() / 1024 / 1024, 1) if torch.cuda.is_available() else None,
            "device": "cuda" if torch.cuda.is_available() else "cpu",
        }
        record.update(cue_fields)
        metadata["items"].append(record)
        print(json.dumps(record, ensure_ascii=False), flush=True)

    meta_path = R8_ROOT / "logs" / "r8_generation_metadata.json"
    meta_path.parent.mkdir(parents=True, exist_ok=True)
    meta_path.write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"METADATA {meta_path}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
