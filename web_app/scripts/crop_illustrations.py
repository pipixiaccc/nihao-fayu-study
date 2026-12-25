"""Extract raw high-res JPEG pages (P.20-21 -> PDF p.28-29) and crop illustrations for Leçon 1."""
from pathlib import Path
import io
import fitz  # PyMuPDF
from PIL import Image

BASE_DIR = Path(__file__).resolve().parent.parent.parent
PDF_PATH = BASE_DIR / "你好！法语  1  学生用书.pdf"
WEB_APP = BASE_DIR / "web_app"
PAGES_CACHE = WEB_APP / "cache" / "pages"
CROPS_DIR = WEB_APP / "static" / "assets" / "crops"


def extract_page_jpeg(doc: fitz.Document, pdf_page: int, out_path: Path) -> Path:
    page = doc[pdf_page - 1]
    images = page.get_images(full=True)
    if images:
        xref = images[0][0]
        base_img = doc.extract_image(xref)
        img_bytes = base_img["image"]
        ext = base_img.get("ext", "jpeg").lower()
        if ext in ("jpg", "jpeg"):
            out_path.write_bytes(img_bytes)
            return out_path
        im = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        im.save(out_path, "JPEG", quality=90)
        return out_path
    pix = page.get_pixmap(dpi=200)
    pix.save(str(out_path))
    return out_path


def crop_normalized(img: Image.Image, box_norm: tuple[float, float, float, float], out_path: Path, max_w: int = 900):
    w, h = img.size
    x1, y1, x2, y2 = box_norm
    crop = img.crop((int(w * x1), int(h * y1), int(w * x2), int(h * y2)))
    if crop.width > max_w:
        ratio = max_w / crop.width
        crop = crop.resize((max_w, int(crop.height * ratio)), Image.Resampling.LANCZOS)
    crop.save(out_path, "JPEG", quality=88, optimize=True)
    print(f"Saved crop {out_path.name}: {crop.size}")


def main():
    assert PDF_PATH.exists(), f"PDF not found: {PDF_PATH}"
    PAGES_CACHE.mkdir(parents=True, exist_ok=True)
    CROPS_DIR.mkdir(parents=True, exist_ok=True)

    doc = fitz.open(str(PDF_PATH))
    p28 = extract_page_jpeg(doc, 28, PAGES_CACHE / "p028.jpg")
    p29 = extract_page_jpeg(doc, 29, PAGES_CACHE / "p029.jpg")
    doc.close()

    img28 = Image.open(p28)
    img29 = Image.open(p29)
    print(f"Extracted p028: {img28.size}, p029: {img29.size}")

    # Page 20 (PDF p.28): comic a & b
    crop_normalized(img28, (0.08, 0.145, 0.425, 0.326), CROPS_DIR / "L01_a.jpg", max_w=760)
    crop_normalized(img28, (0.50, 0.148, 0.915, 0.319), CROPS_DIR / "L01_b.jpg", max_w=760)

    # Page 21 (PDF p.29): comic c, d, and Club Océan badge
    crop_normalized(img29, (0.085, 0.132, 0.435, 0.316), CROPS_DIR / "L01_c.jpg", max_w=760)
    crop_normalized(img29, (0.505, 0.125, 0.945, 0.308), CROPS_DIR / "L01_d.jpg", max_w=820)
    crop_normalized(img29, (0.045, 0.525, 0.295, 0.685), CROPS_DIR / "L01_badge.jpg", max_w=600)


if __name__ == "__main__":
    main()
