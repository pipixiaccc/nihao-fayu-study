"""Download open-source fr_FR IPA dictionary and compile compact whole-book IPA map."""
from __future__ import annotations

from pathlib import Path
import json
import re
import urllib.request

WEB_APP = Path(__file__).resolve().parent.parent
DATA_DIR = WEB_APP / "data"
LESSONS_DIR = DATA_DIR / "lessons"
FULL_IPA_PATH = DATA_DIR / "fr_FR_ipa.txt"
BOOK_IPA_PATH = DATA_DIR / "book_ipa_map.json"

IPA_URL = "https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/fr_FR.txt"
WORD_RE = re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ]+(?:['’][A-Za-zÀ-ÖØ-öø-ÿŒœ]+)?(?:-[A-Za-zÀ-ÖØ-öø-ÿŒœ]+)*")

ELISION_PREFIXES = {
    "l": "l",
    "d": "d",
    "s": "s",
    "m": "m",
    "t": "t",
    "j": "ʒ",
    "c": "s",
    "n": "n",
    "qu": "k",
}


def download_full_ipa():
    if FULL_IPA_PATH.exists() and FULL_IPA_PATH.stat().st_size > 1_000_000:
        print(f"Using cached {FULL_IPA_PATH.name} ({FULL_IPA_PATH.stat().st_size:,} bytes)")
        return
    print(f"Downloading {IPA_URL}...")
    req = urllib.request.Request(IPA_URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        FULL_IPA_PATH.write_bytes(r.read())
    print(f"Downloaded {FULL_IPA_PATH.stat().st_size:,} bytes")


def load_full_dict() -> dict[str, str]:
    d: dict[str, str] = {}
    with FULL_IPA_PATH.open("r", encoding="utf-8") as f:
        for line in f:
            if "\t" not in line:
                continue
            w, pron = line.rstrip("\r\n").split("\t", 1)
            # Pick first pronunciation, strip slashes
            first = pron.split(",")[0].strip().strip("/")
            if not first:
                continue
            kl = w.lower()
            if kl not in d:
                d[kl] = first
    return d


def lookup_word(word: str, full_dict: dict[str, str]) -> str | None:
    k = word.lower().replace("’", "'").strip()
    if not k:
        return None
    if k in full_dict:
        return full_dict[k]
    # Handle French elision like s'appelle, l'étudiant, d'accord, qu'est
    m = re.match(r"^(qu|[ldsmtjcn])'(.+)$", k)
    if m:
        pref, rest = m.group(1), m.group(2)
        stem_ipa = lookup_word(rest, full_dict)
        if stem_ipa:
            return ELISION_PREFIXES[pref] + stem_ipa
    # Handle hyphenated compounds like là-bas, peut-être, rendez-vous, est-ce
    if "-" in k:
        parts = [p for p in k.split("-") if p]
        if len(parts) >= 2:
            sub = [lookup_word(p, full_dict) for p in parts]
            if all(sub):
                return " ".join(sub)
    # Try stripping trailing plural s/x or vowel+e feminine (e.g. bienvenue -> bienvenu, amie -> ami)
    if len(k) > 3 and k.endswith("es") and k[:-2] in full_dict and k[-3] in "aeiouyéèêîôû":
        return full_dict[k[:-2]]
    if len(k) > 3 and k.endswith("e") and k[:-1] in full_dict and k[-2] in "aeiouyéèêîôû":
        return full_dict[k[:-1]]
    if len(k) > 3 and k.endswith(("s", "x")) and k[:-1] in full_dict:
        return full_dict[k[:-1]]
    return None


def main():
    download_full_ipa()
    full_dict = load_full_dict()
    print(f"Parsed full French IPA dictionary: {len(full_dict):,} entries")

    # Extract all unique French tokens from all 57 lesson JSONs
    tokens: set[str] = set()
    for lf in sorted(LESSONS_DIR.glob("*.json")):
        txt = lf.read_text(encoding="utf-8")
        # Ignore JSON keys by scanning string values via json.loads walk
        data = json.loads(txt)

        def walk(obj):
            if isinstance(obj, str):
                # Skip URLs/paths/ids
                if obj.startswith("/") or obj.endswith(".mp3") or obj.endswith(".jpg"):
                    return
                for m in WORD_RE.finditer(obj):
                    w = m.group(0).replace("’", "'")
                    if len(w) >= 1 and not w.isdigit():
                        tokens.add(w.lower())
            elif isinstance(obj, list):
                for x in obj:
                    walk(x)
            elif isinstance(obj, dict):
                for k_key, v in obj.items():
                    if k_key in ("id", "audio_file", "audio_files", "image", "src", "badge", "color", "type"):
                        continue
                    walk(v)

        walk(data)

    book_ipa: dict[str, str] = {}
    matched = 0
    for tok in sorted(tokens):
        ipa = lookup_word(tok, full_dict)
        if ipa:
            book_ipa[tok] = f"[{ipa}]"
            matched += 1

    # Add common textbook contractions/phrases if missing
    extras = {
        "est-ce": "[ɛs]",
        "qu'est-ce": "[kɛs]",
        "s'il": "[sil]",
        "c'est": "[sɛ]",
        "j'ai": "[ʒe]",
        "j'habite": "[ʒabit]",
        "n'est": "[nɛ]",
        "d'accord": "[dakɔʁ]",
    }
    for k, v in extras.items():
        book_ipa.setdefault(k, v)

    BOOK_IPA_PATH.write_text(json.dumps(book_ipa, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    pct = (matched / max(1, len(tokens))) * 100
    print(f"Book tokens: {len(tokens):,} | Matched in fr_FR_ipa: {matched:,} ({pct:.1f}%)")
    print(f"Wrote {BOOK_IPA_PATH.name} ({BOOK_IPA_PATH.stat().st_size:,} bytes)")
    for sample in ["bonjour", "française", "crêpes", "œufs", "s'appelle", "arbres", "bien", "coréen", "mœurs", "est-ce", "l'étudiant"]:
        print(f"  {sample:12s} -> {book_ipa.get(sample, 'N/A')}")


if __name__ == "__main__":
    main()
