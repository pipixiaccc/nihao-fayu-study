"""Dynamic workflow: extract all 58 lessons (225 content pages) of 《你好！法语 1》 into schema_version 2 JSONs.

Runs resumable waves of 6 parallel `flash` multimodal agents. Each agent reads its
assigned 1-7 vision page JPEGs and writes a validated JSON file to web_app/data/lessons/.
"""
import json
from pathlib import Path

WEB_APP = Path(__file__).resolve().parent.parent
TOC_PATH = WEB_APP / "data" / "toc.json"
LESSONS_DIR = WEB_APP / "data" / "lessons"
VISION_DIR = WEB_APP / "cache" / "vision"
LESSONS_DIR.mkdir(parents=True, exist_ok=True)

RESULT_SCHEMA = {
    "type": "object",
    "properties": {
        "id": {"type": "string"},
        "ok": {"type": "boolean"},
        "page_count": {"type": "integer"},
        "audio_refs": {"type": "array", "items": {"type": "string"}},
        "note": {"type": "string"},
    },
    "required": ["id", "ok", "page_count", "audio_refs"],
}


def is_valid_v2(path: Path) -> bool:
    if not path.exists():
        return False
    try:
        d = json.loads(path.read_text(encoding="utf-8"))
        return d.get("schema_version") == 2 and isinstance(d.get("pages"), list) and len(d["pages"]) > 0
    except Exception:
        return False


def build_work_items():
    toc = json.loads(TOC_PATH.read_text(encoding="utf-8"))
    items = []
    for u in toc["units"]:
        for it in u["items"]:
            lid = it["id"]
            pages = it["pages"]
            named_files = [t["file"] for t in it.get("audio_tracks", []) if not t["file"][0].isdigit()]

            if lid == "L01":
                # P.20-21 already hand-verified; only extract P.22-23
                sub_pages = [p for p in pages if p["book_page"] >= 22]
                items.append({
                    "task_id": "L01_p22_23",
                    "lesson_id": "L01",
                    "out_path": LESSONS_DIR / "L01_p22_23.json",
                    "unit_fr": u["title_fr"],
                    "unit_zh": u["title_zh"],
                    "code": it["code"],
                    "title_fr": it["title_fr"],
                    "title_zh": it["title_zh"],
                    "pages": sub_pages,
                    "named_files": named_files,
                    "is_partial": True,
                })
            elif lid in ("AX3", "AX5") and len(pages) > 7:
                mid = (len(pages) + 1) // 2
                for part_idx, chunk in enumerate([pages[:mid], pages[mid:]], 1):
                    tid = f"{lid}_part{part_idx}"
                    items.append({
                        "task_id": tid,
                        "lesson_id": lid,
                        "out_path": LESSONS_DIR / f"{tid}.json",
                        "unit_fr": u["title_fr"],
                        "unit_zh": u["title_zh"],
                        "code": it["code"],
                        "title_fr": it["title_fr"],
                        "title_zh": it["title_zh"],
                        "pages": chunk,
                        "named_files": named_files,
                        "is_partial": True,
                    })
            else:
                items.append({
                    "task_id": lid,
                    "lesson_id": lid,
                    "out_path": LESSONS_DIR / f"{lid}.json",
                    "unit_fr": u["title_fr"],
                    "unit_zh": u["title_zh"],
                    "code": it["code"],
                    "title_fr": it["title_fr"],
                    "title_zh": it["title_zh"],
                    "pages": pages,
                    "named_files": named_files,
                    "is_partial": False,
                })
    return items


def make_prompt(item: dict) -> str:
    page_lines = "\n".join(
        f"  - Book P.{p['book_page']} -> {VISION_DIR / ('p' + str(p['pdf_page']).zfill(3) + '.jpg')}"
        for p in item["pages"]
    )
    named_str = ", ".join(item["named_files"]) if item["named_files"] else "None"
    out_path = str(item["out_path"])
    book_p_range = [item["pages"][0]["book_page"], item["pages"][-1]["book_page"]]

    return f"""Extract structured French+Chinese textbook content for {item['task_id']} ({item['code']} · {item['title_fr']} / {item['title_zh']}).

1. Call `read_file` on ALL {len(item['pages'])} page image(s) below:
{page_lines}

2. Write a SINGLE valid UTF-8 JSON file (no markdown fences!) via `write_file(Path="{out_path}", Overwrite=True)` following this EXACT `schema_version: 2` structure:
{{
  "id": "{item['lesson_id']}",
  "schema_version": 2,
  "reflowed": true,
  "unit_fr": "{item['unit_fr']}",
  "unit_zh": "{item['unit_zh']}",
  "code": "{item['code']}",
  "title_fr": "{item['title_fr']}",
  "title_zh": "{item['title_zh']}",
  "book_pages": {json.dumps(book_p_range)},
  "page_images": {json.dumps([{"book_page": p["book_page"], "pdf_page": p["pdf_page"], "label": f"P.{p['book_page']}"} for p in item["pages"]], ensure_ascii=False)},
  "audio_refs": ["015", "016"],
  "pages": [
    {{
      "book_page": 24,
      "pdf_page": 32,
      "label": "P.24 · 对话 / 注释 / 词汇表",
      "blocks": [
        {{"type": "dialogue", "num": "1", "title": "Dialogue 1", "audio_file": "015.mp3", "lines": [{{"id": "{item['task_id']}_D1_1", "fr": "– ...", "zh": "– ...", "start": null, "end": null}}]}},
        {{"type": "notes", "title": "Notes 注释", "items": [{{"num": "1", "title": "...", "paragraphs": ["..."], "examples": [{{"fr": "...", "zh": "...", "mark": ""}}]}}]}},
        {{"type": "vocab", "title": "Vocabulaire 词汇表", "audio_file": "Lecon XX Vocabulaire.mp3", "items": [{{"id": "{item['task_id']}_V01", "word": "...", "speak": "...", "pos": "n.m.", "zh": "...", "start": null, "end": null}}]}},
        {{"type": "savoir_dire", "title": "Savoir dire 学会说", "audio_file": "Lecon XX Savoir dire.mp3", "groups": [{{"heading_fr": "...", "heading_zh": "...", "lines": [{{"fr": "...", "zh": "", "start": null, "end": null}}]}}]}},
        {{"type": "table", "title": "...", "color": "purple", "headers": ["...", "..."], "rows": [["...", "..."]]}},
        {{"type": "section", "badge": "DÉCOUVREZ", "title_fr": "...", "title_zh": "...", "audio_files": [], "paragraphs": ["..."], "items": [{{"num": "1", "fr": "...", "zh": "...", "subitems": ["..."]}}], "tips": ["..."]}},
        {{"type": "transcription", "title": "听力文本", "audio_file": "017.mp3", "lines": [{{"fr": "...", "zh": "", "start": null, "end": null}}]}}
      ]
    }}
  ],
  "audio_tracks": [],
  "word_audio_map": {{}}
}}

CRITICAL RULES:
- Preserve ALL French accents/diacritics verbatim (`é è ê ë à â ç œ ù û î ï ô`) and ALL Chinese text verbatim. Never drop accents!
- Every page in `pages` MUST correspond 1-to-1 to the assigned book_pages in order.
- Extract EVERY printed headphone/CD track number (`▶ XX` or `▶ XX-YY`) across these pages into `audio_refs` as zero-padded 3-digit strings (e.g. `"015"`, `"016"`, `"017"`, `"018"`), and attach `"audio_file": "0XX.mp3"` or `"audio_files": ["0XX.mp3"]` to the matching block.
- Known named MP3 files for this lesson: {named_str}. Use the exact matching filename on `vocab` (`Lecon XX Vocabulaire.mp3`), `savoir_dire` (`Lecon XX Savoir dire.mp3`), or culture-lesson main text (`Lecon XX.mp3`).
- For Leçon 1–36: the official Chinese translations of the lesson's dialogues are printed at the bottom of page 4 of the lesson. Pair each Chinese translation line directly into the corresponding dialogue line's `"zh"` field on page 1/2!
- Include ALL vocabulary entries (do not skip any!), ALL grammar rules & conjugation/grammar tables, ALL `Savoir dire` expressions, and ALL exercises (`DÉCOUVREZ`, `ENTRAÎNEZ-VOUS`, `COMMUNIQUEZ`, `PRONONCEZ`).
- For `vocab` items: `speak` should be the natural spoken French form (e.g. `word="appeler(s')"` -> `speak="s'appeler"`, `word="français(e)"` -> `speak="français, française"`).
- Valid `section.badge` values: `DÉCOUVREZ`, `GRAMMAIRE`, `ENTRAÎNEZ-VOUS`, `COMMUNIQUEZ`, `PRONONCEZ`, `PHONÉTIQUE`, `SAVOIR-FAIRE`, `ÉVALUATION`, `ANNEXE`.
- Keep JSON compact and strictly valid (properly escape quotes). Do NOT run shell commands; just `read_file` -> `write_file` -> `finish`.
"""


all_items = build_work_items()
todo = [it for it in all_items if not is_valid_v2(it["out_path"])]
log(f"Total work units: {len(all_items)} | Already done: {len(all_items) - len(todo)} | Remaining: {len(todo)}")

BATCH_SIZE = 6
waves = [todo[i : i + BATCH_SIZE] for i in range(0, len(todo), BATCH_SIZE)]

for w_idx, wave in enumerate(waves, 1):
    phase(f"Wave {w_idx}/{len(waves)} ({', '.join(x['task_id'] for x in wave)})")
    results = await parallel(
        wave,
        lambda it: agent(
            make_prompt(it),
            schema=RESULT_SCHEMA,
            role=f"Extract {it['task_id']}",
            type_name="self",
            workspace="inherit",
            model="flash",
        ),
    )
    ok_cnt = 0
    for it, res in zip(wave, results):
        valid = is_valid_v2(it["out_path"])
        if valid:
            ok_cnt += 1
        log(f"  {it['task_id']}: finish_ok={res.get('ok')} file_valid={valid} pages={res.get('page_count')} audio={res.get('audio_refs')}")
    log(f"Wave {w_idx} complete: {ok_cnt}/{len(wave)} valid JSON files written.")

done_total = sum(1 for it in all_items if is_valid_v2(it["out_path"]))
log(f"ALL WAVES FINISHED: {done_total}/{len(all_items)} work units valid.")
print(json.dumps({"total": len(all_items), "valid": done_total}))
