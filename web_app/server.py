"""Local HTTP server for 《你好！法语 1》 interactive study web app.

Features:
- Serves static editorial frontend from web_app/static/
- Full HTTP 206 Partial Content Range streaming for /audio/<file> and /api/tts
- On-demand high-res JPEG extraction for all 239 PDF pages via PyMuPDF
- Disk-cached Microsoft Edge Neural French TTS (fr-FR-DeniseNeural / fr-FR-HenriNeural)
- Persistent local JSON storage for Vocab Book and per-lesson Notes + Markdown export
"""
from __future__ import annotations

import asyncio
import base64
from datetime import date, datetime, timedelta
import gzip
import hashlib
import io
import json
import mimetypes
import os
import random
import re
import shutil
import subprocess
import tempfile
import threading
import time
import unicodedata
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urlparse
import urllib.request

import edge_tts
try:
    import pymupdf
except ImportError:
    pymupdf = None
from PIL import Image

from vocab_normalizer import norm_fr_answer, parse_vocab_target, strip_accents

BASE_DIR = Path(__file__).resolve().parent.parent


def _resolve_pdf_path() -> Path:
    env_pdf = (os.environ.get("NIHAO_PDF_PATH") or "").strip()
    if env_pdf:
        return Path(env_pdf).expanduser()
    default_pdf = BASE_DIR / "你好！法语  1  学生用书.pdf"
    if default_pdf.exists():
        return default_pdf
    for cand in sorted(BASE_DIR.glob("*.pdf")):
        return cand
    return default_pdf


def _resolve_audio_dir() -> Path:
    env_audio = (os.environ.get("NIHAO_AUDIO_DIR") or "").strip()
    if env_audio:
        return Path(env_audio).expanduser()
    for name in ("你好法语_A1听力", "audio"):
        cand = BASE_DIR / name
        if cand.is_dir():
            return cand
    return BASE_DIR / "你好法语_A1听力"


PDF_PATH = _resolve_pdf_path()
AUDIO_DIR = _resolve_audio_dir()
WEB_APP = BASE_DIR / "web_app"
STATIC_DIR = WEB_APP / "static"
DATA_DIR = WEB_APP / "data"
VOCAB_NOUN_EXAMPLES_FILE = DATA_DIR / "vocab_noun_examples.json"
VOCAB_GENERAL_EXAMPLES_FILE = DATA_DIR / "vocab_general_examples.json"
CURATED_PHRASES_FILE = DATA_DIR / "curated_phrases_by_lesson.json"
LESSONS_DIR = DATA_DIR / "lessons"
QUIZZES_DIR = DATA_DIR / "quizzes"
DRILLS_DIR = DATA_DIR / "drills"
TCF_DIR = DATA_DIR / "tcf"
PAGES_CACHE = WEB_APP / "cache" / "pages"
TTS_CACHE = WEB_APP / "cache" / "tts"
DRILL_AUDIO_DIR = WEB_APP / "cache" / "drills_audio"
TRANSLATE_CACHE_FILE = WEB_APP / "cache" / "translate_cache.json"
USER_DATA = WEB_APP / "user_data"
NOTE_IMAGES_DIR = USER_DATA / "note_images"

VOCAB_FILE = USER_DATA / "vocab_book.json"
NOTES_FILE = USER_DATA / "notes.json"
ORGANIZED_NOTES_FILE = USER_DATA / "organized_notes.json"
ORGANIZED_NOTES_DEFAULT_FILE = DATA_DIR / "organized_notes_default.json"

_NOTES_CACHE: dict = {"mtime": -1.0, "data": {}}
_VOCAB_STATIC_CACHE: dict = {"key": None, "items": []}
_DICTATION_PHRASES_CACHE: dict = {"key": None, "data": None}
_DRILL_PACKS_META_CACHE: dict = {"key": None, "packs": []}
_STATIC_GZIP_CACHE: dict[tuple[str, float], tuple[bytes, str]] = {}
_B64_IMG_RX = re.compile(r"data:image/(png|jpeg|jpg|gif|webp);base64,([A-Za-z0-9+/=\s]{64,})", re.I)


def _file_mtime(p: Path) -> float:
    try:
        return p.stat().st_mtime if p.exists() else -1.0
    except Exception:
        return -1.0


def _externalize_base64_images_in_md(md: str) -> tuple[str, int]:
    """Save inline base64 images to user_data/note_images/ and replace with /note-images/<hash>.<ext>."""
    if not md or "data:image/" not in md:
        return md, 0
    NOTE_IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    replaced = 0

    def _repl(m: re.Match) -> str:
        nonlocal replaced
        ext = m.group(1).lower()
        if ext == "jpeg":
            ext = "jpg"
        raw_b64 = re.sub(r"\s+", "", m.group(2))
        try:
            raw_bytes = base64.b64decode(raw_b64, validate=False)
            if len(raw_bytes) < 32:
                return m.group(0)
        except Exception:
            return m.group(0)
        h = hashlib.sha256(raw_bytes).hexdigest()[:16]
        fname = f"{h}.{ext}"
        fpath = NOTE_IMAGES_DIR / fname
        if not fpath.exists():
            try:
                fpath.write_bytes(raw_bytes)
            except Exception:
                return m.group(0)
        replaced += 1
        return f"/note-images/{fname}"

    new_md = _B64_IMG_RX.sub(_repl, md)
    return new_md, replaced


def load_notes_cached() -> dict:
    with DATA_LOCK:
        mt = _file_mtime(NOTES_FILE)
        if _NOTES_CACHE["mtime"] == mt and isinstance(_NOTES_CACHE["data"], dict):
            return _NOTES_CACHE["data"]
        try:
            data = json.loads(NOTES_FILE.read_text(encoding="utf-8")) if NOTES_FILE.exists() else {}
        except Exception:
            data = {}
        if not isinstance(data, dict):
            data = {}
        _NOTES_CACHE["mtime"] = mt
        _NOTES_CACHE["data"] = data
        return data


def migrate_notes_base64_images() -> int:
    """One-time lossless externalization of any inline base64 images in notes.json."""
    if not NOTES_FILE.exists():
        return 0
    with DATA_LOCK:
        try:
            notes = json.loads(NOTES_FILE.read_text(encoding="utf-8"))
        except Exception:
            return 0
        if not isinstance(notes, dict):
            return 0
        total_replaced = 0
        for lid, val in list(notes.items()):
            if isinstance(val, str) and "data:image/" in val:
                new_val, cnt = _externalize_base64_images_in_md(val)
                if cnt > 0:
                    notes[lid] = new_val
                    total_replaced += cnt
        if total_replaced > 0:
            NOTES_FILE.write_text(json.dumps(notes, ensure_ascii=False, indent=2), encoding="utf-8")
            _NOTES_CACHE["mtime"] = _file_mtime(NOTES_FILE)
            _NOTES_CACHE["data"] = notes
        return total_replaced


def compose_organized_section_md(sec: dict, strip_tags: bool = True) -> str:
    blocks = sec.get("blocks")
    if isinstance(blocks, list) and blocks:
        parts = []
        for blk in blocks:
            if not isinstance(blk, dict):
                continue
            b_title = str(blk.get("title") or "").strip()
            b_md = str(blk.get("markdown") or "").strip()
            if b_title:
                parts.append(f"### {b_title}\n{b_md}" if b_md else f"### {b_title}")
            elif b_md:
                parts.append(b_md)
        md = "\n\n".join(parts)
    else:
        md = str(sec.get("markdown") or "").strip()
    if strip_tags and md:
        md = re.sub(
            r"\s*\{(?:L0-\d+|L\d{2}|SF\d+)(?:\s*,\s*(?:L0-\d+|L\d{2}|SF\d+))*\}",
            "",
            md,
        )
    return md.strip()
QUIZ_RESULTS_FILE = USER_DATA / "quiz_results.json"
DRILL_RESULTS_FILE = USER_DATA / "drill_results.json"
MISTAKES_FILE = USER_DATA / "mistakes.json"
AI_CONFIG_FILE = USER_DATA / "ai_config.json"
AI_READINGS_FILE = USER_DATA / "ai_readings.json"
TRANSLATION_SETS_FILE = USER_DATA / "translation_sets.json"
SRS_STATE_FILE = USER_DATA / "srs_state.json"
SPEECH_CONFIG_FILE = USER_DATA / "speech_config.json"
STUDY_PROGRESS_FILE = USER_DATA / "study_progress.json"
VOCAB_SRS_FILE = USER_DATA / "vocab_srs.json"
DICTATION_HISTORY_FILE = USER_DATA / "dictation_history.json"
CUSTOM_PHRASES_FILE = USER_DATA / "custom_phrases.json"
PHRASE_MASTERY_FILE = USER_DATA / "phrase_mastery.json"

DEFAULT_VOCAB_SRS = {
    "settings": {
        "strict_accents": False,
        "auto_play": True,
    },
    "daily_stats": {},
    "cards": {},
}

# Refined Ebbinghaus spaced-repetition intervals (seconds):
# Lv.1 12h -> Lv.2 1d -> Lv.3 2d -> Lv.4 4d -> Lv.5 7d -> Lv.6 已过关 (graduated)
# (Lapse/wrong uses a 30m cooldown instead of 5m to eliminate immediate Groundhog-Day loops.)
VOCAB_MASTER_STAGE = 6
EBBINGHAUS_INTERVALS = [
    43200,
    86400,
    172800,
    345600,
    604800,
    315360000,
]
EBBINGHAUS_LABELS = [
    "12 小时",
    "1 天",
    "2 天",
    "4 天",
    "7 天",
    "已过关",
]

DEFAULT_STUDY_PROGRESS = {
    "active_template_id": "tpl_phase_a",
    "daily_logs": {},
    "sprint_days": {},
    "phase_statuses": {},
    "milestone_overrides": {},
    "exam_records": [],
}

DEFAULT_SRS_STATE = {
    "daily_new_limit": 20,
    "daily_stats": {},
    "cards": {},
}

DEFAULT_SPEECH_CONFIG = {
    "azure_key": "",
    "azure_region": "canadacentral",
    "locale": "fr-CA",
}

DEFAULT_AI_CONFIG = {
    "provider": "agy_cli",
    "agy_model": "",
    "claude_model": "",
    "api_base_url": "https://api.deepseek.com/v1",
    "api_key": "",
    "api_model": "deepseek-chat",
    "ollama_url": "http://127.0.0.1:11434",
    "ollama_model": "qwen2.5:7b",
}


def find_agy_exe() -> str | None:
    for name in ("agy", "agy.exe", "agy.cmd"):
        found = shutil.which(name)
        if found:
            return found
    fallback = Path.home() / "AppData" / "Local" / "agy" / "bin" / "agy.exe"
    return str(fallback) if fallback.exists() else None
GLOBAL_WORD_MAP_FILE = DATA_DIR / "global_word_audio_map.json"
BOOK_IPA_FILE = DATA_DIR / "book_ipa_map.json"
FULL_IPA_FILE = DATA_DIR / "fr_FR_ipa.txt"

_FULL_IPA_CACHE: dict[str, str] | None = None
_ELISION_MAP = {"l": "l", "d": "d", "s": "s", "m": "m", "t": "t", "j": "ʒ", "c": "s", "n": "n", "qu": "k"}


def lookup_full_ipa(word: str) -> str | None:
    global _FULL_IPA_CACHE
    if _FULL_IPA_CACHE is None:
        d: dict[str, str] = {}
        if FULL_IPA_FILE.exists():
            with FULL_IPA_FILE.open("r", encoding="utf-8") as f:
                for line in f:
                    if "\t" in line:
                        w, pron = line.rstrip("\r\n").split("\t", 1)
                        first = pron.split(",")[0].strip().strip("/")
                        if first and w.lower() not in d:
                            d[w.lower()] = first
        _FULL_IPA_CACHE = d
    k = word.lower().replace("’", "'").strip()
    if not k:
        return None
    if k in ("est-ce", "qu'est-ce"):
        return "[ɛs]" if k == "est-ce" else "[kɛs]"
    if k in _FULL_IPA_CACHE:
        return f"[{_FULL_IPA_CACHE[k]}]"
    m = re.match(r"^(qu|[ldsmtjcn])'(.+)$", k)
    if m and m.group(2) in _FULL_IPA_CACHE:
        return f"[{_ELISION_MAP[m.group(1)]}{_FULL_IPA_CACHE[m.group(2)]}]"
    if "-" in k:
        parts = [p for p in k.split("-") if p]
        if len(parts) >= 2 and all(p in _FULL_IPA_CACHE for p in parts):
            return "[" + " ".join(_FULL_IPA_CACHE[p] for p in parts) + "]"
    if len(k) > 3 and k.endswith("es") and k[:-2] in _FULL_IPA_CACHE and k[-3] in "aeiouyéèêîôû":
        return f"[{_FULL_IPA_CACHE[k[:-2]]}]"
    if len(k) > 3 and k.endswith("e") and k[:-1] in _FULL_IPA_CACHE and k[-2] in "aeiouyéèêîôû":
        return f"[{_FULL_IPA_CACHE[k[:-1]]}]"
    if len(k) > 3 and k.endswith(("s", "x")) and k[:-1] in _FULL_IPA_CACHE:
        return f"[{_FULL_IPA_CACHE[k[:-1]]}]"
    return None

ALLOWED_VOICES = {
    "fr-FR-DeniseNeural",
    "fr-FR-HenriNeural",
    "fr-CA-SylvieNeural",
    "fr-CA-JeanNeural",
}

PAGE_LOCK = threading.Lock()
DATA_LOCK = threading.Lock()
TTS_LOCK = threading.Lock()
TRANSLATE_LOCK = threading.Lock()

PORT = 8765


def ensure_dirs():
    for d in (PAGES_CACHE, TTS_CACHE, DRILL_AUDIO_DIR, USER_DATA, QUIZZES_DIR, DRILLS_DIR, TCF_DIR):
        d.mkdir(parents=True, exist_ok=True)
    if not VOCAB_FILE.exists():
        VOCAB_FILE.write_text("[]", encoding="utf-8")
    if not NOTES_FILE.exists():
        NOTES_FILE.write_text("{}", encoding="utf-8")
    if not ORGANIZED_NOTES_FILE.exists():
        if ORGANIZED_NOTES_DEFAULT_FILE.exists():
            ORGANIZED_NOTES_FILE.write_text(
                ORGANIZED_NOTES_DEFAULT_FILE.read_text(encoding="utf-8"),
                encoding="utf-8",
            )
        else:
            ORGANIZED_NOTES_FILE.write_text(
                json.dumps({"title": "整理版笔记", "scope": "", "updated_at": "", "sections": []}, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
    if not QUIZ_RESULTS_FILE.exists():
        QUIZ_RESULTS_FILE.write_text("{}", encoding="utf-8")
    if not DRILL_RESULTS_FILE.exists():
        DRILL_RESULTS_FILE.write_text("{}", encoding="utf-8")
    if not MISTAKES_FILE.exists():
        MISTAKES_FILE.write_text("[]", encoding="utf-8")
    if not TRANSLATE_CACHE_FILE.exists():
        TRANSLATE_CACHE_FILE.write_text("{}", encoding="utf-8")
    if not AI_CONFIG_FILE.exists():
        AI_CONFIG_FILE.write_text(json.dumps(DEFAULT_AI_CONFIG, ensure_ascii=False, indent=2), encoding="utf-8")
    if not AI_READINGS_FILE.exists():
        AI_READINGS_FILE.write_text("[]", encoding="utf-8")
    if not TRANSLATION_SETS_FILE.exists():
        TRANSLATION_SETS_FILE.write_text("[]", encoding="utf-8")
    if not DICTATION_HISTORY_FILE.exists():
        DICTATION_HISTORY_FILE.write_text('{"attempts": [], "cell_stats": {}}', encoding="utf-8")
    if not CUSTOM_PHRASES_FILE.exists():
        CUSTOM_PHRASES_FILE.write_text("[]", encoding="utf-8")
    if not PHRASE_MASTERY_FILE.exists():
        PHRASE_MASTERY_FILE.write_text("{}", encoding="utf-8")
    if not SRS_STATE_FILE.exists():
        SRS_STATE_FILE.write_text(json.dumps(DEFAULT_SRS_STATE, ensure_ascii=False, indent=2), encoding="utf-8")
    if not SPEECH_CONFIG_FILE.exists():
        SPEECH_CONFIG_FILE.write_text(json.dumps(DEFAULT_SPEECH_CONFIG, ensure_ascii=False, indent=2), encoding="utf-8")
    if not STUDY_PROGRESS_FILE.exists():
        STUDY_PROGRESS_FILE.write_text(json.dumps(DEFAULT_STUDY_PROGRESS, ensure_ascii=False, indent=2), encoding="utf-8")
    if not VOCAB_SRS_FILE.exists():
        VOCAB_SRS_FILE.write_text(json.dumps(DEFAULT_VOCAB_SRS, ensure_ascii=False, indent=2), encoding="utf-8")
    NOTE_IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    migrated_imgs = migrate_notes_base64_images()
    if migrated_imgs > 0:
        print(f"[perf] Externalized {migrated_imgs} inline base64 note images to {NOTE_IMAGES_DIR}", flush=True)


# ---------- Lingvist Vocab SRS (Ebbinghaus + Synonyms + Noun Gender) ----------

FR_SYNONYM_GROUPS: list[list[str]] = [
    ["ami", "amie", "copain", "copine", "camarade", "pote"],
    ["rue", "avenue", "boulevard", "route", "chemin", "allée"],
    ["fille", "jeune fille", "demoiselle", "gamine"],
    ["garçon", "jeune homme", "mec", "gars", "gamin"],
    ["souvent", "fréquemment", "régulièrement"],
    ["maintenant", "actuellement", "en ce moment", "à présent", "aujourd'hui"],
    ["alors", "donc", "ensuite", "puis"],
    ["parler", "discuter", "bavarder", "causer", "dialoguer"],
    ["aller", "partir", "se rendre", "marcher"],
    ["avoir", "posséder", "détenir"],
    ["adresse", "domicile", "coordonnées"],
    ["journée", "jour"],
    ["rendez-vous", "rencontre", "rdv", "entretien"],
    ["secrétaire", "assistant", "assistante"],
    ["affiche", "poster", "pancarte", "panneau"],
    ["assiette", "plat", "bol"],
    ["dans", "en", "dedans", "à l'intérieur de"],
    ["avec", "ensemble"],
    ["s'appeler", "se nommer"],
    ["s'il vous plaît", "svp", "s'il te plaît", "stp"],
    ["fils", "enfant", "garçon"],
    ["maison", "appartement", "logement", "habitation", "domicile"],
    ["travail", "emploi", "métier", "boulot", "profession", "poste"],
    ["content", "contente", "heureux", "heureuse", "ravi", "ravie", "joyeux"],
    ["beau", "belle", "joli", "jolie", "magnifique", "superbe"],
    ["grand", "grande", "gros", "grosse", "immense"],
    ["petit", "petite", "minuscule", "court"],
    ["vite", "rapidement", "tôt"],
    ["beaucoup", "très", "énormément", "plein"],
    ["aimer", "adorer", "apprécier"],
    ["regarder", "voir", "observer", "contempler"],
    ["écouter", "entendre"],
    ["commencer", "débuter", "démarrer"],
    ["finir", "terminer", "achever"],
    ["acheter", "prendre", "acquérir"],
    ["chercher", "rechercher"],
    ["trouver", "découvrir", "rencontrer"],
    ["dire", "raconter", "expliquer", "déclarer"],
    ["manger", "déjeuner", "dîner", "repas", "déguster"],
    ["boire", "prendre", "consommer"],
    ["payer", "régler"],
    ["voiture", "auto", "automobile", "véhicule"],
    ["vélo", "bicyclette"],
    ["magasin", "boutique", "commerce"],
    ["médecin", "docteur"],
    ["professeur", "prof", "enseignant", "enseignante", "maître"],
    ["étudiant", "étudiante", "élève"],
    ["femme", "épouse", "dame", "madame"],
    ["mari", "époux", "conjoint"],
    ["vieux", "vieille", "ancien", "ancienne", "âgé"],
    ["nouveau", "nouvelle", "neuf", "neuve", "récent"],
    ["fatigué", "fatiguée", "épuisé", "épuisée", "crevé"],
    ["difficile", "dur", "compliqué", "complexe"],
    ["facile", "simple", "aisé"],
    ["problème", "souci", "difficulté", "ennui"],
    ["question", "demande", "interrogation"],
    ["réponse", "réplique"],
    ["cadeau", "présent"],
    ["voyage", "séjour", "trajet", "excursion"],
    ["vacances", "congés"],
    ["gens", "personnes", "monde"],
    ["ville", "cité", "commune"],
    ["pays", "nation", "état"],
    ["matin", "matinée"],
    ["soir", "soirée"],
    ["an", "année"],
    ["temps", "météo", "climat", "durée"],
    ["prix", "tarif", "coût", "montant"],
    ["photo", "photographie", "image"],
    ["cinéma", "ciné", "film"],
    ["ordinateur", "ordi", "pc"],
    ["téléphone", "portable", "mobile"],
    ["bureau", "cabinet", "agence"],
    ["chose", "objet", "truc", "affaire"],
    ["habiter", "vivre", "résider", "loger"],
    ["bon", "bonne", "bien", "délicieux", "excellent"],
    ["mauvais", "mauvaise", "mal", "méchant"],
    ["oui", "ouais", "d'accord", "bien sûr"],
    ["non", "pas du tout"],
    ["bonjour", "salut", "coucou", "bonsoir"],
    ["au revoir", "salut", "à bientôt", "adieu"],
    ["merci", "je vous remercie", "je te remercie"],
]


def _build_synonym_index() -> dict[str, set[str]]:
    idx: dict[str, set[str]] = {}
    for grp in FR_SYNONYM_GROUPS:
        norm_members = [strip_accents(norm_fr_answer(w)) for w in grp]
        for nm in norm_members:
            bucket = idx.setdefault(nm, set())
            for orig in grp:
                bucket.add(orig)
    return idx


_FR_SYNONYM_INDEX = _build_synonym_index()
_TEXTBOOK_SENTENCES_CACHE: list[dict] | None = None

_EXERCISE_RUBRIC_RE = re.compile(
    r"\b(?:écoutez|lisez|observez|complétez|associez|transformez|remplacez|reliez|situez|trouvez|notez|"
    r"choisissez|répondez|mettez|posez|jouez|utilisez|imaginez|classez|écrivez|indiquez|regardez|"
    r"répétez|soulignez|barrez|entourez|prononcez|comparez|retrouvez)\b",
    re.IGNORECASE,
)
_BLANK_OR_PROMPT_RE = re.compile(
    r"(?:\.{2,}|…|_{2,}|\[\s*\]|[▶►▷▸→]|\s/\s*[–—-]|\b[a-d]\)\s|^\d+\.\s)"
)


def _is_clean_example_sentence(text: str) -> bool:
    s = (text or "").strip()
    if len(s) < 10 or len(s) > 140:
        return False
    if "\n" in s or "\r" in s:
        return False
    if _BLANK_OR_PROMPT_RE.search(s):
        return False
    if _EXERCISE_RUBRIC_RE.search(s):
        return False
    return True


def _load_textbook_sentences() -> list[dict]:
    global _TEXTBOOK_SENTENCES_CACHE
    if _TEXTBOOK_SENTENCES_CACHE is not None:
        return _TEXTBOOK_SENTENCES_CACHE
    rows: list[dict] = []
    seen_fr: set[str] = set()

    def _add(lesson: str, fr: str, zh: str, priority: int):
        fr_clean = re.sub(r"^[–—\-•\s]+", "", (fr or "").strip()).strip()
        fr_clean = re.sub(r"\s*▶\s*[\d\-–,\s]+$", "", fr_clean).strip()
        zh_clean = re.sub(r"^[–—\-•\s]+", "", (zh or "").strip()).strip()
        if not _is_clean_example_sentence(fr_clean):
            return
        k = fr_clean.lower()
        if k in seen_fr:
            return
        seen_fr.add(k)
        rows.append({"lesson": lesson, "fr": fr_clean, "zh": zh_clean, "priority": priority})

    if LESSONS_DIR.exists():
        for lf in sorted(LESSONS_DIR.glob("*.json")):
            try:
                data = json.loads(lf.read_text(encoding="utf-8"))
            except Exception:
                continue
            lid = data.get("id") or lf.stem
            for page in data.get("pages", []):
                for blk in page.get("blocks", []):
                    btype = blk.get("type")
                    if btype == "dialogue":
                        for ln in blk.get("lines", []):
                            _add(lid, ln.get("fr") or "", ln.get("zh") or "", priority=1)
                    elif btype == "savoir_dire":
                        for grp in blk.get("groups", []):
                            for ln in grp.get("lines", []):
                                _add(lid, ln.get("fr") or "", ln.get("zh") or "", priority=2)
                    elif btype == "section":
                        badge = str(blk.get("badge") or "").upper()
                        if badge in ("ÉVALUATION", "GRAMMAIRE", "PRONONCEZ", "PHONÉTIQUE"):
                            continue
                        for it in blk.get("items", []):
                            _add(lid, it.get("fr") or "", it.get("zh") or "", priority=3)

    # Also index curated A1 300 & TCF NCLC 5 complete sentences (clean, natural, with zh translations)
    for fname in ("tcf_a1_foundation_300.json", "tcf_nclc5_srs_cards.json"):
        fp = TCF_DIR / fname
        if fp.exists():
            try:
                pack = json.loads(fp.read_text(encoding="utf-8"))
                cards = pack.get("cards", pack) if isinstance(pack, dict) else pack
                for c in cards if isinstance(cards, list) else []:
                    if isinstance(c, dict):
                        _add("", c.get("sentence_fr") or "", c.get("sentence_zh") or "", priority=2)
            except Exception:
                pass

    _TEXTBOOK_SENTENCES_CACHE = rows
    return rows


def get_synonyms_for_word(canonical: str, accepted_forms: list[str], custom_synonyms: list[str] | None = None) -> list[str]:
    base_norms = {strip_accents(norm_fr_answer(x)) for x in [canonical, *accepted_forms] if x}
    exclude = set(base_norms)
    # Exclude simple gender/plural inflections of the target itself (e.g. fatiguée for fatigué, amie for ami)
    for b in base_norms:
        exclude.add(b + "e")
        exclude.add(b + "s")
        exclude.add(b + "es")
        if len(b) > 2 and b.endswith(("e", "s")):
            exclude.add(b[:-1])
    found: list[str] = []
    seen: set[str] = set()

    def _add(w: str):
        w = (w or "").strip()
        if not w:
            return
        nk = strip_accents(norm_fr_answer(w))
        if not nk or nk in exclude or nk in seen:
            return
        seen.add(nk)
        found.append(w)

    for w in (custom_synonyms or []):
        _add(w)

    for probe in [canonical, *accepted_forms]:
        nk = strip_accents(norm_fr_answer(probe))
        for syn in sorted(_FR_SYNONYM_INDEX.get(nk, set())):
            _add(syn)
    return found


_CURATED_NOUN_EX_CACHE: dict = {"mtime": -1.0, "data": {}}
_CURATED_GENERAL_EX_CACHE: dict = {"mtime": -1.0, "data": {}}


def _load_curated_general_examples() -> dict:
    if not VOCAB_GENERAL_EXAMPLES_FILE.exists():
        return {}
    try:
        mtime = VOCAB_GENERAL_EXAMPLES_FILE.stat().st_mtime
        if _CURATED_GENERAL_EX_CACHE["mtime"] != mtime:
            raw = json.loads(VOCAB_GENERAL_EXAMPLES_FILE.read_text(encoding="utf-8"))
            _CURATED_GENERAL_EX_CACHE["data"] = {
                str(k).strip().lower(): v for k, v in raw.items() if isinstance(v, dict)
            } if isinstance(raw, dict) else {}
            _CURATED_GENERAL_EX_CACHE["mtime"] = mtime
        return _CURATED_GENERAL_EX_CACHE["data"]
    except Exception:
        return {}


def _load_curated_noun_examples() -> dict:
    if not VOCAB_NOUN_EXAMPLES_FILE.exists():
        return {}
    try:
        mtime = VOCAB_NOUN_EXAMPLES_FILE.stat().st_mtime
        if _CURATED_NOUN_EX_CACHE["mtime"] != mtime:
            raw = json.loads(VOCAB_NOUN_EXAMPLES_FILE.read_text(encoding="utf-8"))
            _CURATED_NOUN_EX_CACHE["data"] = {
                str(k).strip().lower(): v for k, v in raw.items() if isinstance(v, dict)
            } if isinstance(raw, dict) else {}
            _CURATED_NOUN_EX_CACHE["mtime"] = mtime
        return _CURATED_NOUN_EX_CACHE["data"]
    except Exception:
        return {}


def _is_good_example_sentence(fr: str) -> bool:
    if not fr or len(fr) < 8:
        return False
    letters = [ch for ch in fr if ch.isalpha()]
    if not letters:
        return False
    if sum(1 for ch in letters if ch.isupper()) / len(letters) > 0.6:
        return False
    return len(fr.split()) >= 3


def find_textbook_example(
    canonical: str,
    accepted_forms: list[str],
    lesson_id: str = "",
    gender: str = "",
    irregular_plural: str = "",
    pos: str = "",
) -> dict | None:
    if not canonical or len(canonical) < 2:
        return None
    sentences = _load_textbook_sentences()

    # Build candidate forms (singular, accepted forms, irregular & regular plural)
    candidates: list[str] = []
    for f in [canonical, *accepted_forms, irregular_plural]:
        f = str(f or "").strip()
        if f and len(f) >= 2 and f not in candidates:
            candidates.append(f)
    if gender in ("m", "f", "both") and " " not in canonical:
        low = canonical.lower()
        if low.endswith(("eau", "au", "eu")) and low not in ("bleu", "pneu"):
            if canonical + "x" not in candidates:
                candidates.append(canonical + "x")
        elif low.endswith("al") and low not in ("bal", "festival", "carnaval", "chacal", "régal", "regal"):
            if canonical[:-2] + "aux" not in candidates:
                candidates.append(canonical[:-2] + "aux")
        elif not low.endswith(("s", "x", "z")):
            if canonical + "s" not in candidates:
                candidates.append(canonical + "s")

    # Prefer same lesson first, then by source priority (1=dialogue, 2=savoir_dire/curated, 3=clean section)
    ordered = sorted(
        [s for s in sentences if _is_good_example_sentence(s.get("fr", ""))],
        key=lambda s: (0 if (lesson_id and s["lesson"] == lesson_id) else 1, s.get("priority", 2)),
    ) if sentences else []

    # Nouns: strictly require an article-bearing sentence (le/la/l'/un/une/les/des + noun)
    # whose article agrees with gender & number so the blank always matches the required answer.
    if gender in ("m", "f", "both"):
        if candidates and ordered:
            art_rx = re.compile(
                r"(?<!\w)(le\s+|la\s+|l['’]|un\s+|une\s+|les\s+|des\s+)("
                + "|".join(re.escape(c) for c in candidates)
                + r")(?!\w)",
                flags=re.IGNORECASE,
            )
            for row in ordered:
                if not (row.get("zh") or "").strip():
                    continue
                for m in art_rx.finditer(row["fr"]):
                    art = m.group(1).strip().lower().replace("’", "'")
                    if (art in ("le", "un") and gender == "f") or (art in ("la", "une") and gender == "m"):
                        continue
                    surf = m.group(2)
                    if art in ("les", "des") and surf.lower() == canonical.lower() and not surf.lower().endswith(("s", "x", "z")):
                        continue
                    return {
                        "example_fr": row["fr"],
                        "example_zh": row["zh"],
                        "blank_form": surf,
                        "example_source": "textbook",
                    }
        curated = _load_curated_noun_examples()
        hit = curated.get(f"{canonical.lower()}|{gender}") or curated.get(canonical.lower())
        if hit and hit.get("example_fr"):
            return {
                "example_fr": str(hit["example_fr"]).strip(),
                "example_zh": str(hit.get("example_zh") or "").strip(),
                "blank_form": str(hit.get("blank_form") or canonical).strip(),
                "example_source": "curated",
            }
        return None

    # Non-nouns
    is_verb = "v." in str(pos or "").lower()
    patterns = [re.compile(r"(?<!\w)(" + re.escape(c) + r")(?!\w)", flags=re.IGNORECASE) for c in candidates]
    # 1. Prefer textbook sentences that have a Chinese translation
    if ordered:
        for pat in patterns:
            for row in ordered:
                if not (row.get("zh") or "").strip():
                    continue
                m = pat.search(row["fr"])
                if m:
                    if is_verb:
                        prefix = row["fr"][: m.start()]
                        if re.search(r"(?:^|[^\w])(?:un|une|le|la|l['’])\s*$", prefix, flags=re.IGNORECASE):
                            continue
                    return {
                        "example_fr": row["fr"],
                        "example_zh": row["zh"],
                        "blank_form": m.group(1),
                        "example_source": "textbook",
                    }
    # 2. Fallback to curated A1-A2 general examples (with Chinese translations & exact blank_form)
    curated_gen = _load_curated_general_examples()
    if curated_gen:
        hit = curated_gen.get(canonical.lower())
        if not hit:
            for c in candidates:
                hit = curated_gen.get(c.lower())
                if hit:
                    break
        if hit and hit.get("example_fr"):
            return {
                "example_fr": str(hit["example_fr"]).strip(),
                "example_zh": str(hit.get("example_zh") or "").strip(),
                "blank_form": str(hit.get("blank_form") or canonical).strip(),
                "example_source": "curated",
            }
    # 3. Last-resort fallback to zh-less textbook sentence if any
    if ordered:
        for pat in patterns:
            for row in ordered:
                m = pat.search(row["fr"])
                if m:
                    if is_verb:
                        prefix = row["fr"][: m.start()]
                        if re.search(r"(?:^|[^\w])(?:un|une|le|la|l['’])\s*$", prefix, flags=re.IGNORECASE):
                            continue
                    return {
                        "example_fr": row["fr"],
                        "example_zh": row["zh"],
                        "blank_form": m.group(1),
                        "example_source": "textbook",
                    }
    return None


def load_vocab_srs() -> dict:
    with DATA_LOCK:
        if not VOCAB_SRS_FILE.exists():
            return json.loads(json.dumps(DEFAULT_VOCAB_SRS))
        try:
            raw = json.loads(VOCAB_SRS_FILE.read_text(encoding="utf-8"))
        except Exception:
            raw = {}
    out = json.loads(json.dumps(DEFAULT_VOCAB_SRS))
    if isinstance(raw, dict):
        if isinstance(raw.get("settings"), dict):
            out["settings"].update(raw["settings"])
        if isinstance(raw.get("daily_stats"), dict):
            out["daily_stats"] = raw["daily_stats"]
        if isinstance(raw.get("cards"), dict):
            out["cards"] = raw["cards"]
    return out


def save_vocab_srs(data: dict):
    with DATA_LOCK:
        VOCAB_SRS_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def format_due_in(delta_sec: float) -> str:
    if delta_sec <= 0:
        return "已到期"
    if delta_sec < 3600:
        mins = max(1, int(round(delta_sec / 60)))
        return f"{mins} 分钟后"
    if delta_sec < 86400:
        hrs = max(1, int(round(delta_sec / 3600)))
        return f"{hrs} 小时后"
    days = max(1, int(round(delta_sec / 86400)))
    return f"{days} 天后"


_BOOK_LEXICON_CACHE: dict[str, dict] | None = None


def _load_book_lexicon() -> dict[str, dict]:
    global _BOOK_LEXICON_CACHE
    if _BOOK_LEXICON_CACHE is not None:
        return _BOOK_LEXICON_CACHE
    lex: dict[str, dict] = {}
    if LESSONS_DIR.exists():
        for lf in sorted(LESSONS_DIR.glob("*.json")):
            try:
                data = json.loads(lf.read_text(encoding="utf-8"))
            except Exception:
                continue
            # Scan v2 blocks
            for page in data.get("pages", []):
                for blk in page.get("blocks", []):
                    if blk.get("type") == "vocab":
                        for it in blk.get("items", []):
                            w = (it.get("word") or "").strip()
                            z = (it.get("zh") or "").strip()
                            p = (it.get("pos") or "").strip()
                            if not w or not z:
                                continue
                            parsed = parse_vocab_target({"word": w, "pos": p})
                            for form in {w, parsed["canonical"], *parsed["accepted_forms"]}:
                                for key in (norm_fr_answer(form), strip_accents(norm_fr_answer(form))):
                                    if not key:
                                        continue
                                    prev = lex.get(key)
                                    if not prev or (not prev.get("pos") and p):
                                        lex[key] = {"pos": p, "zh": z}
            # Scan legacy vocabulaire
            if isinstance(data.get("vocabulaire"), dict):
                for it in data["vocabulaire"].get("items", []):
                    w = (it.get("word") or "").strip()
                    z = (it.get("zh") or "").strip()
                    p = (it.get("pos") or "").strip()
                    if not w or not z:
                        continue
                    parsed = parse_vocab_target({"word": w, "pos": p})
                    for form in {w, parsed["canonical"], *parsed["accepted_forms"]}:
                        for key in (norm_fr_answer(form), strip_accents(norm_fr_answer(form))):
                            if key and key not in lex:
                                lex[key] = {"pos": p, "zh": z}
    _BOOK_LEXICON_CACHE = lex
    return lex


def is_missing_or_ipa_only_zh(zh: str | None) -> bool:
    s = (zh or "").strip()
    if not s:
        return True
    # Catch IPA accidentally stored in zh like "[sɛt]" or "/sɛt/" (no CJK chars)
    if re.match(r"^[\[/].*[\]/]$", s) and not re.search(r"[\u4e00-\u9fff]", s):
        return True
    return False


_ZH_POS_MAP = {
    "名词": "n.",
    "动词": "v.",
    "形容词": "adj.",
    "副词": "adv.",
    "介词": "prép.",
    "代词": "pron.",
    "冠词": "art.",
    "连词": "conj.",
    "感叹词": "interj.",
    "noun": "n.",
    "verb": "v.",
    "adjective": "adj.",
    "adverb": "adv.",
    "preposition": "prép.",
    "pronoun": "pron.",
}


def auto_fill_vocab_zh_pos(word: str, pos: str = "", zh: str = "") -> tuple[str, str]:
    pos_out = (pos or "").strip()
    zh_out = "" if is_missing_or_ipa_only_zh(zh) else (zh or "").strip()
    if zh_out and pos_out:
        return pos_out, zh_out

    raw = (word or "").strip()
    if not raw:
        return pos_out, zh_out

    cleaned = re.sub(r"\s*\[[^\]]+\]\s*", " ", raw).strip()
    inferred_pos = ""
    bare = cleaned
    m_m = re.match(r"^(le|un)\s+(.+)$", cleaned, flags=re.IGNORECASE)
    m_f = re.match(r"^(la|une)\s+(.+)$", cleaned, flags=re.IGNORECASE)
    m_el = re.match(r"^l['’](.+)$", cleaned, flags=re.IGNORECASE)
    m_pl = re.match(r"^(les|des)\s+(.+)$", cleaned, flags=re.IGNORECASE)
    if m_m:
        inferred_pos = "n.m."
        bare = m_m.group(2).strip()
    elif m_f:
        inferred_pos = "n.f."
        bare = m_f.group(2).strip()
    elif m_el:
        bare = m_el.group(1).strip()
    elif m_pl:
        bare = m_pl.group(2).strip()

    # Priority 1: Full-book authoritative lexicon (0ms)
    lex = _load_book_lexicon()
    for probe in (bare, cleaned):
        for key in (norm_fr_answer(probe), strip_accents(norm_fr_answer(probe))):
            hit = lex.get(key)
            if hit:
                if not zh_out and hit.get("zh"):
                    zh_out = hit["zh"]
                if not pos_out and hit.get("pos"):
                    pos_out = hit["pos"]
                break
        if zh_out and pos_out:
            return pos_out, zh_out

    # Priority 2: Online translate_text fallback (disk-cached)
    if not zh_out:
        try:
            tr = translate_text(bare if bare else cleaned, sl="fr", tl="zh-CN")
            if isinstance(tr, dict):
                t_main = (tr.get("translation") or tr.get("translated") or "").strip()
                dict_entries = tr.get("dict") or []
                terms = []
                for de in dict_entries[:2]:
                    for term in (de.get("terms") or [])[:3]:
                        term = str(term).strip()
                        if term and term not in terms:
                            terms.append(term)
                if t_main and t_main.lower() != bare.lower():
                    zh_out = t_main
                elif terms:
                    zh_out = "，".join(terms[:3])
                if not pos_out and dict_entries:
                    raw_p = str(dict_entries[0].get("pos") or "").strip().lower()
                    pos_out = _ZH_POS_MAP.get(raw_p, "")
        except Exception:
            pass

    if not pos_out and inferred_pos:
        pos_out = inferred_pos
    elif pos_out == "n." and inferred_pos in ("n.m.", "n.f."):
        pos_out = inferred_pos

    return pos_out, zh_out


def build_vocab_srs_session_payload() -> dict:
    with DATA_LOCK:
        vocab_items = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))

    # Self-heal any existing vocab items missing zh or containing IPA-only zh
    healed_updates: dict[str, tuple[str, str]] = {}
    for item in vocab_items:
        if is_missing_or_ipa_only_zh(item.get("zh")):
            new_pos, new_zh = auto_fill_vocab_zh_pos(item.get("word", ""), item.get("pos", ""), item.get("zh", ""))
            if new_zh and (new_zh != (item.get("zh") or "").strip() or new_pos != (item.get("pos") or "").strip()):
                healed_updates[item.get("id", "")] = (new_pos, new_zh)

    if healed_updates:
        with DATA_LOCK:
            vocab_items = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
            for item in vocab_items:
                upd = healed_updates.get(item.get("id", ""))
                if upd:
                    item["pos"], item["zh"] = upd
            VOCAB_FILE.write_text(json.dumps(vocab_items, ensure_ascii=False, indent=2), encoding="utf-8")
    srs = load_vocab_srs()
    cards_map = srs.get("cards", {})
    now_ts = time.time()

    # Sort vocab items strictly in chronological addition order (oldest added -> newest added)
    def _added_sort_key(pair):
        idx_in_file, it = pair
        vid_s = str(it.get("id") or "")
        m = re.match(r"^vb_(\d+)(?:_(\d+))?$", vid_s)
        if m:
            return (int(m.group(1)), int(m.group(2) or 0))
        return (0, len(vocab_items) - idx_in_file)

    ordered_items = [it for _, it in sorted(enumerate(vocab_items), key=_added_sort_key)]

    # Cache static per-word metadata (parsed, synonyms, textbook/curated example, IPA) by file mtimes
    cache_key = (
        _file_mtime(VOCAB_FILE),
        _file_mtime(VOCAB_NOUN_EXAMPLES_FILE),
        _file_mtime(VOCAB_GENERAL_EXAMPLES_FILE),
    )
    if _VOCAB_STATIC_CACHE["key"] == cache_key and _VOCAB_STATIC_CACHE["items"]:
        static_items = _VOCAB_STATIC_CACHE["items"]
    else:
        static_items = []
        for added_order, item in enumerate(ordered_items, 1):
            vid = item.get("id") or ""
            parsed = parse_vocab_target(item)
            canonical = parsed["canonical"]
            accepted_forms = parsed["accepted_forms"]

            custom_syns = item.get("synonyms") if isinstance(item.get("synonyms"), list) else []
            synonyms = get_synonyms_for_word(canonical, accepted_forms, custom_syns)

            ex_fr = (item.get("example_fr") or "").strip()
            ex_zh = (item.get("example_zh") or "").strip()
            blank_form = (item.get("blank_form") or "").strip()
            ex_source = item.get("example_source") or ("custom" if ex_fr else "")
            if not ex_fr:
                tb = find_textbook_example(
                    canonical,
                    accepted_forms,
                    item.get("lesson") or "",
                    gender=parsed["gender"],
                    irregular_plural=parsed.get("irregular_plural", ""),
                    pos=item.get("pos") or "",
                )
                if tb:
                    ex_fr = tb["example_fr"]
                    ex_zh = tb["example_zh"]
                    blank_form = tb["blank_form"]
                    ex_source = tb["example_source"]

            ipa = lookup_full_ipa(canonical) or lookup_full_ipa(item.get("speak") or "") or ""
            static_items.append({
                "id": vid,
                "added_order": added_order,
                "word": item.get("word", ""),
                "speak": item.get("speak") or canonical,
                "pos": item.get("pos", ""),
                "pos_hint": parsed["pos_hint"],
                "zh": item.get("zh", ""),
                "lesson": item.get("lesson", ""),
                "audio": item.get("audio"),
                "created_at": item.get("created_at", ""),
                "canonical": canonical,
                "accepted_forms": accepted_forms,
                "gender": parsed["gender"],
                "article_display": parsed["article_display"],
                "irregular_plural": parsed.get("irregular_plural", ""),
                "aspirated_h": bool(parsed.get("aspirated_h")),
                "ipa": ipa,
                "synonyms": synonyms,
                "custom_synonyms": custom_syns,
                "example_fr": ex_fr,
                "example_zh": ex_zh,
                "blank_form": blank_form or canonical,
                "example_source": ex_source,
            })
        _VOCAB_STATIC_CACHE["key"] = cache_key
        _VOCAB_STATIC_CACHE["items"] = static_items

    enriched: list[dict] = []
    due_cnt = 0
    new_cnt = 0
    learning_cnt = 0
    mastered_cnt = 0
    weak_cnt = 0

    for base in static_items:
        vid = base["id"]
        st = cards_map.get(vid) or {}
        stage = min(int(st.get("stage", 0)), VOCAB_MASTER_STAGE)
        next_review_at = float(st.get("next_review_at", 0))
        last_review_at = float(st.get("last_review_at", 0))
        total_reviews = int(st.get("total_reviews", 0))
        correct_streak = int(st.get("correct_streak", 0))
        spelling_errors = int(st.get("spelling_errors", 0))
        gender_errors = int(st.get("gender_errors", 0))
        synonym_hits = int(st.get("synonym_hits", 0))

        is_new = total_reviews == 0
        is_mastered = stage >= VOCAB_MASTER_STAGE
        is_due = (not is_new) and (not is_mastered) and (next_review_at <= now_ts)
        is_weak = (spelling_errors + gender_errors) > 0 and (not is_mastered)

        if is_new:
            new_cnt += 1
        if is_due:
            due_cnt += 1
        if is_mastered:
            mastered_cnt += 1
        elif not is_new:
            learning_cnt += 1
        if is_weak:
            weak_cnt += 1

        stage_label = "新词" if is_new else ("Lv.6 · 已过关" if is_mastered else (f"Lv.{stage} · {EBBINGHAUS_LABELS[stage - 1]}" if stage > 0 else "Lv.0 · 需强化"))
        due_in_text = "未开始" if is_new else ("已过关" if is_mastered else format_due_in(next_review_at - now_ts))

        card_out = dict(base)
        card_out.update({
            "stage": stage,
            "stage_label": stage_label,
            "next_review_at": next_review_at,
            "last_review_at": last_review_at,
            "is_new": is_new,
            "is_due": is_due,
            "is_mastered": is_mastered,
            "is_weak": is_weak,
            "due_in_text": due_in_text,
            "total_reviews": total_reviews,
            "correct_streak": correct_streak,
            "spelling_errors": spelling_errors,
            "gender_errors": gender_errors,
            "synonym_hits": synonym_hits,
        })
        enriched.append(card_out)

    today_str = time.strftime("%Y-%m-%d")
    today_midnight = time.mktime(time.strptime(today_str, "%Y-%m-%d"))
    touched_today_cnt = sum(1 for c in enriched if float(c.get("last_review_at", 0)) >= today_midnight)
    dstat = (srs.get("daily_stats") or {}).get(today_str)
    if isinstance(dstat, dict):
        today_new = int(dstat.get("new_seen", 0))
        today_reviewed = int(dstat.get("reviewed", 0))
    else:
        today_new = touched_today_cnt
        today_reviewed = touched_today_cnt

    return {
        "cards": enriched,
        "summary": {
            "total": len(enriched),
            "due": due_cnt,
            "new": new_cnt,
            "learning": learning_cnt,
            "mastered": mastered_cnt,
            "weak": weak_cnt,
            "today_new": today_new,
            "today_reviewed": today_reviewed,
        },
        "settings": srs.get("settings", DEFAULT_VOCAB_SRS["settings"]),
        "intervals": EBBINGHAUS_LABELS,
        "now": now_ts,
    }


def apply_vocab_srs_review(vid: str, outcome: str) -> dict:
    srs = load_vocab_srs()
    cards = srs.setdefault("cards", {})
    now_ts = time.time()
    prev = cards.get(vid) or {
        "stage": 0,
        "next_review_at": 0,
        "last_review_at": 0,
        "correct_streak": 0,
        "total_reviews": 0,
        "spelling_errors": 0,
        "gender_errors": 0,
        "synonym_hits": 0,
    }

    stage = int(prev.get("stage", 0))
    streak = int(prev.get("correct_streak", 0))
    total_rev = int(prev.get("total_reviews", 0))
    spell_err = int(prev.get("spelling_errors", 0))
    gen_err = int(prev.get("gender_errors", 0))
    syn_hits = int(prev.get("synonym_hits", 0))
    next_interval_label = ""

    if outcome == "synonym":
        # Non-penalizing synonym hit: keep stage and next_review_at intact
        syn_hits += 1
        prev["synonym_hits"] = syn_hits
        cards[vid] = prev
        save_vocab_srs(srs)
        return {
            "ok": True,
            "card_state": prev,
            "next_interval_label": "近义词不扣分",
        }

    was_new = total_rev == 0
    total_rev += 1
    today_str = time.strftime("%Y-%m-%d")
    dstats = srs.setdefault("daily_stats", {})
    if today_str not in dstats:
        today_midnight = time.mktime(time.strptime(today_str, "%Y-%m-%d"))
        prior_touched = sum(1 for st_c in cards.values() if float(st_c.get("last_review_at", 0)) >= today_midnight)
        dstats[today_str] = {"new_seen": prior_touched, "reviewed": prior_touched}
    dstats[today_str]["reviewed"] = int(dstats[today_str].get("reviewed", 0)) + 1
    if was_new:
        dstats[today_str]["new_seen"] = int(dstats[today_str].get("new_seen", 0)) + 1
    if outcome == "perfect":
        stage = min(stage + 1, VOCAB_MASTER_STAGE)
        streak += 1
        interval = EBBINGHAUS_INTERVALS[stage - 1]
        next_interval_label = "已过关" if stage >= VOCAB_MASTER_STAGE else EBBINGHAUS_LABELS[stage - 1]
    elif outcome == "accent_warn":
        stage = min(stage + 1, VOCAB_MASTER_STAGE)
        streak += 1
        if stage >= VOCAB_MASTER_STAGE:
            interval = EBBINGHAUS_INTERVALS[-1]
            next_interval_label = "已过关"
        else:
            eff_idx = min(stage - 1, 2)  # Cap at 2 days so accents get reinforced
            interval = EBBINGHAUS_INTERVALS[eff_idx]
            next_interval_label = EBBINGHAUS_LABELS[eff_idx]
    elif outcome == "gender_wrong":
        gen_err += 1
        streak = 0
        stage = max(0, stage - 1)
        interval = 1800  # 30m cooldown (user already retypes + gets 1 in-session follow-up)
        next_interval_label = "30 分钟"
    elif outcome == "hint_used":
        streak = 0
        stage = max(0, stage - 1)
        interval = 3600  # 1h cooldown
        next_interval_label = "1 小时"
    else:  # "wrong"
        spell_err += 1
        streak = 0
        stage = max(0, stage - 1)
        interval = 1800  # 30m cooldown
        next_interval_label = "30 分钟"

    updated = {
        "stage": stage,
        "next_review_at": round(now_ts + interval, 1),
        "last_review_at": round(now_ts, 1),
        "correct_streak": streak,
        "total_reviews": total_rev,
        "spelling_errors": spell_err,
        "gender_errors": gen_err,
        "synonym_hits": syn_hits,
    }
    cards[vid] = updated
    save_vocab_srs(srs)
    return {
        "ok": True,
        "card_state": updated,
        "next_interval_label": next_interval_label,
    }


def enrich_vocab_with_ai(max_batch: int = 15) -> dict:
    with DATA_LOCK:
        items = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
    missing = [it for it in items if not (it.get("example_fr") or "").strip()]
    if not missing:
        return {"ok": True, "enriched_count": 0, "remaining_missing": 0, "message": "所有生词均已有例句"}

    batch = missing[:max_batch]
    word_list = []
    for it in batch:
        p = parse_vocab_target(it)
        word_list.append({
            "id": it.get("id"),
            "word": p["canonical"],
            "pos": it.get("pos", ""),
            "zh": it.get("zh", ""),
        })

    prompt = (
        "你是法语 A1-A2 教研专家。请为下面 JSON 数组中的每个法语生词生成：\n"
        "1. example_fr: 一句简短地道、贴近日常生活的法语例句（6-14词），句中**必须原样包含**该目标词（尽量用原形或常见形式，将该形式写在 blank_form 中，且 blank_form 必须是 example_fr 的精确子串）；\n"
        "2. example_zh: 自然准确的中文翻译；\n"
        "3. blank_form: example_fr 中对应的目标词精确子串；\n"
        "4. synonyms: 1-4 个常见法语近义词数组（若无明显近义词可返回空数组 []）。\n"
        "仅输出严格 JSON，格式：{\"items\": [{\"id\": \"...\", \"example_fr\": \"...\", \"example_zh\": \"...\", \"blank_form\": \"...\", \"synonyms\": [\"...\"]}]}\n"
        f"生词列表：{json.dumps(word_list, ensure_ascii=False)}"
    )
    cfg = load_ai_config()
    raw = call_ai_provider(prompt, cfg, timeout_sec=90)
    parsed = extract_json_from_llm(raw)
    ai_items = parsed.get("items") if isinstance(parsed, dict) else None
    if not isinstance(ai_items, list):
        raise ValueError("AI 返回格式无效，缺少 items 数组")

    by_id = {str(x.get("id")): x for x in ai_items if isinstance(x, dict) and x.get("id")}
    enriched_count = 0
    with DATA_LOCK:
        items = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
        for it in items:
            vid = str(it.get("id") or "")
            upd = by_id.get(vid)
            if not upd:
                continue
            ex_fr = (upd.get("example_fr") or "").strip()
            ex_zh = (upd.get("example_zh") or "").strip()
            bform = (upd.get("blank_form") or "").strip()
            syns = upd.get("synonyms") if isinstance(upd.get("synonyms"), list) else []
            if ex_fr:
                it["example_fr"] = ex_fr
                it["example_zh"] = ex_zh
                it["blank_form"] = bform if (bform and bform.lower() in ex_fr.lower()) else parse_vocab_target(it)["canonical"]
                it["example_source"] = "ai"
                if syns:
                    existing_syns = it.get("synonyms") if isinstance(it.get("synonyms"), list) else []
                    merged = []
                    for s in [*existing_syns, *syns]:
                        s = str(s).strip()
                        if s and s not in merged:
                            merged.append(s)
                    it["synonyms"] = merged
                enriched_count += 1
        VOCAB_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
        remaining = sum(1 for it in items if not (it.get("example_fr") or "").strip())

    return {
        "ok": True,
        "enriched_count": enriched_count,
        "remaining_missing": remaining,
    }


def load_roadmap() -> dict:
    rf = TCF_DIR / "tcf_study_roadmap.json"
    if not rf.exists():
        return {}
    return json.loads(rf.read_text(encoding="utf-8"))


def load_study_progress() -> dict:
    with DATA_LOCK:
        try:
            raw = json.loads(STUDY_PROGRESS_FILE.read_text(encoding="utf-8"))
        except Exception:
            raw = {}
    base = json.loads(json.dumps(DEFAULT_STUDY_PROGRESS))
    if isinstance(raw, dict):
        for k in base:
            if k in raw and raw[k] is not None:
                base[k] = raw[k]
    return base


def calc_nclc_level(skill: str, raw_score, score_table: dict) -> int | None:
    if raw_score is None or str(raw_score).strip() == "":
        return None
    try:
        val = float(raw_score)
    except Exception:
        return None
    if val <= 0:
        return 0
    bands = score_table.get(skill) or []
    if not bands:
        return None
    for b in bands:
        if float(b["min"]) <= val <= float(b["max"]):
            return int(b["nclc"])
    if val > float(bands[-1]["max"]):
        return int(bands[-1]["nclc"])
    return max(0, int(bands[0]["nclc"]) - 1)


def compute_progress_summary(roadmap: dict, progress: dict) -> dict:
    today_d = date.today()
    today_str = today_d.isoformat()

    deadlines = []
    for dl in roadmap.get("key_deadlines", []):
        days_left = None
        try:
            d_obj = date.fromisoformat(str(dl.get("date", "")))
            days_left = (d_obj - today_d).days
        except Exception:
            pass
        deadlines.append({**dl, "days_left": days_left})

    daily_logs = progress.get("daily_logs") or {}
    sprint_days = progress.get("sprint_days") or {}
    total_hours = 0.0
    active_dates: set[str] = set()
    for dkey, log_obj in daily_logs.items():
        if not isinstance(log_obj, dict):
            continue
        h = float(log_obj.get("hours") or 0)
        total_hours += h
        if h > 0 or (log_obj.get("checked_blocks") and len(log_obj["checked_blocks"]) > 0):
            active_dates.add(dkey)
    for dkey, sd_obj in sprint_days.items():
        if isinstance(sd_obj, dict) and (sd_obj.get("done") or (sd_obj.get("checked_tasks") and len(sd_obj["checked_tasks"]) > 0)):
            active_dates.add(dkey)

    streak = 0
    cursor = today_d
    if cursor.isoformat() not in active_dates:
        cursor = today_d - timedelta(days=1)
    while cursor.isoformat() in active_dates:
        streak += 1
        cursor -= timedelta(days=1)

    active_tpl_id = progress.get("active_template_id") or "tpl_phase_a"
    templates = roadmap.get("daily_templates") or []
    cur_tpl = next((t for t in templates if t.get("id") == active_tpl_id), templates[0] if templates else None)
    today_log = daily_logs.get(today_str) or {}
    today_tpl_id = today_log.get("template_id") or active_tpl_id
    today_tpl = next((t for t in templates if t.get("id") == today_tpl_id), cur_tpl)
    today_total_blocks = len(today_tpl.get("blocks", [])) if today_tpl else 0
    today_checked_blocks = len(today_log.get("checked_blocks") or [])

    sprint_plan = roadmap.get("daily_sprint_plan") or []
    sprint_total_tasks = 0
    sprint_completed_tasks = 0
    sprint_completed_days = 0
    for day_item in sprint_plan:
        dkey = str(day_item.get("date") or "")
        tasks = day_item.get("tasks") or []
        sprint_total_tasks += len(tasks)
        sd = sprint_days.get(dkey) or {}
        chk = set(int(i) for i in (sd.get("checked_tasks") or []) if isinstance(i, int) or str(i).isdigit())
        valid_chk = sum(1 for i in range(len(tasks)) if i in chk)
        sprint_completed_tasks += valid_chk
        if sd.get("done") or (len(tasks) > 0 and valid_chk == len(tasks)):
            sprint_completed_days += 1

    exam_records = progress.get("exam_records") or []
    latest_exam = exam_records[0] if exam_records else None

    return {
        "today_date": today_str,
        "deadlines": deadlines,
        "total_hours": round(total_hours, 1),
        "streak_days": streak,
        "today_checked_blocks": today_checked_blocks,
        "today_total_blocks": today_total_blocks,
        "today_hours": round(float(today_log.get("hours") or 0), 1),
        "sprint_completed_tasks": sprint_completed_tasks,
        "sprint_total_tasks": sprint_total_tasks,
        "sprint_completed_days": sprint_completed_days,
        "sprint_total_days": len(sprint_plan),
        "sprint_pct": round((sprint_completed_tasks / sprint_total_tasks) * 100) if sprint_total_tasks else 0,
        "latest_exam": latest_exam,
    }


def render_progress_markdown(roadmap: dict, progress: dict, summary: dict) -> str:
    lines = [
        f"# TCF Canada 冲刺进度摘要（{summary['today_date']}）\n",
        f"- **累计投入学时**：{summary['total_hours']} h",
        f"- **连续打卡天数**：{summary['streak_days']} 天",
        f"- **今日时间块完成**：{summary['today_checked_blocks']} / {summary['today_total_blocks']}（今日已记 {summary['today_hours']} h）",
        f"- **阶段一 29 天任务总进度**：{summary['sprint_completed_tasks']} / {summary['sprint_total_tasks']} 项（{summary['sprint_pct']}% · 已完结 {summary['sprint_completed_days']}/{summary['sprint_total_days']} 天）\n",
        "## 一、关键节点倒计时\n",
    ]
    for dl in summary.get("deadlines", []):
        dleft = dl.get("days_left")
        dstr = f"还有 {dleft} 天" if isinstance(dleft, int) and dleft >= 0 else (f"已过 {abs(dleft)} 天" if isinstance(dleft, int) else "")
        lines.append(f"- **{dl.get('date')}（{dstr}）** · {dl.get('label')} — {dl.get('target_desc', '')}")

    lines.append("\n## 二、TCF 模考 / 真考流水账（含 NCLC 自动换算）\n")
    exams = progress.get("exam_records") or []
    if exams:
        lines.append("| 日期 | 来源 | CO | EO | CE | EE | 达标状态 | 备注 |")
        lines.append("| :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- |")
        for ex in exams:
            nclc = ex.get("nclc") or {}
            fmt = lambda k, v: f"{v} (NCLC {nclc.get(k)})" if v not in (None, "") and nclc.get(k) is not None else (str(v) if v not in (None, "") else "—")
            badge = "🏆 四7达标" if ex.get("reached_quad7") else ("✅ 双5达标" if ex.get("reached_double5") else "冲刺中")
            lines.append(f"| {ex.get('date','')} | {ex.get('source','')} | {fmt('CO', ex.get('co'))} | {fmt('EO', ex.get('eo'))} | {fmt('CE', ex.get('ce'))} | {fmt('EE', ex.get('ee'))} | {badge} | {ex.get('note','')} |")
    else:
        lines.append("*（暂无模考记录）*")

    lines.append("\n## 三、长途五阶段状态\n")
    p_ov = progress.get("phase_statuses") or {}
    st_label = {"pending": "待开始", "in_progress": "进行中", "done": "已完成"}
    for ph in roadmap.get("long_term_phases", []):
        st = p_ov.get(ph["id"], ph.get("status", "pending"))
        lines.append(f"- **[{st_label.get(st, st)}]** {ph.get('title')}（{ph.get('date_range')}）")

    lines.append("\n## 四、移民与考试联动里程碑\n")
    m_ov = progress.get("milestone_overrides") or {}
    for ms in roadmap.get("immigration_milestones", []):
        ov = m_ov.get(ms["id"]) or {}
        done = ov.get("done") if "done" in ov else bool(ms.get("done"))
        dt = ov.get("date") if ov.get("date") else ms.get("date", "")
        nt = ov.get("note") if "note" in ov else ms.get("note", "")
        lines.append(f"- [{'x' if done else ' '}] **{dt}** · [{ms.get('category','')}] {ms.get('title','')}" + (f" — {nt}" if nt else ""))

    today_log = (progress.get("daily_logs") or {}).get(summary["today_date"]) or {}
    if today_log.get("reflection"):
        lines.append(f"\n## 五、今日复盘（{summary['today_date']}）\n")
        lines.append(str(today_log["reflection"]).strip())

    return "\n".join(lines) + "\n"


def load_srs_state() -> dict:
    with DATA_LOCK:
        try:
            raw = json.loads(SRS_STATE_FILE.read_text(encoding="utf-8"))
        except Exception:
            raw = {}
    st = {
        "daily_new_limit": int(raw.get("daily_new_limit", 20)) if isinstance(raw, dict) else 20,
        "daily_stats": raw.get("daily_stats", {}) if isinstance(raw, dict) and isinstance(raw.get("daily_stats"), dict) else {},
        "cards": raw.get("cards", {}) if isinstance(raw, dict) and isinstance(raw.get("cards"), dict) else {},
    }
    return st


def compute_sm2_next(card_state: dict | None, rating: int, now_ts: float) -> dict:
    prev = card_state or {}
    reps = int(prev.get("reps", 0))
    interval = int(prev.get("interval_days", 0))
    ease = float(prev.get("ease", 2.5))
    lapses = int(prev.get("lapses", 0))

    if rating == 1:
        reps = 0
        lapses += 1
        ease = max(1.3, round(ease - 0.2, 2))
        interval = 0
        due_at = int(now_ts + 60)
        label = "1 分钟后"
    elif rating == 2:
        reps = max(1, reps)
        ease = max(1.3, round(ease - 0.15, 2))
        interval = 1
        due_at = int(now_ts + 86400)
        label = "1 天"
    elif rating == 3:
        if reps == 0:
            interval = 1
        elif reps == 1:
            interval = 6
        else:
            interval = max(1, round(interval * ease))
        reps += 1
        due_at = int(now_ts + interval * 86400)
        label = f"{interval} 天"
    else:
        ease = min(3.2, round(ease + 0.15, 2))
        if reps == 0:
            interval = 4
        else:
            interval = max(interval + 2, round(interval * ease * 1.35))
        reps += 1
        due_at = int(now_ts + interval * 86400)
        label = f"{interval} 天"

    return {
        "reps": reps,
        "interval_days": interval,
        "ease": ease,
        "lapses": lapses,
        "due_at": due_at,
        "label": label,
        "last_reviewed": time.strftime("%Y-%m-%d %H:%M"),
    }


def load_speech_config() -> dict:
    with DATA_LOCK:
        try:
            raw = json.loads(SPEECH_CONFIG_FILE.read_text(encoding="utf-8"))
        except Exception:
            raw = {}
    return {**DEFAULT_SPEECH_CONFIG, **(raw if isinstance(raw, dict) else {})}


def mask_speech_config(cfg: dict) -> dict:
    raw_key = str(cfg.get("azure_key") or "").strip()
    masked = (raw_key[:4] + "****" + raw_key[-4:]) if len(raw_key) >= 10 else ("****" if raw_key else "")
    return {
        "configured": bool(raw_key),
        "azure_key_masked": masked,
        "azure_region": str(cfg.get("azure_region") or "canadacentral"),
        "locale": str(cfg.get("locale") or "fr-CA"),
    }


def call_azure_pronunciation(wav_bytes: bytes, reference_text: str, cfg: dict, locale_override: str | None = None) -> dict:
    key = str(cfg.get("azure_key") or "").strip()
    region = str(cfg.get("azure_region") or "canadacentral").strip()
    locale = str(locale_override or cfg.get("locale") or "fr-CA").strip()
    if locale not in ("fr-CA", "fr-FR"):
        locale = "fr-CA"
    if not key:
        return {
            "ok": False,
            "configured": False,
            "error": "尚未配置 Azure Speech Key，当前使用本地录音对比回放模式。",
        }

    pa_params = {
        "ReferenceText": reference_text,
        "GradingSystem": "HundredMark",
        "Granularity": "Phoneme",
        "Dimension": "Comprehensive",
        "PhonemeAlphabet": "IPA",
        "EnableMiscue": True,
        "EnableProsodyAssessment": True,
    }
    pa_header = base64.b64encode(json.dumps(pa_params, ensure_ascii=False).encode("utf-8")).decode("ascii")
    url = f"https://{region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language={quote(locale)}&format=detailed"
    req = urllib.request.Request(
        url,
        data=wav_bytes,
        headers={
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
            "Accept": "application/json",
            "Pronunciation-Assessment": pa_header,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
    except Exception as e:
        return {"ok": False, "configured": True, "error": f"Azure 发音评估调用失败：{e}"}

    nbest = raw.get("NBest") or []
    if not nbest:
        return {
            "ok": False,
            "configured": True,
            "error": f"未识别到清晰语音（状态：{raw.get('RecognitionStatus', 'Unknown')}），请靠近麦克风重试。",
        }

    top = nbest[0]
    pa = top.get("PronunciationAssessment") or {}
    words_out = []
    for w in top.get("Words") or []:
        wpa = w.get("PronunciationAssessment") or {}
        ph_out = []
        for ph in w.get("Phonemes") or []:
            phpa = ph.get("PronunciationAssessment") or {}
            ph_out.append({
                "phoneme": ph.get("Phoneme", ""),
                "accuracy": round(float(phpa.get("AccuracyScore", 0)), 1),
            })
        words_out.append({
            "word": w.get("Word", ""),
            "accuracy": round(float(wpa.get("AccuracyScore", 0)), 1),
            "error_type": wpa.get("ErrorType", "None"),
            "phonemes": ph_out,
        })

    return {
        "ok": True,
        "configured": True,
        "locale": locale,
        "recognized_text": top.get("Display") or raw.get("DisplayText") or "",
        "scores": {
            "accuracy": round(float(pa.get("AccuracyScore", 0)), 1),
            "fluency": round(float(pa.get("FluencyScore", 0)), 1),
            "completeness": round(float(pa.get("CompletenessScore", 0)), 1),
            "prosody": round(float(pa.get("ProsodyScore", 0)), 1),
            "pron_score": round(float(pa.get("PronScore", pa.get("AccuracyScore", 0))), 1),
        },
        "words": words_out,
    }


def load_ai_config() -> dict:
    with DATA_LOCK:
        try:
            saved = json.loads(AI_CONFIG_FILE.read_text(encoding="utf-8"))
        except Exception:
            saved = {}
    cfg = {**DEFAULT_AI_CONFIG, **(saved if isinstance(saved, dict) else {})}
    if cfg.get("provider") == "gemini_cli":
        cfg["provider"] = "agy_cli"
        with DATA_LOCK:
            AI_CONFIG_FILE.write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
    return cfg


def mask_ai_config(cfg: dict) -> dict:
    out = dict(cfg)
    raw_key = str(out.get("api_key") or "")
    out["has_api_key"] = bool(raw_key.strip())
    out["api_key"] = (raw_key[:4] + "****" + raw_key[-4:]) if len(raw_key) >= 10 else ("****" if raw_key else "")
    return out


def lesson_num_from_id(lid: str) -> int:
    m = re.match(r"^L(\d{2})$", str(lid or ""))
    return int(m.group(1)) if m else 0


def build_learner_profile(max_lesson_id: str | None = None) -> dict:
    with DATA_LOCK:
        notes = json.loads(NOTES_FILE.read_text(encoding="utf-8"))
        quiz_res = json.loads(QUIZ_RESULTS_FILE.read_text(encoding="utf-8"))
        vocab = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
        mistakes = json.loads(MISTAKES_FILE.read_text(encoding="utf-8"))

    detected_num = 1
    for lid, content in notes.items():
        if str(content or "").strip():
            detected_num = max(detected_num, lesson_num_from_id(lid))
    for lid in quiz_res.keys():
        detected_num = max(detected_num, lesson_num_from_id(lid))
    for mk in mistakes:
        detected_num = max(detected_num, lesson_num_from_id(mk.get("lesson_id", "")))
    for v in vocab:
        detected_num = max(detected_num, lesson_num_from_id(v.get("lesson", "")))

    target_num = lesson_num_from_id(max_lesson_id) if max_lesson_id else detected_num
    target_num = max(1, min(36, target_num))
    effective_max = f"L{target_num:02d}"

    toc = load_toc()
    lesson_summaries: list[str] = []
    studied_vocab: list[str] = []
    seen_v: set[str] = set()
    for u in toc.get("units", []):
        for it in u.get("items", []):
            num = lesson_num_from_id(it.get("id", ""))
            if 1 <= num <= target_num:
                lid = it["id"]
                lesson_summaries.append(f"{it['code']} ({it['title_fr']} / {it['title_zh']})")
                lf = LESSONS_DIR / f"{lid}.json"
                if lf.exists() and len(studied_vocab) < 60:
                    try:
                        ldata = json.loads(lf.read_text(encoding="utf-8"))
                        for pg in ldata.get("pages", []):
                            for blk in pg.get("blocks", []):
                                if blk.get("type") == "vocab_list":
                                    for vi in blk.get("items", []):
                                        w = str(vi.get("fr") or vi.get("word") or "").strip()
                                        if w and w.lower() not in seen_v and len(studied_vocab) < 60:
                                            seen_v.add(w.lower())
                                            studied_vocab.append(w)
                    except Exception:
                        pass

    vocab_words = [str(v.get("word") or "").strip() for v in vocab[:40] if str(v.get("word") or "").strip()]
    pending_mistakes = [m for m in mistakes if not m.get("mastered")]
    mistake_points = []
    for m in pending_mistakes[:15]:
        kp = str(m.get("knowledge_point") or "").strip()
        ans = str(m.get("correct_answer") or "").strip()
        uans = str(m.get("user_answer") or "").strip()
        pr = re.sub(r"\s+", " ", str(m.get("prompt") or "").strip())[:72]
        lid = str(m.get("lesson_code") or m.get("lesson_id") or "").strip()
        if kp or ans:
            detail = f"[{lid}] {kp}"
            if pr:
                detail += f" | 原题: {pr}"
            if uans:
                detail += f" | 曾误答: {uans} → 正确: {ans}"
            elif ans:
                detail += f" | 正确: {ans}"
            mistake_points.append(detail)

    # Extract user's written personal notes for studied lessons (newest lesson first, capped ~1800 chars)
    def note_sort_key(item):
        k = item[0]
        n = lesson_num_from_id(k)
        return (1, n) if n > 0 else (0, 0)

    relevant_notes = []
    notes_total_chars = 0
    for lid, raw_md in sorted(notes.items(), key=note_sort_key, reverse=True):
        txt = str(raw_md or "").strip()
        if not txt:
            continue
        n = lesson_num_from_id(lid)
        if n > target_num:
            continue
        notes_total_chars += len(txt)
        cleaned_note = re.sub(r"!\[[^\]]*\]\(data:image/[^)]+\)", "[图片]", txt)
        cleaned_note = re.sub(r"data:image/[a-zA-Z0-9+/=;,-]{40,}", "[图片]", cleaned_note)
        cleaned_note = cleaned_note.replace("/**", "").replace("**/", "")
        cleaned_note = re.sub(r"\n{3,}", "\n\n", cleaned_note).strip()
        relevant_notes.append((lid, cleaned_note))

    notes_chunks = []
    budget = 1800
    for lid, ctext in relevant_notes:
        if budget <= 80:
            break
        piece = ctext[:budget]
        notes_chunks.append(f"[{lid} 个人笔记]\n{piece}")
        budget -= len(piece)
    notes_excerpt = "\n\n".join(notes_chunks)

    return {
        "detected_max_lesson": f"L{detected_num:02d}",
        "max_lesson_id": effective_max,
        "studied_count": target_num,
        "lesson_summaries": lesson_summaries[-12:],
        "studied_vocab_sample": studied_vocab[:45],
        "vocab_book_count": len(vocab),
        "vocab_book_words": vocab_words,
        "pending_mistakes_count": len(pending_mistakes),
        "mistake_points": mistake_points,
        "notes_lessons_count": len(relevant_notes),
        "notes_total_chars": notes_total_chars,
        "notes_excerpt": notes_excerpt,
    }


def call_ai_provider(prompt: str, cfg: dict, timeout_sec: int = 90) -> str:
    provider = cfg.get("provider", "agy_cli")
    creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)

    if provider in ("agy_cli", "gemini_cli"):
        exe = find_agy_exe()
        if not exe:
            raise RuntimeError("未检测到 Antigravity CLI (`agy.exe`)，请确认已安装。")
        agy_cwd = Path(tempfile.gettempdir()) / "nihao_agy_headless_cwd"
        agy_cwd.mkdir(parents=True, exist_ok=True)
        cmd = [exe, "--output-format", "text", "--disable-slash-commands"]
        agy_model = str(cfg.get("agy_model") or "").strip()
        if agy_model:
            cmd.extend(["--model", agy_model])
        else:
            cmd.extend(["--effort", "low"])
        cmd.append(f"-p={prompt}")
        try:
            proc = subprocess.run(
                cmd,
                text=True,
                capture_output=True,
                timeout=timeout_sec,
                cwd=str(agy_cwd),
                encoding="utf-8",
                errors="replace",
                creationflags=creationflags,
            )
        except subprocess.TimeoutExpired:
            raise RuntimeError("Antigravity CLI 响应超时，请稍后重试。")
        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "").strip()
            if "auth" in err.lower() or "login" in err.lower() or "sign in" in err.lower():
                raise RuntimeError(
                    "Antigravity CLI 尚未登录：请在终端运行 `cd web_app && agy` 完成一次账号登录。"
                )
            raise RuntimeError(f"Antigravity CLI 调用失败 (code {proc.returncode}): {err[:220]}")
        out = (proc.stdout or "").strip()
        if not out:
            raise RuntimeError("Antigravity CLI 返回内容为空。")
        return out

    if provider == "claude_cli":
        exe = shutil.which("claude") or shutil.which("claude.cmd")
        if not exe:
            raise RuntimeError("未检测到 Claude Code CLI (`claude`)。")
        cmd = [exe, "-p"]
        if str(cfg.get("claude_model") or "").strip():
            cmd.extend(["--model", str(cfg["claude_model"]).strip()])
        try:
            proc = subprocess.run(
                cmd,
                input=prompt,
                text=True,
                capture_output=True,
                timeout=timeout_sec,
                encoding="utf-8",
                errors="replace",
                creationflags=creationflags,
            )
        except subprocess.TimeoutExpired:
            raise RuntimeError("Claude CLI 响应超时，请稍后重试。")
        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "").strip()
            raise RuntimeError(f"Claude CLI 调用失败 (code {proc.returncode}): {err[:220]}")
        out = (proc.stdout or "").strip()
        if not out:
            raise RuntimeError("Claude CLI 返回内容为空。")
        return out

    if provider == "http_api":
        base = str(cfg.get("api_base_url") or "").strip().rstrip("/")
        api_key = str(cfg.get("api_key") or "").strip()
        model = str(cfg.get("api_model") or "deepseek-chat").strip()
        if not base or not api_key:
            raise RuntimeError("请先在「AI 引擎设置」中填写 HTTP API 的 Base URL 与 API Key。")
        url = base if base.endswith("/chat/completions") else f"{base}/chat/completions"
        payload = {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.7,
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            return str(data["choices"][0]["message"]["content"]).strip()
        except Exception as e:
            raise RuntimeError(f"HTTP API 调用失败：{e}")

    if provider == "ollama":
        base = str(cfg.get("ollama_url") or "http://127.0.0.1:11434").strip().rstrip("/")
        model = str(cfg.get("ollama_model") or "qwen2.5:7b").strip()
        url = f"{base}/api/chat"
        payload = {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "stream": False,
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            return str((data.get("message") or {}).get("content") or "").strip()
        except Exception as e:
            raise RuntimeError(f"Ollama 调用失败（请确认已拉取模型 {model}）：{e}")

    raise RuntimeError(f"不支持的 AI 引擎: {provider}")


def extract_json_from_llm(raw_text: str) -> dict:
    txt = (raw_text or "").strip()
    m = re.search(r"```(?:json)?\s*(\{[\s\S]*\})\s*```", txt)
    if m:
        txt = m.group(1).strip()
    else:
        start = txt.find("{")
        end = txt.rfind("}")
        if start != -1 and end != -1 and end > start:
            txt = txt[start : end + 1]
    return json.loads(txt)


TRANSLATION_SCENE_POOL = [
    "咖啡馆与餐厅点餐（饮料、甜点、结账、部分冠词与礼貌点单）",
    "超市与菜市场采购（食物、数量单位 un kilo/une bouteille de、部分冠词否定）",
    "周末起居与运动休闲（代词式动词 se lever/se reposer、faire du...、jouer à/de）",
    "复述昨天或上周末经历（复合过去时 avoir/être 助动词与过去分词）",
    "租房看房与描述房间家具（楼层序数词、方位介词、avec/sans 配套设施）",
    "火车站购票与安排出行时刻（时间、星期、日期、partir/arriver/prendre le train）",
    "聊职业、工作日程与每周频率（频率副词 toujours/souvent/parfois/jamais、tous les jours）",
    "约朋友看电影、聚会与庆祝节日（on、重读代词 moi/toi/lui、venir/inviter/offrir）",
    "商场买衣服、聊颜色尺码与价格对比（指示形容词 ce/cet/cette/ces、BAGS 形容词）",
    "书店、阅读写作与学习备考计划（lire/écrire/préparer/apprendre）",
    "天气季节与假期旅行计划（il fait chaud/froid、国家城市介词 en/au/aux、月份）",
    "家庭成员、朋友外貌与性格介绍（主有形容词、avoir les yeux/cheveux、C'est vs Il est）",
    "温哥华日常与职场自我介绍（TCF T1 热身、居住/工作/爱好/时间地点状语）",
    "突发小状况与表达感受需求（il faut、avoir faim/soif/peur/besoin de、quelque chose/quelqu'un）",
]


def collect_recent_translation_history(
    max_sets: int = 5,
    max_items: int = 35,
    practice_kind: str | None = None,
) -> tuple[list[str], str]:
    """Return (recent_zh_list, combined_lower_text_for_cooldown) from latest translation sets."""
    with DATA_LOCK:
        try:
            sets = json.loads(TRANSLATION_SETS_FILE.read_text(encoding="utf-8"))
        except Exception:
            sets = []
    if not isinstance(sets, list):
        return [], ""
    if practice_kind in ("sentence", "phrase"):
        sets = [
            s for s in sets
            if isinstance(s, dict) and ((s.get("practice_kind") or "sentence") == practice_kind)
        ]
    recent_zh: list[str] = []
    seen: set[str] = set()
    blob_parts: list[str] = []
    for s in sets[:max_sets]:
        if not isinstance(s, dict):
            continue
        for it in s.get("items") or []:
            if not isinstance(it, dict):
                continue
            zh = str(it.get("zh") or "").strip()
            fr = str(it.get("ref_fr") or "").strip()
            if zh and zh not in seen:
                seen.add(zh)
                recent_zh.append(zh)
            if zh:
                blob_parts.append(zh.lower())
            if fr:
                blob_parts.append(fr.lower())
            if len(recent_zh) >= max_items:
                break
        if len(recent_zh) >= max_items:
            break
    return recent_zh, " ".join(blob_parts)


def normalize_lesson_range(
    min_lid: str | None,
    max_lid: str | None,
    detected_num: int,
) -> tuple[int, int, str, str, str]:
    det = max(1, min(36, int(detected_num or 1)))
    lo = lesson_num_from_id(min_lid) if min_lid else 1
    hi = lesson_num_from_id(max_lid) if max_lid else det
    if lo <= 0:
        lo = 1
    if hi <= 0:
        hi = det
    lo = max(1, min(36, lo))
    hi = max(1, min(36, hi))
    if lo > hi:
        lo, hi = hi, lo
    lo_id = f"L{lo:02d}"
    hi_id = f"L{hi:02d}"
    return lo, hi, lo_id, hi_id, f"{lo_id}–{hi_id}"


def collect_single_lesson_textbook_data(lnum: int) -> dict:
    """Extract grammar blocks, notes, savoir_dire phrases and vocab directly from Lxx.json."""
    out = {"grammar_blocks": [], "phrases": [], "vocab": []}
    if not lnum or lnum < 1 or lnum > 36:
        return out
    lid = f"L{lnum:02d}"
    lesson_path = LESSONS_DIR / f"{lid}.json"
    if not lesson_path.exists():
        return out
    try:
        data = json.loads(lesson_path.read_text(encoding="utf-8"))
    except Exception:
        return out

    grammar_blocks: list[str] = []
    notes_blocks: list[str] = []
    phrases: list[str] = []
    vocab: list[str] = []
    seen_p: set[str] = set()
    seen_v: set[str] = set()

    for page in data.get("pages") or []:
        if not isinstance(page, dict):
            continue
        for blk in page.get("blocks") or []:
            if not isinstance(blk, dict):
                continue
            btype = str(blk.get("type") or "").strip().lower()
            badge = str(blk.get("badge") or "").strip().upper()

            if btype == "section" and badge == "GRAMMAIRE":
                t_fr = str(blk.get("title_fr") or "").strip()
                t_zh = str(blk.get("title_zh") or "").strip()
                heading = f"{t_fr} ({t_zh})" if t_fr and t_zh else (t_fr or t_zh)
                lines = []
                for p in (blk.get("paragraphs") or [])[:4]:
                    ps = str(p or "").strip()
                    if ps:
                        lines.append(ps[:120])
                for tip in (blk.get("tips") or [])[:1]:
                    ts = str(tip or "").strip()
                    if ts:
                        lines.append(ts[:120])
                if heading or lines:
                    body = "\n  ".join(lines)
                    grammar_blocks.append(
                        f"[教材语法 · {lid}] {heading}" + (f"\n  {body}" if body else "")
                    )

            elif btype == "notes":
                for it in blk.get("items") or []:
                    if not isinstance(it, dict) or len(notes_blocks) >= 4:
                        break
                    title = str(it.get("title") or "").strip()
                    p0 = ""
                    for p in it.get("paragraphs") or []:
                        ps = str(p or "").strip()
                        if ps:
                            p0 = ps[:120]
                            break
                    if title:
                        notes_blocks.append(
                            f"[教材注释 · {lid}] {title}" + (f"\n  {p0}" if p0 else "")
                        )

            elif btype == "savoir_dire":
                for grp in blk.get("groups") or []:
                    if not isinstance(grp, dict):
                        continue
                    h_zh = str(grp.get("heading_zh") or grp.get("heading_fr") or "").strip()
                    for ln in grp.get("lines") or []:
                        fr = ""
                        if isinstance(ln, dict):
                            fr = str(ln.get("fr") or "").strip()
                        elif isinstance(ln, str):
                            fr = ln.strip()
                        fr = re.sub(r"^[–—\-•]\s*", "", fr).strip()
                        if fr and fr.lower() not in seen_p:
                            seen_p.add(fr.lower())
                            suffix = f"（{h_zh}）" if h_zh else ""
                            phrases.append(f"[{lid} 学会说] {fr}{suffix}")

            elif btype in ("vocab", "vocab_list"):
                for it in blk.get("items") or []:
                    if not isinstance(it, dict):
                        continue
                    word = str(it.get("word") or "").strip()
                    zh = str(it.get("zh") or "").strip()
                    if not word:
                        continue
                    wkey = word.lower()
                    if wkey not in seen_v:
                        seen_v.add(wkey)
                        vocab.append(f"{word} ({zh[:20]})" if zh else word)
                    if " " in word and wkey not in seen_p:
                        seen_p.add(wkey)
                        phrases.append(f"[{lid} 词汇] {word} — {zh[:24]}" if zh else f"[{lid} 词汇] {word}")

    out["grammar_blocks"] = grammar_blocks + notes_blocks
    out["phrases"] = phrases
    out["vocab"] = vocab
    return out


def collect_grammar_context_in_range(g_lo: int, g_hi: int) -> dict:
    """Collect grammar summaries, notes excerpts, mistakes & TOC lessons strictly within [g_lo, g_hi]."""
    with DATA_LOCK:
        try:
            org = json.loads(ORGANIZED_NOTES_FILE.read_text(encoding="utf-8")) if ORGANIZED_NOTES_FILE.exists() else {}
        except Exception:
            org = {}
        try:
            notes = json.loads(NOTES_FILE.read_text(encoding="utf-8")) if NOTES_FILE.exists() else {}
        except Exception:
            notes = {}
        try:
            mistakes = json.loads(MISTAKES_FILE.read_text(encoding="utf-8")) if MISTAKES_FILE.exists() else []
        except Exception:
            mistakes = []

    grammar_sec_ids = {"verbs", "tenses", "determiners", "adjectives", "pronouns", "sentences", "prepositions", "connectors"}
    grammar_blocks: list[str] = []
    for sec in org.get("sections") or []:
        if str(sec.get("id") or "") not in grammar_sec_ids:
            continue
        sec_tag = str(sec.get("tag") or sec.get("title") or "").strip()
        for blk in sec.get("blocks") or []:
            lnums = [lesson_num_from_id(x) for x in (blk.get("lessons") or [])]
            in_range = [n for n in lnums if g_lo <= n <= g_hi]
            if not in_range:
                continue
            md = str(blk.get("markdown") or "").strip()
            if not md:
                continue
            first_line = next((ln.strip("# ").strip() for ln in md.splitlines() if ln.strip()), "")
            # Pull bullets/headings relevant to [g_lo, g_hi]
            snippet_lines = []
            for ln in md.splitlines():
                ls = ln.strip()
                if not ls or re.match(r"^\|[\s:\-|]+\|$", ls):
                    continue
                tags = [int(m) for m in re.findall(r"\{L(\d+)", ls)]
                if not tags or any(g_lo <= t <= g_hi for t in tags):
                    clean_ls = re.sub(r"\{L\d+[^}]*\}", "", ls).strip()
                    if clean_ls:
                        snippet_lines.append(clean_ls[:110])
                if len(snippet_lines) >= 5:
                    break
            if snippet_lines:
                tag_str = ",".join(f"L{n:02d}" for n in sorted(set(in_range))[:4])
                grammar_blocks.append(f"[{sec_tag} · {tag_str}] {first_line}\n  " + "\n  ".join(snippet_lines[:4]))

    toc = load_toc()
    lesson_summaries: list[str] = []
    for u in toc.get("units", []):
        for it in u.get("items", []):
            num = lesson_num_from_id(it.get("id", ""))
            if g_lo <= num <= g_hi:
                lesson_summaries.append(f"{it['code']} ({it['title_fr']} / {it['title_zh']})")

    # Notes excerpt strictly within [g_lo, g_hi]
    relevant_notes = []
    if isinstance(notes, dict):
        for lid, raw_md in sorted(notes.items(), key=lambda kv: lesson_num_from_id(kv[0]), reverse=True):
            n = lesson_num_from_id(lid)
            if not (g_lo <= n <= g_hi):
                continue
            txt = str(raw_md or "").strip()
            if not txt:
                continue
            cleaned_note = re.sub(r"!\[[^\]]*\]\(data:image/[^)]+\)", "[图片]", txt)
            cleaned_note = re.sub(r"data:image/[a-zA-Z0-9+/=;,-]{40,}", "[图片]", cleaned_note)
            cleaned_note = cleaned_note.replace("/**", "").replace("**/", "")
            cleaned_note = re.sub(r"\n{3,}", "\n\n", cleaned_note).strip()
            relevant_notes.append((lid, cleaned_note))

    notes_chunks = []
    budget = 1100
    for lid, ctext in relevant_notes:
        if budget <= 80:
            break
        piece = ctext[:budget]
        notes_chunks.append(f"[{lid} 笔记]\n{piece}")
        budget -= len(piece)

    mistake_points = []
    for m in mistakes:
        if m.get("mastered"):
            continue
        n = lesson_num_from_id(m.get("lesson_id", ""))
        if n > 0 and not (g_lo <= n <= g_hi):
            continue
        kp = str(m.get("knowledge_point") or "").strip()
        ans = str(m.get("correct_answer") or "").strip()
        uans = str(m.get("user_answer") or "").strip()
        lid = str(m.get("lesson_code") or m.get("lesson_id") or "").strip()
        if kp or ans:
            detail = f"[{lid}] {kp}"
            if uans:
                detail += f" | 曾误答: {uans} → 正确: {ans}"
            elif ans:
                detail += f" | 正确: {ans}"
            mistake_points.append(detail)
        if len(mistake_points) >= 10:
            break

    if g_lo == g_hi or len(grammar_blocks) < 3:
        tb_blocks: list[str] = []
        for n in range(g_lo, min(g_hi, g_lo + 2) + 1):
            tb_blocks.extend(collect_single_lesson_textbook_data(n).get("grammar_blocks") or [])
        if tb_blocks:
            merged_gb: list[str] = []
            seen_gb: set[str] = set()
            ordered = (tb_blocks + grammar_blocks) if g_lo == g_hi else (grammar_blocks + tb_blocks)
            for gb in ordered:
                key = gb.splitlines()[0].strip().lower()
                if key and key not in seen_gb:
                    seen_gb.add(key)
                    merged_gb.append(gb)
            grammar_blocks = merged_gb

    return {
        "lesson_summaries": lesson_summaries[-10:],
        "grammar_blocks": grammar_blocks[:14],
        "notes_excerpt": "\n\n".join(notes_chunks),
        "mistake_points": mistake_points,
    }


def collect_note_phrases_pool(
    category: str = "mixed",
    max_lesson_id: str | None = None,
    avoid_blob: str = "",
    limit: int = 45,
    min_lesson_id: str | None = None,
) -> tuple[list[str], int]:
    """Extract French collocations & phrases from organized_notes.json, notes.json, and multi-word vocab_book.json."""
    min_lnum = lesson_num_from_id(min_lesson_id) if min_lesson_id else 1
    if min_lnum <= 0:
        min_lnum = 1
    max_lnum = lesson_num_from_id(max_lesson_id) if max_lesson_id else 99
    if max_lnum <= 0:
        max_lnum = 99
    if min_lnum > max_lnum:
        min_lnum, max_lnum = max_lnum, min_lnum
    avoid_low = (avoid_blob or "").lower()

    with DATA_LOCK:
        try:
            org = json.loads(ORGANIZED_NOTES_FILE.read_text(encoding="utf-8")) if ORGANIZED_NOTES_FILE.exists() else {}
        except Exception:
            org = {}
        try:
            notes = json.loads(NOTES_FILE.read_text(encoding="utf-8")) if NOTES_FILE.exists() else {}
        except Exception:
            notes = {}
        try:
            vocab = json.loads(VOCAB_FILE.read_text(encoding="utf-8")) if VOCAB_FILE.exists() else []
        except Exception:
            vocab = []

    block_cat_map = {
        "phrases-faire": "core_verbs",
        "phrases-avoir": "core_verbs",
        "phrases-jouer": "core_verbs",
        "phrases-movement": "core_verbs",
        "phrases-daily-life": "verb_colloc",
        "verbs-distinctions": "verb_colloc",
        "prepositions-common": "prep_state",
        "prepositions-spatial": "prep_state",
        "prepositions-transport-places": "prep_state",
        "phrases-social-nouns": "noun_social",
    }

    entries: list[dict] = []
    seen_keys: set[str] = set()

    def add_entry(fr: str, zh: str, cat: str, lnum: int):
        fr_c = re.sub(r"\{L\d+[^}]*\}", "", str(fr or "")).strip(" \t\r\n·•—–-：:;")
        zh_c = re.sub(r"\{L\d+[^}]*\}", "", str(zh or "")).strip(" \t\r\n·•—–-：:;（）()")
        if not fr_c or not re.search(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ]", fr_c):
            return
        # Keep phrases / collocations (skip single bare non-idiom words unless paired with / or !)
        words = re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ'’-]+", fr_c)
        if len(words) < 2 and "!" not in fr_c and "/" not in fr_c:
            return
        if len(words) > 12 or len(fr_c) > 95:
            return
        if not (min_lnum <= lnum <= max_lnum):
            return
        key = re.sub(r"\s+", " ", fr_c.lower())
        if key in seen_keys:
            return
        seen_keys.add(key)
        entries.append({"fr": fr_c, "zh": zh_c[:36], "cat": cat, "lnum": lnum})

    # 1. Extract from organized_notes.json (highest quality curated phrases)
    for sec in org.get("sections") or []:
        sec_id = str(sec.get("id") or "")
        for blk in sec.get("blocks") or []:
            bid = str(blk.get("id") or "")
            cat = block_cat_map.get(bid)
            if not cat:
                if sec_id == "phrases":
                    cat = "verb_colloc"
                elif sec_id == "prepositions":
                    cat = "prep_state"
                else:
                    continue
            blk_lessons = [lesson_num_from_id(x) for x in (blk.get("lessons") or [])]
            blk_lnum = max([x for x in blk_lessons if x > 0], default=1)
            md = str(blk.get("markdown") or "")
            for line in md.splitlines():
                ln = line.strip()
                if not ln or ln.startswith("#") or re.match(r"^\|[\s:\-|]+\|$", ln):
                    continue
                # Extract line-level lesson tag if present
                tag_nums = [int(m) for m in re.findall(r"\{L(\d+)", ln)]
                lnum = max(tag_nums) if tag_nums else blk_lnum
                if ln.startswith("|"):
                    cols = [c.strip() for c in ln.strip("|").split("|")]
                    if len(cols) >= 2:
                        # Find first column with backtick French phrase and next Chinese column
                        for ci, col in enumerate(cols):
                            codes = re.findall(r"`([^`]+)`", col)
                            if codes and ci + 1 < len(cols):
                                zh_col = re.sub(r"`[^`]+`|\*\*|\*", "", cols[ci + 1]).strip()
                                if re.search(r"[\u4e00-\u9fff]", zh_col):
                                    for code in codes:
                                        add_entry(code, zh_col, cat, lnum)
                                    break
                else:
                    # Bullet / prose: `phrase`（中文释义） or `phrase` — 中文
                    for m in re.finditer(r"`([^`]+)`\s*(?:（([^）]{1,42})）|\(([^)]{1,42})\)|[—–:\-：]\s*([^，。；;\n`]{1,36}))", ln):
                        fr_part = m.group(1)
                        zh_part = m.group(2) or m.group(3) or m.group(4) or ""
                        if re.search(r"[\u4e00-\u9fff]", zh_part):
                            add_entry(fr_part, zh_part, cat, lnum)

    # 2. Supplement from raw notes.json (catches latest lessons not yet consolidated)
    if isinstance(notes, dict):
        for lid, content in notes.items():
            lnum = lesson_num_from_id(lid)
            if not (min_lnum <= lnum <= max_lnum):
                continue
            for raw_ln in str(content or "").splitlines():
                ln = re.sub(r"<[^>]+>|\*\*|\*|`|~~", "", raw_ln).strip(" \t•·-")
                if not ln or ln.startswith("#") or ln.startswith("|") or len(ln) > 90:
                    continue
                m = re.match(r"^([A-Za-zÀ-ÖØ-öø-ÿŒœ][A-Za-zÀ-ÖØ-öø-ÿŒœ\s'’./,-]{3,55}?)\s+([\u4e00-\u9fff][\u4e00-\u9fff\w，、；/（）()]{1,32})$", ln)
                if m:
                    fr_p, zh_p = m.group(1).strip(), m.group(2).strip()
                    low = fr_p.lower()
                    if any(low.startswith(v) for v in ("faire ", "avoir ", "jouer ", "aller ", "prendre ")):
                        cat = "core_verbs"
                    elif any(low.startswith(p) for p in ("à ", "en ", "sur ", "dans ", "avec ", "sans ", "être à ", "être en ")):
                        cat = "prep_state"
                    elif any(low.startswith(a) for a in ("un ", "une ", "le ", "la ", "les ", "des ")):
                        cat = "noun_social"
                    else:
                        cat = "verb_colloc"
                    add_entry(fr_p, zh_p, cat, lnum)

    # 3. Supplement multi-word phrases from vocab_book.json
    if isinstance(vocab, list):
        for v in vocab:
            w = str(v.get("word") or "").strip()
            zh = str(v.get("zh") or "").strip()
            lnum = lesson_num_from_id(v.get("lesson") or "") or 1
            if " " not in w or not (min_lnum <= lnum <= max_lnum):
                continue
            low = w.lower()
            if any(low.startswith(p) for p in ("à ", "en ", "au ", "de ", "du ", "près ", "loin ", "tout ")):
                cat = "prep_state"
            elif any(low.startswith(v0) for v0 in ("faire ", "avoir ", "jouer ", "aller ", "prendre ")):
                cat = "core_verbs"
            else:
                cat = "noun_social"
            add_entry(w, zh, cat, lnum)

    total_all = len(entries)
    filtered = entries if category == "mixed" else [e for e in entries if e["cat"] == category]
    if len(filtered) < 12:
        filtered = entries

    max_seen_lnum = max((e["lnum"] for e in filtered), default=1)
    rng = random.SystemRandom()
    weighted: list[tuple[float, str]] = []
    for e in filtered:
        w = 1.0
        if e["lnum"] >= max(1, max_seen_lnum - 6):
            w *= 1.5
        fr_low = e["fr"].lower()
        zh_head = re.split(r"[，,；;/（(]", e["zh"])[0].strip().lower() if e["zh"] else ""
        if (len(fr_low) >= 4 and fr_low in avoid_low) or (len(zh_head) >= 2 and zh_head in avoid_low):
            w *= 0.12
        lbl = f"{e['fr']}（{e['zh']}）[L{e['lnum']:02d}]" if e["zh"] else f"{e['fr']}[L{e['lnum']:02d}]"
        weighted.append((w, lbl))

    picked = _weighted_sample_without_replacement(weighted, min(limit, len(weighted)), rng)
    return picked, total_all


def _clean_phrase_zh(raw_zh: str) -> str:
    """Clean Chinese prompt and strip any embedded French example sentences so the prompt never leaks the answer."""
    z = re.sub(r"\{L\d+[^}]*\}", "", str(raw_zh or ""))
    z = re.sub(r"`[^`]+`|\*\*|\*|~~|<[^>]+>", "", z)
    # Remove parentheticals that contain French words (e.g. （Je fais les courses...）)
    z = re.sub(r"[（(][^）)]*[A-Za-zÀ-ÖØ-öø-ÿŒœ]{3,}[^）)]*[）)]", "", z)
    z = re.sub(r"\s+", " ", z).strip(" \t\r\n·•—–-：:;；，,（）()")
    return z[:42]


def _build_phrase_accepted_forms(fr_clean: str) -> list[str]:
    """Generate acceptable dictation variants for optional parens or slash alternatives."""
    forms: list[str] = []

    def _add(s: str):
        c = re.sub(r"\s+", " ", s).strip(" \t\r\n·•—–-：:;")
        if c and c not in forms:
            forms.append(c)

    _add(fr_clean)
    # Handle slash-separated full alternatives (e.g. "Bon anniversaire ! / Joyeux anniversaire !")
    if " / " in fr_clean:
        parts = [p.strip() for p in fr_clean.split(" / ") if p.strip()]
        if len(parts) >= 2 and all(len(re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ]+", p)) >= 2 or "!" in p for p in parts):
            for p in parts:
                _add(p)
    # Handle optional parentheses: "à gauche (de)" -> "à gauche", "à gauche de"
    # and replacement parens: "faire les (des) courses" -> "faire les courses", "faire des courses"
    if "(" in fr_clean and ")" in fr_clean:
        no_paren = re.sub(r"\s*\([^)]*\)", "", fr_clean)
        _add(no_paren)
        with_inner = re.sub(r"[()]", "", fr_clean)
        _add(with_inner)
        # Replacement pattern: word1 (word2) -> word2
        rep_paren = re.sub(r"\b\S+\s*\(([^)]+)\)", r"\1", fr_clean)
        _add(rep_paren)
    return forms


def collect_dictation_phrases_by_lesson() -> dict:
    """Collect clean per-lesson dictation phrases from custom_phrases.json, curated_phrases_by_lesson.json, organized_notes.json, notes.json, and textbook fallback."""
    cache_key = (
        _file_mtime(ORGANIZED_NOTES_FILE),
        _file_mtime(NOTES_FILE),
        _file_mtime(CUSTOM_PHRASES_FILE),
        _file_mtime(CURATED_PHRASES_FILE),
    )
    if _DICTATION_PHRASES_CACHE["key"] == cache_key and _DICTATION_PHRASES_CACHE["data"] is not None:
        return _DICTATION_PHRASES_CACHE["data"]
    with DATA_LOCK:
        try:
            org = json.loads(ORGANIZED_NOTES_FILE.read_text(encoding="utf-8")) if ORGANIZED_NOTES_FILE.exists() else {}
        except Exception:
            org = {}
        try:
            custom_list = json.loads(CUSTOM_PHRASES_FILE.read_text(encoding="utf-8")) if CUSTOM_PHRASES_FILE.exists() else []
        except Exception:
            custom_list = []
        try:
            curated_raw = json.loads(CURATED_PHRASES_FILE.read_text(encoding="utf-8")) if CURATED_PHRASES_FILE.exists() else {}
        except Exception:
            curated_raw = {}
    if not isinstance(custom_list, list):
        custom_list = []
    curated_lessons = curated_raw.get("lessons") if isinstance(curated_raw, dict) and isinstance(curated_raw.get("lessons"), dict) else {}
    curated_lnums = {lesson_num_from_id(k) for k, v in curated_lessons.items() if isinstance(v, list) and v}
    notes = load_notes_cached()

    pos_noise_rx = re.compile(r"\b(?:n\.m\.|n\.f\.|v\.t\.|v\.i\.|v\.pr\.|adj\.|adv\.|pron\.|loc\.|inv\.|pl\.)\b", re.I)
    by_lesson: dict[int, list[dict]] = {n: [] for n in range(1, 37)}
    seen_per_lesson: dict[int, set[str]] = {n: set() for n in range(1, 37)}

    def add_phrase(lnum: int, fr_raw: str, zh_raw: str, source: str = "notes"):
        if not (1 <= lnum <= 36):
            return
        fr_c = re.sub(r"\{L\d+[^}]*\}", "", str(fr_raw or ""))
        fr_c = re.sub(r"<[^>]+>|\*\*|\*|`|~~", "", fr_c)
        fr_c = re.sub(r"\s+", " ", fr_c).strip(" \t\r\n·•—–-：:;")
        if not fr_c or not re.search(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ]", fr_c):
            return
        # Reject IPA brackets, POS tags, or Chinese leaking into French side
        if "[" in fr_c or "]" in fr_c or re.search(r"[\u4e00-\u9fff]", fr_c) or pos_noise_rx.search(fr_c):
            return
        # Reject grammar-table headers / pure equations / placeholders-only
        if re.match(r"^(?:je|tu|il|elle|on|nous|vous|ils|elles)\s*$", fr_c, re.I):
            return
        if re.search(r"\bvs\b|->|→|=", fr_c, re.I):
            return
        words = re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ'’-]+", fr_c)
        if len(words) < 2 and "!" not in fr_c:
            return
        if len(words) > 10 or len(fr_c) > 80:
            return
        zh_c = _clean_phrase_zh(zh_raw)
        if not zh_c or not re.search(r"[\u4e00-\u9fff]", zh_c):
            return
        # Reject if zh still has long French words
        if re.search(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ]{4,}", zh_c):
            return
        norm_key = re.sub(r"[’‘]", "'", fr_c.lower()).strip(" .!?…")
        if norm_key in seen_per_lesson[lnum]:
            return
        seen_per_lesson[lnum].add(norm_key)
        pid = f"p_L{lnum:02d}_{hashlib.md5(norm_key.encode('utf-8')).hexdigest()[:8]}"
        by_lesson[lnum].append({
            "id": pid,
            "fr": fr_c,
            "zh": zh_c,
            "accepted": _build_phrase_accepted_forms(fr_c),
            "source": source,
        })

    def add_paired_or_single(lnums: list[int], fr_raw: str, zh_raw: str, source: str = "notes"):
        fr_s = str(fr_raw or "").strip()
        zh_s = _clean_phrase_zh(zh_raw)
        # Try splitting shared-prefix slash phrases like "avoir faim / soif" <-> "饿 / 渴"
        if " / " in fr_s and " / " in zh_s:
            f_parts = [x.strip() for x in fr_s.split(" / ") if x.strip()]
            z_parts = [x.strip() for x in zh_s.split(" / ") if x.strip()]
            if len(f_parts) == len(z_parts) and 2 <= len(f_parts) <= 5:
                first_tokens = f_parts[0].split()
                prefix = first_tokens[0] if len(first_tokens) >= 2 else ""
                for idx_p, (fp, zp) in enumerate(zip(f_parts, z_parts)):
                    if idx_p > 0 and prefix and len(fp.split()) == 1 and not fp.endswith("!"):
                        fp = f"{prefix} {fp}"
                    for ln in lnums:
                        add_phrase(ln, fp, zp, source)
                return
        for ln in lnums:
            add_phrase(ln, fr_s, zh_s, source)

    # 0. Prepend user custom phrases so they appear first in both Phrasebook & Dictation
    for cp in custom_list:
        if not isinstance(cp, dict):
            continue
        c_fr = re.sub(r"\s+", " ", str(cp.get("fr") or "").strip())
        c_zh = re.sub(r"\s+", " ", str(cp.get("zh") or "").strip())
        c_lnum = lesson_num_from_id(str(cp.get("lesson") or "L01"))
        if not (1 <= c_lnum <= 36):
            c_lnum = 1
        if not c_fr or not c_zh:
            continue
        norm_key = re.sub(r"[’‘]", "'", c_fr.lower()).strip(" .!?…")
        if norm_key in seen_per_lesson[c_lnum]:
            continue
        seen_per_lesson[c_lnum].add(norm_key)
        cid = str(cp.get("id") or f"cp_{hashlib.md5(norm_key.encode('utf-8')).hexdigest()[:8]}")
        by_lesson[c_lnum].append({
            "id": cid,
            "custom_id": cid,
            "fr": c_fr,
            "zh": c_zh,
            "accepted": _build_phrase_accepted_forms(c_fr),
            "source": "custom",
        })

    # 0.5 Load proofread curated phrases for covered lessons (L01-L27) for 100% French-Chinese accuracy
    for clid, citems in curated_lessons.items():
        c_lnum = lesson_num_from_id(clid)
        if not (1 <= c_lnum <= 36) or not isinstance(citems, list):
            continue
        for ci in citems:
            if not isinstance(ci, dict):
                continue
            c_fr = re.sub(r"\s+", " ", str(ci.get("fr") or "").strip())
            c_zh = re.sub(r"\s+", " ", str(ci.get("zh") or "").strip())
            if not c_fr or not c_zh:
                continue
            norm_key = re.sub(r"[’‘]", "'", c_fr.lower()).strip(" .!?…")
            if norm_key in seen_per_lesson[c_lnum]:
                continue
            seen_per_lesson[c_lnum].add(norm_key)
            pid = f"p_L{c_lnum:02d}_{hashlib.md5(norm_key.encode('utf-8')).hexdigest()[:8]}"
            by_lesson[c_lnum].append({
                "id": pid,
                "fr": c_fr,
                "zh": c_zh,
                "accepted": _build_phrase_accepted_forms(c_fr),
                "source": "curated",
            })

    # 1. Extract from organized_notes.json (only for lessons not covered by curated_phrases_by_lesson.json)
    target_secs = {"phrases", "prepositions", "verbs", "sentences", "connectors", "scenarios"}
    for sec in org.get("sections") or []:
        if str(sec.get("id") or "") not in target_secs:
            continue
        for blk in sec.get("blocks") or []:
            blk_lessons = [lesson_num_from_id(x) for x in (blk.get("lessons") or [])]
            blk_lessons = [x for x in blk_lessons if 1 <= x <= 36]
            cur_heading_lessons: list[int] = []
            md = str(blk.get("markdown") or "")
            for line in md.splitlines():
                ln = line.strip()
                if not ln or re.match(r"^\|[\s:\-|]+\|$", ln):
                    continue
                if ln.startswith("#"):
                    h_tags = [int(m) for m in re.findall(r"\{L(\d+)", ln) if 1 <= int(m) <= 36]
                    if h_tags:
                        cur_heading_lessons = sorted(set(h_tags))
                    continue
                line_tags = [int(m) for m in re.findall(r"\{L(\d+)", ln) if 1 <= int(m) <= 36]
                if line_tags:
                    eff_lessons = sorted(set(line_tags))
                elif cur_heading_lessons:
                    eff_lessons = cur_heading_lessons
                elif len(blk_lessons) == 1:
                    eff_lessons = blk_lessons
                else:
                    continue

                eff_lessons = [ln_num for ln_num in eff_lessons if ln_num not in curated_lnums]
                if not eff_lessons:
                    continue

                if ln.startswith("|"):
                    cols = [c.strip() for c in ln.strip("|").split("|")]
                    if len(cols) >= 2:
                        for ci, col in enumerate(cols):
                            codes = re.findall(r"`([^`]+)`", col)
                            if codes and ci + 1 < len(cols):
                                zh_col = _clean_phrase_zh(cols[ci + 1])
                                if re.search(r"[\u4e00-\u9fff]", zh_col):
                                    z_parts = [x.strip() for x in zh_col.split("/") if x.strip()]
                                    if len(codes) == len(z_parts) and len(codes) >= 2:
                                        for c_fr, c_zh in zip(codes, z_parts):
                                            add_paired_or_single(eff_lessons, c_fr, c_zh, "notes")
                                    elif len(codes) == 1:
                                        add_paired_or_single(eff_lessons, codes[0], zh_col, "notes")
                                    break
                else:
                    for m in re.finditer(
                        r"`([^`]+)`\s*(?:（([^）]{1,42})）|\(([^)]{1,42})\)|[—–:\-：]\s*([^，。；;\n`]{1,42}))",
                        ln,
                    ):
                        fr_part = m.group(1)
                        zh_part = m.group(2) or m.group(3) or m.group(4) or ""
                        if re.search(r"[\u4e00-\u9fff]", zh_part):
                            add_paired_or_single(eff_lessons, fr_part, zh_part, "notes")

    # 2. Extract from raw notes.json (crucial for L24/L25/L26+ and any un-consolidated notes)
    if isinstance(notes, dict):
        for lid, content in notes.items():
            lnum = lesson_num_from_id(lid)
            if not (1 <= lnum <= 36) or lnum in curated_lnums:
                continue
            txt = str(content or "")
            txt = re.sub(r"!\[[^\]]*\]\(data:image/[^)]+\)", "", txt)
            txt = re.sub(r"data:image/[a-zA-Z0-9+/=;,-]{40,}", "", txt)
            # Split <br> tags into separate lines so table cells with <br> are parsed cleanly
            txt = re.sub(r"<br\s*/?>", "\n", txt, flags=re.I)
            for raw_ln in txt.splitlines():
                # First try bold/italic + Chinese paren patterns inside tables/bullets
                for bm in re.finditer(
                    r"(?:\*\*|\*|`)([A-Za-zÀ-ÖØ-öø-ÿŒœ][A-Za-zÀ-ÖØ-öø-ÿŒœ\s'’./,-]{2,60}?)(?:\*\*|\*|`)\s*[（(]([^）)]{1,36})[）)]",
                    raw_ln,
                ):
                    add_paired_or_single([lnum], bm.group(1), bm.group(2), "notes")

                # Strip markdown/HTML for plain-line patterns
                ln = re.sub(r"<[^>]+>|\*\*|\*|`|~~", "", raw_ln).strip(" \t•·-*|")
                if not ln or ln.startswith("#") or len(ln) > 100 or "|" in ln:
                    continue
                # Pattern: French phrase + space/dash/colon + Chinese meaning
                m = re.match(
                    r"^([A-Za-zÀ-ÖØ-öø-ÿŒœ][A-Za-zÀ-ÖØ-öø-ÿŒœ\s'’./,!?-]{3,65}?)(?:\s+[—–:\-：]\s*|\s+)([\u4e00-\u9fff][\u4e00-\u9fff\w，、；/（）()！？~…\.]{1,36})$",
                    ln,
                )
                if m:
                    add_paired_or_single([lnum], m.group(1), m.group(2), "notes")

    # 3. Textbook fallback for early lessons with < 3 note phrases
    for lnum in range(1, 37):
        if lnum in curated_lnums or len(by_lesson[lnum]) >= 3:
            continue
        lesson_path = LESSONS_DIR / f"L{lnum:02d}.json"
        if not lesson_path.exists():
            continue
        try:
            ldata = json.loads(lesson_path.read_text(encoding="utf-8"))
        except Exception:
            continue
        for page in ldata.get("pages") or []:
            for blk in (page.get("blocks") or []) if isinstance(page, dict) else []:
                if not isinstance(blk, dict):
                    continue
                btype = str(blk.get("type") or "").strip().lower()
                if btype in ("vocab", "vocab_list"):
                    for it in blk.get("items") or []:
                        if not isinstance(it, dict):
                            continue
                        w = str(it.get("word") or "").strip()
                        zh = str(it.get("zh") or "").strip()
                        if (" " in w or "!" in w) and zh:
                            add_phrase(lnum, w, zh, "textbook")

    # Assemble TOC metadata
    toc = load_toc()
    toc_meta: dict[str, dict] = {}
    for u in toc.get("units", []):
        for it in u.get("items", []):
            iid = str(it.get("id") or "")
            if iid:
                toc_meta[iid] = {
                    "code": it.get("code") or iid,
                    "title_fr": it.get("title_fr") or "",
                    "title_zh": it.get("title_zh") or "",
                }

    lessons_out = []
    total_phrases = 0
    for lnum in range(1, 37):
        plist = by_lesson[lnum]
        if not plist:
            continue
        lid = f"L{lnum:02d}"
        meta = toc_meta.get(lid, {"code": f"Leçon {lnum}", "title_fr": "", "title_zh": ""})
        total_phrases += len(plist)
        lessons_out.append({
            "id": lid,
            "code": meta["code"],
            "title_fr": meta["title_fr"],
            "title_zh": meta["title_zh"],
            "count": len(plist),
            "phrases": plist,
        })

    result = {"ok": True, "lessons": lessons_out, "total_phrases": total_phrases}
    _DICTATION_PHRASES_CACHE["key"] = cache_key
    _DICTATION_PHRASES_CACHE["data"] = result
    return result


def _weighted_sample_without_replacement(items: list[tuple[float, str]], k: int, rng: random.Random) -> list[str]:
    pool = list(items)
    picked: list[str] = []
    while pool and len(picked) < k:
        total_w = sum(max(0.01, w) for w, _ in pool)
        r = rng.uniform(0.0, total_w)
        acc = 0.0
        chosen_idx = len(pool) - 1
        for i, (w, _) in enumerate(pool):
            acc += max(0.01, w)
            if acc >= r:
                chosen_idx = i
                break
        _, val = pool.pop(chosen_idx)
        picked.append(val)
    return picked


def collect_weak_vocab_words(
    limit: int = 35,
    randomized: bool = False,
    avoid_blob: str = "",
    min_lesson_num: int = 1,
    max_lesson_num: int = 36,
) -> tuple[list[str], int]:
    with DATA_LOCK:
        try:
            vocab = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
        except Exception:
            vocab = []
        try:
            srs = json.loads(VOCAB_SRS_FILE.read_text(encoding="utf-8"))
        except Exception:
            srs = {}
    cards = srs.get("cards", {}) if isinstance(srs, dict) else {}
    scored = []
    recent_lesson_pool: list[tuple[float, str]] = []
    weak_total = 0
    avoid_low = (avoid_blob or "").lower()

    lo_bound = max(1, int(min_lesson_num or 1))
    hi_bound = max(lo_bound, int(max_lesson_num or 36))

    in_range_vocab = []
    for v in vocab:
        ln = lesson_num_from_id(v.get("lesson", ""))
        if ln == 0:
            if lo_bound <= 1:
                in_range_vocab.append(v)
        elif lo_bound <= ln <= hi_bound:
            in_range_vocab.append(v)
    if len(in_range_vocab) >= 6:
        vocab_use = in_range_vocab
    else:
        vocab_use = [v for v in vocab if (lesson_num_from_id(v.get("lesson", "")) or 1) <= hi_bound] or vocab

    max_lnum = 1
    for v in vocab_use:
        max_lnum = max(max_lnum, lesson_num_from_id(v.get("lesson", "")))

    for idx, v in enumerate(vocab_use):
        wid = v.get("id")
        word = str(v.get("word") or "").strip()
        zh = str(v.get("zh") or "").strip()
        if not word:
            continue
        c = cards.get(wid) if isinstance(cards, dict) else None
        errs = 0
        stage = 0
        is_weak = False
        if isinstance(c, dict):
            errs = int(c.get("spelling_errors", 0) or 0) + int(c.get("gender_errors", 0) or 0)
            stage = int(c.get("stage", 0) or 0)
            if errs > 0 or stage <= 1:
                is_weak = True
        else:
            is_weak = True
        label = f"{word} ({zh[:18]})" if zh else word
        lnum = lesson_num_from_id(v.get("lesson", ""))

        if is_weak:
            weak_total += 1
            score = errs * 10 + (3 - min(stage, 3))
            scored.append((score, idx, label, word, zh, errs, stage, lnum))
        elif randomized and lnum >= max(1, max_lnum - 6):
            recent_lesson_pool.append((1.2, label))

    if not randomized:
        scored.sort(key=lambda x: (-x[0], -x[1]))
        return [x[2] for x in scored[:limit]], weak_total

    rng = random.SystemRandom()
    weighted_weak: list[tuple[float, str]] = []
    for _, _, label, word, zh, errs, stage, lnum in scored:
        w = 1.0 + min(errs, 5) * 1.5 + (3 - min(stage, 3)) * 0.5
        # Boost recently learned lessons (latest 6 lessons)
        if lnum >= max(1, max_lnum - 6):
            w *= 1.6
        # Cool down words whose French stem or primary Chinese gloss already appeared in recent sets
        stem = _strip_fr_leading_article(re.split(r"[,/(]", word)[0]).lower()
        zh_head = re.split(r"[，,；;（(]", zh)[0].strip().lower() if zh else ""
        used_recently = (len(stem) >= 3 and stem in avoid_low) or (len(zh_head) >= 2 and zh_head in avoid_low)
        if used_recently:
            w *= 0.12
        weighted_weak.append((w, label))

    weak_quota = max(1, int(limit * 0.7))
    picked = _weighted_sample_without_replacement(weighted_weak, weak_quota, rng)
    picked_set = set(picked)
    # Blend in freshly learned lesson words if room remains
    rem = limit - len(picked)
    if rem > 0 and recent_lesson_pool:
        extra_pool = [(w, lbl) for w, lbl in recent_lesson_pool if lbl not in picked_set]
        picked.extend(_weighted_sample_without_replacement(extra_pool, rem, rng))
    return picked, weak_total


def build_translation_generate_prompt(
    settings: dict,
    profile: dict,
    weak_words: list[str],
    recent_zh: list[str] | None = None,
    grammar_ctx: dict | None = None,
    sampled_phrases: list[str] | None = None,
) -> str:
    level_mode = str(settings.get("level_mode") or "l1_drill").strip()
    focus = str(settings.get("focus") or "mixed").strip()
    custom_note = str(settings.get("custom_note") or "").strip()
    g_range = str(settings.get("grammar_range") or f"L01–{profile['max_lesson_id']}").strip()
    p_range = str(settings.get("phrase_range") or f"L01–{profile['max_lesson_id']}").strip()
    max_cap_lid = str(settings.get("max_cap_lid") or profile["max_lesson_id"]).strip()
    single_lid = ""
    if g_range == p_range:
        m_single = re.match(r"^(L\d{2})–(L\d{2})$", g_range)
        if m_single and m_single.group(1) == m_single.group(2):
            single_lid = m_single.group(1)

    level_specs = {
        "l1_drill": (
            "L1 骨架快反（10 句短小高频句，每句法语 4–8 词）",
            "生成 10 道短句中译法题，专打高频动词变位、人称代词、疑问词与否定的 3 秒条件反射。",
        ),
        "l2_sentence": (
            "L2 复合单句（8 句完整日常单句，每句法语 9–16 词）",
            "生成 8 道完整日常单句中译法题，每句自然融合 2–3 个已学语法骨架（动词+介词/冠词+时间/地点/疑问/否定）。",
        ),
        "l3_paragraph": (
            "L3 微场景段落（2 段 × 3–4 句连贯小段，贴合 TCF 口语 T1/T2 场景）",
            "生成 2 道连贯中文小段落（每段 3–4 句），贴合温哥华/法国真实生活对话（自我介绍、约朋友、问路、点餐、租房、出行等）。",
        ),
    }
    level_label, level_inst = level_specs.get(level_mode, level_specs["l1_drill"])

    focus_specs = {
        "mixed": "综合高频骨架：高频动词变位 + 人称代词 + 疑问词 + 否定句 + 常用介词/冠词均衡轮换",
        "verbs": "高频动词变位专攻：重点轮换 être, avoir, aller, faire, prendre, partir, vouloir, pouvoir, venir 及常规 -er 动词（覆盖 je/tu/il/elle/on/nous/vous/ils/elles）",
        "pronouns_prep": "代词、冠词与介词专攻：主语代词/重读代词(moi/toi/lui/elle) + 定/不定/缩合冠词(au/du/aux/des) + 地点/时间介词(à/en/chez/dans/de/pour/avec)",
        "questions_neg": "疑问词与否定句专攻：est-ce que / où / quand / comment / pourquoi / combien / quel(le) / qu'est-ce que + ne...pas / ne...jamais 密集轮换",
    }
    focus_desc = focus_specs.get(focus, focus_specs["mixed"])

    rng = random.SystemRandom()
    chosen_scenes = rng.sample(TRANSLATION_SCENE_POOL, k=min(3, len(TRANSLATION_SCENE_POOL)))
    scene_block = "\n".join(f"  - {sc}" for sc in chosen_scenes)
    seed_tag = f"SEED-{rng.randint(100000, 999999)}"

    gctx = grammar_ctx or {}
    lesson_sums = gctx.get("lesson_summaries") or profile.get("lesson_summaries", [])[-8:]
    grammar_blocks = gctx.get("grammar_blocks") or []
    grammar_summary_block = "\n".join(f"  - {gb}" for gb in grammar_blocks[:10]) if grammar_blocks else "  （按指定语法范围综合考察）"

    weak_block = ", ".join(weak_words[:24]) if weak_words else "（暂无）"
    phrases_block = "\n".join(f"  - {p}" for p in (sampled_phrases or [])[:18]) if sampled_phrases else "  （暂无）"

    all_mistakes = list(gctx.get("mistake_points") or profile.get("mistake_points", []))
    sampled_mistakes = rng.sample(all_mistakes, k=min(6, len(all_mistakes))) if all_mistakes else []
    mistakes_block = "\n".join(f"  - {x}" for x in sampled_mistakes) or "  （暂无）"

    notes_raw = gctx.get("notes_excerpt") or profile.get("notes_excerpt") or ""
    if len(notes_raw) > 1200:
        max_start = max(0, len(notes_raw) - 1100)
        off = rng.randint(0, max_start)
        notes_block = notes_raw[off : off + 1100]
    else:
        notes_block = notes_raw or "（暂无）"

    recent_list = recent_zh or []
    blacklist_block = (
        "\n".join(f"  - {z}" for z in recent_list[:30])
        if recent_list
        else "  （暂无历史记录）"
    )

    scope_header = (
        f"- **单课专攻：{single_lid}**（严格锁定本课语法、核心词与固定搭配；允许配合最基础日常主谓衔接，严禁超纲超出 {max_cap_lid}）"
        if single_lid
        else (
            f"- **核心语法考察范围：{g_range}**（重点覆盖以下课程与语法要点：{', '.join(lesson_sums[-8:])}；允许配合最基础的日常主谓衔接，但严禁超纲超出 {max_cap_lid}）\n"
            f"- **词组短语与生词抽样范围：{p_range}**（优先从下方该区间抽样的短语与薄弱词中自然融入题干，每词/每短语最多用 1 次）"
        )
    )

    return f"""你是用户的专属《你好！法语 1》与 TCF Canada 应试法语私教。
请根据学生指定的**语法范围**与**词组短语范围**，生成一套【100% 原创、全新场景的中译法实战题集】（随机轮换标识：{seed_tag}）。

【本轮精准双范围锁定（严格分别执行）】
{scope_header}

【语法范围（{g_range}）重点语法与错题】
{grammar_summary_block}
- 待巩固错题考点：
{mistakes_block}
- 个人笔记片段摘录：
{notes_block}

【词组短语范围（{p_range}）抽样池】
- 优先融入的高频短语/搭配：
{phrases_block}
- 优先融入的薄弱/近期生词：{weak_block}

【本轮强制指定生活场景（请把 10 题/段落均匀分布在以下 3 个全新场景中）】
{scene_block}

【严禁雷同 · 近期已出过题干黑名单（绝对禁止复用或微调这些句子与核心意象！）】
{blacklist_block}

【本套出题要求】
- 难度梯度：{level_label} — {level_inst}
- 训练重点：{focus_desc}
- 学生额外要求：{custom_note or '无（按本轮双范围与场景自动配比）'}

【铁律（必须严格遵守）】
1. **100% 原创生活语境 + 严格反重复**：严禁照搬教材原句，更**严禁复述黑名单里已考过的句子、地点或物品梗**。
2. **严格遵守双范围安全边界**：语法核心考点死盯 **{g_range}**，词汇与固定搭配优先来自 **{p_range}**，**严禁使用超出 {max_cap_lid} 的未学语法**（如虚拟式、简单过去时、复杂关系从句等）。
3. **强制轮换人称与句式**：避免清一色 `je/il`，必须均衡覆盖 `je, tu, il/elle/on, nous, vous, ils/elles`，并交替出现肯定句、否定句、疑问句。
4. **中文题干自然地道**：像日常想张嘴说的话，不要翻译腔。
5. **参考译文 `ref_fr` 必须贴合学生当前 A1–A2/B1 口语水平**，自然准确，不要炫技写书面语。

【严格输出格式】
只输出一个合法 JSON 对象（不要任何前后解释文字）：
{{
  "title": "本套练习简洁中文标题（15字以内，体现本轮场景主题）",
  "focus_summary": "一句话总结本套训练的核心语法骨架与场景",
  "items": [
    {{
      "num": 1,
      "zh": "纯原创中文题干（段落模式为3-4句完整中文）",
      "target_points": ["考点标签1（如 aller + nous）", "考点标签2（如 否定 ne...pas）"],
      "hint_words": [],
      "ref_fr": "地道准确的法语参考译文"
    }}
  ]
}}"""


def build_phrase_translation_prompt(
    settings: dict,
    profile: dict,
    sampled_phrases: list[str],
    recent_zh: list[str] | None = None,
    grammar_ctx: dict | None = None,
) -> str:
    level_mode = str(settings.get("level_mode") or "phrase_flex").strip()
    focus = str(settings.get("focus") or "mixed").strip()
    custom_note = str(settings.get("custom_note") or "").strip()
    g_range = str(settings.get("grammar_range") or f"L01–{profile['max_lesson_id']}").strip()
    p_range = str(settings.get("phrase_range") or f"L01–{profile['max_lesson_id']}").strip()
    max_cap_lid = str(settings.get("max_cap_lid") or profile["max_lesson_id"]).strip()
    single_lid = ""
    if g_range == p_range:
        m_single = re.match(r"^(L\d{2})–(L\d{2})$", g_range)
        if m_single and m_single.group(1) == m_single.group(2):
            single_lid = m_single.group(1)

    mode_specs = {
        "phrase_flex": (
            "笔记短语池 + 轻微活学变形（15 条）",
            "生成 15 道中译法短语搭配题：约 60% 忠实考学生笔记里的原汁原味固定搭配，约 40% 在保持核心固定搭配/介词/冠词骨架完全不变的前提下，轻微替换宾语、人称或单复数（例如原笔记是 `tenir un enfant par la main`，可变形考「牵着他女儿的手」；原笔记是 `réserver une table`，可变形考「预订两张桌子」），练活学活用。",
        ),
        "phrase_exact": (
            "原搭配快反默写（15 条）",
            "生成 15 道中译法固定短语快反题：严格从下方笔记短语池中挑选并原样考查固定搭配，不做额外替换，专注 2 秒肌肉记忆。",
        ),
        "phrase_sprint": (
            "高频短语精炼冲刺（10 条）",
            "生成 10 道高密度、易错介词/冠词/动词搭配的中译法短语快反题（允许轻微换词变形）。",
        ),
    }
    mode_label, mode_inst = mode_specs.get(level_mode, mode_specs["phrase_flex"])

    focus_specs = {
        "mixed": "综合混练：均衡覆盖 faire/avoir/jouer、高频动词搭配、介词与状态搭配、日常与社交名词词组",
        "core_verbs": "faire / avoir / jouer 与出行核心搭配专攻（重点考部分冠词 du/de la/des、缩合冠词 au/à la 与无冠词固定搭配）",
        "verb_colloc": "高频动词搭配专攻（重点考及物/间接及物介词结构，如 qch à qn、à qn de faire qch、avec/de 等）",
        "prep_state": "介词、状态与方位搭配专攻（重点考 être à la/à l' 表状态 vs en 表状态、方位介词、方式介词）",
        "noun_social": "日常与社交高频名词词组专攻（重点考冠词阴阳性、de 修饰语、形容词配合与礼貌短语）",
    }
    focus_desc = focus_specs.get(focus, focus_specs["mixed"])

    rng = random.SystemRandom()
    seed_tag = f"PHRASE-{rng.randint(100000, 999999)}"
    phrase_block = "\n".join(f"  - {p}" for p in sampled_phrases[:45]) if sampled_phrases else "  （暂无）"
    g_blocks = (grammar_ctx or {}).get("grammar_blocks") or []
    grammar_hint_block = "\n".join(f"  - {gb.splitlines()[0]}" for gb in g_blocks[:8]) if g_blocks else "  （按指定语法范围控制变位、冠词与代词）"
    recent_list = recent_zh or []
    blacklist_block = "\n".join(f"  - {z}" for z in recent_list[:40]) if recent_list else "  （暂无历史记录）"
    single_lid = ""
    if g_range == p_range:
        m_single = re.match(r"^(L\d{2})–(L\d{2})$", g_range)
        if m_single and m_single.group(1) == m_single.group(2):
            single_lid = m_single.group(1)
    scope_lines = (
        f"- **单课专攻：{single_lid}**（严格锁定本课语法、核心词与固定搭配，严禁超纲超出 {max_cap_lid}）"
        if single_lid
        else (
            f"- **词组短语抽样范围：{p_range}**（核心搭配必须优先来自下方该区间抽样的短语池）\n"
            f"- **语法与变形范围：{g_range}**（轻微变形涉及的人称变位、时态、冠词、代词、介词严格贴合 {g_range}，严禁超纲超出 {max_cap_lid}）"
        )
    )

    return f"""你是用户的专属《你好！法语 1》与 TCF Canada 应试法语私教。
请基于学生指定的**词组短语范围**与**语法变形范围**，生成一套【中译法高频短语搭配快反题集】（随机轮换标识：{seed_tag}）。

【本轮精准双范围锁定】
{scope_lines}
{grammar_hint_block}

【本轮抽样的学生笔记短语池（{p_range}，出题核心依据）】
{phrase_block}

【严禁雷同 · 近期已考过的短语黑名单（绝对禁止原样重复！）】
{blacklist_block}

【本套出题要求】
- 出题模式：{mode_label} — {mode_inst}
- 短语分类：{focus_desc}
- 学生额外要求：{custom_note or '无（按本轮双范围与分类均衡配比）'}

【铁律（必须严格遵守）】
1. **必须是短语 / 固定搭配（2–6 个法语词）**：严禁拉成长句或复杂从句！除固定礼貌短口语（如 `Bon anniversaire !`、`Chacun ses goûts.`、`Laissez-moi réfléchir.`）外，均保持动词短语（不定式或简单人称）、介词短语或名词词组形态。
2. **高度忠实学生笔记短语池**：核心搭配骨架（动词+介词/冠词/固定名词）必须来自上方 **{p_range}** 短语池；**严禁使用超出 {max_cap_lid} 的超纲词汇或未学高级语法**。
3. **中文题干简洁清晰**：像脑子里想表达的一个短语块（如「处于退休状态」「牵着他女儿的手」「做家务」「对音乐有天生的爱好」「电话联系某人」），不要翻译腔。
4. **每个考点精确到搭配细节**：`target_points` 标出最容易错的 1–2 个点（如 `être à + 定冠词表状态`、`faire + 部分冠词 de la`、`interdire à qn de + inf.`）。

【严格输出格式】
只输出一个合法 JSON 对象（不要任何前后解释文字）：
{{
  "title": "本套短语练习简洁中文标题（15字以内）",
  "focus_summary": "一句话总结本套训练的核心短语搭配类别与易错点",
  "items": [
    {{
      "num": 1,
      "zh": "简洁自然的中文短语题干",
      "target_points": ["核心搭配考点1", "冠词/介词易错点2"],
      "hint_words": [],
      "ref_fr": "地道准确的法语短语参考译文"
    }}
  ]
}}"""


def build_translation_workspace_md(tset: dict) -> str:
    title = str(tset.get("title") or "中译法实战练习").strip()
    focus_summary = str(tset.get("focus_summary") or "").strip()
    max_lid = str(tset.get("max_lesson_id") or "L16").strip()
    g_range = str(tset.get("grammar_range") or "").strip()
    p_range = str(tset.get("phrase_range") or "").strip()
    items = tset.get("items") if isinstance(tset.get("items"), list) else []

    lines = [f"# {title}"]
    if g_range and p_range:
        if g_range == p_range:
            m_single = re.match(r"^(L\d{2})–(L\d{2})$", g_range)
            if m_single and m_single.group(1) == m_single.group(2):
                meta_parts = [f"单课专攻：{m_single.group(1)}"]
            else:
                meta_parts = [f"范围：{g_range}"]
        else:
            meta_parts = [f"语法：{g_range}", f"词组短语：{p_range}"]
    else:
        meta_parts = [f"进度基准：L01–{max_lid}"]
    if focus_summary:
        meta_parts.insert(0, f"重点：{focus_summary}")
    lines.append(f"> {' ｜ '.join(meta_parts)}")
    lines.append("")

    for idx, it in enumerate(items, 1):
        num = it.get("num") or idx
        zh = str(it.get("zh") or "").strip()
        hints = [str(h).strip() for h in (it.get("hint_words") or []) if str(h).strip()]
        lines.append(f"### {num}. {zh}")
        if hints:
            lines.append("> 提示词：" + "、".join(f"`{h}`" for h in hints))
        lines.append("")
        lines.append("**我的译文：** ")
        lines.append("")
        lines.append("---")
        lines.append("")

    lines.append("## 📝 Gemini 批改与复盘区")
    lines.append("")
    lines.append("（将 Gemini 逐句批改结果粘贴到这里，或直接点上方「✨ 粘贴批改」，`~~错处~~` 自动红字横线划掉，`==正确==` 自动绿底高亮）")
    lines.append("")
    return "\n".join(lines)


def build_ai_chat_prompt(messages: list[dict], settings: dict, profile: dict) -> str:
    pct = int(settings.get("comprehension_pct", 60))
    length_map = {"short": "短篇（约 90–120 法语词）", "medium": "中篇（约 150–210 法语词）", "long": "长篇（约 240–300 法语词）"}
    len_desc = length_map.get(settings.get("length", "short"), length_map["short"])
    hist_lines = []
    for msg in messages[-10:]:
        role = "学生" if msg.get("role") == "user" else "法语老师"
        hist_lines.append(f"{role}：{str(msg.get('content') or '').strip()}")
    hist = "\n".join(hist_lines) if hist_lines else "学生：请帮我构思一篇适合我当前水平的法语阅读文章。"

    mistakes_block = "\n".join(f"  - {x}" for x in profile["mistake_points"][:10]) if settings.get("include_mistakes", True) and profile["mistake_points"] else "  （无或未启用）"
    vocab_block = ", ".join(profile["vocab_book_words"][:25]) if settings.get("include_vocab", True) and profile["vocab_book_words"] else "（未启用）"
    notes_block = profile.get("notes_excerpt") if settings.get("include_notes", True) and profile.get("notes_excerpt") else "（无或未启用）"

    return f"""你是用户的专属《你好！法语 1》法语私教。现在是「生成定制阅读前的方向沟通阶段」——**先不要写出全文**，先用简洁友好的中文帮学生把文章方案定清楚！

【学生当前学习画像】
- 已学进度：L01–{profile['max_lesson_id']}（近期课次：{', '.join(profile['lesson_summaries'][-6:])}）
- 目标可懂度：约 {pct}% 已知词 + {100 - pct}% 超纲新词挑战
- 目标篇幅：{len_desc}
- 待巩固错题本（含误答对比）：
{mistakes_block}
- 学生手写个人笔记摘录（包含学生自己整理的语法重点与例句）：
{notes_block[:1000]}
- 生词本词例：{vocab_block}

【对话历史】
{hist}

【你的回复要求（控制在 120–220 字以内，不要输出 JSON，不要提前写全文）】
1. 先简短回应学生刚提出的主题/场景/语气要求；
2. 给出 3–4 行清晰的【拟定文章蓝图】：
   - 拟定法语标题（附中文）
   - 故事/对话场景与核心情节
   - 将重点复现的已学语法/错题点
   - 预计引入的超纲新词方向（约 {100 - pct}%）
3. 最后提醒学生：可以继续提修改意见，满意后直接点击下方「✨ 生成正式文章」。"""


def build_ai_generate_prompt(messages: list[dict], custom_request: str, settings: dict, profile: dict) -> str:
    pct = int(settings.get("comprehension_pct", 60))
    length_map = {
        "short": "3 个自然段，全文约 90–120 个法语词",
        "medium": "4 个自然段，全文约 160–210 个法语词",
        "long": "5 个自然段，全文约 240–300 个法语词",
    }
    len_desc = length_map.get(settings.get("length", "short"), length_map["short"])
    hist_lines = []
    for msg in messages[-10:]:
        role = "学生" if msg.get("role") == "user" else "法语老师"
        hist_lines.append(f"{role}：{str(msg.get('content') or '').strip()}")
    if str(custom_request or "").strip():
        hist_lines.append(f"学生补充要求：{custom_request.strip()}")
    brief = "\n".join(hist_lines) if hist_lines else "请生成一篇生动实用的日常法语短文。"

    mistakes_block = "\n".join(f"- {x}" for x in profile["mistake_points"][:12]) if settings.get("include_mistakes", True) and profile["mistake_points"] else "（无）"
    vocab_block = ", ".join(profile["vocab_book_words"][:30]) if settings.get("include_vocab", True) and profile["vocab_book_words"] else "（无）"
    notes_block = profile.get("notes_excerpt") if settings.get("include_notes", True) and profile.get("notes_excerpt") else "（无）"
    studied_vocab = ", ".join(profile["studied_vocab_sample"][:45])

    return f"""你是顶级法语教材主编与 TCF Canada 教练。请严格根据学生当前进度、错题本、个人笔记与沟通要求，生成一篇**自然地道、有趣可读**的定制法语阅读文章，并**只输出合法的纯 JSON 对象**（不要输出任何 Markdown 之外的解释文字）。

【学生当前学习画像】
- 已学进度：L01–{profile['max_lesson_id']}（近期课次：{', '.join(profile['lesson_summaries'][-6:])}）
- 教材已学核心词参考：{studied_vocab}
- 难度控制：严格控制在约 **{pct}% 已知词/已学语法** + **{100 - pct}% 超纲新词**（新词需能结合上下文猜测，并全部收录进 `new_words`）。
- 篇幅要求：{len_desc}
- 需要自然融入的错题本薄弱点（含曾误答与正确表达）：
{mistakes_block}
- 学生手写个人笔记（请优先把学生笔记中整理过的重点动词、对比语法与句型自然编进文章）：
{notes_block}
- 需要顺带复现的生词本词例：{vocab_block}

【学生与老师的沟通需求】
{brief}

【严格输出 JSON Schema】
{{
  "title_fr": "法语标题",
  "title_zh": "中文标题",
  "level_note": "基于 L01–{profile['max_lesson_id']} · 约 {pct}% 已知词",
  "topic_tags": ["标签1", "标签2", "标签3"],
  "paragraphs": [
    {{
      "fr": "自然流畅的法语段落（确保法语拼写、重音符号、标点 100% 准确）",
      "zh": "对应自然信达的中文译文"
    }}
  ],
  "new_words": [
    {{
      "word": "文中出现的超纲新词或短语",
      "pos": "词性如 n.m. / n.f. / v. / adj. / loc.",
      "ipa": "[标准国际音标]",
      "zh": "精准中文释义",
      "example_fr": "该词在文章中的原句片段"
    }}
  ],
  "grammar_highlights": [
    "简要说明本篇复现的 3–5 个已学语法或错题薄弱点（附文中例句）"
  ],
  "questions": [
    {{
      "id": "RQ1",
      "prompt": "中文阅读理解题干（考查对文章关键信息的理解）",
      "options": ["选项A", "选项B", "选项C", "选项D"],
      "answer": 0,
      "explanation": "简明解析（引用文中原句依据）"
    }}
  ]
}}

要求：
1. `new_words` 列出 6–12 个文中实际出现的超纲新词；
2. `questions` 必须恰好 3 道四选一阅读理解题（`answer` 为 0–3 整数，唯一正确无歧义）；
3. 严格只返回 JSON 对象本身。"""


_LOCAL_DICT_CACHE: dict = {"mtime": -1.0, "vocab": {}, "tcf": {}, "phrases": {}}
_LOCAL_DICT_LOCK = threading.Lock()
_FR_STOP_WORDS = {
    "les", "des", "une", "sur", "sous", "dans", "pour", "avec", "sans", "chez",
    "par", "est", "sont", "qui", "que", "quoi", "tout", "tous", "très", "plus",
    "mon", "ton", "son", "mes", "tes", "ses", "nos", "vos", "leur", "leurs",
    "cette", "cet", "ces", "aux", "pas", "non", "oui", "mais", "donc", "vous",
    "nous", "ils", "elles", "elle", "lui", "moi", "toi", "eux",
}


def _strip_fr_leading_article(text: str) -> str:
    s = re.sub(r"\s+", " ", (text or "").strip())
    s = s.strip(".,!?;:()[]\"'«» ")
    s = re.sub(r"^(?:l'|d'|s'|m'|t'|n'|j'|qu'|le\s+|la\s+|les\s+|un\s+|une\s+|des\s+|du\s+|de\s+la\s+|de\s+l'|au\s+|aux\s+|se\s+)", "", s, flags=re.IGNORECASE)
    return s.strip()


def _normalize_pos_label(raw_pos: str) -> str:
    p = (raw_pos or "").strip()
    if not p:
        return ""
    low = p.lower().strip()
    mapping = {
        "m.": "n.m.",
        "n.m": "n.m.",
        "n.m.": "n.m.",
        "f.": "n.f.",
        "n.f": "n.f.",
        "n.f.": "n.f.",
        "m.pl.": "n.m.pl.",
        "f.pl.": "n.f.pl.",
        "a.": "adj.",
        "adj": "adj.",
        "a.inv.": "adj. inv.",
        "v.": "v.",
        "v.t.": "v.t.",
        "v.i.": "v.i.",
        "v.pr.": "v.pr.",
        "adv.": "adv.",
        "prép.": "prép.",
        "prep.": "prép.",
        "conj.": "conj.",
        "pron.": "pron.",
        "interj.": "interj.",
        "loc.": "loc.",
        "noun": "n.",
        "verb": "v.",
        "adjective": "adj.",
        "adverb": "adv.",
        "preposition": "prép.",
        "conjunction": "conj.",
        "pronoun": "pron.",
    }
    return mapping.get(low, p)


def _format_pos_badge(pos: str, gender: str = "") -> str:
    p = _normalize_pos_label(pos)
    g = (gender or "").strip().lower()
    if not p and g:
        if g in ("m", "masc", "masculin"):
            return "n.m. 阳性"
        if g in ("f", "fem", "féminin"):
            return "n.f. 阴性"
    if p == "n.m." or p.startswith("n.m"):
        return f"{p} 阳性"
    if p == "n.f." or p.startswith("n.f"):
        return f"{p} 阴性"
    if p == "n." and g in ("m", "masc", "masculin"):
        return "n.m. 阳性"
    if p == "n." and g in ("f", "fem", "féminin"):
        return "n.f. 阴性"
    return p


def get_local_dict_index() -> dict:
    try:
        org_mtime = ORGANIZED_NOTES_FILE.stat().st_mtime if ORGANIZED_NOTES_FILE.exists() else 0.0
    except Exception:
        org_mtime = 0.0
    with _LOCAL_DICT_LOCK:
        if _LOCAL_DICT_CACHE["mtime"] == org_mtime and _LOCAL_DICT_CACHE["vocab"]:
            return _LOCAL_DICT_CACHE

        vocab_idx: dict[str, dict] = {}
        tcf_idx: dict[str, dict] = {}
        phrases_idx: dict[str, list[dict]] = {}

        # 1. Textbook vocabulary across all lessons
        if LESSONS_DIR.exists():
            for lf in sorted(LESSONS_DIR.glob("*.json")):
                try:
                    data = json.loads(lf.read_text(encoding="utf-8"))
                except Exception:
                    continue
                lid = str(data.get("id") or lf.stem)
                for page in data.get("pages") or []:
                    for blk in page.get("blocks") or []:
                        if blk.get("type") != "vocab":
                            continue
                        for it in blk.get("items") or []:
                            w = str(it.get("word") or "").strip()
                            if not w:
                                continue
                            entry = {
                                "word": w,
                                "pos": _normalize_pos_label(str(it.get("pos") or "")),
                                "zh": str(it.get("zh") or "").strip(),
                                "lesson": lid,
                            }
                            keys = set()
                            for seg in re.split(r"[,/]", w):
                                seg_c = re.sub(r"\([^)]*\)", "", seg).strip()
                                if seg_c:
                                    keys.add(seg_c.lower())
                                    stripped = _strip_fr_leading_article(seg_c).lower()
                                    if stripped:
                                        keys.add(stripped)
                            for k in keys:
                                if k and k not in vocab_idx:
                                    vocab_idx[k] = entry

        # 2. TCF NCLC 5 core cards
        tcf_path = TCF_DIR / "tcf_nclc5_srs_cards.json"
        if tcf_path.exists():
            try:
                tcf_raw = json.loads(tcf_path.read_text(encoding="utf-8"))
                cards = tcf_raw if isinstance(tcf_raw, list) else (tcf_raw.get("cards") or [])
                for c in cards:
                    if not isinstance(c, dict):
                        continue
                    w = str(c.get("word") or c.get("speak_word") or "").strip()
                    if not w:
                        continue
                    entry = {
                        "word": w,
                        "pos": _normalize_pos_label(str(c.get("pos") or "")),
                        "gender": str(c.get("gender") or "").strip(),
                        "ipa": str(c.get("ipa") or "").strip(),
                        "zh": str(c.get("zh") or "").strip(),
                        "sentence_fr": str(c.get("sentence_fr") or "").strip(),
                        "sentence_zh": str(c.get("sentence_zh") or "").strip(),
                        "listening_trap": str(c.get("listening_trap") or "").strip(),
                    }
                    for cand in (w, _strip_fr_leading_article(w), str(c.get("speak_word") or "").strip()):
                        k = cand.lower().strip()
                        if k and k not in tcf_idx:
                            tcf_idx[k] = entry
            except Exception:
                pass

        # 3. Organized Notes curated phrases
        if ORGANIZED_NOTES_FILE.exists():
            try:
                org_data = json.loads(ORGANIZED_NOTES_FILE.read_text(encoding="utf-8"))
                seen_pairs: set[tuple[str, str]] = set()
                for sec in org_data.get("sections") or []:
                    md = compose_organized_section_md(sec, strip_tags=True)
                    for line in md.splitlines():
                        ln = line.strip()
                        if not ln:
                            continue
                        fr_part, zh_part = "", ""
                        # Bullet style: - `faire du sport` — 做运动
                        m_bul = re.match(r"^[-*]\s+`([^`]{2,72})`\s*[—–\-:：]\s*(.+)$", ln)
                        if m_bul:
                            fr_part = m_bul.group(1).strip()
                            zh_part = re.sub(r"`([^`]+)`", r"\1", m_bul.group(2)).strip()
                        # Table style: | cat | `fr` | zh |
                        elif ln.startswith("|") and ln.count("|") >= 3 and not re.match(r"^\|\s*:?-{2,}", ln):
                            cells = [c.strip() for c in ln.strip("|").split("|")]
                            if len(cells) >= 3 and "`" in cells[1] and re.search(r"[\u4e00-\u9fff]", cells[2]):
                                m_code = re.search(r"`([^`]{2,72})`", cells[1])
                                if m_code:
                                    fr_part = m_code.group(1).strip()
                                    zh_part = re.sub(r"`([^`]+)`", r"\1", cells[2]).strip()
                        if not fr_part or not zh_part or not re.search(r"[A-Za-zÀ-ÖØ-öø-ÿ]", fr_part):
                            continue
                        if len(fr_part) > 68 or len(zh_part) > 60:
                            continue
                        pair_key = (fr_part.lower(), zh_part)
                        if pair_key in seen_pairs:
                            continue
                        seen_pairs.add(pair_key)
                        item = {"fr": fr_part, "zh": zh_part, "source": "笔记"}
                        tokens = re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ'-]{2,}", fr_part.lower())
                        for tok in set(tokens):
                            clean_tok = tok.strip("'-")
                            if len(clean_tok) < 3 or clean_tok in _FR_STOP_WORDS:
                                continue
                            # Also strip l'/d'/s' prefix for indexing
                            base_tok = re.sub(r"^(?:l'|d'|s'|m'|t'|n'|j')", "", clean_tok)
                            for idx_key in (clean_tok, base_tok):
                                if len(idx_key) >= 3 and idx_key not in _FR_STOP_WORDS:
                                    lst = phrases_idx.setdefault(idx_key, [])
                                    if len(lst) < 12:
                                        lst.append(item)
            except Exception:
                pass

        _LOCAL_DICT_CACHE["mtime"] = org_mtime
        _LOCAL_DICT_CACHE["vocab"] = vocab_idx
        _LOCAL_DICT_CACHE["tcf"] = tcf_idx
        _LOCAL_DICT_CACHE["phrases"] = phrases_idx
        return _LOCAL_DICT_CACHE


def fetch_youdao_fr_dict(query: str, direction: str) -> dict:
    """Query Youdao modern French-Chinese dictionary JSON API (free, fast, graceful fallback)."""
    out = {"dict": [], "phrases": [], "examples": [], "ipa": None, "cf_terms": []}
    q = (query or "").strip()
    if not q:
        return out
    try:
        url = f"https://dict.youdao.com/jsonapi?q={quote(q)}&le=fr"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=4.5) as resp:
            d = json.loads(resp.read().decode("utf-8"))
    except Exception:
        return out

    if not isinstance(d, dict):
        return out

    # 1. French -> Chinese dictionary entries (fc)
    fc = d.get("fc") or {}
    fc_words = fc.get("word") if isinstance(fc, dict) else None
    if isinstance(fc_words, list) and fc_words:
        w0 = fc_words[0] if isinstance(fc_words[0], dict) else {}
        phone = str(w0.get("phone") or "").strip()
        if phone:
            out["ipa"] = f"[{phone}]" if not phone.startswith("[") else phone
        for tr_blk in (w0.get("trs") or [])[:4]:
            if not isinstance(tr_blk, dict):
                continue
            pos = _normalize_pos_label(str(tr_blk.get("pos") or ""))
            raw_terms: list[str] = []
            for tr_item in tr_blk.get("tr") or []:
                l_obj = (tr_item.get("l") or {}) if isinstance(tr_item, dict) else {}
                i_list = l_obj.get("i") if isinstance(l_obj, dict) else None
                if isinstance(i_list, list):
                    for s in i_list:
                        if isinstance(s, str) and s.strip():
                            raw_terms.append(s.strip())
                elif isinstance(i_list, str) and i_list.strip():
                    raw_terms.append(i_list.strip())
            # Split long semicolon chains into crisp concise definitions (max 6 items)
            concise: list[str] = []
            for rt in raw_terms:
                for seg in re.split(r"[；;]", rt):
                    seg = seg.strip()
                    if seg and seg not in concise:
                        concise.append(seg)
                    if len(concise) >= 6:
                        break
                if len(concise) >= 6:
                    break
            if concise:
                out["dict"].append({"pos": pos, "terms": concise})

    # 2. Chinese -> French dictionary entries (cf)
    cf = d.get("cf") or {}
    cf_words = cf.get("word") if isinstance(cf, dict) else None
    if isinstance(cf_words, list) and cf_words:
        w0 = cf_words[0] if isinstance(cf_words[0], dict) else {}
        for tr_blk in (w0.get("trs") or [])[:4]:
            if not isinstance(tr_blk, dict):
                continue
            pos = _normalize_pos_label(str(tr_blk.get("pos") or ""))
            terms: list[str] = []
            for tr_item in tr_blk.get("tr") or []:
                l_obj = (tr_item.get("l") or {}) if isinstance(tr_item, dict) else {}
                i_list = l_obj.get("i") if isinstance(l_obj, dict) else None
                if isinstance(i_list, list):
                    for s in i_list:
                        if isinstance(s, str) and s.strip():
                            terms.append(s.strip())
                            if s.strip() not in out["cf_terms"]:
                                out["cf_terms"].append(s.strip())
            if terms and direction == "zh→fr":
                out["dict"].append({"pos": pos or "法语对应", "terms": terms[:6]})

    # 3. Collocations / common phrases (web_trans) with strict noise filtering
    wt_list = ((d.get("web_trans") or {}).get("web-translation") or []) if isinstance(d.get("web_trans"), dict) else []
    q_low = q.lower()
    noise_zh_re = re.compile(r"(?:电影|餐厅|公司|品牌|系列|电视剧|酒庄|乐队|酒店|专辑|小说|游戏|漫画|动画)")
    seen_p: set[str] = set()
    for item in wt_list[:14]:
        if not isinstance(item, dict):
            continue
        k = str(item.get("key") or "").strip()
        if not k or k.lower() == q_low or len(k) > 42:
            continue
        trans_vals = [str(t.get("value") or "").strip() for t in (item.get("trans") or []) if isinstance(t, dict) and str(t.get("value") or "").strip()]
        if not trans_vals:
            continue
        val = " / ".join(trans_vals[:2])
        if len(val) > 36 or noise_zh_re.search(val):
            continue
        if direction == "fr→zh":
            # Must contain French word and Chinese meaning; skip movie-title Title Case chains (3+ capitalized words)
            if not re.search(r"[\u4e00-\u9fff]", val):
                continue
            cap_words = re.findall(r"\b[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+\b", k)
            if len(cap_words) >= 3:
                continue
            fr_p, zh_p = k, val
        else:
            # zh→fr: key is Chinese phrase, value is French phrase
            if not re.search(r"[A-Za-zÀ-ÖØ-öø-ÿ]", val):
                continue
            fr_p, zh_p = trans_vals[0], k
        pk = fr_p.lower()
        if pk in seen_p:
            continue
        seen_p.add(pk)
        out["phrases"].append({"fr": fr_p, "zh": zh_p, "source": "词典"})
        if len(out["phrases"]) >= 4:
            break

    # 4. Bilingual example sentences (blng_sents_part)
    sents = ((d.get("blng_sents_part") or {}).get("sentence-pair") or []) if isinstance(d.get("blng_sents_part"), dict) else []
    seen_s: set[str] = set()
    for sp in sents[:10]:
        if not isinstance(sp, dict):
            continue
        s1 = re.sub(r"</?b>", "", str(sp.get("sentence") or "")).strip()
        s2 = re.sub(r"</?b>", "", str(sp.get("sentence-translation") or "")).strip()
        if not s1 or not s2:
            continue
        if direction == "zh→fr":
            fr_s, zh_s = s2, s1
        else:
            fr_s, zh_s = s1, s2
        if len(fr_s) > 115 or len(zh_s) > 85:
            continue
        if not re.search(r"[A-Za-zÀ-ÖØ-öø-ÿ]", fr_s) or not re.search(r"[\u4e00-\u9fff]", zh_s):
            continue
        sig = re.sub(r"[^a-zà-öø-ÿ]", "", fr_s.lower())[:36]
        if sig in seen_s:
            continue
        seen_s.add(sig)
        out["examples"].append({"fr": fr_s, "zh": zh_s, "source": "例句"})
        if len(out["examples"]) >= 3:
            break

    return out


def _is_valid_translation(tr: str, direction: str) -> bool:
    s = str(tr or "").strip()
    if not s:
        return False
    up = s.upper()
    if "MYMEMORY" in up or "QUERY LENGTH LIMIT" in up or "TOO MANY REQUESTS" in up:
        return False
    if direction == "fr→zh":
        return bool(re.search(r"[\u4e00-\u9fff]", s))
    return bool(re.search(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ]", s))


def _clean_textbook_zh(raw_zh: str) -> str:
    s = str(raw_zh or "").strip()
    if not s:
        return ""
    # Strip AX5 trilingual English glosses & trailing lesson numbers (e.g. "工作 work 10；pl. 工程 work 35")
    parts = [p.strip() for p in re.split(r"[；;]", s) if p.strip()]
    cleaned_parts = []
    for p in parts:
        # Preserve leading "pl." / "fam." / "fig." markers, strip trailing English + digits
        m_prefix = re.match(r"^((?:pl|sg|fam|fig|v|n|adj|adv)\.\s*)", p, flags=re.I)
        prefix = m_prefix.group(1) if m_prefix else ""
        rest = p[len(prefix):]
        rest = re.sub(r"\s+[A-Za-z][A-Za-z\s'’/,-]*?(?:\s+\d{1,2})?$", "", rest).strip()
        rest = re.sub(r"\s+\d{1,2}$", "", rest).strip()
        item = f"{prefix}{rest}".strip()
        if item and re.search(r"[\u4e00-\u9fff]", item) and item not in cleaned_parts:
            cleaned_parts.append(item)
    return "；".join(cleaned_parts)


def _merge_dict_entries(*sources: list[dict]) -> list[dict]:
    merged: list[dict] = []
    by_pos: dict[str, dict] = {}
    for src in sources:
        for entry in src or []:
            if not isinstance(entry, dict):
                continue
            pos = str(entry.get("pos") or "释义").strip()
            terms = [str(t).strip() for t in (entry.get("terms") or []) if str(t).strip()]
            if not terms:
                continue
            key = pos.lower()
            if key not in by_pos:
                if len(merged) >= 4:
                    continue
                bucket = {"pos": pos, "terms": []}
                by_pos[key] = bucket
                merged.append(bucket)
            bucket = by_pos[key]
            existing_low = {t.lower() for t in bucket["terms"]}
            for t in terms:
                if len(bucket["terms"]) >= 6:
                    break
                if t.lower() not in existing_low:
                    bucket["terms"].append(t)
                    existing_low.add(t.lower())
    return merged


def translate_text(text: str, sl: str = "auto", tl: str = "auto") -> dict:
    clean = re.sub(r"\s+", " ", (text or "").strip())
    if not clean:
        raise ValueError("Empty text")
    clean = clean[:400]

    has_zh = bool(re.search(r"[\u4e00-\u9fff]", clean))
    if sl == "auto" or tl == "auto":
        if has_zh:
            sl, tl = "zh-CN", "fr"
        else:
            sl, tl = "fr", "zh-CN"

    direction = "zh→fr" if sl == "zh-CN" else "fr→zh"
    cache_key = f"{sl}|{tl}|{clean}"
    with TRANSLATE_LOCK:
        try:
            cache = json.loads(TRANSLATE_CACHE_FILE.read_text(encoding="utf-8"))
        except Exception:
            cache = {}
        cached_item = cache.get(cache_key)
        if (
            isinstance(cached_item, dict)
            and cached_item.get("rich_v") == 2
            and _is_valid_translation(cached_item.get("translation", ""), direction)
        ):
            return {**cached_item, "cached": True}

    translation = ""
    google_dict_entries: list[dict] = []
    synonyms: list[str] = []

    # Tier 1: Google Translate free web endpoint (t + bd + ss synonyms)
    try:
        url = (
            "https://translate.googleapis.com/translate_a/single"
            f"?client=gtx&sl={quote(sl)}&tl={quote(tl)}&dt=t&dt=bd&dt=ss&q={quote(clean)}"
        )
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=6) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        if isinstance(payload, list) and payload and isinstance(payload[0], list):
            cand_tr = "".join(seg[0] for seg in payload[0] if isinstance(seg, list) and seg and seg[0]).strip()
            if _is_valid_translation(cand_tr, direction):
                translation = cand_tr
        if isinstance(payload, list) and len(payload) > 1 and isinstance(payload[1], list):
            for entry in payload[1][:4]:
                if isinstance(entry, list) and len(entry) >= 2 and isinstance(entry[1], list):
                    pos = _normalize_pos_label(str(entry[0] or ""))
                    terms = [str(t).strip() for t in entry[1][:5] if str(t).strip()]
                    if terms:
                        google_dict_entries.append({"pos": pos, "terms": terms})
        # French synonyms (payload[11])
        if sl == "fr" and isinstance(payload, list) and len(payload) > 11 and isinstance(payload[11], list):
            for syn_group in payload[11][:2]:
                if isinstance(syn_group, list) and len(syn_group) >= 2 and isinstance(syn_group[1], list):
                    for bucket in syn_group[1][:4]:
                        if isinstance(bucket, list) and bucket and isinstance(bucket[0], list):
                            for w in bucket[0][:3]:
                                ws = str(w).strip()
                                if ws and ws.lower() != clean.lower() and ws not in synonyms:
                                    synonyms.append(ws)
                                if len(synonyms) >= 6:
                                    break
                        if len(synonyms) >= 6:
                            break
    except Exception:
        translation = ""

    # Tier 2: Google clients5 endpoint (separate quota pool from translate.googleapis.com)
    if not translation:
        try:
            c5_url = (
                "https://clients5.google.com/translate_a/t"
                f"?client=dict-chrome-ex&sl={quote(sl)}&tl={quote(tl)}&q={quote(clean)}"
            )
            req = urllib.request.Request(c5_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=5.5) as resp:
                c5_data = json.loads(resp.read().decode("utf-8"))
            cand_tr = ""
            if isinstance(c5_data, list) and c5_data:
                if isinstance(c5_data[0], str):
                    cand_tr = c5_data[0].strip()
                elif isinstance(c5_data[0], list) and c5_data[0] and isinstance(c5_data[0][0], str):
                    cand_tr = c5_data[0][0].strip()
            if _is_valid_translation(cand_tr, direction):
                translation = cand_tr
        except Exception:
            pass

    # Tier 3: MyMemory fallback (strictly language-validated to reject garbage like "OW" / "Peer 1")
    if not translation:
        try:
            mm_url = f"https://api.mymemory.translated.net/get?q={quote(clean)}&langpair={quote(sl)}|{quote(tl)}"
            req = urllib.request.Request(mm_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=5.5) as resp:
                mm = json.loads(resp.read().decode("utf-8"))
            cand_tr = str((mm.get("responseData") or {}).get("translatedText") or "").strip()
            if _is_valid_translation(cand_tr, direction):
                translation = cand_tr
        except Exception:
            pass

    fr_candidate = clean if sl == "fr" else (translation or clean)
    fr_words = fr_candidate.strip(".,!?;:()[]\"'«» ").split()
    cjk_count = len(re.findall(r"[\u4e00-\u9fff]", clean))
    is_word_like = (1 <= len(fr_words) <= 3) if direction == "fr→zh" else (1 <= cjk_count <= 6)

    ipa = None
    if 1 <= len(fr_words) <= 2 and re.search(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ]", fr_candidate):
        ipa = lookup_full_ipa(" ".join(fr_words))
        if not ipa and len(fr_words) == 1:
            ipa = lookup_full_ipa(fr_words[0])
        if not ipa:
            stripped_fr = _strip_fr_leading_article(" ".join(fr_words))
            if stripped_fr and stripped_fr != " ".join(fr_words):
                ipa = lookup_full_ipa(stripped_fr)

    pos_badge = ""
    textbook_match = None
    tcf_tip = ""
    phrases: list[dict] = []
    examples: list[dict] = []
    lemma = ""
    dict_entries: list[dict] = list(google_dict_entries)

    if is_word_like:
        local_idx = get_local_dict_index()
        fr_lemma = _strip_fr_leading_article(fr_candidate)
        if fr_lemma and fr_lemma.lower() != fr_candidate.strip().lower():
            lemma = fr_lemma
        lookup_keys = []
        for cand in (fr_candidate.strip(), fr_lemma):
            c_low = cand.strip(".,!?;:()[]\"'«» ").lower()
            if c_low and c_low not in lookup_keys:
                lookup_keys.append(c_low)
        # Singular fallback for simple plural -s / -x
        if fr_lemma and len(fr_lemma) >= 4 and fr_lemma.lower()[-1] in ("s", "x"):
            sg = fr_lemma[:-1].lower()
            if sg not in lookup_keys:
                lookup_keys.append(sg)

        # Match local textbook vocab
        for k in lookup_keys:
            if k in local_idx["vocab"]:
                textbook_match = local_idx["vocab"][k]
                break

        # Match local TCF NCLC 5 cards
        tcf_hit = None
        for k in lookup_keys:
            if k in local_idx["tcf"]:
                tcf_hit = local_idx["tcf"][k]
                break
        if tcf_hit:
            if not ipa and tcf_hit.get("ipa"):
                ipa = tcf_hit["ipa"]
            if tcf_hit.get("listening_trap"):
                tcf_tip = tcf_hit["listening_trap"]
            if tcf_hit.get("sentence_fr") and tcf_hit.get("sentence_zh"):
                examples.append({
                    "fr": tcf_hit["sentence_fr"],
                    "zh": tcf_hit["sentence_zh"],
                    "source": "TCF",
                })

        # Match local Organized Notes curated phrases FIRST
        seen_phrase_fr: set[str] = set()
        for k in lookup_keys:
            for ph in local_idx["phrases"].get(k) or []:
                pf = ph["fr"].lower()
                if pf not in seen_phrase_fr:
                    seen_phrase_fr.add(pf)
                    phrases.append(ph)
                if len(phrases) >= 4:
                    break
            if len(phrases) >= 4:
                break

        # Query Youdao modern French-Chinese dictionary
        yd_query = fr_lemma if (direction == "fr→zh" and fr_lemma) else clean
        yd = fetch_youdao_fr_dict(yd_query, direction)
        if direction == "fr→zh" and not yd["dict"] and len(yd_query) >= 4 and yd_query.lower()[-1] in ("s", "x"):
            yd_sg = fetch_youdao_fr_dict(yd_query[:-1], direction)
            if yd_sg["dict"]:
                yd = yd_sg
                lemma = yd_query[:-1]

        if not ipa and yd.get("ipa"):
            ipa = yd["ipa"]

        # Merge dictionary entries: Textbook core meaning -> Google dict -> Youdao fc/cf (never let an obscure Youdao homonym wipe out common meanings!)
        tb_dict_entries: list[dict] = []
        if direction == "fr→zh" and textbook_match and textbook_match.get("zh"):
            tb_zh = _clean_textbook_zh(textbook_match["zh"])
            if tb_zh:
                tb_pos = _normalize_pos_label(str(textbook_match.get("pos") or "")) or "教材"
                tb_terms = [t.strip() for t in re.split(r"[；;]", tb_zh) if t.strip()]
                if tb_terms:
                    tb_dict_entries.append({"pos": tb_pos, "terms": tb_terms[:6]})
        dict_entries = _merge_dict_entries(tb_dict_entries, google_dict_entries, yd["dict"])

        # Tier 4: Offline/local dictionary fallback if all web translation APIs failed or returned invalid script
        if not translation:
            if direction == "fr→zh":
                if tb_dict_entries:
                    translation = tb_dict_entries[0]["terms"][0]
                elif tcf_hit and _is_valid_translation(tcf_hit.get("zh", ""), direction):
                    translation = str(tcf_hit["zh"]).strip()
                elif yd["dict"] and yd["dict"][0].get("terms") and _is_valid_translation(yd["dict"][0]["terms"][0], direction):
                    translation = yd["dict"][0]["terms"][0]
            else:
                if yd.get("cf_terms") and _is_valid_translation(yd["cf_terms"][0], direction):
                    translation = yd["cf_terms"][0]

        # Merge phrases (notes first, then Youdao collocations, up to 6 total)
        for ph in yd["phrases"]:
            pf = ph["fr"].lower()
            if pf not in seen_phrase_fr:
                seen_phrase_fr.add(pf)
                phrases.append(ph)
            if len(phrases) >= 6:
                break

        # Merge examples (TCF first, then Youdao bilingual sentences, up to 3 total)
        seen_ex = {re.sub(r"[^a-zà-öø-ÿ]", "", ex["fr"].lower())[:36] for ex in examples}
        for ex in yd["examples"]:
            sig = re.sub(r"[^a-zà-öø-ÿ]", "", ex["fr"].lower())[:36]
            if sig not in seen_ex:
                seen_ex.add(sig)
                examples.append(ex)
            if len(examples) >= 3:
                break

        # Chinese -> French synonyms from cf_terms
        if direction == "zh→fr" and yd.get("cf_terms"):
            for t in yd["cf_terms"]:
                if t.lower() != translation.lower() and t not in synonyms:
                    synonyms.append(t)
                if len(synonyms) >= 6:
                    break

        # Compute primary POS/gender badge
        if textbook_match and textbook_match.get("pos"):
            pos_badge = _format_pos_badge(textbook_match["pos"])
        elif tcf_hit and (tcf_hit.get("pos") or tcf_hit.get("gender")):
            pos_badge = _format_pos_badge(tcf_hit.get("pos", ""), tcf_hit.get("gender", ""))
        elif dict_entries and dict_entries[0].get("pos"):
            pos_badge = _format_pos_badge(dict_entries[0]["pos"])

    if not translation:
        raise RuntimeError("翻译服务暂时不可用，请稍后重试")

    result = {
        "ok": True,
        "rich_v": 2,
        "source_text": clean,
        "lemma": lemma,
        "translation": translation,
        "sl": sl,
        "tl": tl,
        "direction": direction,
        "ipa": ipa,
        "pos_badge": pos_badge,
        "textbook_match": textbook_match,
        "tcf_tip": tcf_tip,
        "dict": dict_entries,
        "phrases": phrases,
        "examples": examples,
        "synonyms": synonyms,
    }
    if _is_valid_translation(translation, direction):
        with TRANSLATE_LOCK:
            try:
                cache = json.loads(TRANSLATE_CACHE_FILE.read_text(encoding="utf-8"))
            except Exception:
                cache = {}
            cache[cache_key] = result
            TRANSLATE_CACHE_FILE.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
    return {**result, "cached": False}


def extract_pdf_page(pdf_page: int) -> Path:
    """Extract raw embedded JPEG for pdf_page (1..239) into PAGES_CACHE if not cached."""
    out_path = PAGES_CACHE / f"p{pdf_page:03d}.jpg"
    if out_path.exists():
        return out_path
    with PAGE_LOCK:
        if out_path.exists():
            return out_path
        if pymupdf is None or not PDF_PATH.exists():
            raise FileNotFoundError("未检测到原书 PDF，请将教材 PDF 放入项目根目录以启用原书对照。")
        doc = pymupdf.open(str(PDF_PATH))
        try:
            if pdf_page < 1 or pdf_page > len(doc):
                raise ValueError(f"Page out of range: {pdf_page}")
            page = doc[pdf_page - 1]
            images = page.get_images(full=True)
            tmp_path = out_path.with_suffix(".tmp.jpg")
            if images:
                xref = images[0][0]
                base_img = doc.extract_image(xref)
                img_bytes = base_img["image"]
                ext = base_img.get("ext", "jpeg").lower()
                if ext in ("jpg", "jpeg"):
                    tmp_path.write_bytes(img_bytes)
                else:
                    im = Image.open(io.BytesIO(img_bytes)).convert("RGB")
                    im.save(tmp_path, "JPEG", quality=90)
            else:
                pix = page.get_pixmap(dpi=180)
                pix.save(str(tmp_path))
            tmp_path.replace(out_path)
        finally:
            doc.close()
    return out_path


def clean_tts_text(raw: str) -> str:
    s = raw.strip()
    # Strip outer punctuation/dashes while keeping French letters, apostrophes, hyphens
    s = re.sub(r"^[\s\-–—•·«»\"'()\[\].,;:!?]+", "", s)
    s = re.sub(r"[\s\-–—•·«»\"()\[\].,;:!?]+$", "", s)
    return s[:220].strip()


def get_or_create_tts(text: str, voice: str) -> Path:
    if voice not in ALLOWED_VOICES:
        voice = "fr-FR-DeniseNeural"
    cleaned = clean_tts_text(text)
    if not cleaned:
        raise ValueError("Empty text for TTS")
    key = hashlib.sha1(f"{voice}::{cleaned.lower()}".encode("utf-8")).hexdigest()
    out_path = TTS_CACHE / f"{key}.mp3"
    if out_path.exists() and out_path.stat().st_size > 256:
        return out_path
    with TTS_LOCK:
        if out_path.exists() and out_path.stat().st_size > 256:
            return out_path
        tmp_path = out_path.with_suffix(".tmp.mp3")

        async def _synth():
            comm = edge_tts.Communicate(cleaned, voice)
            await comm.save(str(tmp_path))

        asyncio.run(_synth())
        tmp_path.replace(out_path)
    return out_path


def prefetch_tts_batch(texts: list[str], voice: str) -> dict:
    if voice not in ALLOWED_VOICES:
        voice = "fr-FR-DeniseNeural"
    unique_items: list[tuple[str, Path]] = []
    seen_keys: set[str] = set()
    for raw in (texts or [])[:40]:
        cleaned = clean_tts_text(str(raw or ""))
        if not cleaned:
            continue
        key = hashlib.sha1(f"{voice}::{cleaned.lower()}".encode("utf-8")).hexdigest()
        if key in seen_keys:
            continue
        seen_keys.add(key)
        unique_items.append((cleaned, TTS_CACHE / f"{key}.mp3"))

    already_cached = 0
    missing: list[tuple[str, Path]] = []
    for cleaned, out_path in unique_items:
        if out_path.exists() and out_path.stat().st_size > 256:
            already_cached += 1
        else:
            missing.append((cleaned, out_path))

    generated = 0
    failed = 0
    if missing:
        async def _batch_synth():
            nonlocal generated, failed
            sem = asyncio.Semaphore(3)

            async def _one(cleaned_txt: str, out_p: Path):
                nonlocal generated, failed
                async with sem:
                    if out_p.exists() and out_p.stat().st_size > 256:
                        return
                    tmp_p = out_p.with_name(f"{out_p.stem}.{os.getpid()}.{threading.get_ident()}.tmp.mp3")
                    try:
                        comm = edge_tts.Communicate(cleaned_txt, voice)
                        await comm.save(str(tmp_p))
                        with TTS_LOCK:
                            if not (out_p.exists() and out_p.stat().st_size > 256):
                                tmp_p.replace(out_p)
                            elif tmp_p.exists():
                                tmp_p.unlink(missing_ok=True)
                        generated += 1
                    except Exception:
                        failed += 1
                        if tmp_p.exists():
                            try:
                                tmp_p.unlink(missing_ok=True)
                            except Exception:
                                pass

            await asyncio.gather(*[_one(t, p) for t, p in missing])

        asyncio.run(_batch_synth())

    return {
        "ok": True,
        "voice": voice,
        "total": len(unique_items),
        "already_cached": already_cached,
        "generated": generated,
        "failed": failed,
    }


def load_toc() -> dict:
    return json.loads((DATA_DIR / "toc.json").read_text(encoding="utf-8"))


def find_toc_lesson(lesson_id: str) -> tuple[dict | None, dict | None]:
    toc = load_toc()
    for unit in toc.get("units", []):
        for item in unit.get("items", []):
            if item["id"] == lesson_id:
                return unit, item
    return None, None


_TRACK_TRANSCRIPTS_CACHE: dict | None = None


def get_track_transcripts_map() -> dict:
    """Build and cache mapping from numbered audio track filename (e.g. '077.mp3') to its AX2 appendix transcript."""
    global _TRACK_TRANSCRIPTS_CACHE
    if _TRACK_TRANSCRIPTS_CACHE is not None:
        return _TRACK_TRANSCRIPTS_CACHE

    ax2_path = LESSONS_DIR / "AX2.json"
    if not ax2_path.exists():
        _TRACK_TRANSCRIPTS_CACHE = {}
        return _TRACK_TRANSCRIPTS_CACHE

    ax2 = json.loads(ax2_path.read_text(encoding="utf-8"))

    # 1. Collect all lesson blocks with numbered audio tracks (e.g. 077.mp3)
    lesson_tracks = []
    for lf in sorted(LESSONS_DIR.glob("*.json")):
        if lf.name.startswith("AX"):
            continue
        try:
            d = json.loads(lf.read_text(encoding="utf-8"))
        except Exception:
            continue
        lid = d.get("id", lf.stem)
        for pg in d.get("pages", []):
            bp = pg.get("book_page")
            for b in pg.get("blocks", []):
                af = [x for x in (b.get("audio_files") or []) if re.match(r"^\d{3}\.mp3$", str(x))]
                s = json.dumps(b, ensure_ascii=False)
                for m in re.finditer(r"[▶►▷▸]\s*(\d{1,3}(?:\s*[-–—~、,/]\s*\d{1,3})*)", s):
                    spec = m.group(1)
                    if re.search(r"[-–—~]", spec):
                        pts = [int(x.strip()) for x in re.split(r"[-–—~]", spec) if x.strip().isdigit()]
                        if len(pts) == 2 and pts[1] >= pts[0] and pts[1] - pts[0] <= 10:
                            nums = list(range(pts[0], pts[1] + 1))
                        else:
                            nums = pts
                    else:
                        nums = [int(x.strip()) for x in re.split(r"[、,/]", spec) if x.strip().isdigit()]
                    for n in nums:
                        fn = f"{n:03d}.mp3"
                        if fn not in af:
                            af.append(fn)
                if af:
                    lesson_tracks.append({
                        "lid": lid,
                        "page": bp,
                        "badge": str(b.get("badge") or "").upper(),
                        "audio_files": af,
                    })

    # 2. Merge (suite) blocks in AX2
    merged_ax2 = []
    for pg in ax2.get("pages", []):
        ax_bp = pg.get("book_page")
        for b in pg.get("blocks", []):
            t = str(b.get("title_fr") or "")
            if "(suite)" in t.lower() and merged_ax2:
                prev = merged_ax2[-1]
                prev["paragraphs"] = list(prev.get("paragraphs") or []) + list(b.get("paragraphs") or [])
                prev["items"] = list(prev.get("items") or []) + list(b.get("items") or [])
                if ax_bp and ax_bp not in prev["ax2_pages"]:
                    prev["ax2_pages"].append(ax_bp)
            else:
                nb = dict(b)
                nb["paragraphs"] = list(b.get("paragraphs") or [])
                nb["items"] = list(b.get("items") or [])
                nb["ax2_pages"] = [ax_bp] if ax_bp else []
                merged_ax2.append(nb)

    result: dict[str, dict] = {}
    for ax in merged_ax2:
        t = str(ax.get("title_fr") or "").strip()
        badge = str(ax.get("badge") or "").upper()
        pages: set[int] = set()
        m_pp = re.search(r"pp\.\s*(\d+)\s*[-–]\s*(\d+)", t)
        if m_pp:
            for pno in range(int(m_pp.group(1)), int(m_pp.group(2)) + 1):
                pages.add(pno)
        else:
            m_p = re.search(r"p\.\s*(\d+)", t)
            if m_p:
                pages.add(int(m_p.group(1)))

        matches = [lt for lt in lesson_tracks if lt["page"] in pages and lt["badge"] == badge]
        if not matches:
            near_pages: set[int] = set()
            for pno in pages:
                near_pages.update([pno - 1, pno, pno + 1])
            matches = [lt for lt in lesson_tracks if lt["page"] in near_pages and lt["badge"] == badge]

        tracks: list[str] = []
        for m in matches:
            for fn in m["audio_files"]:
                if fn not in tracks:
                    tracks.append(fn)
        if not tracks:
            continue

        # Merge (suite) items inside the block
        merged_items = []
        for it in ax.get("items") or []:
            num = str(it.get("num") or "").strip()
            fr = str(it.get("fr") or "").strip()
            subs = [str(x).strip() for x in (it.get("subitems") or []) if str(x).strip()]
            if "(suite)" in num.lower() and merged_items:
                if fr:
                    merged_items[-1]["subitems"].append(fr)
                merged_items[-1]["subitems"].extend(subs)
            else:
                merged_items.append({"num": num, "fr": fr, "subitems": subs})

        # Build logical groups
        groups = []
        if merged_items:
            for it in merged_items:
                num = it["num"]
                fr = it["fr"]
                subs = it["subitems"]
                if not num and groups and groups[-1]["num"].lower().startswith("objectif"):
                    if fr:
                        groups[-1]["lines"].append({"text": fr, "is_subhead": bool(subs)})
                    for s in subs:
                        groups[-1]["lines"].append({"text": s, "is_subhead": False})
                else:
                    lines = []
                    subtitle = ""
                    if fr and subs:
                        subtitle = fr
                        if num.lower().startswith("objectif"):
                            subtitle = num
                            lines.append({"text": fr, "is_subhead": True})
                    elif fr and not subs:
                        subtitle = num if (num and not num.isdigit()) else ""
                        lines.append({"text": fr, "is_subhead": False})
                    elif num and not num.isdigit():
                        subtitle = num
                    for s in subs:
                        lines.append({"text": s, "is_subhead": False})
                    groups.append({"num": num, "subtitle": subtitle, "lines": lines})
        else:
            paras = [str(p).strip() for p in (ax.get("paragraphs") or []) if str(p).strip()]
            if paras:
                groups.append({"num": "", "subtitle": "", "lines": [{"text": p, "is_subhead": False} for p in paras]})

        # Also include any trailing paragraphs if items existed (e.g. L12/L17 suite paragraphs)
        if merged_items and ax.get("paragraphs") and groups:
            for p in ax.get("paragraphs"):
                ps = str(p).strip()
                if ps:
                    groups[-1]["lines"].append({"text": ps, "is_subhead": False})

        if not groups:
            continue

        if len(groups) == len(tracks):
            for fn, grp in zip(tracks, groups):
                result[fn] = {
                    "file": fn,
                    "track_num": int(fn[:3]),
                    "title": t,
                    "subtitle": grp["subtitle"],
                    "badge": badge,
                    "ax2_pages": ax["ax2_pages"],
                    "lines": grp["lines"],
                }
        else:
            combined_lines = []
            for grp in groups:
                if grp["subtitle"] and len(groups) > 1:
                    combined_lines.append({"text": grp["subtitle"], "is_subhead": True})
                combined_lines.extend(grp["lines"])
            for fn in tracks:
                result[fn] = {
                    "file": fn,
                    "track_num": int(fn[:3]),
                    "title": t,
                    "subtitle": groups[0]["subtitle"] if len(groups) == 1 else "",
                    "badge": badge,
                    "ax2_pages": ax["ax2_pages"],
                    "lines": combined_lines,
                }

    _TRACK_TRANSCRIPTS_CACHE = result
    return _TRACK_TRANSCRIPTS_CACHE


class StudyHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args):
        # Concise server log
        print(f"[{time.strftime('%H:%M:%S')}] {self.command} {self.path} -> {args[1] if len(args) > 1 else ''}", flush=True)

    def send_json(self, payload, status: int = 200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        accept_enc = self.headers.get("Accept-Encoding", "")
        use_gzip = len(body) >= 1024 and "gzip" in accept_enc
        if use_gzip:
            body = gzip.compress(body, compresslevel=5)
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        if use_gzip:
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def send_file_with_range(self, file_path: Path, content_type: str | None = None, cache_header: str = "public, max-age=3600"):
        if not file_path.exists() or not file_path.is_file():
            self.send_json({"error": "Not found"}, status=404)
            return

        st = file_path.stat()
        file_size = st.st_size
        mtime = st.st_mtime
        ctype = content_type or mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
        is_compressible = ctype.startswith("text/") or ctype in (
            "application/javascript",
            "application/json",
            "image/svg+xml",
        )
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
            ctype += "; charset=utf-8"

        range_header = self.headers.get("Range")
        if not range_header:
            etag = f'W/"{int(mtime)}-{file_size}"'
            if self.headers.get("If-None-Match") == etag:
                self.send_response(304)
                self.send_header("ETag", etag)
                self.send_header("Cache-Control", cache_header)
                self.end_headers()
                return
            accept_enc = self.headers.get("Accept-Encoding", "")
            if is_compressible and file_size >= 2048 and "gzip" in accept_enc:
                ckey = (str(file_path), mtime)
                cached = _STATIC_GZIP_CACHE.get(ckey)
                if cached is None:
                    gz_bytes = gzip.compress(file_path.read_bytes(), compresslevel=6)
                    if len(_STATIC_GZIP_CACHE) > 64:
                        _STATIC_GZIP_CACHE.clear()
                    _STATIC_GZIP_CACHE[ckey] = (gz_bytes, etag)
                else:
                    gz_bytes, etag = cached
                self.send_response(200)
                self.send_header("Content-Type", ctype)
                self.send_header("Content-Encoding", "gzip")
                self.send_header("Vary", "Accept-Encoding")
                self.send_header("ETag", etag)
                self.send_header("Content-Length", str(len(gz_bytes)))
                self.send_header("Cache-Control", cache_header)
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(gz_bytes)
                return
        if range_header and range_header.startswith("bytes="):
            m = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
            if m:
                start_s, end_s = m.group(1), m.group(2)
                if start_s == "" and end_s != "":
                    suffix = int(end_s)
                    start = max(0, file_size - suffix)
                    end = file_size - 1
                else:
                    start = int(start_s) if start_s else 0
                    end = int(end_s) if end_s else file_size - 1
                if start >= file_size or start > end:
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{file_size}")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                end = min(end, file_size - 1)
                length = end - start + 1
                self.send_response(206)
                self.send_header("Content-Type", ctype)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
                self.send_header("Content-Length", str(length))
                self.send_header("Cache-Control", cache_header)
                self.end_headers()
                if self.command != "HEAD":
                    with file_path.open("rb") as f:
                        f.seek(start)
                        remaining = length
                        while remaining > 0:
                            chunk = f.read(min(65536, remaining))
                            if not chunk:
                                break
                            self.wfile.write(chunk)
                            remaining -= len(chunk)
                return

        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(file_size))
        self.send_header("Cache-Control", cache_header)
        self.end_headers()
        if self.command != "HEAD":
            with file_path.open("rb") as f:
                while True:
                    chunk = f.read(65536)
                    if not chunk:
                        break
                    self.wfile.write(chunk)

    def read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or "0")
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)

        # 1. API routes
        if path == "/api/toc":
            self.send_json(load_toc())
            return

        if path == "/api/global-word-audio":
            if GLOBAL_WORD_MAP_FILE.exists():
                self.send_json(json.loads(GLOBAL_WORD_MAP_FILE.read_text(encoding="utf-8")))
            else:
                self.send_json({})
            return

        if path == "/api/book-ipa":
            if BOOK_IPA_FILE.exists():
                self.send_file_with_range(BOOK_IPA_FILE, content_type="application/json", cache_header="public, max-age=3600")
            else:
                self.send_json({})
            return

        if path == "/api/transcripts":
            self.send_json({"ok": True, "transcripts": get_track_transcripts_map()})
            return

        if path == "/api/ipa":
            w = ((qs.get("word") or [""])[0]).strip()
            ipa = lookup_full_ipa(w)
            self.send_json({"word": w, "ipa": ipa})
            return

        if path == "/api/translate":
            text = ((qs.get("text") or [""])[0]).strip()
            sl = ((qs.get("sl") or ["auto"])[0]).strip() or "auto"
            tl = ((qs.get("tl") or ["auto"])[0]).strip() or "auto"
            try:
                res = translate_text(text, sl=sl, tl=tl)
                self.send_json(res)
            except ValueError as e:
                self.send_json({"ok": False, "error": str(e)}, status=400)
            except Exception as e:
                self.send_json({"ok": False, "error": str(e)}, status=502)
            return

        if path == "/api/search":
            q = ((qs.get("q") or [""])[0]).strip().lower()
            if len(q) < 2:
                self.send_json([])
                return
            hits = []
            toc = load_toc()
            for u in toc.get("units", []):
                for it in u.get("items", []):
                    lid = it["id"]
                    lf = LESSONS_DIR / f"{lid}.json"
                    if not lf.exists():
                        continue
                    try:
                        d = json.loads(lf.read_text(encoding="utf-8"))
                    except Exception:
                        continue
                    for p_idx, pg in enumerate(d.get("pages", [])):
                        blob = json.dumps(pg.get("blocks", []), ensure_ascii=False)
                        low = blob.lower()
                        pos = low.find(q)
                        if pos != -1:
                            # Extract a clean readable snippet
                            raw_txt = re.sub(r'[{}\[\]"]+', " ", blob[max(0, pos - 40) : pos + 90])
                            raw_txt = re.sub(r"\s+", " ", raw_txt).strip()
                            hits.append({
                                "lesson_id": lid,
                                "code": it["code"],
                                "title_fr": it["title_fr"],
                                "title_zh": it["title_zh"],
                                "book_page": pg.get("book_page"),
                                "page_idx": p_idx,
                                "snippet": raw_txt[:110],
                            })
                            if len(hits) >= 25:
                                self.send_json(hits)
                                return
            self.send_json(hits)
            return

        if path.startswith("/api/lesson/"):
            lesson_id = unquote(path[len("/api/lesson/"):]).strip("/")
            if not re.match(r"^[A-Za-z0-9_-]+$", lesson_id):
                self.send_json({"error": "Invalid lesson id"}, status=400)
                return
            lesson_file = LESSONS_DIR / f"{lesson_id}.json"
            if lesson_file.exists():
                self.send_json(json.loads(lesson_file.read_text(encoding="utf-8")))
                return
            unit, item = find_toc_lesson(lesson_id)
            if not item:
                self.send_json({"error": "Lesson not found"}, status=404)
                return
            fallback = {
                "id": item["id"],
                "reflowed": False,
                "unit_fr": unit["title_fr"],
                "unit_zh": unit["title_zh"],
                "code": item["code"],
                "title_fr": item["title_fr"],
                "title_zh": item["title_zh"],
                "book_pages": item["book_pages"],
                "page_images": [
                    {"book_page": p["book_page"], "pdf_page": p["pdf_page"], "label": f"教材 P.{p['book_page']}"}
                    for p in item["pages"]
                ],
                "audio_tracks": item.get("audio_tracks", []),
            }
            self.send_json(fallback)
            return

        if path.startswith("/api/page-image/"):
            p_str = path[len("/api/page-image/"):].strip("/")
            if not p_str.isdigit():
                self.send_json({"error": "Invalid page number"}, status=400)
                return
            pdf_page = int(p_str)
            try:
                img_path = extract_pdf_page(pdf_page)
            except ValueError as e:
                self.send_json({"error": str(e)}, status=404)
                return
            self.send_file_with_range(img_path, content_type="image/jpeg", cache_header="public, max-age=86400")
            return

        if path.startswith("/audio/"):
            if not AUDIO_DIR.exists():
                self.send_json({"error": "未检测到原版听力音频文件夹，请参考 README 放入音频或使用 Edge 朗读"}, status=404)
                return
            fname = unquote(path[len("/audio/"):])
            target = (AUDIO_DIR / fname).resolve()
            if not target.is_relative_to(AUDIO_DIR.resolve()):
                self.send_json({"error": "Forbidden"}, status=403)
                return
            self.send_file_with_range(target, content_type="audio/mpeg", cache_header="public, max-age=86400")
            return

        if path == "/api/tts":
            text = (qs.get("text") or [""])[0]
            voice = (qs.get("voice") or ["fr-FR-DeniseNeural"])[0]
            try:
                mp3_path = get_or_create_tts(text, voice)
            except Exception as e:
                self.send_json({"error": f"TTS error: {e}"}, status=400)
                return
            self.send_file_with_range(mp3_path, content_type="audio/mpeg", cache_header="public, max-age=86400")
            return

        if path == "/api/vocab-book":
            with DATA_LOCK:
                data = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
            self.send_json(data)
            return

        if path == "/api/vocab-srs/session":
            self.send_json(build_vocab_srs_session_payload())
            return

        if path == "/api/organized-notes":
            with DATA_LOCK:
                if ORGANIZED_NOTES_FILE.exists():
                    org_data = json.loads(ORGANIZED_NOTES_FILE.read_text(encoding="utf-8"))
                else:
                    org_data = {"title": "整理版笔记", "scope": "", "updated_at": "", "sections": []}
            self.send_json(org_data)
            return

        if path == "/api/organized-notes/export-md":
            with DATA_LOCK:
                org_data = (
                    json.loads(ORGANIZED_NOTES_FILE.read_text(encoding="utf-8"))
                    if ORGANIZED_NOTES_FILE.exists()
                    else {"title": "整理版笔记", "scope": "", "updated_at": "", "sections": []}
                )
            md_lines = [f"# {org_data.get('title') or '整理版笔记'}\n"]
            if org_data.get("scope"):
                md_lines.append(f"> 整理范围：{org_data['scope']} · 更新日期：{org_data.get('updated_at', '')}\n")
            for sec in org_data.get("sections") or []:
                lessons_str = " / ".join(sec.get("lessons") or [])
                md_lines.append(f"\n## {sec.get('title', '')}")
                if lessons_str:
                    md_lines.append(f"_来源课次：{lessons_str}_\n")
                md_lines.append(compose_organized_section_md(sec, strip_tags=True) + "\n")
            md_bytes = "\n".join(md_lines).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/markdown; charset=utf-8")
            self.send_header("Content-Disposition", 'attachment; filename="nihao_fayu_organized_notes.md"')
            self.send_header("Content-Length", str(len(md_bytes)))
            self.end_headers()
            self.wfile.write(md_bytes)
            return


        if path.startswith("/note-images/"):
            fname = unquote(path[len("/note-images/"):]).strip("/")
            if not re.match(r"^[A-Za-z0-9._-]+$", fname):
                self.send_json({"error": "Invalid image name"}, status=400)
                return
            self.send_file_with_range(NOTE_IMAGES_DIR / fname, cache_header="public, max-age=31536000, immutable")
            return

        if path.startswith("/api/notes/"):
            lesson_id = unquote(path[len("/api/notes/"):]).strip("/")
            notes = load_notes_cached()
            self.send_json({"lesson_id": lesson_id, "content": notes.get(lesson_id, "")})
            return

        if path.startswith("/api/quiz/"):
            lesson_id = unquote(path[len("/api/quiz/"):]).strip("/")
            if not re.match(r"^[A-Za-z0-9_-]+$", lesson_id):
                self.send_json({"error": "Invalid lesson id"}, status=400)
                return
            qfile = QUIZZES_DIR / f"{lesson_id}.json"
            if qfile.exists():
                payload = json.loads(qfile.read_text(encoding="utf-8"))
                payload["available"] = True
                self.send_json(payload)
            else:
                self.send_json({"available": False, "lesson_id": lesson_id})
            return

        if path == "/api/quiz-results":
            with DATA_LOCK:
                data = json.loads(QUIZ_RESULTS_FILE.read_text(encoding="utf-8"))
            self.send_json(data)
            return

        if path == "/api/drills":
            with DATA_LOCK:
                drill_results = json.loads(DRILL_RESULTS_FILE.read_text(encoding="utf-8"))
            drill_files = sorted(p for p in DRILLS_DIR.glob("*.json") if not p.name.endswith("_draft.json")) if DRILLS_DIR.exists() else []
            dkey = tuple((p.name, _file_mtime(p)) for p in drill_files)
            if _DRILL_PACKS_META_CACHE["key"] == dkey:
                base_packs = _DRILL_PACKS_META_CACHE["packs"]
            else:
                base_packs = []
                for p in drill_files:
                    try:
                        d = json.loads(p.read_text(encoding="utf-8"))
                    except Exception:
                        continue
                    did = d.get("id") or p.stem
                    qs = d.get("questions", [])
                    t_counts: dict[str, int] = {}
                    for q in qs:
                        qt = q.get("type", "choice")
                        t_counts[qt] = t_counts.get(qt, 0) + 1
                    base_packs.append({
                        "id": did,
                        "order": int(d.get("order", 999)),
                        "category": d.get("category", "grammar"),
                        "unit": d.get("unit", "Unité 1"),
                        "title": d.get("title", did),
                        "subtitle": d.get("subtitle", ""),
                        "description": d.get("description", ""),
                        "lesson_ids": d.get("lesson_ids", []),
                        "question_count": len(qs),
                        "type_counts": t_counts,
                        "pass_score": int(d.get("pass_score", 80)),
                    })
                base_packs.sort(key=lambda x: (x["order"], x["id"]))
                _DRILL_PACKS_META_CACHE["key"] = dkey
                _DRILL_PACKS_META_CACHE["packs"] = base_packs
            packs = [{**bp, "result": drill_results.get(bp["id"])} for bp in base_packs]
            self.send_json({"drills": packs})
            return

        if path.startswith("/api/drills/"):
            drill_id = unquote(path[len("/api/drills/"):]).strip("/")
            if not re.match(r"^[A-Za-z0-9_-]+$", drill_id):
                self.send_json({"error": "Invalid drill id"}, status=400)
                return
            dfile = DRILLS_DIR / f"{drill_id}.json"
            if dfile.exists():
                payload = json.loads(dfile.read_text(encoding="utf-8"))
                payload["available"] = True
                self.send_json(payload)
            else:
                self.send_json({"available": False, "id": drill_id}, status=404)
            return

        if path == "/api/drill-results":
            with DATA_LOCK:
                data = json.loads(DRILL_RESULTS_FILE.read_text(encoding="utf-8"))
            self.send_json(data)
            return

        if path.startswith("/api/drill-audio/"):
            fname = unquote(path[len("/api/drill-audio/"):])
            target = (DRILL_AUDIO_DIR / fname).resolve()
            if not target.is_relative_to(DRILL_AUDIO_DIR.resolve()):
                self.send_json({"error": "Forbidden"}, status=403)
                return
            self.send_file_with_range(target, content_type="audio/mpeg", cache_header="public, max-age=86400")
            return

        if path == "/api/tcf/srs-cards":
            source = ((qs.get("source") or ["tcf"])[0]).strip().lower()
            theme_filter = ((qs.get("theme_id") or ["all"])[0]).strip()
            extra_mode = ((qs.get("extra") or ["0"])[0]).strip() == "1"
            now_ts = time.time()
            today_key = time.strftime("%Y-%m-%d")
            srs_state = load_srs_state()
            card_states = srs_state["cards"]
            daily_limit = max(5, min(300, int(srs_state.get("daily_new_limit", 20))))
            today_stat = srs_state["daily_stats"].get(today_key) or {"reviewed": 0, "new_seen": 0}

            def _load_vocab_as_tcf_cards() -> list[dict]:
                with DATA_LOCK:
                    vlist = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
                def _v_sort(pair):
                    idx_in_file, it = pair
                    vid_s = str(it.get("id") or "")
                    m = re.match(r"^vb_(\d+)(?:_(\d+))?$", vid_s)
                    if m:
                        return (int(m.group(1)), int(m.group(2) or 0))
                    return (0, len(vlist) - idx_in_file)
                ordered_v = [it for _, it in sorted(enumerate(vlist), key=_v_sort)]
                out = []
                for v in ordered_v:
                    w = str(v.get("word") or "").strip()
                    if not w:
                        continue
                    sp = str(v.get("speak") or w).strip()
                    parsed_v = parse_vocab_target(v)
                    ex_fr = str(v.get("example_fr") or "").strip()
                    ex_zh = str(v.get("example_zh") or "").strip()
                    if not ex_fr:
                        tb = find_textbook_example(
                            parsed_v["canonical"],
                            parsed_v["accepted_forms"],
                            str(v.get("lesson") or ""),
                            gender=parsed_v["gender"],
                            irregular_plural=parsed_v.get("irregular_plural", ""),
                            pos=str(v.get("pos") or ""),
                        )
                        if tb:
                            ex_fr = tb["example_fr"]
                            ex_zh = tb["example_zh"]
                    gender_str = "m." if parsed_v["gender"] == "m" else ("f." if parsed_v["gender"] == "f" else "—")
                    out.append({
                        "id": f"vb_{v.get('id', hashlib.md5(w.encode('utf-8')).hexdigest()[:8])}",
                        "level": str(v.get("lesson") or "生词本"),
                        "theme_id": "vocab_book",
                        "theme_title": "我的生词本（原词优先）",
                        "word": w,
                        "pos": str(v.get("pos") or ""),
                        "gender": gender_str,
                        "ipa": lookup_full_ipa(parsed_v["canonical"]) or lookup_full_ipa(w) or "",
                        "zh": str(v.get("zh") or "（课内生词）"),
                        "sentence_fr": ex_fr or w,
                        "sentence_zh": ex_zh or str(v.get("zh") or ""),
                        "speak_word": sp,
                        "speak_sentence": ex_fr or sp,
                        "listening_trap": "",
                    })
                return out

            themes = []
            raw_cards = []
            if source == "vocab":
                raw_cards = _load_vocab_as_tcf_cards()
                themes = [{"id": "vocab_book", "title": "我的生词本", "count": len(raw_cards)}]
            elif source == "a1_300":
                a1_file = TCF_DIR / "tcf_a1_foundation_300.json"
                if not a1_file.exists():
                    self.send_json({"ok": False, "error": "A1 300 foundation pack not found"}, status=404)
                    return
                pack = json.loads(a1_file.read_text(encoding="utf-8"))
                themes = pack.get("themes", [])
                raw_cards = pack.get("cards", [])
            elif source == "vocab_a1":
                vocab_cards = _load_vocab_as_tcf_cards()
                a1_file = TCF_DIR / "tcf_a1_foundation_300.json"
                a1_themes = []
                a1_cards = []
                if a1_file.exists():
                    pack = json.loads(a1_file.read_text(encoding="utf-8"))
                    a1_themes = pack.get("themes", [])
                    a1_cards = pack.get("cards", [])
                themes = [{"id": "vocab_book", "title": "我的生词本（原词优先）", "count": len(vocab_cards)}, *a1_themes]
                raw_cards = [*vocab_cards, *a1_cards]
            else:
                tcf_file = TCF_DIR / "tcf_nclc5_srs_cards.json"
                if not tcf_file.exists():
                    self.send_json({"ok": False, "error": "TCF SRS pack not found"}, status=404)
                    return
                pack = json.loads(tcf_file.read_text(encoding="utf-8"))
                themes = pack.get("themes", [])
                raw_cards = pack.get("cards", [])

            if theme_filter and theme_filter != "all":
                filtered_cards = [c for c in raw_cards if c.get("theme_id") == theme_filter]
            else:
                filtered_cards = list(raw_cards)

            due_list = []
            new_list = []
            mastered_count = 0
            for c in filtered_cards:
                cid = c["id"]
                st = card_states.get(cid)
                previews = {
                    str(r): compute_sm2_next(st, r, now_ts)["label"]
                    for r in (1, 2, 3, 4)
                }
                enriched = {
                    **c,
                    "srs": st,
                    "is_new": st is None,
                    "next_intervals": previews,
                }
                if st is None:
                    new_list.append(enriched)
                else:
                    if int(st.get("interval_days", 0)) >= 6:
                        mastered_count += 1
                    if float(st.get("due_at", 0)) <= now_ts:
                        due_list.append(enriched)

            due_list.sort(key=lambda x: float((x.get("srs") or {}).get("due_at", 0)))
            new_seen_today = int(today_stat.get("new_seen", 0))
            remaining_new = max(0, daily_limit - new_seen_today)
            selected_new = new_list if extra_mode else new_list[:remaining_new]
            queue = due_list + selected_new

            self.send_json({
                "ok": True,
                "source": source,
                "themes": themes,
                "today": {
                    "date": today_key,
                    "due_count": len(due_list),
                    "new_available_count": len(new_list),
                    "new_seen_today": new_seen_today,
                    "daily_new_limit": daily_limit,
                    "reviewed_today": int(today_stat.get("reviewed", 0)),
                    "remaining_new": remaining_new,
                    "total_cards": len(filtered_cards),
                    "mastered_count": mastered_count,
                },
                "queue": queue,
            })
            return

        if path == "/api/tcf/speaking-pack":
            sp_file = TCF_DIR / "tcf_eo_speaking_pack.json"
            if not sp_file.exists():
                self.send_json({"ok": False, "error": "TCF speaking pack not found"}, status=404)
                return
            pack = json.loads(sp_file.read_text(encoding="utf-8"))
            self.send_json({"ok": True, **pack})
            return

        if path == "/api/tcf/speech-config":
            cfg = load_speech_config()
            self.send_json({"ok": True, "config": mask_speech_config(cfg)})
            return

        if path == "/api/tcf/progress":
            roadmap = load_roadmap()
            progress = load_study_progress()
            summary = compute_progress_summary(roadmap, progress)
            self.send_json({"ok": True, "roadmap": roadmap, "progress": progress, "summary": summary})
            return

        if path == "/api/tcf/progress/export-md":
            roadmap = load_roadmap()
            progress = load_study_progress()
            summary = compute_progress_summary(roadmap, progress)
            md_bytes = render_progress_markdown(roadmap, progress, summary).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/markdown; charset=utf-8")
            self.send_header("Content-Disposition", 'attachment; filename="tcf_study_progress.md"')
            self.send_header("Content-Length", str(len(md_bytes)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(md_bytes)
            return

        if path == "/api/ai/status":
            cfg = load_ai_config()
            max_lid = ((qs.get("max_lesson_id") or [""])[0]).strip() or None
            profile = build_learner_profile(max_lid)
            cli_status = {
                "agy": bool(find_agy_exe()),
                "claude": bool(shutil.which("claude") or shutil.which("claude.cmd")),
                "ollama": bool(shutil.which("ollama")),
            }
            self.send_json({
                "ok": True,
                "config": mask_ai_config(cfg),
                "profile": profile,
                "cli_status": cli_status,
            })
            return

        if path == "/api/ai/readings":
            with DATA_LOCK:
                readings = json.loads(AI_READINGS_FILE.read_text(encoding="utf-8"))
            self.send_json({"ok": True, "readings": readings})
            return

        if path == "/api/dictation/history":
            with DATA_LOCK:
                try:
                    dh = json.loads(DICTATION_HISTORY_FILE.read_text(encoding="utf-8"))
                except Exception:
                    dh = {"attempts": [], "cell_stats": {}}
                if not isinstance(dh, dict):
                    dh = {"attempts": [], "cell_stats": {}}
                dh.setdefault("attempts", [])
                dh.setdefault("cell_stats", {})
            self.send_json({"ok": True, "attempts": dh["attempts"], "cell_stats": dh["cell_stats"]})
            return

        if path == "/api/dictation/phrases":
            self.send_json(collect_dictation_phrases_by_lesson())
            return

        if path == "/api/phrasebook":
            payload = dict(collect_dictation_phrases_by_lesson())
            with DATA_LOCK:
                try:
                    mastery = json.loads(PHRASE_MASTERY_FILE.read_text(encoding="utf-8")) if PHRASE_MASTERY_FILE.exists() else {}
                except Exception:
                    mastery = {}
                if not isinstance(mastery, dict):
                    mastery = {}
            payload["mastery"] = mastery
            self.send_json(payload)
            return

        if path == "/api/translation/sets":
            with DATA_LOCK:
                sets = json.loads(TRANSLATION_SETS_FILE.read_text(encoding="utf-8"))
            profile = build_learner_profile()
            _, weak_total = collect_weak_vocab_words(limit=5)
            _, phrase_total = collect_note_phrases_pool(category="mixed", max_lesson_id=profile["max_lesson_id"], limit=5)
            cfg = load_ai_config()
            self.send_json({
                "ok": True,
                "sets": sets,
                "profile_summary": {
                    "max_lesson_id": profile["max_lesson_id"],
                    "vocab_count": profile["vocab_book_count"],
                    "weak_count": weak_total,
                    "phrase_count": phrase_total,
                    "pending_mistakes": profile["pending_mistakes_count"],
                    "notes_count": profile["notes_lessons_count"],
                },
                "ai_config": mask_ai_config(cfg),
            })
            return

        if path == "/api/mistakes":
            with DATA_LOCK:
                data = json.loads(MISTAKES_FILE.read_text(encoding="utf-8"))
            for item in data:
                if "streak" not in item:
                    item["streak"] = 3 if item.get("mastered") else 0
                if "source" not in item:
                    item["source"] = "lesson"
            self.send_json(data)
            return

        if path == "/api/export-markdown":
            with DATA_LOCK:
                vocab = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
                notes = json.loads(NOTES_FILE.read_text(encoding="utf-8"))
                mistakes = json.loads(MISTAKES_FILE.read_text(encoding="utf-8"))
            lines = ["# 《你好！法语 1》生词本、错题本与学习笔记\n"]
            lines.append("## 一、生词本\n")
            if vocab:
                lines.append("| 法语 | 词性 | 中文释义 | 来源 |")
                lines.append("| :--- | :--- | :--- | :--- |")
                for v in vocab:
                    lines.append(f"| **{v.get('word', '')}** | {v.get('pos', '')} | {v.get('zh', '')} | {v.get('lesson', '')} |")
            else:
                lines.append("*（暂无生词）*")
            lines.append("\n## 二、课程笔记\n")
            has_note = False
            for lid, content in notes.items():
                if content.strip():
                    has_note = True
                    lines.append(f"### {lid}\n")
                    lines.append(content.strip() + "\n")
            if not has_note:
                lines.append("*（暂无笔记）*")
            lines.append("\n## 三、错题本\n")
            if mistakes:
                for mk in mistakes:
                    st = "[已攻克]" if mk.get("mastered") else f"[待攻克 · 连对 {int(mk.get('streak', 0))}/3]"
                    src_tag = mk.get("drill_title") if mk.get("source") == "drill" else mk.get("lesson_code", mk.get("lesson_id", ""))
                    lines.append(f"- **{st} [{src_tag}] {mk.get('knowledge_point', '')}**：{mk.get('prompt', '')}")
                    lines.append(f"  - 你的答案：`{mk.get('user_answer', '')}` ｜ 正确答案：**{mk.get('correct_answer', '')}**")
                    if mk.get("explanation"):
                        lines.append(f"  - 解析：{mk.get('explanation')}")
            else:
                lines.append("*（暂无错题）*")
            body = "\n".join(lines).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/markdown; charset=utf-8")
            self.send_header("Content-Disposition", 'attachment; filename="nihao_fayu_notes.md"')
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
            return

        # 2. Static files
        rel = "index.html" if path in ("/", "") else unquote(path.lstrip("/"))
        target = (STATIC_DIR / rel).resolve()
        if not target.is_relative_to(STATIC_DIR.resolve()):
            self.send_json({"error": "Forbidden"}, status=403)
            return
        self.send_file_with_range(target, cache_header="no-cache")

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/vocab-book":
            body = self.read_json_body()
            word = (body.get("word") or "").strip()
            if not word:
                self.send_json({"error": "word required"}, status=400)
                return
            in_pos = (body.get("pos") or "").strip()
            in_zh = (body.get("zh") or "").strip()
            filled_pos, filled_zh = auto_fill_vocab_zh_pos(word, in_pos, in_zh)
            with DATA_LOCK:
                items = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
                # Deduplicate by lowercase word
                existing = next((it for it in items if it["word"].lower() == word.lower()), None)
                if existing:
                    if filled_zh and (is_missing_or_ipa_only_zh(existing.get("zh")) or not is_missing_or_ipa_only_zh(in_zh)):
                        existing["zh"] = filled_zh
                    if filled_pos and (not existing.get("pos") or in_pos):
                        existing["pos"] = filled_pos
                    item_out = existing
                else:
                    item_out = {
                        "id": f"vb_{int(time.time() * 1000)}",
                        "word": word,
                        "speak": body.get("speak") or word,
                        "pos": filled_pos,
                        "zh": filled_zh,
                        "lesson": body.get("lesson", "L01"),
                        "audio": body.get("audio"),
                        "created_at": time.strftime("%Y-%m-%d %H:%M"),
                    }
                    if body.get("example_fr"):
                        item_out["example_fr"] = str(body["example_fr"]).strip()
                        item_out["example_zh"] = str(body.get("example_zh") or "").strip()
                        item_out["blank_form"] = str(body.get("blank_form") or "").strip()
                        item_out["example_source"] = "custom"
                    if isinstance(body.get("synonyms"), list) and body["synonyms"]:
                        item_out["synonyms"] = [str(s).strip() for s in body["synonyms"] if str(s).strip()]
                    items.insert(0, item_out)
                VOCAB_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "item": item_out, "items": items})
            return

        if path == "/api/vocab-book/batch":
            body = self.read_json_body()
            incoming = body.get("items")
            if not isinstance(incoming, list):
                self.send_json({"error": "items list required"}, status=400)
                return
            added = 0
            skipped = 0
            now_ms = int(time.time() * 1000)
            now_str = time.strftime("%Y-%m-%d %H:%M")
            with DATA_LOCK:
                items = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
                by_lower = {(it.get("word") or "").strip().lower(): it for it in items if it.get("word")}
                new_entries = []
                for idx, raw in enumerate(incoming):
                    if not isinstance(raw, dict):
                        continue
                    word = (raw.get("word") or "").strip()
                    if not word:
                        continue
                    key = word.lower()
                    existing = by_lower.get(key)
                    if existing:
                        if not existing.get("pos") and raw.get("pos"):
                            existing["pos"] = str(raw.get("pos")).strip()
                        if not existing.get("zh") and raw.get("zh"):
                            existing["zh"] = str(raw.get("zh")).strip()
                        skipped += 1
                        continue
                    entry = {
                        "id": f"vb_{now_ms}_{idx}",
                        "word": word,
                        "speak": (raw.get("speak") or word).strip(),
                        "pos": (raw.get("pos") or "").strip(),
                        "zh": (raw.get("zh") or "").strip(),
                        "lesson": (raw.get("lesson") or "L01").strip(),
                        "audio": raw.get("audio"),
                        "created_at": now_str,
                    }
                    by_lower[key] = entry
                    new_entries.append(entry)
                    added += 1
                if new_entries:
                    items = new_entries + items
                VOCAB_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "added_count": added, "skipped_count": skipped, "items": items})
            return

        if path == "/api/vocab-srs/review":
            body = self.read_json_body()
            vid = (body.get("id") or "").strip()
            outcome = (body.get("outcome") or "").strip()
            if not vid or outcome not in ("perfect", "accent_warn", "gender_wrong", "hint_used", "wrong", "synonym"):
                self.send_json({"error": "Invalid id or outcome"}, status=400)
                return
            res = apply_vocab_srs_review(vid, outcome)
            session_data = build_vocab_srs_session_payload()
            res["summary"] = session_data["summary"]
            self.send_json(res)
            return

        if path == "/api/vocab-srs/settings":
            body = self.read_json_body()
            srs = load_vocab_srs()
            st = srs.setdefault("settings", {})
            if "strict_accents" in body:
                st["strict_accents"] = bool(body["strict_accents"])
            if "auto_play" in body:
                st["auto_play"] = bool(body["auto_play"])
            save_vocab_srs(srs)
            self.send_json({"ok": True, "settings": st})
            return

        if path == "/api/vocab-srs/enrich-ai":
            body = self.read_json_body()
            max_batch = max(1, min(20, int(body.get("max_batch", 15))))
            try:
                res = enrich_vocab_with_ai(max_batch=max_batch)
            except Exception as e:
                self.send_json({"error": f"AI 补全例句失败：{e}"}, status=502)
                return
            self.send_json(res)
            return

        if path == "/api/tts/prefetch":
            body = self.read_json_body()
            texts = body.get("texts") or []
            voice = str(body.get("voice") or "fr-FR-DeniseNeural")
            if not isinstance(texts, list):
                self.send_json({"error": "texts must be a list"}, status=400)
                return
            try:
                res = prefetch_tts_batch(texts, voice)
                self.send_json(res)
            except Exception as e:
                self.send_json({"error": f"Prefetch error: {e}"}, status=500)
            return

        if path == "/api/organized-notes":
            body = self.read_json_body()
            with DATA_LOCK:
                cur = (
                    json.loads(ORGANIZED_NOTES_FILE.read_text(encoding="utf-8"))
                    if ORGANIZED_NOTES_FILE.exists()
                    else {"title": "整理版笔记", "scope": "", "updated_at": "", "sections": []}
                )
                if isinstance(body.get("title"), str):
                    cur["title"] = body["title"]
                if isinstance(body.get("scope"), str):
                    cur["scope"] = body["scope"]
                if isinstance(body.get("scope_short"), str):
                    cur["scope_short"] = body["scope_short"]
                if isinstance(body.get("sections"), list):
                    cur["sections"] = body["sections"]
                cur["updated_at"] = datetime.now().strftime("%Y-%m-%d")
                ORGANIZED_NOTES_FILE.write_text(
                    json.dumps(cur, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
                )
            self.send_json({"ok": True, "data": cur})
            return

        if path.startswith("/api/notes/"):
            lesson_id = unquote(path[len("/api/notes/"):]).strip("/")
            body = self.read_json_body()
            content = body.get("content", "")
            if isinstance(content, str) and "data:image/" in content:
                content, _ = _externalize_base64_images_in_md(content)
            with DATA_LOCK:
                notes = json.loads(NOTES_FILE.read_text(encoding="utf-8"))
                notes[lesson_id] = content
                NOTES_FILE.write_text(json.dumps(notes, ensure_ascii=False, indent=2), encoding="utf-8")
                _NOTES_CACHE["mtime"] = _file_mtime(NOTES_FILE)
                _NOTES_CACHE["data"] = notes
            self.send_json({"ok": True, "lesson_id": lesson_id})
            return

        if path.startswith("/api/quiz-results/"):
            lesson_id = unquote(path[len("/api/quiz-results/"):]).strip("/")
            body = self.read_json_body()
            score = int(body.get("score", 0))
            total = int(body.get("total", 0))
            correct = int(body.get("correct", 0))
            with DATA_LOCK:
                results = json.loads(QUIZ_RESULTS_FILE.read_text(encoding="utf-8"))
                prev = results.get(lesson_id, {})
                best = max(int(prev.get("best_score", 0)), score)
                rec = {
                    "lesson_id": lesson_id,
                    "best_score": best,
                    "last_score": score,
                    "total": total,
                    "correct": correct,
                    "passed": best >= 80,
                    "attempts": int(prev.get("attempts", 0)) + 1,
                    "updated_at": time.strftime("%Y-%m-%d %H:%M"),
                }
                results[lesson_id] = rec
                QUIZ_RESULTS_FILE.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "result": rec, "results": results})
            return

        if path.startswith("/api/drill-results/"):
            drill_id = unquote(path[len("/api/drill-results/"):]).strip("/")
            if not re.match(r"^[A-Za-z0-9_-]+$", drill_id):
                self.send_json({"error": "Invalid drill id"}, status=400)
                return
            body = self.read_json_body()
            score = int(body.get("score", 0))
            total = int(body.get("total", 0))
            correct = int(body.get("correct", 0))
            pass_score = int(body.get("pass_score", 80))
            with DATA_LOCK:
                results = json.loads(DRILL_RESULTS_FILE.read_text(encoding="utf-8"))
                prev = results.get(drill_id, {})
                best = max(int(prev.get("best_score", 0)), score)
                rec = {
                    "drill_id": drill_id,
                    "best_score": best,
                    "last_score": score,
                    "total": total,
                    "correct": correct,
                    "passed": best >= pass_score,
                    "attempts": int(prev.get("attempts", 0)) + 1,
                    "updated_at": time.strftime("%Y-%m-%d %H:%M"),
                }
                results[drill_id] = rec
                DRILL_RESULTS_FILE.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "result": rec, "results": results})
            return

        if path == "/api/tcf/srs-review":
            body = self.read_json_body()
            cid = str(body.get("card_id") or "").strip()
            rating = int(body.get("rating", 3))
            if not cid or rating not in (1, 2, 3, 4):
                self.send_json({"ok": False, "error": "card_id and rating (1-4) required"}, status=400)
                return
            now_ts = time.time()
            today_key = time.strftime("%Y-%m-%d")
            with DATA_LOCK:
                try:
                    srs = json.loads(SRS_STATE_FILE.read_text(encoding="utf-8"))
                except Exception:
                    srs = json.loads(json.dumps(DEFAULT_SRS_STATE))
                cards_map = srs.setdefault("cards", {})
                was_new = cid not in cards_map
                new_st = compute_sm2_next(cards_map.get(cid), rating, now_ts)
                cards_map[cid] = {k: v for k, v in new_st.items() if k != "label"}
                dstats = srs.setdefault("daily_stats", {})
                tstat = dstats.setdefault(today_key, {"reviewed": 0, "new_seen": 0})
                tstat["reviewed"] = int(tstat.get("reviewed", 0)) + 1
                if was_new:
                    tstat["new_seen"] = int(tstat.get("new_seen", 0)) + 1
                SRS_STATE_FILE.write_text(json.dumps(srs, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({
                "ok": True,
                "card_id": cid,
                "card_state": new_st,
                "today": {
                    "date": today_key,
                    "reviewed_today": tstat["reviewed"],
                    "new_seen_today": tstat["new_seen"],
                    "daily_new_limit": int(srs.get("daily_new_limit", 20)),
                },
            })
            return

        if path == "/api/tcf/srs-settings":
            body = self.read_json_body()
            limit = max(5, min(300, int(body.get("daily_new_limit", 20))))
            with DATA_LOCK:
                try:
                    srs = json.loads(SRS_STATE_FILE.read_text(encoding="utf-8"))
                except Exception:
                    srs = json.loads(json.dumps(DEFAULT_SRS_STATE))
                srs["daily_new_limit"] = limit
                SRS_STATE_FILE.write_text(json.dumps(srs, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "daily_new_limit": limit})
            return

        if path == "/api/tcf/speech-config":
            body = self.read_json_body()
            with DATA_LOCK:
                try:
                    cur = json.loads(SPEECH_CONFIG_FILE.read_text(encoding="utf-8"))
                except Exception:
                    cur = dict(DEFAULT_SPEECH_CONFIG)
                merged = {**DEFAULT_SPEECH_CONFIG, **cur}
                if body.get("clear_key"):
                    merged["azure_key"] = ""
                elif "azure_key" in body and body["azure_key"] is not None:
                    nk = str(body["azure_key"]).strip()
                    if nk and "****" not in nk:
                        merged["azure_key"] = nk
                if "azure_region" in body and body["azure_region"] is not None:
                    merged["azure_region"] = str(body["azure_region"]).strip() or "canadacentral"
                if "locale" in body and body["locale"] in ("fr-CA", "fr-FR"):
                    merged["locale"] = body["locale"]
                SPEECH_CONFIG_FILE.write_text(json.dumps(merged, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "config": mask_speech_config(merged)})
            return

        if path == "/api/tcf/progress":
            body = self.read_json_body()
            action = str(body.get("action") or "").strip()
            roadmap = load_roadmap()
            score_table = roadmap.get("nclc_score_table") or {}
            with DATA_LOCK:
                try:
                    raw = json.loads(STUDY_PROGRESS_FILE.read_text(encoding="utf-8"))
                except Exception:
                    raw = {}
                prog = json.loads(json.dumps(DEFAULT_STUDY_PROGRESS))
                if isinstance(raw, dict):
                    for k in prog:
                        if k in raw and raw[k] is not None:
                            prog[k] = raw[k]

                if action == "set_template":
                    tid = str(body.get("template_id") or "").strip()
                    if tid:
                        prog["active_template_id"] = tid
                elif action == "save_daily_log":
                    dkey = str(body.get("date") or time.strftime("%Y-%m-%d")).strip()
                    cur_log = prog["daily_logs"].get(dkey) or {}
                    prog["daily_logs"][dkey] = {
                        "template_id": str(body.get("template_id") or cur_log.get("template_id") or prog["active_template_id"]),
                        "checked_blocks": list(body.get("checked_blocks", cur_log.get("checked_blocks", []))),
                        "hours": max(0.0, min(24.0, round(float(body.get("hours", cur_log.get("hours", 0)) or 0), 2))),
                        "reflection": str(body.get("reflection", cur_log.get("reflection", ""))),
                        "updated_at": time.strftime("%Y-%m-%d %H:%M"),
                    }
                elif action == "save_sprint_day":
                    dkey = str(body.get("date") or "").strip()
                    if dkey:
                        cur_sd = prog["sprint_days"].get(dkey) or {}
                        prog["sprint_days"][dkey] = {
                            "checked_tasks": list(body.get("checked_tasks", cur_sd.get("checked_tasks", []))),
                            "done": bool(body.get("done", cur_sd.get("done", False))),
                            "note": str(body.get("note", cur_sd.get("note", ""))),
                            "updated_at": time.strftime("%Y-%m-%d %H:%M"),
                        }
                elif action == "set_phase_status":
                    pid = str(body.get("phase_id") or "").strip()
                    st = str(body.get("status") or "").strip()
                    if pid and st in ("pending", "in_progress", "done"):
                        prog["phase_statuses"][pid] = st
                elif action == "save_milestone":
                    mid = str(body.get("milestone_id") or "").strip()
                    if mid:
                        cur_ms = prog["milestone_overrides"].get(mid) or {}
                        updated_ms = dict(cur_ms)
                        if "done" in body:
                            updated_ms["done"] = bool(body["done"])
                        if "note" in body:
                            updated_ms["note"] = str(body["note"])
                        if "date" in body:
                            updated_ms["date"] = str(body["date"]).strip()
                        prog["milestone_overrides"][mid] = updated_ms
                elif action == "add_exam_record":
                    def clean_num(v):
                        if v is None or str(v).strip() == "":
                            return None
                        try:
                            f = float(v)
                            return int(f) if f.is_integer() else round(f, 1)
                        except Exception:
                            return None

                    co = clean_num(body.get("co"))
                    eo = clean_num(body.get("eo"))
                    ce = clean_num(body.get("ce"))
                    ee = clean_num(body.get("ee"))
                    nclc = {
                        "CO": calc_nclc_level("CO", co, score_table),
                        "EO": calc_nclc_level("EO", eo, score_table),
                        "CE": calc_nclc_level("CE", ce, score_table),
                        "EE": calc_nclc_level("EE", ee, score_table),
                    }
                    reached_double5 = (nclc["CO"] is not None and nclc["CO"] >= 5) and (nclc["EO"] is not None and nclc["EO"] >= 5)
                    reached_quad7 = all(nclc[k] is not None and nclc[k] >= 7 for k in ("CO", "EO", "CE", "EE"))
                    rec = {
                        "id": f"ex_{int(time.time() * 1000)}",
                        "date": str(body.get("date") or time.strftime("%Y-%m-%d")).strip(),
                        "source": str(body.get("source") or "TCF 模考").strip(),
                        "co": co,
                        "eo": eo,
                        "ce": ce,
                        "ee": ee,
                        "nclc": nclc,
                        "reached_double5": reached_double5,
                        "reached_quad7": reached_quad7,
                        "note": str(body.get("note") or "").strip(),
                        "created_at": time.strftime("%Y-%m-%d %H:%M"),
                    }
                    prog["exam_records"].insert(0, rec)
                    prog["exam_records"].sort(key=lambda x: (x.get("date", ""), x.get("created_at", "")), reverse=True)
                elif action == "delete_exam_record":
                    rid = str(body.get("record_id") or "").strip()
                    prog["exam_records"] = [r for r in prog["exam_records"] if r.get("id") != rid]
                else:
                    self.send_json({"ok": False, "error": f"Unknown action: {action}"}, status=400)
                    return

                STUDY_PROGRESS_FILE.write_text(json.dumps(prog, ensure_ascii=False, indent=2), encoding="utf-8")

            summary = compute_progress_summary(roadmap, prog)
            self.send_json({"ok": True, "progress": prog, "summary": summary})
            return

        if path == "/api/tcf/pronunciation-assess":
            body = self.read_json_body()
            ref_text = str(body.get("reference_text") or "").strip()
            b64_wav = str(body.get("audio_wav_b64") or "").strip()
            locale = body.get("locale")
            cfg = load_speech_config()
            if not str(cfg.get("azure_key") or "").strip():
                self.send_json({
                    "ok": False,
                    "configured": False,
                    "error": "尚未配置 Azure Speech Key，当前使用本地录音对比回放模式。",
                })
                return
            if not ref_text or not b64_wav:
                self.send_json({"ok": False, "configured": True, "error": "缺少参考文本或录音数据"}, status=400)
                return
            try:
                wav_bytes = base64.b64decode(b64_wav)
            except Exception:
                self.send_json({"ok": False, "configured": True, "error": "音频数据解码失败"}, status=400)
                return
            res = call_azure_pronunciation(wav_bytes, ref_text, cfg, locale_override=locale)
            self.send_json(res)
            return

        if path == "/api/ai/config":
            body = self.read_json_body()
            with DATA_LOCK:
                cur = json.loads(AI_CONFIG_FILE.read_text(encoding="utf-8"))
                merged = {**DEFAULT_AI_CONFIG, **cur}
                for k in ("provider", "agy_model", "claude_model", "api_base_url", "api_model", "ollama_url", "ollama_model"):
                    if k in body and body[k] is not None:
                        merged[k] = str(body[k]).strip()
                if "api_key" in body and body["api_key"] is not None:
                    new_key = str(body["api_key"]).strip()
                    if new_key and "****" not in new_key:
                        merged["api_key"] = new_key
                AI_CONFIG_FILE.write_text(json.dumps(merged, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "config": mask_ai_config(merged)})
            return

        if path == "/api/ai/test":
            cfg = load_ai_config()
            try:
                reply = call_ai_provider("Reply with OK only.", cfg, timeout_sec=20)
                self.send_json({"ok": True, "provider": cfg.get("provider"), "message": f"连接成功：{reply[:60]}"})
            except Exception as e:
                self.send_json({"ok": False, "provider": cfg.get("provider"), "error": str(e)}, status=400)
            return

        if path == "/api/ai/chat":
            body = self.read_json_body()
            messages = body.get("messages") or []
            settings = body.get("settings") or {}
            cfg = load_ai_config()
            profile = build_learner_profile(settings.get("max_lesson_id"))
            prompt = build_ai_chat_prompt(messages, settings, profile)
            try:
                reply = call_ai_provider(prompt, cfg, timeout_sec=65)
                self.send_json({"ok": True, "reply": reply, "provider": cfg.get("provider"), "profile": profile})
            except Exception as e:
                self.send_json({"ok": False, "error": str(e), "provider": cfg.get("provider")}, status=502)
            return

        if path == "/api/ai/generate":
            body = self.read_json_body()
            messages = body.get("messages") or []
            custom_request = str(body.get("custom_request") or "")
            settings = body.get("settings") or {}
            cfg = load_ai_config()
            profile = build_learner_profile(settings.get("max_lesson_id"))
            prompt = build_ai_generate_prompt(messages, custom_request, settings, profile)
            try:
                raw = call_ai_provider(prompt, cfg, timeout_sec=120)
                art = extract_json_from_llm(raw)
                if not isinstance(art.get("paragraphs"), list) or not art["paragraphs"]:
                    raise RuntimeError("AI 返回的文章缺少有效段落，请重试。")
                reading = {
                    "id": f"ai_{int(time.time() * 1000)}",
                    "created_at": time.strftime("%Y-%m-%d %H:%M"),
                    "provider": cfg.get("provider"),
                    "settings": {
                        "max_lesson_id": profile["max_lesson_id"],
                        "comprehension_pct": int(settings.get("comprehension_pct", 60)),
                        "length": settings.get("length", "short"),
                    },
                    "title_fr": str(art.get("title_fr") or "Lecture sur mesure"),
                    "title_zh": str(art.get("title_zh") or "AI 定制法语阅读"),
                    "level_note": str(art.get("level_note") or f"基于 L01–{profile['max_lesson_id']}"),
                    "topic_tags": art.get("topic_tags") if isinstance(art.get("topic_tags"), list) else [],
                    "paragraphs": art.get("paragraphs", []),
                    "new_words": art.get("new_words") if isinstance(art.get("new_words"), list) else [],
                    "grammar_highlights": art.get("grammar_highlights") if isinstance(art.get("grammar_highlights"), list) else [],
                    "questions": art.get("questions") if isinstance(art.get("questions"), list) else [],
                }
                with DATA_LOCK:
                    readings = json.loads(AI_READINGS_FILE.read_text(encoding="utf-8"))
                    readings.insert(0, reading)
                    AI_READINGS_FILE.write_text(json.dumps(readings, ensure_ascii=False, indent=2), encoding="utf-8")
                self.send_json({"ok": True, "reading": reading, "readings": readings})
            except Exception as e:
                self.send_json({"ok": False, "error": str(e), "provider": cfg.get("provider")}, status=502)
            return

        if path == "/api/translation/generate":
            body = self.read_json_body()
            cfg = load_ai_config()
            practice_kind = "phrase" if str(body.get("practice_kind") or "").strip() == "phrase" else "sentence"
            legacy_max = (body.get("max_lesson_id") or "").strip() or None
            base_profile = build_learner_profile(None)
            det_num = lesson_num_from_id(base_profile["detected_max_lesson"]) or 1

            g_lo, g_hi, g_min_id, g_max_id, g_range = normalize_lesson_range(
                (body.get("grammar_min") or "").strip() or None,
                (body.get("grammar_max") or "").strip() or legacy_max,
                det_num,
            )
            p_lo, p_hi, p_min_id, p_max_id, p_range = normalize_lesson_range(
                (body.get("phrase_min") or "").strip() or None,
                (body.get("phrase_max") or "").strip() or legacy_max,
                det_num,
            )
            max_cap_lid = f"L{max(g_hi, p_hi):02d}"
            profile = build_learner_profile(max_cap_lid)
            grammar_ctx = collect_grammar_context_in_range(g_lo, g_hi)
            single_phrase = (p_lo == p_hi)
            tb_p = collect_single_lesson_textbook_data(p_lo) if single_phrase else None

            if practice_kind == "phrase":
                recent_zh, avoid_blob = collect_recent_translation_history(max_sets=6, max_items=45, practice_kind="phrase")
                settings = {
                    "level_mode": body.get("level_mode") or "phrase_flex",
                    "focus": body.get("focus") or "mixed",
                    "custom_note": (body.get("custom_note") or "").strip(),
                    "grammar_range": g_range,
                    "phrase_range": p_range,
                    "max_cap_lid": max_cap_lid,
                }
                sampled_phrases, _ = collect_note_phrases_pool(
                    category=settings["focus"],
                    min_lesson_id=p_min_id,
                    max_lesson_id=p_max_id,
                    avoid_blob=avoid_blob,
                    limit=45,
                )
                if tb_p:
                    seen_sp = {str(x).strip().lower() for x in sampled_phrases}
                    for p_item in tb_p.get("phrases") or []:
                        if p_item.strip().lower() not in seen_sp:
                            seen_sp.add(p_item.strip().lower())
                            sampled_phrases.append(p_item)
                    for v_item in tb_p.get("vocab") or []:
                        lbl = f"[{p_min_id} 本课词汇] {v_item}"
                        if lbl.strip().lower() not in seen_sp:
                            seen_sp.add(lbl.strip().lower())
                            sampled_phrases.append(lbl)
                    sampled_phrases = sampled_phrases[:45]
                if len(sampled_phrases) < (6 if single_phrase else 8):
                    fallback_phrases, _ = collect_note_phrases_pool(
                        category=settings["focus"],
                        min_lesson_id="L01",
                        max_lesson_id=p_max_id,
                        avoid_blob=avoid_blob,
                        limit=45,
                    )
                    seen_sp = {str(x).strip().lower() for x in sampled_phrases}
                    for fp in fallback_phrases:
                        if fp.strip().lower() not in seen_sp:
                            seen_sp.add(fp.strip().lower())
                            sampled_phrases.append(fp)
                    sampled_phrases = sampled_phrases[:45]
                prompt = build_phrase_translation_prompt(
                    settings, profile, sampled_phrases, recent_zh=recent_zh, grammar_ctx=grammar_ctx
                )
                default_title = "中译法短语快反实战"
            else:
                recent_zh, avoid_blob = collect_recent_translation_history(max_sets=5, max_items=35, practice_kind="sentence")
                weak_words, _ = collect_weak_vocab_words(
                    limit=24,
                    randomized=True,
                    avoid_blob=avoid_blob,
                    min_lesson_num=p_lo,
                    max_lesson_num=p_hi,
                )
                sampled_phrases, _ = collect_note_phrases_pool(
                    category="mixed",
                    min_lesson_id=p_min_id,
                    max_lesson_id=p_max_id,
                    avoid_blob=avoid_blob,
                    limit=18,
                )
                if tb_p:
                    seen_ww = {str(x).strip().lower() for x in weak_words}
                    for v_item in tb_p.get("vocab") or []:
                        if v_item.strip().lower() not in seen_ww:
                            seen_ww.add(v_item.strip().lower())
                            weak_words.append(v_item)
                    weak_words = weak_words[:28]
                    seen_sp = {str(x).strip().lower() for x in sampled_phrases}
                    for p_item in tb_p.get("phrases") or []:
                        if p_item.strip().lower() not in seen_sp:
                            seen_sp.add(p_item.strip().lower())
                            sampled_phrases.append(p_item)
                    sampled_phrases = sampled_phrases[:20]
                settings = {
                    "level_mode": body.get("level_mode") or "l1_drill",
                    "focus": body.get("focus") or "mixed",
                    "custom_note": (body.get("custom_note") or "").strip(),
                    "grammar_range": g_range,
                    "phrase_range": p_range,
                    "max_cap_lid": max_cap_lid,
                }
                prompt = build_translation_generate_prompt(
                    settings,
                    profile,
                    weak_words,
                    recent_zh=recent_zh,
                    grammar_ctx=grammar_ctx,
                    sampled_phrases=sampled_phrases,
                )
                default_title = "中译法原创实战"
            try:
                raw = call_ai_provider(prompt, cfg, timeout_sec=120)
                parsed = extract_json_from_llm(raw)
                raw_items = parsed.get("items") if isinstance(parsed.get("items"), list) else []
                if not raw_items:
                    raise RuntimeError("AI 未返回有效题目列表，请重试。")
                now_str = time.strftime("%Y-%m-%d %H:%M")
                tset = {
                    "id": f"tr_{int(time.time() * 1000)}",
                    "practice_kind": practice_kind,
                    "created_at": now_str,
                    "updated_at": now_str,
                    "title": str(parsed.get("title") or default_title).strip(),
                    "focus_summary": str(parsed.get("focus_summary") or "").strip(),
                    "level_mode": settings["level_mode"],
                    "focus": settings["focus"],
                    "max_lesson_id": max_cap_lid,
                    "grammar_range": g_range,
                    "phrase_range": p_range,
                    "custom_note": settings["custom_note"],
                    "provider": cfg.get("provider", "agy_cli"),
                    "items": raw_items,
                }
                tset["workspace_md"] = build_translation_workspace_md(tset)
                with DATA_LOCK:
                    sets = json.loads(TRANSLATION_SETS_FILE.read_text(encoding="utf-8"))
                    sets.insert(0, tset)
                    TRANSLATION_SETS_FILE.write_text(json.dumps(sets, ensure_ascii=False, indent=2), encoding="utf-8")
                self.send_json({"ok": True, "set": tset, "sets": sets})
            except Exception as e:
                self.send_json({"ok": False, "error": str(e), "provider": cfg.get("provider")}, status=502)
            return

        if path == "/api/translation/create-blank":
            body = self.read_json_body()
            profile = build_learner_profile()
            now_str = time.strftime("%Y-%m-%d %H:%M")
            practice_kind = "phrase" if str(body.get("practice_kind") or "").strip() == "phrase" else "sentence"
            default_title = "自由短语练习本" if practice_kind == "phrase" else "自由造句与批改"
            title = str(body.get("title") or default_title).strip()
            tset = {
                "id": f"tr_{int(time.time() * 1000)}",
                "practice_kind": practice_kind,
                "created_at": now_str,
                "updated_at": now_str,
                "title": title,
                "focus_summary": "自由短语 / 粘贴 Gemini 逐条批改" if practice_kind == "phrase" else "自由造句 / 粘贴 Gemini 逐句批改",
                "level_mode": "custom",
                "focus": "mixed",
                "max_lesson_id": profile["max_lesson_id"],
                "custom_note": "",
                "provider": "manual",
                "items": [],
                "workspace_md": f"# {title}\n\n**我的译文：**\n\n\n\n---\n\n## 📝 Gemini 批改与复盘区\n\n",
            }
            with DATA_LOCK:
                sets = json.loads(TRANSLATION_SETS_FILE.read_text(encoding="utf-8"))
                sets.insert(0, tset)
                TRANSLATION_SETS_FILE.write_text(json.dumps(sets, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "set": tset, "sets": sets})
            return

        if path == "/api/translation/save":
            body = self.read_json_body()
            tid = str(body.get("id") or "").strip()
            md = body.get("workspace_md")
            if not tid or md is None:
                self.send_json({"ok": False, "error": "id and workspace_md required"}, status=400)
                return
            now_str = time.strftime("%Y-%m-%d %H:%M")
            with DATA_LOCK:
                sets = json.loads(TRANSLATION_SETS_FILE.read_text(encoding="utf-8"))
                target = next((x for x in sets if x.get("id") == tid), None)
                upserted = False
                if not target:
                    snap = body.get("set_snapshot") if isinstance(body.get("set_snapshot"), dict) else {}
                    target = {
                        "id": tid,
                        "practice_kind": "phrase" if str(snap.get("practice_kind") or "") == "phrase" else "sentence",
                        "created_at": str(snap.get("created_at") or now_str),
                        "updated_at": now_str,
                        "title": str(body.get("title") or snap.get("title") or "中译法实战练习").strip(),
                        "focus_summary": str(snap.get("focus_summary") or "").strip(),
                        "level_mode": str(snap.get("level_mode") or "custom"),
                        "focus": str(snap.get("focus") or "mixed"),
                        "max_lesson_id": str(snap.get("max_lesson_id") or "L16"),
                        "custom_note": str(snap.get("custom_note") or ""),
                        "provider": str(snap.get("provider") or "agy_cli"),
                        "items": snap.get("items") if isinstance(snap.get("items"), list) else [],
                        "workspace_md": str(md),
                    }
                    sets.insert(0, target)
                    upserted = True
                else:
                    target["workspace_md"] = str(md)
                    if body.get("title"):
                        target["title"] = str(body["title"]).strip()
                    target["updated_at"] = now_str
                TRANSLATION_SETS_FILE.write_text(json.dumps(sets, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "updated_at": now_str, "upserted": upserted})
            return

        if path == "/api/phrasebook/mastery":
            body = self.read_json_body()
            pid = str(body.get("id") or "").strip()
            status = str(body.get("status") or "new").strip()
            if not pid or status not in ("new", "fuzzy", "known"):
                self.send_json({"ok": False, "error": "Invalid id or status"}, status=400)
                return
            with DATA_LOCK:
                try:
                    mastery = json.loads(PHRASE_MASTERY_FILE.read_text(encoding="utf-8")) if PHRASE_MASTERY_FILE.exists() else {}
                except Exception:
                    mastery = {}
                if not isinstance(mastery, dict):
                    mastery = {}
                if status == "new":
                    mastery.pop(pid, None)
                else:
                    mastery[pid] = status
                PHRASE_MASTERY_FILE.write_text(json.dumps(mastery, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "mastery": mastery})
            return

        if path == "/api/phrasebook/custom":
            body = self.read_json_body()
            fr = re.sub(r"\s+", " ", str(body.get("fr") or "").strip())
            zh = re.sub(r"\s+", " ", str(body.get("zh") or "").strip())
            lesson = str(body.get("lesson") or "L01").strip()
            lnum = lesson_num_from_id(lesson)
            lesson = f"L{lnum:02d}" if 1 <= lnum <= 36 else "L01"
            if not fr or not zh:
                self.send_json({"ok": False, "error": "请填写法语短语与中文释义"}, status=400)
                return
            item = {
                "id": f"cp_{int(time.time() * 1000)}_{random.randint(100, 999)}",
                "lesson": lesson,
                "fr": fr,
                "zh": zh,
                "created_at": time.strftime("%Y-%m-%d %H:%M"),
            }
            with DATA_LOCK:
                try:
                    items = json.loads(CUSTOM_PHRASES_FILE.read_text(encoding="utf-8")) if CUSTOM_PHRASES_FILE.exists() else []
                except Exception:
                    items = []
                if not isinstance(items, list):
                    items = []
                items.insert(0, item)
                CUSTOM_PHRASES_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
            _DICTATION_PHRASES_CACHE["key"] = None
            data = dict(collect_dictation_phrases_by_lesson())
            data["item"] = item
            self.send_json(data)
            return

        if path == "/api/dictation/submit":
            body = self.read_json_body()
            module = str(body.get("module") or "verbs").strip()
            if module not in ("verbs", "pronouns", "phrases"):
                self.send_json({"ok": False, "error": "Invalid module"}, status=400)
                return
            lesson_id = str(body.get("lesson_id") or "").strip()
            score = max(0, int(body.get("score") or 0))
            total = max(1, int(body.get("total") or 1))
            mistakes_raw = body.get("mistakes") if isinstance(body.get("mistakes"), list) else []
            now_str = time.strftime("%Y-%m-%d %H:%M")
            with DATA_LOCK:
                try:
                    dh = json.loads(DICTATION_HISTORY_FILE.read_text(encoding="utf-8"))
                except Exception:
                    dh = {"attempts": [], "cell_stats": {}}
                if not isinstance(dh, dict):
                    dh = {"attempts": [], "cell_stats": {}}
                attempts = dh.get("attempts") if isinstance(dh.get("attempts"), list) else []
                cell_stats = dh.get("cell_stats") if isinstance(dh.get("cell_stats"), dict) else {}

                prev_mod_rounds = [int(a.get("round_no") or 0) for a in attempts if a.get("module") == module]
                round_no = (max(prev_mod_rounds) if prev_mod_rounds else 0) + 1
                clean_mistakes = []
                for m in mistakes_raw[:80]:
                    if not isinstance(m, dict):
                        continue
                    ck = str(m.get("cell_key") or "").strip()
                    if not ck:
                        continue
                    item = {
                        "cell_key": ck,
                        "card_id": str(m.get("card_id") or "").strip(),
                        "card_label": str(m.get("card_label") or "").strip(),
                        "person_label": str(m.get("person_label") or "").strip(),
                        "typed": str(m.get("typed") or "").strip(),
                        "expected": str(m.get("expected") or "").strip(),
                        "reason": str(m.get("reason") or "").strip(),
                    }
                    clean_mistakes.append(item)
                    cs = cell_stats.get(ck) if isinstance(cell_stats.get(ck), dict) else {
                        "cell_key": ck,
                        "module": module,
                        "card_id": item["card_id"],
                        "card_label": item["card_label"],
                        "person_label": item["person_label"],
                        "expected": item["expected"],
                        "wrong_count": 0,
                        "wrong_rounds": [],
                    }
                    cs["module"] = module
                    cs["card_id"] = item["card_id"]
                    cs["card_label"] = item["card_label"]
                    cs["person_label"] = item["person_label"]
                    cs["expected"] = item["expected"]
                    cs["wrong_count"] = int(cs.get("wrong_count") or 0) + 1
                    cs["last_typed"] = item["typed"]
                    cs["last_wrong_round"] = round_no
                    cs["last_wrong_at"] = now_str
                    wr = cs.get("wrong_rounds") if isinstance(cs.get("wrong_rounds"), list) else []
                    wr.insert(0, {
                        "round_no": round_no,
                        "timestamp": now_str,
                        "typed": item["typed"],
                        "reason": item["reason"],
                    })
                    cs["wrong_rounds"] = wr[:15]
                    cell_stats[ck] = cs

                attempt = {
                    "id": f"dt_{int(time.time() * 1000)}_{random.randint(100, 999)}",
                    "module": module,
                    "lesson_id": lesson_id,
                    "round_no": round_no,
                    "timestamp": now_str,
                    "score": score,
                    "total": total,
                    "accuracy": round(score * 100 / total),
                    "mistakes": clean_mistakes,
                }
                attempts.insert(0, attempt)
                dh = {"attempts": attempts[:120], "cell_stats": cell_stats}
                DICTATION_HISTORY_FILE.write_text(json.dumps(dh, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "attempt": attempt, "attempts": dh["attempts"], "cell_stats": dh["cell_stats"]})
            return

        if path == "/api/mistakes":
            body = self.read_json_body()
            source = (body.get("source") or "lesson").strip()
            drill_id = (body.get("drill_id") or "").strip()
            lesson_id = (body.get("lesson_id") or "").strip()
            qid = (body.get("question_id") or "").strip()
            scope_key = drill_id if source == "drill" and drill_id else lesson_id
            if not scope_key or not qid:
                self.send_json({"error": "lesson_id/drill_id and question_id required"}, status=400)
                return
            with DATA_LOCK:
                items = json.loads(MISTAKES_FILE.read_text(encoding="utf-8"))
                existing = next(
                    (
                        x for x in items
                        if x.get("question_id") == qid
                        and (x.get("source", "lesson") == source)
                        and ((x.get("drill_id") if source == "drill" else x.get("lesson_id")) == scope_key)
                    ),
                    None,
                )
                if existing:
                    existing["user_answer"] = body.get("user_answer", existing.get("user_answer", ""))
                    existing["correct_answer"] = body.get("correct_answer", existing.get("correct_answer", ""))
                    existing["explanation"] = body.get("explanation", existing.get("explanation", ""))
                    for opt_k in ("answer", "acceptable_answers", "transcript", "placeholder", "speak_text", "audio", "options", "drill_title", "lesson_id", "lesson_code"):
                        if body.get(opt_k) is not None:
                            existing[opt_k] = body.get(opt_k)
                    existing["mastered"] = False
                    existing["streak"] = 0
                    existing["wrong_count"] = int(existing.get("wrong_count", 1)) + 1
                    existing["updated_at"] = time.strftime("%Y-%m-%d %H:%M")
                    out_item = existing
                else:
                    out_item = {
                        "id": f"mk_{scope_key}_{qid}_{int(time.time() * 1000)}",
                        "source": source,
                        "drill_id": drill_id,
                        "drill_title": body.get("drill_title", ""),
                        "lesson_id": lesson_id,
                        "lesson_code": body.get("lesson_code", lesson_id),
                        "question_id": qid,
                        "type": body.get("type", "choice"),
                        "knowledge_point": body.get("knowledge_point", ""),
                        "prompt": body.get("prompt", ""),
                        "prompt_zh": body.get("prompt_zh", ""),
                        "placeholder": body.get("placeholder", ""),
                        "audio": body.get("audio"),
                        "transcript": body.get("transcript", ""),
                        "speak_text": body.get("speak_text", ""),
                        "options": body.get("options"),
                        "answer": body.get("answer"),
                        "acceptable_answers": body.get("acceptable_answers"),
                        "user_answer": body.get("user_answer", ""),
                        "correct_answer": body.get("correct_answer", ""),
                        "explanation": body.get("explanation", ""),
                        "mastered": False,
                        "streak": 0,
                        "wrong_count": 1,
                        "created_at": time.strftime("%Y-%m-%d %H:%M"),
                        "updated_at": time.strftime("%Y-%m-%d %H:%M"),
                    }
                    items.insert(0, out_item)
                MISTAKES_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "item": out_item, "items": items})
            return

        self.send_json({"error": "Not found"}, status=404)

    def do_PATCH(self):
        parsed = urlparse(self.path)
        path = parsed.path
        if path.startswith("/api/phrasebook/custom/"):
            cid = unquote(path[len("/api/phrasebook/custom/"):]).strip("/")
            with DATA_LOCK:
                try:
                    items = json.loads(CUSTOM_PHRASES_FILE.read_text(encoding="utf-8")) if CUSTOM_PHRASES_FILE.exists() else []
                except Exception:
                    items = []
                new_items = [it for it in items if isinstance(it, dict) and it.get("id") != cid]
                CUSTOM_PHRASES_FILE.write_text(json.dumps(new_items, ensure_ascii=False, indent=2), encoding="utf-8")
            _DICTATION_PHRASES_CACHE["key"] = None
            self.send_json(collect_dictation_phrases_by_lesson())
            return
        if path.startswith("/api/vocab-book/"):
            vid = unquote(path[len("/api/vocab-book/"):]).strip("/")
            body = self.read_json_body()
            with DATA_LOCK:
                items = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
                found = next((x for x in items if x.get("id") == vid), None)
                if not found:
                    self.send_json({"error": "Vocab item not found"}, status=404)
                    return
                for fld in ("word", "speak", "pos", "zh", "lesson", "example_fr", "example_zh", "blank_form"):
                    if fld in body:
                        found[fld] = str(body[fld] or "").strip()
                if "example_fr" in body:
                    found["example_source"] = "custom" if found.get("example_fr") else ""
                if "synonyms" in body:
                    syns_val = body["synonyms"]
                    if isinstance(syns_val, str):
                        found["synonyms"] = [s.strip() for s in re.split(r"[,，;；/]+", syns_val) if s.strip()]
                    elif isinstance(syns_val, list):
                        found["synonyms"] = [str(s).strip() for s in syns_val if str(s).strip()]
                VOCAB_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "item": found})
            return

        if path.startswith("/api/mistakes/"):
            mid = unquote(path[len("/api/mistakes/"):]).strip("/")
            body = self.read_json_body()
            graduated = False
            with DATA_LOCK:
                items = json.loads(MISTAKES_FILE.read_text(encoding="utf-8"))
                found = next((x for x in items if x.get("id") == mid), None)
                if not found:
                    self.send_json({"error": "Mistake not found"}, status=404)
                    return
                if "review_correct" in body:
                    if bool(body["review_correct"]):
                        new_streak = int(found.get("streak", 0)) + 1
                        found["streak"] = new_streak
                        if new_streak >= 3:
                            found["mastered"] = True
                            found["mastered_at"] = time.strftime("%Y-%m-%d %H:%M")
                            graduated = True
                    else:
                        found["streak"] = 0
                        found["mastered"] = False
                        found["wrong_count"] = int(found.get("wrong_count", 1)) + 1
                        if "user_answer" in body:
                            found["user_answer"] = str(body["user_answer"])
                if "mastered" in body:
                    is_m = bool(body["mastered"])
                    found["mastered"] = is_m
                    if not is_m:
                        found["streak"] = 0
                    else:
                        found["streak"] = max(3, int(found.get("streak", 0)))
                if "note" in body:
                    found["note"] = str(body["note"])
                found["updated_at"] = time.strftime("%Y-%m-%d %H:%M")
                MISTAKES_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "item": found, "graduated": graduated, "items": items})
            return
        self.send_json({"error": "Not found"}, status=404)

    def do_DELETE(self):
        parsed = urlparse(self.path)
        path = parsed.path
        if path.startswith("/api/phrasebook/custom/"):
            cid = unquote(path[len("/api/phrasebook/custom/"):]).strip("/")
            with DATA_LOCK:
                try:
                    items = json.loads(CUSTOM_PHRASES_FILE.read_text(encoding="utf-8")) if CUSTOM_PHRASES_FILE.exists() else []
                except Exception:
                    items = []
                new_items = [it for it in items if isinstance(it, dict) and it.get("id") != cid]
                CUSTOM_PHRASES_FILE.write_text(json.dumps(new_items, ensure_ascii=False, indent=2), encoding="utf-8")
            _DICTATION_PHRASES_CACHE["key"] = None
            self.send_json(collect_dictation_phrases_by_lesson())
            return
        if path.startswith("/api/vocab-book/"):
            vid = unquote(path[len("/api/vocab-book/"):]).strip("/")
            with DATA_LOCK:
                items = json.loads(VOCAB_FILE.read_text(encoding="utf-8"))
                new_items = [it for it in items if it.get("id") != vid]
                VOCAB_FILE.write_text(json.dumps(new_items, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "items": new_items})
            return
        if path.startswith("/api/mistakes/"):
            mid = unquote(path[len("/api/mistakes/"):]).strip("/")
            with DATA_LOCK:
                items = json.loads(MISTAKES_FILE.read_text(encoding="utf-8"))
                new_items = [it for it in items if it.get("id") != mid]
                MISTAKES_FILE.write_text(json.dumps(new_items, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "items": new_items})
            return
        if path.startswith("/api/quiz-results/"):
            lesson_id = unquote(path[len("/api/quiz-results/"):]).strip("/")
            with DATA_LOCK:
                results = json.loads(QUIZ_RESULTS_FILE.read_text(encoding="utf-8"))
                results.pop(lesson_id, None)
                QUIZ_RESULTS_FILE.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "results": results})
            return
        if path.startswith("/api/drill-results/"):
            drill_id = unquote(path[len("/api/drill-results/"):]).strip("/")
            with DATA_LOCK:
                results = json.loads(DRILL_RESULTS_FILE.read_text(encoding="utf-8"))
                results.pop(drill_id, None)
                DRILL_RESULTS_FILE.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "results": results})
            return
        if path.startswith("/api/ai/readings/"):
            rid = unquote(path[len("/api/ai/readings/"):]).strip("/")
            with DATA_LOCK:
                readings = json.loads(AI_READINGS_FILE.read_text(encoding="utf-8"))
                new_readings = [r for r in readings if r.get("id") != rid]
                AI_READINGS_FILE.write_text(json.dumps(new_readings, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "readings": new_readings})
            return
        if path.startswith("/api/dictation/history/"):
            aid = unquote(path[len("/api/dictation/history/"):]).strip("/")
            with DATA_LOCK:
                try:
                    dh = json.loads(DICTATION_HISTORY_FILE.read_text(encoding="utf-8"))
                except Exception:
                    dh = {"attempts": [], "cell_stats": {}}
                attempts = [a for a in (dh.get("attempts") or []) if a.get("id") != aid]
                # Recompute cell_stats from remaining attempts so deletions stay 100% consistent
                rebuilt_stats: dict[str, dict] = {}
                for a in reversed(attempts):
                    mod = a.get("module") or "verbs"
                    rno = int(a.get("round_no") or 0)
                    ts = str(a.get("timestamp") or "")
                    for m in a.get("mistakes") or []:
                        ck = m.get("cell_key")
                        if not ck:
                            continue
                        cs = rebuilt_stats.get(ck) or {
                            "cell_key": ck,
                            "module": mod,
                            "card_id": m.get("card_id", ""),
                            "card_label": m.get("card_label", ""),
                            "person_label": m.get("person_label", ""),
                            "expected": m.get("expected", ""),
                            "wrong_count": 0,
                            "wrong_rounds": [],
                        }
                        cs["wrong_count"] += 1
                        cs["last_typed"] = m.get("typed", "")
                        cs["last_wrong_round"] = rno
                        cs["last_wrong_at"] = ts
                        cs["wrong_rounds"].insert(0, {
                            "round_no": rno,
                            "timestamp": ts,
                            "typed": m.get("typed", ""),
                            "reason": m.get("reason", ""),
                        })
                        cs["wrong_rounds"] = cs["wrong_rounds"][:15]
                        rebuilt_stats[ck] = cs
                dh = {"attempts": attempts, "cell_stats": rebuilt_stats}
                DICTATION_HISTORY_FILE.write_text(json.dumps(dh, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "attempts": dh["attempts"], "cell_stats": dh["cell_stats"]})
            return
        if path.startswith("/api/translation/sets/"):
            tid = unquote(path[len("/api/translation/sets/"):]).strip("/")
            with DATA_LOCK:
                sets = json.loads(TRANSLATION_SETS_FILE.read_text(encoding="utf-8"))
                new_sets = [s for s in sets if s.get("id") != tid]
                TRANSLATION_SETS_FILE.write_text(json.dumps(new_sets, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "sets": new_sets})
            return
        self.send_json({"error": "Not found"}, status=404)


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True


def main():
    ensure_dirs()
    if PDF_PATH.exists():
        print(f"  [OK] 原书对照 PDF: {PDF_PATH.name}")
    else:
        print("  [--] 原书对照 PDF: 未检测到（可选，将教材 PDF 放入项目根目录或设置 NIHAO_PDF_PATH 即可开启）")
    if AUDIO_DIR.exists():
        print(f"  [OK] 原版听力音频: {AUDIO_DIR.name}/")
    else:
        print("  [--] 原版听力音频: 未检测到（可选，将 MP3 放入 你好法语_A1听力/ 或 audio/，未提供时默认使用 Edge 法语朗读）")
    server = ReusableThreadingHTTPServer(("127.0.0.1", PORT), StudyHandler)
    print(f"《你好！法语 1》本地学习服务已启动: http://127.0.0.1:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
