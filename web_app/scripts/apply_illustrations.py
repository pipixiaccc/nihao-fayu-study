"""Crop all detected textbook illustrations from high-res cache/pages/ and attach to lesson JSON blocks."""
from __future__ import annotations

from difflib import SequenceMatcher
from pathlib import Path
import json
from PIL import Image

WEB_APP = Path(__file__).resolve().parent.parent
PAGES_DIR = WEB_APP / "cache" / "pages"
BOXES_DIR = WEB_APP / "data" / "image_boxes"
LESSONS_DIR = WEB_APP / "data" / "lessons"
CROPS_DIR = WEB_APP / "static" / "assets" / "crops"


def norm_str(s: str) -> str:
    return "".join(ch for ch in str(s or "").lower() if ch.isalnum())


def match_block_index(blocks: list[dict], anchor: str) -> int | None:
    if not blocks:
        return None
    anc = norm_str(anchor)
    best_i = None
    best_sc = 0.0
    for i, blk in enumerate(blocks):
        if blk.get("type") in ("vocab", "notes", "savoir_dire", "table"):
            continue
        hay = norm_str(
            f"{blk.get('title', '')} {blk.get('title_fr', '')} {blk.get('title_zh', '')} {blk.get('badge', '')} {blk.get('num', '')}"
        )
        if not hay:
            continue
        if anc and (anc in hay or hay in anc):
            return i
        sc = SequenceMatcher(None, anc, hay).ratio() if anc else 0.0
        if sc > best_sc:
            best_sc = sc
            best_i = i
    if best_sc >= 0.35:
        return best_i
    # Fallback: first dialogue or section block on the page
    for i, blk in enumerate(blocks):
        if blk.get("type") in ("dialogue", "section"):
            return i
    return None


def main():
    CROPS_DIR.mkdir(parents=True, exist_ok=True)
    boxes = []
    for f in sorted(BOXES_DIR.glob("batch_*.json")):
        try:
            arr = json.loads(f.read_text(encoding="utf-8"))
            if isinstance(arr, list):
                boxes.extend(arr)
        except Exception as e:
            print(f"WARN reading {f.name}: {e}")

    print(f"Loaded {len(boxes)} raw illustration boxes from {len(list(BOXES_DIR.glob('batch_*.json')))} batches.")

    # Group by (lesson_id, book_page)
    by_lesson: dict[str, list[dict]] = {}
    for b in boxes:
        lid = b.get("lesson_id")
        bp = b.get("book_page")
        pp = b.get("pdf_page")
        box = b.get("box") or {}
        if not lid or not bp or not pp:
            continue
        if lid == "L01" and bp in (20, 21):
            continue
        try:
            ymin = int(box["ymin"])
            xmin = int(box["xmin"])
            ymax = int(box["ymax"])
            xmax = int(box["xmax"])
        except Exception:
            continue
        # Clamp & validate
        ymin = max(0, min(1000, ymin))
        ymax = max(0, min(1000, ymax))
        xmin = max(0, min(1000, xmin))
        xmax = max(0, min(1000, xmax))
        if ymax - ymin < 55 or xmax - xmin < 55:
            continue
        if (ymax - ymin) * (xmax - xmin) > 880_000:
            continue
        by_lesson.setdefault(lid, []).append({
            "lesson_id": lid,
            "book_page": int(bp),
            "pdf_page": int(pp),
            "anchor": b.get("anchor", ""),
            "caption": b.get("caption", ""),
            "ymin": max(0, ymin - 6),
            "xmin": max(0, xmin - 6),
            "ymax": min(1000, ymax + 6),
            "xmax": min(1000, xmax + 6),
        })

    img_cache: dict[int, Image.Image] = {}
    crops_saved = 0
    lessons_updated = 0
    pages_enriched = set()

    for lid, items in sorted(by_lesson.items()):
        lpath = LESSONS_DIR / f"{lid}.json"
        if not lpath.exists():
            continue
        data = json.loads(lpath.read_text(encoding="utf-8"))
        # Clear any prior auto-generated images (keep hand-crafted L01 P.20-21)
        for pg in data.get("pages", []):
            if lid == "L01" and pg.get("book_page") in (20, 21):
                continue
            pg.pop("images", None)
            for blk in pg.get("blocks", []):
                blk.pop("images", None)

        page_by_num = {pg.get("book_page"): pg for pg in data.get("pages", [])}
        per_page_counter: dict[int, int] = {}

        for it in items:
            bp = it["book_page"]
            pp = it["pdf_page"]
            pg = page_by_num.get(bp)
            if not pg:
                continue
            src_page = PAGES_DIR / f"p{pp:03d}.jpg"
            if not src_page.exists():
                continue

            if pp not in img_cache:
                img_cache[pp] = Image.open(src_page).convert("RGB")
                # Keep memory tiny
                if len(img_cache) > 8:
                    old_k = next(iter(img_cache))
                    if old_k != pp:
                        img_cache.pop(old_k).close()

            im = img_cache[pp]
            w, h = im.size
            x1 = int(w * it["xmin"] / 1000)
            y1 = int(h * it["ymin"] / 1000)
            x2 = int(w * it["xmax"] / 1000)
            y2 = int(h * it["ymax"] / 1000)
            if x2 <= x1 + 20 or y2 <= y1 + 20:
                continue

            crop = im.crop((x1, y1, x2, y2))
            if crop.width > 960:
                ratio = 960 / crop.width
                crop = crop.resize((960, int(crop.height * ratio)), Image.Resampling.LANCZOS)

            idx = per_page_counter.get(bp, 0) + 1
            per_page_counter[bp] = idx
            fname = f"{lid}_p{bp:03d}_{idx}.jpg"
            crop.save(CROPS_DIR / fname, "JPEG", quality=88, optimize=True)
            crops_saved += 1
            pages_enriched.add((lid, bp))

            img_obj = {"src": f"/assets/crops/{fname}", "caption": it["caption"]}
            b_idx = match_block_index(pg.get("blocks", []), it["anchor"])
            if b_idx is not None:
                pg["blocks"][b_idx].setdefault("images", []).append(img_obj)
            else:
                pg.setdefault("images", []).append(img_obj)

        lpath.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        lessons_updated += 1

    print(f"DONE: Saved {crops_saved} cropped illustrations across {len(pages_enriched)} pages in {lessons_updated} lessons.")


if __name__ == "__main__":
    main()
