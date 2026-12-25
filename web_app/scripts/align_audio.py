"""Transcribe & align the 5 core Leçon 1 MP3s using faster-whisper (CUDA with CPU fallback)."""
from pathlib import Path
from difflib import SequenceMatcher
import json
import re
import unicodedata
from faster_whisper import WhisperModel

BASE_DIR = Path(__file__).resolve().parent.parent.parent
AUDIO_DIR = BASE_DIR / "你好法语_A1听力"
DATA_DIR = BASE_DIR / "web_app" / "data"
RAW_DIR = DATA_DIR / "whisper_raw"
L01_PATH = DATA_DIR / "lessons" / "L01.json"

TARGET_MP3S = [
    "009.mp3",
    "010.mp3",
    "011.mp3",
    "012.mp3",
    "Lecon 01 Vocabulaire.mp3",
]


def norm_fr(text: str) -> str:
    s = text.lower().replace("’", "'").replace("œ", "oe")
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9'\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def tokenize(text: str) -> list[str]:
    s = norm_fr(text).replace("'", " ")
    return [t for t in s.split() if t]


def sim(a: str, b: str) -> float:
    if a == b:
        return 1.0
    return SequenceMatcher(None, a, b).ratio()


def load_model():
    try:
        print("Trying faster-whisper small on CUDA (float16)...")
        m = WhisperModel("small", device="cuda", compute_type="float16")
        # Quick smoke test will happen on first transcribe; return model
        return m, "cuda"
    except Exception as e:
        print(f"CUDA init failed ({e}); falling back to CPU int8...")
        return WhisperModel("small", device="cpu", compute_type="int8"), "cpu"


def transcribe_all():
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    model, device = load_model()
    results = {}

    for fname in TARGET_MP3S:
        mp3_path = AUDIO_DIR / fname
        assert mp3_path.exists(), f"Missing audio: {mp3_path}"
        raw_json = RAW_DIR / f"{fname}.json"

        def run_one(m):
            segs, info = m.transcribe(
                str(mp3_path),
                language="fr",
                word_timestamps=True,
                vad_filter=True,
                beam_size=5,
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

        try:
            data = run_one(model)
        except Exception as e:
            if device == "cuda":
                print(f"CUDA runtime error on {fname} ({e}); switching to CPU int8...")
                model = WhisperModel("small", device="cpu", compute_type="int8")
                device = "cpu"
                data = run_one(model)
            else:
                raise

        raw_json.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        results[fname] = data
        print(f"[{fname}] dur={data['duration']}s, segs={len(data['segments'])}, words={len(data['words'])}")
        for seg in data["segments"]:
            print(f"   {seg['start']:6.2f}-{seg['end']:6.2f} | {seg['text']}")
    return results


def align_dialogue_lines(lines: list[dict], raw: dict) -> int:
    """Monotonic sequence alignment of expected French dialogue lines onto Whisper word list."""
    w_words = raw["words"]
    dur = raw["duration"]
    if not w_words:
        return 0
    w_norms = [tokenize(w["word"]) for w in w_words]
    # Flatten with back-pointers to word index
    flat = []
    for idx, toks in enumerate(w_norms):
        for t in toks:
            flat.append((t, idx))

    cursor = 0
    aligned = 0
    for line in lines:
        exp_toks = tokenize(line["fr"])
        if not exp_toks:
            continue
        m = len(exp_toks)
        best_score = -1.0
        best_span = None
        # Search forward from cursor within a reasonable window
        max_start = len(flat) - 1
        for s in range(cursor, max_start + 1):
            # Try span lengths from max(1, m-2) to m+3
            for length in range(max(1, m - 2), min(m + 4, len(flat) - s + 1)):
                cand = [flat[k][0] for k in range(s, s + length)]
                # Token-level sequence similarity
                score = SequenceMatcher(None, exp_toks, cand).ratio()
                # Small preference for earlier matches near cursor
                dist_pen = 0.004 * (s - cursor)
                adj = score - dist_pen
                if adj > best_score:
                    best_score = adj
                    best_span = (s, s + length - 1, score)
        if best_span and best_span[2] >= 0.45:
            s_i, e_i, raw_sc = best_span
            w_start_idx = flat[s_i][1]
            w_end_idx = flat[e_i][1]
            st = max(0.0, round(w_words[w_start_idx]["start"] - 0.08, 3))
            en = min(dur, round(w_words[w_end_idx]["end"] + 0.14, 3))
            line["start"] = st
            line["end"] = en
            cursor = e_i + 1
            aligned += 1
            print(f"  Aligned {line['id']} (score={raw_sc:.2f}): {st:.2f}s - {en:.2f}s | {line['fr']}")
        else:
            print(f"  WARN: Could not align {line['id']}: {line['fr']}")
    return aligned


def align_vocab_items(items: list[dict], raw: dict) -> int:
    """Align alphabetical vocab list against Lecon 01 Vocabulaire.mp3."""
    w_words = raw["words"]
    dur = raw["duration"]
    if not w_words:
        return 0
    flat = []
    for idx, w in enumerate(w_words):
        for t in tokenize(w["word"]):
            flat.append((t, idx))

    cursor = 0
    aligned = 0
    for item in items:
        speak = item.get("speak") or item["word"]
        exp_toks = tokenize(speak)
        if not exp_toks:
            continue
        m = len(exp_toks)
        best_score = -1.0
        best_span = None
        # Search forward up to 18 tokens ahead to tolerate intro or extra forms
        search_end = min(len(flat), cursor + 22)
        for s in range(cursor, search_end):
            for length in range(1, min(m + 3, len(flat) - s + 1)):
                cand = [flat[k][0] for k in range(s, s + length)]
                sc = SequenceMatcher(None, exp_toks, cand).ratio()
                # Also check single-token exact match against first expected token
                if length == 1 and sim(exp_toks[0], cand[0]) > sc:
                    sc = sim(exp_toks[0], cand[0]) * 0.95
                adj = sc - 0.015 * (s - cursor)
                if adj > best_score:
                    best_score = adj
                    best_span = (s, s + length - 1, sc)

        if best_span and best_span[2] >= 0.55:
            s_i, e_i, raw_sc = best_span
            w_s = flat[s_i][1]
            w_e = flat[e_i][1]
            st = max(0.0, round(w_words[w_s]["start"] - 0.08, 3))
            en = min(dur, round(w_words[w_e]["end"] + 0.16, 3))
            item["start"] = st
            item["end"] = en
            cursor = e_i + 1
            aligned += 1
            print(f"  Vocab {item['id']} {item['word']:22s} -> {st:5.2f}s - {en:5.2f}s (sc={raw_sc:.2f})")
        else:
            print(f"  WARN Vocab {item['id']} {item['word']} not aligned (cursor={cursor})")
    return aligned


def build_word_audio_map(l01: dict) -> dict:
    wmap = {}
    v_track = l01["vocabulaire"]["audio_file"]
    for it in l01["vocabulaire"]["items"]:
        if it["start"] is None or it["end"] is None:
            continue
        entry = {"track": v_track, "start": it["start"], "end": it["end"], "source": "vocab"}
        # Register base word & variants
        variants = set()
        raw_w = it["word"].lower()
        speak_w = (it.get("speak") or "").lower()
        for piece in re.split(r"[,/]", speak_w):
            p = piece.strip()
            if p:
                variants.add(p)
                if p.startswith("s'"):
                    variants.add(p[2:])
        # Handle parentheses like étudiant(e), français(e), italien(ne)
        m_paren = re.match(r"^([a-zàâçéèêëîïôûùüÿœ]+)\(([a-z]+)\)$", raw_w)
        if m_paren:
            base, suf = m_paren.group(1), m_paren.group(2)
            variants.add(base)
            variants.add(base + suf)
        else:
            clean = re.sub(r"\(.*?\)", "", raw_w).strip()
            if clean:
                variants.add(clean)
        for v in variants:
            wmap[v] = entry
    return wmap


def main():
    raw_results = transcribe_all()
    l01 = json.loads(L01_PATH.read_text(encoding="utf-8"))

    total_lines = 0
    aligned_lines = 0
    for dlg in l01["dialogues"]:
        print(f"\nAligning Dialogue {dlg['num']} ({dlg['audio_file']}):")
        total_lines += len(dlg["lines"])
        aligned_lines += align_dialogue_lines(dlg["lines"], raw_results[dlg["audio_file"]])

    print(f"\nAligning Vocabulaire ({l01['vocabulaire']['audio_file']}):")
    v_items = l01["vocabulaire"]["items"]
    aligned_vocab = align_vocab_items(v_items, raw_results[l01["vocabulaire"]["audio_file"]])

    l01["word_audio_map"] = build_word_audio_map(l01)
    L01_PATH.write_text(json.dumps(l01, ensure_ascii=False, indent=2), encoding="utf-8")

    print("\n=== ALIGNMENT SUMMARY ===")
    print(f"Dialogues aligned: {aligned_lines}/{total_lines}")
    print(f"Vocab aligned:     {aligned_vocab}/{len(v_items)}")
    print(f"word_audio_map:    {len(l01['word_audio_map'])} keys")


if __name__ == "__main__":
    main()
