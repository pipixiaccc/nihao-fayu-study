"""Update toc.json so L01 covers full 4 pages (P.20-23) and all 58 entries are indexed cleanly."""
from pathlib import Path
import json

TOC_PATH = Path(__file__).resolve().parent.parent / "data" / "toc.json"
PDF_OFFSET = 8


def main():
    toc = json.loads(TOC_PATH.read_text(encoding="utf-8"))
    for u in toc["units"]:
        for it in u["items"]:
            if it["id"] == "L01":
                it["book_pages"] = [20, 23]
                it["pages"] = [{"book_page": p, "pdf_page": p + PDF_OFFSET} for p in range(20, 24)]
                it["badge"] = None
    TOC_PATH.write_text(json.dumps(toc, ensure_ascii=False, indent=2), encoding="utf-8")
    total = sum(len(u["items"]) for u in toc["units"])
    print(f"Updated toc.json: {len(toc['units'])} units, {total} entries (L01 -> P.20-23)")


if __name__ == "__main__":
    main()
