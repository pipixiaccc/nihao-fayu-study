"""Extract all 239 PDF pages to full-res cache/pages/ and 1150px cache/vision/."""
from pathlib import Path
import io
import time
import pymupdf
from PIL import Image

BASE_DIR = Path(__file__).resolve().parent.parent.parent
PDF_PATH = BASE_DIR / "你好！法语  1  学生用书.pdf"
WEB_APP = BASE_DIR / "web_app"
PAGES_DIR = WEB_APP / "cache" / "pages"
VISION_DIR = WEB_APP / "cache" / "vision"


def main():
    assert PDF_PATH.exists(), f"Missing PDF: {PDF_PATH}"
    PAGES_DIR.mkdir(parents=True, exist_ok=True)
    VISION_DIR.mkdir(parents=True, exist_ok=True)

    t0 = time.time()
    doc = pymupdf.open(str(PDF_PATH))
    total = len(doc)
    extracted_raw = 0
    extracted_vis = 0

    for idx in range(total):
        pnum = idx + 1
        raw_path = PAGES_DIR / f"p{pnum:03d}.jpg"
        vis_path = VISION_DIR / f"p{pnum:03d}.jpg"

        if not raw_path.exists():
            page = doc[idx]
            images = page.get_images(full=True)
            if images:
                base_img = doc.extract_image(images[0][0])
                b = base_img["image"]
                ext = base_img.get("ext", "jpeg").lower()
                if ext in ("jpg", "jpeg"):
                    raw_path.write_bytes(b)
                else:
                    Image.open(io.BytesIO(b)).convert("RGB").save(raw_path, "JPEG", quality=90)
            else:
                page.get_pixmap(dpi=180).save(str(raw_path))
            extracted_raw += 1

        if not vis_path.exists():
            im = Image.open(raw_path).convert("RGB")
            if im.width > 1150:
                ratio = 1150 / im.width
                im = im.resize((1150, int(im.height * ratio)), Image.Resampling.LANCZOS)
            im.save(vis_path, "JPEG", quality=82, optimize=True)
            extracted_vis += 1

    doc.close()
    print(f"Done in {time.time() - t0:.1f}s: {total} pages total (raw +{extracted_raw}, vision +{extracted_vis})")


if __name__ == "__main__":
    main()
