"""Unified French textbook vocabulary notation normalizer & CLI audit tool.

Handles all parenthetical, bracketed, slash, comma, and ellipsis notations found
across 《你好！法语 1》 (all 40 lessons / 303+ special entries):
  1. Inline IPA brackets:          fils [fis], œil [œj] (pl. yeux [jø]), août [u(t)]
  2. Optional hyphen:              petit(-)déjeuner
  3. Abbreviation alias:           quelque chose (=qch.)
  4. Plural notes:                 cadeau (pl. cadeaux), cheval (pl.chevaux), général(e), pl.m. généraux
  5. Multi-form grammar tables:    beau (m.sing. bel, f.sing. belle, m.pl. beaux, f.pl. belles)
  6. Post-posed articles:          Corse (la), Saint-Valentin(la), Rochelle (La)
  7. Reflexive verbs:              appeler(s'), baigner(se), endormir(s’)
  8. Optional prepositions/words:  à côté (de), à droite (de), répondre(à)
  9. Feminine/alternate parens:    acteur(trice), directeur (trice), blanc(che), complet(ète),
                                   sportif(ive), sportif(tive), copain(copine), vieux (vieille),
                                   nouveau(nouvel, nouvelle), informaticien(ienne), méditerranéen(enne)
 10. Comma-suffix / slash alts:    serveur,se, leur, leurs, faire des / les courses
 11. Ellipsis & qn/qch frames:     ne... pas, faire attention à..., parler de ... à qn

Usage:
  python vocab_normalizer.py --audit
  python vocab_normalizer.py "acteur(trice)" "à côté (de)" "œil [œj] (pl. yeux [jø])"
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path

OPTIONAL_PREP_TOKENS = {
    "de", "d'", "du", "des", "à", "au", "aux", "en", "sur", "pour", "par", "avec", "dans",
}


def strip_accents(text: str) -> str:
    if not text:
        return ""
    decomposed = unicodedata.normalize("NFD", text)
    return "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")


def norm_fr_answer(text: str) -> str:
    if not text:
        return ""
    s = text.replace("’", "'").replace("‘", "'").replace("…", "...").replace("œ", "oe").replace("Œ", "oe")
    s = re.sub(r"\s+", " ", s.strip().lower())
    return s


def _apply_french_suffix(stem: str, opt: str) -> str:
    """Combine French masculine stem with textbook parenthetical feminine suffix."""
    s_low = stem.lower()
    o_low = opt.lower()

    # Full alternate word inside parens (shares >=2 leading accent-stripped chars with stem)
    # e.g. copain(copine), nouveau(nouvelle), vieux(vieille)
    if len(opt) >= 4 and len(stem) >= 3:
        s_plain = strip_accents(s_low)
        o_plain = strip_accents(o_low)
        if s_plain[:2] == o_plain[:2]:
            return opt

    # Exact French overlapping suffix replacement rules (ordered longest -> shortest)
    overlap_rules = [
        ("teur", "trice"),   # acteur(trice) -> actrice, directeur (trice) -> directrice
        ("ien", "ienne"),    # informaticien(ienne) -> informaticienne
        ("en", "enne"),      # méditerranéen(enne) -> méditerranéenne
        ("eux", "euse"),     # amoureux(euse) -> amoureuse, heureux(euse) -> heureuse
        ("eur", "euse"),     # chanteur(euse) -> chanteuse
        ("tif", "tive"),     # sportif(tive) -> sportive
        ("if", "ive"),       # sportif(ive) -> sportive
        ("er", "ère"),       # boulanger(ère) -> boulangère, dernier(ère) -> dernière
        ("et", "ète"),       # complet(ète) -> complète
        ("c", "che"),        # blanc(che) -> blanche
        ("f", "ve"),         # neuf(ve) -> neuve
        ("x", "se"),         # jaloux(se) -> jalouse
    ]
    for end_pat, rep_pat in overlap_rules:
        if s_low.endswith(end_pat) and o_low == rep_pat:
            return stem[: len(stem) - len(end_pat)] + opt

    # Standard append: ami(e) -> amie, actuel(le) -> actuelle, bon(ne) -> bonne,
    # chat(te) -> chatte, long(ue) -> longue
    return stem + opt


def _expand_slash_phrase(text: str) -> list[str]:
    """Expand inline 'A / B' token alternatives, e.g. 'faire des / les courses'."""
    m = re.search(r"(\S+)\s*/\s*(\S+)", text)
    if not m:
        return [text]
    pre = text[: m.start()]
    post = text[m.end() :]
    a = re.sub(r"\s+", " ", f"{pre}{m.group(1)}{post}").strip()
    b = re.sub(r"\s+", " ", f"{pre}{m.group(2)}{post}").strip()
    return [a, b]


def parse_vocab_target(item: dict) -> dict:
    raw_word = (item.get("word") or "").strip()
    pos_raw = (item.get("pos") or "").strip()
    pos_low = pos_raw.lower()

    # 0. Detect aspirated-h marker (*h...) and strip leading/trailing textbook footnote markers (*, †, ‡)
    aspirated_h = bool(re.match(r"^\*\s*h", raw_word, flags=re.IGNORECASE))

    # 1. Strip inline IPA brackets everywhere: "fils [fis]", "œil [œj] (pl. yeux [jø])", "août [u(t)]"
    cleaned = re.sub(r"\s*\[[^\]]*\]\s*", " ", raw_word).strip()
    cleaned = re.sub(r"[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]+", "", cleaned)
    cleaned = re.sub(r"^[*†‡\s]+|[*†‡\s]+$", "", cleaned).strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    cleaned = cleaned.replace("’", "'").replace("‘", "'")

    accepted: list[str] = []
    extra_aliases: list[str] = []
    irregular_plural = ""
    article_gender: str | None = None

    # 2. Extract abbreviation alias: "quelque chose (=qch.)"
    m_eq = re.search(r"\s*\(\s*=\s*([^)]+)\)\s*$", cleaned)
    if m_eq:
        alias = m_eq.group(1).strip()
        if alias:
            extra_aliases.append(alias)
            if alias.endswith("."):
                extra_aliases.append(alias.rstrip("."))
        cleaned = cleaned[: m_eq.start()].strip()

    # 3. Extract plural note: "(pl. cadeaux)", "(pl.chevaux)", ", pl.m. généraux"
    m_pl_paren = re.search(r"\s*\(\s*pl\.?\s*([^)]+)\)\s*$", cleaned, flags=re.IGNORECASE)
    if m_pl_paren:
        irregular_plural = m_pl_paren.group(1).strip()
        cleaned = cleaned[: m_pl_paren.start()].strip()
    else:
        m_pl_comma = re.search(r",\s*pl\.(?:m\.|f\.)?\s*(.+)$", cleaned, flags=re.IGNORECASE)
        if m_pl_comma:
            irregular_plural = m_pl_comma.group(1).strip()
            extra_aliases.append(irregular_plural)
            cleaned = cleaned[: m_pl_comma.start()].strip()

    # 4. Extract multi-form grammar table: "beau (m.sing. bel, f.sing. belle, m.pl. beaux, f.pl. belles)"
    m_table = re.match(
        r"^([^\s(]+)\s*\(([^)]*(?:m\.sing\.|f\.sing\.|m\.pl\.|f\.pl\.)[^)]*)\)$",
        cleaned,
        flags=re.IGNORECASE,
    )
    if m_table:
        base = m_table.group(1).strip()
        table_body = m_table.group(2)
        for seg in table_body.split(","):
            seg_clean = re.sub(r"\b(?:m|f)\.(?:sing|pl)\.?\s*", "", seg, flags=re.IGNORECASE).strip()
            if seg_clean:
                extra_aliases.append(seg_clean)
        cleaned = base

    # 5. Handle optional hyphen "(-)" e.g. "petit(-)déjeuner"
    if "(-)" in cleaned:
        with_h = cleaned.replace("(-)", "-")
        without_h = re.sub(r"\s+", " ", cleaned.replace("(-)", " ")).strip()
        extra_aliases.extend([with_h, without_h])
        cleaned = with_h

    # 6. Handle post-posed article "(la)" / "(le)" / "(l')" / "(les)" e.g. "Corse (la)", "Rochelle (La)"
    # Guard against feminine suffix "-el(le)" (actuel(le), quel(le), culturel(le)) and adjectives
    m_post_art = re.match(r"^(.+?)\s*\(\s*(le|la|l'|les)\s*\)$", cleaned, flags=re.IGNORECASE)
    if (
        m_post_art
        and not pos_low.startswith("adj")
        and not (m_post_art.group(2).lower() == "le" and m_post_art.group(1).strip().lower().endswith("el"))
    ):
        noun_part = m_post_art.group(1).strip()
        art_tok = m_post_art.group(2).lower()
        if art_tok == "le":
            article_gender = "m"
        elif art_tok == "la":
            article_gender = "f"
        full_with_art = f"{art_tok}{noun_part}" if art_tok == "l'" else f"{art_tok} {noun_part}"
        extra_aliases.extend([noun_part, full_with_art])
        cleaned = noun_part

    # 7. Strip leading French article if user saved e.g. "le loyer" / "la fenêtre" / "un ami"
    if not article_gender:
        m_art = re.match(r"^(le|un)\s+(.+)$", cleaned, flags=re.IGNORECASE)
        if m_art:
            article_gender = "m"
            cleaned = m_art.group(2).strip()
        else:
            f_art = re.match(r"^(la|une)\s+(.+)$", cleaned, flags=re.IGNORECASE)
            if f_art:
                article_gender = "f"
                cleaned = f_art.group(2).strip()
            else:
                el_art = re.match(r"^l'(.+)$", cleaned, flags=re.IGNORECASE)
                if el_art:
                    cleaned = el_art.group(1).strip()

    canonical = cleaned

    # 8. Reflexive verb: "appeler(s')", "baigner(se)", "endormir(s')"
    m_refl = re.match(r"^(.+?)\s*\(\s*(s'|se)\s*\)$", cleaned, flags=re.IGNORECASE)
    if m_refl:
        base = m_refl.group(1).strip()
        pron = m_refl.group(2).lower()
        canonical = f"{pron}{base}" if pron.endswith("'") else f"{pron} {base}"
        accepted.extend([canonical, base, cleaned])
    else:
        # 9. Comma-suffix like "serveur,se"
        m_comma_suf = re.match(r"^([^\s,]+),\s*(se|e|le|ne|te|ve|che|ère|euse|trice)$", cleaned, flags=re.IGNORECASE)
        # 10. Parenthetical token (with or without space before '(')
        m_paren = re.match(r"^(.+?)\s*\(([^)]+)\)(.*)$", cleaned)

        if m_comma_suf:
            stem, suf = m_comma_suf.group(1), m_comma_suf.group(2)
            canonical = stem
            if stem.lower().endswith("eur") and suf.lower() == "se":
                fem = stem[:-1] + "se"  # serveur -> serveuse
            else:
                fem = _apply_french_suffix(stem, suf)
            accepted.extend([stem, fem, cleaned])
        elif m_paren:
            pre = m_paren.group(1).strip()
            opt = m_paren.group(2).strip()
            post = m_paren.group(3).strip()
            opt_low = opt.lower()

            # Case A: Optional preposition / multi-word phrase e.g. "à côté (de)", "répondre(à)"
            if (" " in pre) or (opt_low in OPTIONAL_PREP_TOKENS) or bool(post):
                with_opt = re.sub(r"\s+", " ", f"{pre} {opt} {post}".strip())
                without_opt = re.sub(r"\s+", " ", f"{pre} {post}".strip())
                compact_paren = re.sub(r"\s+", " ", f"{pre}({opt}) {post}".strip())
                canonical = with_opt
                accepted.extend([with_opt, without_opt, cleaned, compact_paren])
            # Case B: Multiple comma-separated forms in parens e.g. "nouveau(nouvel, nouvelle)"
            elif "," in opt:
                canonical = pre
                accepted.append(pre)
                for part in opt.split(","):
                    part = part.strip()
                    if part:
                        accepted.append(_apply_french_suffix(pre, part))
                accepted.append(cleaned)
            # Case C: Single-word feminine/alternate form e.g. "acteur(trice)", "directeur (trice)", "blanc(che)", "vieux (vieille)"
            else:
                canonical = pre
                fem = _apply_french_suffix(pre, opt)
                accepted.extend([pre, fem, cleaned])
        elif ("..." in cleaned or "…" in cleaned):
            # 11. Ellipsis frames: "ne... pas", "faire attention à...", "parler de ... à qn"
            no_dots = re.sub(r"\s*(?:\.{2,}|…)\s*", " ", cleaned).strip()
            no_dots = re.sub(r"\s+", " ", no_dots)
            canonical = no_dots if cleaned.endswith(("...", "…")) else cleaned
            accepted.extend([no_dots, cleaned])
            # Also accept dropping trailing placeholder "à qn" / "qn" / "qch."
            no_ph = re.sub(r"\b(?:à\s+)?(?:qn|qch)\.?\b", "", no_dots, flags=re.IGNORECASE).strip()
            no_ph = re.sub(r"\s+", " ", no_ph).strip()
            if no_ph and len(no_ph) >= 3:
                accepted.append(no_ph)
            parts = [p.strip() for p in re.split(r"\.{2,}|…", cleaned) if p.strip()]
            if len(parts) >= 2:
                accepted.extend(["... ".join(parts), " ... ".join(parts), "...".join(parts)])
        elif "/" in cleaned:
            # 12. Slash alternatives: "faire des / les courses", "avoir envie de qch. / faire qch.", "parler de qn / qch."
            if re.search(r"\b(?:qn|qch)\.?\b", cleaned, flags=re.IGNORECASE):
                base_phrase = re.sub(r"\s*/.*$", "", cleaned).strip()
                base_clean = re.sub(r"\b(?:qn|qch)\.?\b", "", base_phrase, flags=re.IGNORECASE).strip()
                base_clean = re.sub(r"\s+", " ", base_clean)
                canonical = base_clean or cleaned
                accepted.extend([canonical, base_phrase, cleaned])
                for seg in _expand_slash_phrase(cleaned):
                    accepted.append(seg)
            else:
                expanded = _expand_slash_phrase(cleaned)
                canonical = expanded[0]
                accepted.extend([*expanded, cleaned])
        elif "," in cleaned:
            # 13. Comma alternatives: "leur, leurs", "tous, toutes"
            parts = [p.strip() for p in cleaned.split(",") if p.strip()]
            if parts:
                canonical = parts[0]
                accepted.extend([*parts, cleaned])
            else:
                accepted.append(cleaned)
        else:
            accepted.append(cleaned)

    accepted.extend(extra_aliases)

    # Allow omitting trailing exclamation / question punctuation (e.g. "Bonne année !" -> "Bonne année")
    if re.search(r"\s*[!?]+$", canonical):
        bare_punct = re.sub(r"\s*[!?]+$", "", canonical).strip()
        if bare_punct:
            accepted.append(bare_punct)

    # Detect noun gender strictly from pos (avoiding false positives on non-nouns)
    has_nm = bool(re.search(r"\bn\.\s*m\b", pos_low))
    has_nf = bool(re.search(r"\bn\.\s*f\b", pos_low))
    is_epicene = bool(re.match(r"^n\.\s*$", pos_low)) or (has_nm and has_nf) or bool(re.search(r"/\s*n\.\s*$", pos_low))

    if has_nm and not has_nf:
        gender = "m"
    elif has_nf and not has_nm:
        gender = "f"
    elif is_epicene:
        gender = "both"
    elif article_gender:
        gender = article_gender
    else:
        gender = None

    if gender in ("m", "f"):
        pos_hint = "名词 · 请判断阴阳性"
    elif gender == "both":
        pos_hint = "n. (阴阳性同形)"
    else:
        pos_hint = pos_raw

    # Compute natural article display for post-answer reveal
    article_display = ""
    if gender in ("m", "f") and canonical:
        first_ch = strip_accents(canonical[0].lower())
        elides = (not aspirated_h) and (first_ch in ("a", "e", "i", "o", "u", "y", "h"))
        if gender == "m":
            def_art = f"l'{canonical}" if elides else f"le {canonical}"
            article_display = f"un {canonical} / {def_art}"
        else:
            def_art = f"l'{canonical}" if elides else f"la {canonical}"
            article_display = f"une {canonical} / {def_art}"
    elif gender == "both" and canonical:
        article_display = f"un / une {canonical}"

    # Deduplicate accepted_forms preserving order
    seen_acc: set[str] = set()
    uniq_accepted: list[str] = []
    for form in accepted:
        k = norm_fr_answer(form)
        if k and k not in seen_acc:
            seen_acc.add(k)
            uniq_accepted.append(form)

    return {
        "canonical": canonical,
        "accepted_forms": uniq_accepted,
        "gender": gender,
        "pos_hint": pos_hint,
        "article_display": article_display,
        "irregular_plural": irregular_plural,
        "aspirated_h": aspirated_h,
    }


def run_audit():
    web_app = Path(__file__).resolve().parent
    lessons_dir = web_app / "data" / "lessons"
    vocab_file = web_app / "user_data" / "vocab_book.json"

    entries: list[tuple[str, dict]] = []
    if lessons_dir.exists():
        for lf in sorted(lessons_dir.glob("*.json")):
            try:
                d = json.loads(lf.read_text(encoding="utf-8"))
            except Exception:
                continue
            lid = d.get("id", lf.stem)
            for p in d.get("pages", []):
                for b in p.get("blocks", []):
                    if b.get("type") == "vocab":
                        for it in b.get("items", []):
                            entries.append((lid, it))
            if isinstance(d.get("vocabulaire"), dict):
                for it in d["vocabulaire"].get("items", []):
                    entries.append((lid, it))

    if vocab_file.exists():
        for it in json.loads(vocab_file.read_text(encoding="utf-8")):
            entries.append(("VB", it))

    seen = set()
    special_count = 0
    bad_forms = []

    for src, it in entries:
        w = (it.get("word") or "").strip()
        if not w or not re.search(r"[()\[\]/,…]|\.{2,}", w):
            continue
        pos = (it.get("pos") or "").strip()
        if (w, pos) in seen:
            continue
        seen.add((w, pos))
        special_count += 1
        res = parse_vocab_target(it)

        # Sanity checks: no leftover IPA brackets, no naive double-concat bugs
        for f in [res["canonical"], *res["accepted_forms"]]:
            if "[" in f or "]" in f:
                bad_forms.append((w, f"leftover bracket: {f}"))
            if any(bug in f.lower() for bug in ("blancche", "directeurtrice", "acteurtrice", "copaincopine", "heureuxeuse", "sportifive")):
                bad_forms.append((w, f"malformed concat: {f}"))

        pl_note = f" | pl={res['irregular_plural']}" if res["irregular_plural"] else ""
        g_note = f" | g={res['gender']}" if res["gender"] else ""
        print(f"  [{src:3s}] {w:44s} -> {res['canonical']!r:18s} | acc={res['accepted_forms'][:4]}{g_note}{pl_note}")

    print(f"\nAudited {special_count} unique special-notation entries across all 40 lessons + vocab_book.")
    if bad_forms:
        print("FAILURES DETECTED:")
        for w, msg in bad_forms:
            print("  !", w, "->", msg)
        sys.exit(1)
    print("AUDIT PASS: 0 malformed forms!")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--audit":
        run_audit()
    elif len(sys.argv) > 1:
        for arg in sys.argv[1:]:
            res = parse_vocab_target({"word": arg, "pos": ""})
            print(arg, "->", json.dumps(res, ensure_ascii=False))
    else:
        run_audit()
