"""Batch transcribe all 204 MP3 files using faster-whisper on RTX 2080 CUDA (with CPU int8 fallback).

Resumable: skips any MP3 whose whisper_raw/<filename>.json already exists.
Prioritizes Lecon XX *.mp3 first (88 files), then 001.mp3..116.mp3 (116 files).
"""
from __future__ import annotations

import json
import os
import site
import sys
import time
from pathlib import Path

# Register nvidia CUDA/cuDNN pip wheel DLL directories BEFORE importing ctranslate2/faster_whisper
def register_nvidia_dlls():
    added = []
    candidates = []
    for sp in site.getsitepackages():
        nvidia_root = Path(sp) / "nvidia"
        if nvidia_root.exists():
            for bin_dir in nvidia_root.glob("*/bin"):
                if bin_dir.is_dir():
                    candidates.append(str(bin_dir))
    if candidates:
        os.environ["PATH"] = os.pathsep.join(candidates) + os.pathsep + os.environ.get("PATH", "")
        for d in candidates:
            try:
                os.add_dll_directory(d)
                added.append(d)
            except Exception:
                pass
    return added


DLL_DIRS = register_nvidia_dlls()

from faster_whisper import WhisperModel  # noqa: E402

BASE_DIR = Path(__file__).resolve().parent.parent.parent
AUDIO_DIR = BASE_DIR / "你好法语_A1听力"
RAW_DIR = BASE_DIR / "web_app" / "data" / "whisper_raw"


def load_model():
    try:
        print(f"Registered NVIDIA DLL dirs: {DLL_DIRS}", flush=True)
        print("Loading faster-whisper 'small' on CUDA (float16)...", flush=True)
        m = WhisperModel("small", device="cuda", compute_type="float16")
        return m, "cuda"
    except Exception as e:
        print(f"CUDA init failed ({e}); falling back to CPU int8...", flush=True)
        return WhisperModel("small", device="cpu", compute_type="int8"), "cpu"


def main():
    assert AUDIO_DIR.exists(), f"Missing audio dir: {AUDIO_DIR}"
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    all_mp3s = sorted(f.name for f in AUDIO_DIR.iterdir() if f.is_file() and f.suffix.lower() == ".mp3")
    named = [f for f in all_mp3s if not f[0].isdigit()]
    numbered = [f for f in all_mp3s if f[0].isdigit()]
    ordered = named + numbered

    todo = [f for f in ordered if not (RAW_DIR / f"{f}.json").exists()]
    print(f"Total MP3s: {len(ordered)} | Already cached: {len(ordered) - len(todo)} | Remaining: {len(todo)}", flush=True)
    if not todo:
        print("All 204 MP3s already transcribed!", flush=True)
        return

    model, device = load_model()
    t_start = time.time()

    for idx, fname in enumerate(todo, 1):
        mp3_path = AUDIO_DIR / fname
        out_path = RAW_DIR / f"{fname}.json"
        tmp_path = RAW_DIR / f"{fname}.tmp.json"

        def run_one(m):
            segs, info = m.transcribe(
                str(mp3_path),
                language="fr",
                word_timestamps=True,
                vad_filter=True,
                beam_size=3,
            )
            seg_list = []
            words = []
            for seg in segs:
                s_words = []
                for w in (seg.words or []):
                    wd = {
                        "word": w.word.strip(),
                        "start": round(float(w.start), 3),
                        "end": round(float(w.end), 3),
                        "prob": round(float(w.probability), 3),
                    }
                    s_words.append(wd)
                    words.append(wd)
                seg_list.append({
                    "start": round(float(seg.start), 3),
                    "end": round(float(seg.end), 3),
                    "text": seg.text.strip(),
                    "words": s_words,
                })
            return {
                "file": fname,
                "duration": round(float(info.duration), 3),
                "segments": seg_list,
                "words": words,
            }

        t0 = time.time()
        try:
            data = run_one(model)
        except Exception as e:
            if device == "cuda":
                print(f"CUDA runtime failed on {fname} ({e}); switching to CPU int8...", flush=True)
                model = WhisperModel("small", device="cpu", compute_type="int8")
                device = "cpu"
                data = run_one(model)
            else:
                raise

        tmp_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp_path.replace(out_path)

        dt = time.time() - t0
        elapsed = time.time() - t_start
        if idx <= 5 or idx % 10 == 0 or idx == len(todo):
            print(
                f"[{idx:3d}/{len(todo)}] ({device}) {fname:30s} dur={data['duration']:5.1f}s "
                f"words={len(data['words']):3d} took={dt:4.1f}s elapsed={elapsed:5.0f}s",
                flush=True,
            )

    print(f"ALL {len(todo)} MP3s transcribed in {time.time() - t_start:.1f}s on {device}!", flush=True)


if __name__ == "__main__":
    main()
