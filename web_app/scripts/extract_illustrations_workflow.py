"""Dynamic workflow: detect bounding boxes of genuine textbook illustrations across Unité 0-9, Savoir-faire, and Évaluations.

Resumable: writes batch_XX.json into web_app/data/image_boxes/.
Skips L01 P.20-21 (already has 5 hand-verified crops) and Annexes (pure text/tables).
"""
import json
from pathlib import Path

WEB_APP = Path(__file__).resolve().parent.parent
TOC_PATH = WEB_APP / "data" / "toc.json"
VISION_DIR = WEB_APP / "cache" / "vision"
BOXES_DIR = WEB_APP / "data" / "image_boxes"
BOXES_DIR.mkdir(parents=True, exist_ok=True)

RESULT_SCHEMA = {
    "type": "object",
    "properties": {
        "batch_id": {"type": "string"},
        "ok": {"type": "boolean"},
        "image_count": {"type": "integer"},
    },
    "required": ["batch_id", "ok", "image_count"],
}


def is_valid_batch(path: Path) -> bool:
    if not path.exists():
        return False
    try:
        d = json.loads(path.read_text(encoding="utf-8"))
        return isinstance(d, list)
    except Exception:
        return False


def build_batches():
    toc = json.loads(TOC_PATH.read_text(encoding="utf-8"))
    pages = []
    for u in toc["units"]:
        if u["id"] == "AX":
            continue
        for it in u["items"]:
            lid = it["id"]
            if lid == "L34":
                continue  # L34 uses full-page HD scan directly
            for p in it["pages"]:
                if lid == "L01" and p["book_page"] in (20, 21):
                    continue  # already has 5 hand-verified crops
                pages.append({
                    "lesson_id": lid,
                    "code": it["code"],
                    "title_fr": it["title_fr"],
                    "book_page": p["book_page"],
                    "pdf_page": p["pdf_page"],
                })

    BATCH_PAGES = 8
    batches = []
    for i in range(0, len(pages), BATCH_PAGES):
        idx = i // BATCH_PAGES + 1
        bid = f"batch_{idx:02d}"
        batches.append({
            "batch_id": bid,
            "out_path": BOXES_DIR / f"{bid}.json",
            "pages": pages[i : i + BATCH_PAGES],
        })
    return batches


def make_prompt(batch: dict) -> str:
    lines = "\n".join(
        f"  - {p['lesson_id']} Book P.{p['book_page']} (pdf {p['pdf_page']}) -> {VISION_DIR / ('p' + str(p['pdf_page']).zfill(3) + '.jpg')}"
        for p in batch["pages"]
    )
    out_path = str(batch["out_path"])
    return f"""Detect all genuine visual illustrations/photos/drawings/diagrams/cards on these {len(batch['pages'])} French textbook pages ({batch['batch_id']}).

1. Call `read_file` on ALL {len(batch['pages'])} page images:
{lines}

2. For EACH page, find ONLY genuine visual illustrations that are helpful for the student in a reflowed e-book:
   - INCLUDE: comic drawings, dialogue scenes, photographs, illustrated vocabulary/exercise picture grids (e.g., "Qu'est-ce que c'est ?" picture grids — crop the whole illustrated grid cleanly including its picture labels if needed, or individual drawings!), maps, floor plans, menus, postcards, business cards, ID badges, posters, flyers, cursive handwriting samples, phonetic mouth diagrams, and visual exercise pictures.
   - EXCLUDE: pure text boxes, Notes boxes, Vocabulaire word lists, Grammaire text/tables, Savoir dire boxes, unit/lesson title banners, page numbers, and tiny decorative CD/headphone icons.
   - If a page is pure text/tables with NO genuine illustrations, emit 0 entries for that page.

3. Write a SINGLE valid UTF-8 JSON array via `write_file(Path="{out_path}", Overwrite=True)` (no markdown fences!). Each object MUST have:
[
  {{
    "lesson_id": "L0-4",
    "book_page": 17,
    "pdf_page": 25,
    "anchor": "Qu'est-ce que c'est",
    "caption": "看图读单词（10张插图）",
    "box": {{"ymin": 170, "xmin": 540, "ymax": 475, "xmax": 970}}
  }}
]

COORDINATE RULES:
- `box` uses integer coordinates in `0..1000` normalized to the full image (`ymin` = top edge 0..1000, `ymax` = bottom edge 0..1000, `xmin` = left edge 0..1000, `xmax` = right edge 0..1000).
- Be accurate and tight around the illustration (leave ~10 units margin, avoid cutting off art or including unrelated paragraphs).
- `anchor` should be the short heading or dialogue title closest to that illustration on the page (e.g. `"Dialogue 1"`, `"Qu'est-ce que c'est"`, `"Cartes de visite"`, `"ALPHABET"`).
- Do NOT run shell commands; just `read_file` -> `write_file` -> `finish`.
"""


batches = build_batches()
todo = [b for b in batches if not is_valid_batch(b["out_path"])]
log(f"Total image-box batches: {len(batches)} | Already done: {len(batches) - len(todo)} | Remaining: {len(todo)}")

WAVE_SIZE = 7
waves = [todo[i : i + WAVE_SIZE] for i in range(0, len(todo), WAVE_SIZE)]

for w_idx, wave in enumerate(waves, 1):
    phase(f"Illustration Wave {w_idx}/{len(waves)} ({', '.join(x['batch_id'] for x in wave)})")
    results = await parallel(
        wave,
        lambda b: agent(
            make_prompt(b),
            schema=RESULT_SCHEMA,
            role=f"Detect images {b['batch_id']}",
            type_name="self",
            workspace="inherit",
            model="flash",
        ),
    )
    for b, r in zip(wave, results):
        valid = is_valid_batch(b["out_path"])
        log(f"  {b['batch_id']}: valid={valid} images={r.get('image_count')}")

total_imgs = 0
for b in batches:
    if is_valid_batch(b["out_path"]):
        total_imgs += len(json.loads(b["out_path"].read_text(encoding="utf-8")))
log(f"ALL ILLUSTRATION WAVES DONE: {total_imgs} illustration boxes detected.")
print(json.dumps({"batches": len(batches), "total_boxes": total_imgs}))
