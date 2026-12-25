"""Post-process all 58 extracted lesson JSONs, map all 204 MP3s, align Whisper timestamps, and build global_word_audio_map.json."""
from __future__ import annotations

from difflib import SequenceMatcher
from pathlib import Path
import json
import re
import unicodedata

BASE_DIR = Path(__file__).resolve().parent.parent.parent
AUDIO_DIR = BASE_DIR / "你好法语_A1听力"
WEB_APP = BASE_DIR / "web_app"
DATA_DIR = WEB_APP / "data"
LESSONS_DIR = DATA_DIR / "lessons"
RAW_DIR = DATA_DIR / "whisper_raw"
TOC_PATH = DATA_DIR / "toc.json"
GLOBAL_WORD_MAP_PATH = DATA_DIR / "global_word_audio_map.json"


def norm_fr(text: str) -> str:
    s = str(text or "").lower().replace("’", "'").replace("œ", "oe")
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9'\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def tokenize(text: str) -> list[str]:
    s = norm_fr(text).replace("'", " ")
    return [t for t in s.split() if t]


def sim(a: str, b: str) -> float:
    return 1.0 if a == b else SequenceMatcher(None, a, b).ratio()


_RAW_CACHE: dict[str, dict | None] = {}


def load_whisper(fname: str) -> dict | None:
    if not fname:
        return None
    if fname in _RAW_CACHE:
        return _RAW_CACHE[fname]
    p = RAW_DIR / f"{fname}.json"
    if not p.exists():
        _RAW_CACHE[fname] = None
        return None
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
    except Exception:
        data = None
    _RAW_CACHE[fname] = data
    return data


def flatten_whisper(raw: dict) -> list[tuple[str, int]]:
    flat = []
    for idx, w in enumerate(raw.get("words") or []):
        for t in tokenize(w.get("word", "")):
            flat.append((t, idx))
    return flat


def align_lines_monotonic(lines: list[dict], raw: dict, pad_start: float = 0.08, pad_end: float = 0.14) -> int:
    w_words = raw.get("words") or []
    dur = float(raw.get("duration") or 0.0)
    if not w_words or dur <= 0:
        return 0
    flat = flatten_whisper(raw)
    if not flat:
        return 0

    cursor = 0
    aligned = 0
    for line in lines:
        fr_text = line.get("fr") or ""
        exp_toks = tokenize(fr_text)
        if not exp_toks:
            continue
        m = len(exp_toks)
        best_adj = -1.0
        best_span = None
        max_start = len(flat) - 1
        # Search window: allow skipping intro announcements at start, then tighter
        win = min(len(flat), cursor + max(35, m * 4)) if cursor > 0 else len(flat)
        for s in range(cursor, min(max_start + 1, win)):
            for length in range(max(1, m - 2), min(m + 4, len(flat) - s + 1)):
                cand = [flat[k][0] for k in range(s, s + length)]
                sc = SequenceMatcher(None, exp_toks, cand).ratio()
                adj = sc - 0.003 * (s - cursor)
                if adj > best_adj:
                    best_adj = adj
                    best_span = (s, s + length - 1, sc)
        if best_span and best_span[2] >= 0.48:
            s_i, e_i, _ = best_span
            w_s = flat[s_i][1]
            w_e = flat[e_i][1]
            st = max(0.0, round(w_words[w_s]["start"] - pad_start, 3))
            en = min(dur, round(w_words[w_e]["end"] + pad_end, 3))
            if en > st + 0.1:
                line["start"] = st
                line["end"] = en
                cursor = e_i + 1
                aligned += 1
    return aligned


def align_vocab_monotonic(items: list[dict], raw: dict) -> int:
    w_words = raw.get("words") or []
    dur = float(raw.get("duration") or 0.0)
    if not w_words or dur <= 0:
        return 0
    flat = flatten_whisper(raw)
    if not flat:
        return 0

    cursor = 0
    aligned = 0
    for item in items:
        speak = item.get("speak") or item.get("word") or ""
        exp_toks = tokenize(speak)
        if not exp_toks:
            continue
        m = len(exp_toks)
        best_adj = -1.0
        best_span = None
        search_end = min(len(flat), cursor + 24)
        for s in range(cursor, search_end):
            for length in range(1, min(m + 3, len(flat) - s + 1)):
                cand = [flat[k][0] for k in range(s, s + length)]
                sc = SequenceMatcher(None, exp_toks, cand).ratio()
                if length == 1 and sim(exp_toks[0], cand[0]) > sc:
                    sc = sim(exp_toks[0], cand[0]) * 0.95
                adj = sc - 0.015 * (s - cursor)
                if adj > best_adj:
                    best_adj = adj
                    best_span = (s, s + length - 1, sc)
        if best_span and best_span[2] >= 0.58:
            s_i, e_i, _ = best_span
            w_s = flat[s_i][1]
            w_e = flat[e_i][1]
            st = max(0.0, round(w_words[w_s]["start"] - 0.08, 3))
            en = min(dur, round(w_words[w_e]["end"] + 0.16, 3))
            if en > st + 0.08:
                item["start"] = st
                item["end"] = en
                cursor = e_i + 1
                aligned += 1
    return aligned


def register_vocab_variants(wmap: dict, item: dict, audio_file: str):
    if item.get("start") is None or item.get("end") is None:
        return
    entry = {"track": audio_file, "start": item["start"], "end": item["end"], "source": "vocab"}
    variants = set()
    raw_w = str(item.get("word") or "").lower().strip()
    speak_w = str(item.get("speak") or "").lower().strip()
    for piece in re.split(r"[,/;]", speak_w):
        p = piece.strip()
        if p:
            variants.add(p)
            if p.startswith("s'"):
                variants.add(p[2:])
    m_paren = re.match(r"^([a-zàâçéèêëîïôûùüÿœ\-]+)\(([a-z]+)\)$", raw_w)
    if m_paren:
        base, suf = m_paren.group(1), m_paren.group(2)
        variants.add(base)
        variants.add(base + suf)
    else:
        clean = re.sub(r"\(.*?\)", "", raw_w).strip()
        if clean:
            variants.add(clean)
    for v in variants:
        if v and len(v) <= 40:
            wmap[v] = entry


def convert_l01_to_v2():
    """Upgrade hand-verified L01 P.20-21 (with 5 crops) + merge L01_p22_23.json -> 4-page schema_version 2."""
    l01_path = LESSONS_DIR / "L01.json"
    p22_23_path = LESSONS_DIR / "L01_p22_23.json"
    if not l01_path.exists():
        return
    old = json.loads(l01_path.read_text(encoding="utf-8"))
    if old.get("schema_version") == 2 and len(old.get("pages", [])) >= 4:
        return

    # Build P.20 and P.21 blocks from our hand-verified L01.json
    p20_blocks = []
    for d in old.get("dialogues", []):
        if d.get("book_page") == 20:
            p20_blocks.append({
                "type": "dialogue",
                "num": d["num"],
                "title": f"Dialogue {d['num']} · {d.get('image_label', '')}".strip(" ·"),
                "audio_file": d["audio_file"],
                "image": d.get("image"),
                "lines": d["lines"],
            })
    p20_blocks.append({
        "type": "notes",
        "title": "Notes 注释",
        "items": old.get("notes", []),
    })
    p20_blocks.append({
        "type": "vocab",
        "title": "Vocabulaire 词汇表",
        "audio_file": old["vocabulaire"]["audio_file"],
        "items": old["vocabulaire"]["items"],
    })

    p21_blocks = []
    for d in old.get("dialogues", []):
        if d.get("book_page") == 21:
            p21_blocks.append({
                "type": "dialogue",
                "num": d["num"],
                "title": f"Dialogue {d['num']} · {d.get('image_label', '')}".strip(" ·"),
                "audio_file": d["audio_file"],
                "image": d.get("image"),
                "lines": d["lines"],
            })
    dec = old.get("decouvrez", {})
    if dec:
        p21_blocks.append({
            "type": "section",
            "badge": "DÉCOUVREZ",
            "title_fr": f"{dec.get('num', '1')}. {dec.get('title_fr', '')}",
            "title_zh": dec.get("title_zh", ""),
            "image": dec.get("badge_image"),
            "image_caption": f"{dec.get('badge_caption_fr', '')} · {dec.get('badge_caption_zh', '')}",
            "audio_files": dec.get("audio_files", []),
            "paragraphs": [dec.get("instruction_fr", ""), dec.get("instruction_zh", "")],
            "items": [],
            "tips": [],
        })
    for g in old.get("grammaire", {}).get("items", []):
        p21_blocks.append({
            "type": "section",
            "badge": "GRAMMAIRE",
            "title_fr": f"{g.get('num', '1')}. {g.get('title_fr', '')}",
            "title_zh": g.get("title_zh", ""),
            "audio_files": [],
            "paragraphs": g.get("bullets", []),
            "items": [],
            "tips": g.get("tips", []),
        })
        for tb in g.get("tables", []):
            p21_blocks.append({
                "type": "table",
                "title": tb["verb"],
                "color": tb.get("color", "purple"),
                "headers": ["人称", "单数", "复数"],
                "rows": [[r["person"], r["singular"], r["plural"]] for r in tb["rows"]],
            })

    pages = [
        {"book_page": 20, "pdf_page": 28, "label": "P.20 · 对话 1–2 / 注释 / 词汇表", "blocks": p20_blocks},
        {"book_page": 21, "pdf_page": 29, "label": "P.21 · 对话 3–4 / 初识 / 语法 1", "blocks": p21_blocks},
    ]
    audio_refs = ["009", "010", "011", "012"]

    if p22_23_path.exists():
        ext = json.loads(p22_23_path.read_text(encoding="utf-8"))
        pages.extend(ext.get("pages", []))
        for r in ext.get("audio_refs", []):
            if r not in audio_refs:
                audio_refs.append(r)

    merged = {
        "id": "L01",
        "schema_version": 2,
        "reflowed": True,
        "unit_fr": "Unité 1 · Rencontres",
        "unit_zh": "相遇",
        "code": "Leçon 1",
        "title_fr": "Bienvenue !",
        "title_zh": "欢迎！",
        "book_pages": [20, 23],
        "page_images": [
            {"book_page": p["book_page"], "pdf_page": p["pdf_page"], "label": p.get("label", f"P.{p['book_page']}")}
            for p in pages
        ],
        "audio_refs": audio_refs,
        "pages": pages,
        "audio_tracks": [],
        "word_audio_map": {},
    }
    l01_path.write_text(json.dumps(merged, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Merged L01.json -> {len(pages)} pages (P.20-23)")


def merge_split_annexes():
    for aid in ("AX3", "AX5"):
        p1 = LESSONS_DIR / f"{aid}_part1.json"
        p2 = LESSONS_DIR / f"{aid}_part2.json"
        out = LESSONS_DIR / f"{aid}.json"
        if p1.exists() and p2.exists():
            d1 = json.loads(p1.read_text(encoding="utf-8"))
            d2 = json.loads(p2.read_text(encoding="utf-8"))
            pages = list(d1.get("pages", [])) + list(d2.get("pages", []))
            pages.sort(key=lambda x: x.get("book_page", 0))
            audio_refs = sorted(set(d1.get("audio_refs", []) + d2.get("audio_refs", [])))
            merged = {
                "id": aid,
                "schema_version": 2,
                "reflowed": True,
                "unit_fr": d1.get("unit_fr", "Annexes"),
                "unit_zh": d1.get("unit_zh", "附录"),
                "code": d1.get("code", aid),
                "title_fr": d1.get("title_fr", ""),
                "title_zh": d1.get("title_zh", ""),
                "book_pages": [pages[0]["book_page"], pages[-1]["book_page"]],
                "page_images": [
                    {"book_page": p["book_page"], "pdf_page": p["pdf_page"], "label": p.get("label", f"P.{p['book_page']}")}
                    for p in pages
                ],
                "audio_refs": audio_refs,
                "pages": pages,
                "audio_tracks": [],
                "word_audio_map": {},
            }
            out.write_text(json.dumps(merged, ensure_ascii=False, indent=2), encoding="utf-8")
            print(f"Merged {aid}.json -> {len(pages)} pages")


def collect_named_mp3s() -> dict[int, list[dict]]:
    mapping: dict[int, list[dict]] = {}
    for f in sorted(AUDIO_DIR.iterdir()):
        if not f.is_file() or f.suffix.lower() != ".mp3":
            continue
        m = re.match(r"^Lecon\s+(\d{2})(?:\s+(.+))?\.mp3$", f.name, re.IGNORECASE)
        if m:
            num = int(m.group(1))
            part = (m.group(2) or "课文").strip()
            label_map = {
                "Vocabulaire": "词汇表原声",
                "Savoir dire": "学会说原声",
                "Conjugaison": "动词变位原声",
                "课文": "本课课文原声",
            }
            mapping.setdefault(num, []).append({
                "file": f.name,
                "label": label_map.get(part, part),
                "kind": part.lower().replace(" ", "_"),
            })
    return mapping


def normalize_num_ref(ref: str) -> str | None:
    m = re.search(r"(\d{1,3})", str(ref))
    if not m:
        return None
    n = int(m.group(1))
    if 1 <= n <= 116:
        return f"{n:03d}.mp3"
    return None


def main():
    convert_l01_to_v2()
    merge_split_annexes()

    toc = json.loads(TOC_PATH.read_text(encoding="utf-8"))
    all_mp3s = {f.name for f in AUDIO_DIR.iterdir() if f.is_file() and f.suffix.lower() == ".mp3"}
    named_by_lecon = collect_named_mp3s()

    # Load all 58 lessons in TOC order
    ordered_entries = []
    for u in toc["units"]:
        for it in u["items"]:
            ordered_entries.append((u, it))

    # First pass: gather explicit numbered refs from each lesson
    lesson_data_map: dict[str, dict] = {}
    lesson_num_tracks: dict[str, set[int]] = {}
    mapped_numbered: dict[int, str] = {}

    for u, it in ordered_entries:
        lid = it["id"]
        lpath = LESSONS_DIR / f"{lid}.json"
        if not lpath.exists():
            print(f"MISSING lesson file: {lid}")
            continue
        data = json.loads(lpath.read_text(encoding="utf-8"))
        lesson_data_map[lid] = data

        nums = set()
        for r in data.get("audio_refs", []):
            f = normalize_num_ref(r)
            if f and f in all_mp3s:
                nums.add(int(f[:3]))
        for pg in data.get("pages", []):
            for blk in pg.get("blocks", []):
                af = blk.get("audio_file")
                if af:
                    f = normalize_num_ref(af)
                    if f and f in all_mp3s:
                        nums.add(int(f[:3]))
                for af2 in blk.get("audio_files", []) or []:
                    f = normalize_num_ref(af2)
                    if f and f in all_mp3s:
                        nums.add(int(f[:3]))
        # Don't claim numbered tracks on Annexes (those are just reference copies)
        if not lid.startswith("AX"):
            lesson_num_tracks[lid] = nums
            for n in nums:
                mapped_numbered.setdefault(n, lid)

    # Second pass: assign any unmapped numbered tracks (1..116) monotonically by nearest previous mapped track
    last_lid = "L0-1"
    for n in range(1, 117):
        if n in mapped_numbered:
            last_lid = mapped_numbered[n]
        else:
            mapped_numbered[n] = last_lid
            lesson_num_tracks.setdefault(last_lid, set()).add(n)

    # Third pass: align Whisper timestamps & build global_word_audio_map
    global_word_map: dict[str, dict] = {}
    stats = {
        "lessons_valid": 0,
        "total_pages": 0,
        "dialogue_lines_total": 0,
        "dialogue_lines_aligned": 0,
        "vocab_total": 0,
        "vocab_aligned": 0,
        "savoir_total": 0,
        "savoir_aligned": 0,
        "trans_total": 0,
        "trans_aligned": 0,
        "mp3s_mapped": set(),
    }

    for u, it in ordered_entries:
        lid = it["id"]
        data = lesson_data_map.get(lid)
        if not data:
            continue

        # Determine named tracks for this lesson
        m_lec = re.match(r"^L(\d{2})$", lid)
        named_tracks = list(named_by_lecon.get(int(m_lec.group(1)), [])) if m_lec else []
        num_tracks = []
        for n in sorted(lesson_num_tracks.get(lid, set())):
            fname = f"{n:03d}.mp3"
            if fname in all_mp3s:
                num_tracks.append({"file": fname, "label": f"{n:03d} · 教材录音", "kind": "numbered"})

        # Enrich labels from block titles where possible
        label_override: dict[str, str] = {}
        for pg in data.get("pages", []):
            for blk in pg.get("blocks", []):
                btype = blk.get("type")
                af = blk.get("audio_file")
                if af and re.match(r"^\d{3}\.mp3$", af):
                    if btype == "dialogue":
                        label_override[af] = f"{af[:3]} · 对话 {blk.get('num', '')}".strip()
                    elif btype == "transcription":
                        label_override[af] = f"{af[:3]} · 听力文本"
                for af2 in blk.get("audio_files", []) or []:
                    if re.match(r"^\d{3}\.mp3$", str(af2)):
                        badge = blk.get("badge", "")
                        if badge == "PRONONCEZ":
                            label_override[af2] = f"{af2[:3]} · 发音"
                        elif badge in ("ENTRAÎNEZ-VOUS", "COMMUNIQUEZ", "DÉCOUVREZ"):
                            label_override[af2] = f"{af2[:3]} · {blk.get('title_zh') or blk.get('title_fr') or badge}"[:24]

        for t in num_tracks:
            if t["file"] in label_override:
                t["label"] = label_override[t["file"]]

        combined_tracks = num_tracks + named_tracks
        data["audio_tracks"] = combined_tracks
        for t in combined_tracks:
            stats["mp3s_mapped"].add(t["file"])

        # Align blocks against Whisper raw transcripts
        lesson_wmap: dict[str, dict] = {}
        vocab_mp3 = next((t["file"] for t in named_tracks if "Vocabulaire" in t["file"]), None)
        savoir_mp3 = next((t["file"] for t in named_tracks if "Savoir dire" in t["file"]), None)
        culture_mp3 = next((t["file"] for t in named_tracks if re.match(r"^Lecon \d{2}\.mp3$", t["file"])), None)

        for pg in data.get("pages", []):
            stats["total_pages"] += 1
            for blk in pg.get("blocks", []):
                btype = blk.get("type")
                if btype == "dialogue":
                    lines = blk.get("lines") or []
                    stats["dialogue_lines_total"] += len(lines)
                    af = blk.get("audio_file") or culture_mp3
                    if af and af in all_mp3s:
                        blk["audio_file"] = af
                        raw = load_whisper(af)
                        if raw:
                            # Keep existing L01 P.20-21 verified timestamps if already set
                            already = sum(1 for l in lines if l.get("start") is not None and l.get("end") is not None)
                            if already == len(lines) and len(lines) > 0:
                                stats["dialogue_lines_aligned"] += already
                            else:
                                stats["dialogue_lines_aligned"] += align_lines_monotonic(lines, raw)
                elif btype == "vocab":
                    items = blk.get("items") or []
                    stats["vocab_total"] += len(items)
                    af = blk.get("audio_file")
                    if not af or af not in all_mp3s:
                        af = vocab_mp3
                    if af and af in all_mp3s:
                        blk["audio_file"] = af
                        raw = load_whisper(af)
                        if raw:
                            already = sum(1 for v in items if v.get("start") is not None and v.get("end") is not None)
                            if already >= len(items) * 0.7 and already > 0:
                                stats["vocab_aligned"] += already
                            else:
                                stats["vocab_aligned"] += align_vocab_monotonic(items, raw)
                            for v in items:
                                register_vocab_variants(lesson_wmap, v, af)
                                register_vocab_variants(global_word_map, v, af)
                elif btype == "savoir_dire":
                    af = blk.get("audio_file")
                    if not af or af not in all_mp3s:
                        af = savoir_mp3
                    if af and af in all_mp3s:
                        blk["audio_file"] = af
                        raw = load_whisper(af)
                        all_sd_lines = []
                        for grp in blk.get("groups") or []:
                            all_sd_lines.extend(grp.get("lines") or [])
                        stats["savoir_total"] += len(all_sd_lines)
                        if raw and all_sd_lines:
                            stats["savoir_aligned"] += align_lines_monotonic(all_sd_lines, raw)
                elif btype == "transcription":
                    lines = blk.get("lines") or []
                    stats["trans_total"] += len(lines)
                    af = blk.get("audio_file")
                    if af and af in all_mp3s:
                        raw = load_whisper(af)
                        if raw:
                            stats["trans_aligned"] += align_lines_monotonic(lines, raw)

        data["word_audio_map"] = lesson_wmap
        data["reflowed"] = True
        data["schema_version"] = 2
        if not data.get("page_images"):
            data["page_images"] = [
                {"book_page": p["book_page"], "pdf_page": p["pdf_page"], "label": p.get("label", f"P.{p['book_page']}")}
                for p in data.get("pages", [])
            ]

        (LESSONS_DIR / f"{lid}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

        # Update TOC entry
        it["reflowed"] = True
        it["badge"] = None
        it["audio_tracks"] = combined_tracks
        stats["lessons_valid"] += 1

    TOC_PATH.write_text(json.dumps(toc, ensure_ascii=False, indent=2), encoding="utf-8")
    GLOBAL_WORD_MAP_PATH.write_text(json.dumps(global_word_map, ensure_ascii=False, indent=2), encoding="utf-8")

    print("\n================ FULL-BOOK ALIGNMENT REPORT ================")
    print(f"Lessons valid & reflowed : {stats['lessons_valid']}/{len(ordered_entries)}")
    print(f"Total content pages      : {stats['total_pages']}")
    print(f"MP3s mapped to TOC       : {len(stats['mp3s_mapped'])}/{len(all_mp3s)}")
    print(f"Dialogue lines aligned   : {stats['dialogue_lines_aligned']}/{stats['dialogue_lines_total']}")
    print(f"Vocab entries aligned    : {stats['vocab_aligned']}/{stats['vocab_total']}")
    print(f"Savoir dire aligned      : {stats['savoir_aligned']}/{stats['savoir_total']}")
    print(f"Transcriptions aligned   : {stats['trans_aligned']}/{stats['trans_total']}")
    print(f"Global native word map   : {len(global_word_map)} unique French words")
    missing_mp3s = sorted(all_mp3s - stats["mp3s_mapped"])
    if missing_mp3s:
        print(f"Unmapped MP3s ({len(missing_mp3s)}): {missing_mp3s[:10]}")
    print("============================================================")


if __name__ == "__main__":
    main()
