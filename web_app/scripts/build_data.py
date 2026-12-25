"""Build complete book TOC (toc.json) and 2-page reflowed prototype content (L01.json)."""
from pathlib import Path
import json
import re

BASE_DIR = Path(__file__).resolve().parent.parent.parent
AUDIO_DIR = BASE_DIR / "你好法语_A1听力"
DATA_DIR = BASE_DIR / "web_app" / "data"
LESSONS_DIR = DATA_DIR / "lessons"

PDF_OFFSET = 8  # pdf_page = book_page + 8


def pages_range(start_book: int, end_book: int):
    return [{"book_page": p, "pdf_page": p + PDF_OFFSET} for p in range(start_book, end_book + 1)]


def scan_named_audio():
    """Map lesson number (1..36) -> list of named Lecon XX *.mp3 audio entries."""
    mapping: dict[int, list[dict]] = {}
    if not AUDIO_DIR.exists():
        return mapping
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


def build_toc():
    named_audio = scan_named_audio()

    def lecon(num: int, title_fr: str, title_zh: str, start_p: int, end_p: int, extra_audio=None, reflowed=False, badge=None):
        tracks = list(extra_audio or []) + list(named_audio.get(num, []))
        return {
            "id": f"L{num:02d}",
            "code": f"Leçon {num}",
            "title_fr": title_fr,
            "title_zh": title_zh,
            "book_pages": [start_p, end_p],
            "pages": pages_range(start_p, end_p),
            "audio_tracks": tracks,
            "reflowed": reflowed,
            "badge": badge,
        }

    def special(id_: str, code: str, title_fr: str, title_zh: str, start_p: int, end_p: int, extra_audio=None):
        return {
            "id": id_,
            "code": code,
            "title_fr": title_fr,
            "title_zh": title_zh,
            "book_pages": [start_p, end_p],
            "pages": pages_range(start_p, end_p),
            "audio_tracks": list(extra_audio or []),
            "reflowed": False,
            "badge": None,
        }

    l01_tracks = [
        {"file": "009.mp3", "label": "009 · 对话 1", "kind": "dialogue"},
        {"file": "010.mp3", "label": "010 · 对话 2", "kind": "dialogue"},
        {"file": "011.mp3", "label": "011 · 对话 3", "kind": "dialogue"},
        {"file": "012.mp3", "label": "012 · 对话 4", "kind": "dialogue"},
        {"file": "013.mp3", "label": "013 · 练习 4 (P.23)", "kind": "exercise"},
        {"file": "014.mp3", "label": "014 · 发音 (P.23)", "kind": "prononcez"},
    ]
    l02_tracks = [
        {"file": "015.mp3", "label": "015 · 对话 1", "kind": "dialogue"},
        {"file": "016.mp3", "label": "016 · 对话 2", "kind": "dialogue"},
        {"file": "017.mp3", "label": "017 · 练习 2", "kind": "exercise"},
        {"file": "018.mp3", "label": "018 · 练习 3", "kind": "exercise"},
        {"file": "019.mp3", "label": "019 · 交际 5", "kind": "exercise"},
        {"file": "020.mp3", "label": "020 · 发音", "kind": "prononcez"},
    ]

    units = [
        {
            "id": "U0",
            "title_fr": "Unité 0 · Phonétique",
            "title_zh": "语音",
            "cover_page": 5,
            "items": [
                special("L0-1", "Leçon 0-1", "Alphabet & Notions", "字母表与语音入门", 6, 9, [{"file": "001.mp3", "label": "001 · 字母与语音", "kind": "phonetique"}]),
                special("L0-2", "Leçon 0-2", "Phonétique 0-2", "语音 0-2", 10, 12, [{"file": "002.mp3", "label": "002 · 语音", "kind": "phonetique"}]),
                special("L0-3", "Leçon 0-3", "Phonétique 0-3", "语音 0-3", 13, 15, [{"file": "003.mp3", "label": "003 · 语音", "kind": "phonetique"}]),
                special("L0-4", "Leçon 0-4", "Phonétique 0-4", "语音 0-4", 16, 18, [{"file": "004.mp3", "label": "004 · 语音", "kind": "phonetique"}]),
            ],
        },
        {
            "id": "U1",
            "title_fr": "Unité 1 · Rencontres",
            "title_zh": "相遇",
            "cover_page": 19,
            "items": [
                lecon(1, "Bienvenue !", "欢迎！", 20, 21, extra_audio=l01_tracks, reflowed=True, badge="样板 2页"),
                lecon(2, "Qui est-ce ?", "这是谁？", 24, 27, extra_audio=l02_tracks),
                lecon(3, "Ça va bien ?", "你好吗？", 28, 31),
                lecon(4, "Correspondants", "寻找笔友", 32, 35),
                special("SF1", "Savoir-faire", "Savoir-faire 1", "学以致用", 36, 36),
            ],
        },
        {
            "id": "U2",
            "title_fr": "Unité 2 · Portraits",
            "title_zh": "画像",
            "cover_page": 37,
            "items": [
                lecon(5, "Trouvez l'objet", "找出物品", 38, 41),
                lecon(6, "Portrait-robot", "模拟画像", 42, 45),
                lecon(7, "Shopping", "购物", 46, 49),
                lecon(8, "Le coin des artistes", "艺术家之角", 50, 53),
                special("SF2", "Savoir-faire", "Savoir-faire 2", "学以致用", 54, 54),
            ],
        },
        {
            "id": "U3",
            "title_fr": "Unité 3 · Ça se trouve où ?",
            "title_zh": "在哪儿呢？",
            "cover_page": 55,
            "items": [
                lecon(9, "Appartement à louer", "待租公寓", 56, 59),
                lecon(10, "C'est par où ?", "从哪儿走？", 60, 63),
                lecon(11, "Bon voyage !", "旅途愉快！", 64, 67),
                lecon(12, "Marseille", "马赛", 68, 71),
                special("SF3", "Savoir-faire", "Savoir-faire 3", "学以致用", 72, 72),
                special("EV1", "Évaluation 1", "DILF A1.1 / DELF A1", "仿真模拟 1", 73, 74),
            ],
        },
        {
            "id": "U4",
            "title_fr": "Unité 4 · Au rythme du temps",
            "title_zh": "跟随时间的节奏",
            "cover_page": 75,
            "items": [
                lecon(13, "Un aller simple", "单程车票", 76, 79),
                lecon(14, "À Londres", "在伦敦", 80, 83),
                lecon(15, "Le dimanche matin", "周日的上午", 84, 87),
                lecon(16, "Une journée avec Laure Manaudou", "和洛儿·马纳多共度的一天", 88, 91),
                special("SF4", "Savoir-faire", "Savoir-faire 4", "学以致用", 92, 92),
            ],
        },
        {
            "id": "U5",
            "title_fr": "Unité 5 · La vie de tous les jours",
            "title_zh": "日常生活",
            "cover_page": 93,
            "items": [
                lecon(17, "On fait des crêpes ?", "咱们做可丽饼吧？", 94, 97),
                lecon(18, "Il est comment ?", "它是什么样的？", 98, 101),
                lecon(19, "Chère Léa...", "亲爱的蕾娅……", 102, 105),
                lecon(20, "Les fêtes", "节日", 106, 109),
                special("SF5", "Savoir-faire", "Savoir-faire 5", "学以致用", 110, 110),
            ],
        },
        {
            "id": "U6",
            "title_fr": "Unité 6 · Vivre avec les autres",
            "title_zh": "与人相处",
            "cover_page": 111,
            "items": [
                lecon(21, "C'est interdit !", "这里被禁止的！", 112, 115),
                lecon(22, "Petites annonces", "启事", 116, 119),
                lecon(23, "Qu'est-ce qu'on lui offre ?", "我们送她什么呢？", 120, 123),
                lecon(24, "Le candidat idéal...", "理想的应聘者", 124, 127),
                special("SF6", "Savoir-faire", "Savoir-faire 6", "学以致用", 128, 128),
                special("EV2", "Évaluation 2", "DELF A1", "仿真模拟 2", 129, 130),
            ],
        },
        {
            "id": "U7",
            "title_fr": "Unité 7 · Un peu, beaucoup, passionnément...",
            "title_zh": "一点儿，非常，特别……",
            "cover_page": 131,
            "items": [
                lecon(25, "Enquête", "街头调查", 132, 135),
                lecon(26, "Quitter Paris", "离开巴黎", 136, 139),
                lecon(27, "Vivement les vacances !", "假期快来吧！", 140, 143),
                lecon(28, "Les Français en vacances", "法国人过假期", 144, 147),
                special("SF7", "Savoir-faire", "Savoir-faire 7", "学以致用", 148, 148),
            ],
        },
        {
            "id": "U8",
            "title_fr": "Unité 8 · Tout le monde en parle...",
            "title_zh": "大家都在说这事儿",
            "cover_page": 149,
            "items": [
                lecon(29, "Enfant de la ville", "城里的孩子", 150, 153),
                lecon(30, "Fait divers", "社会杂闻", 154, 157),
                lecon(31, "Ma première histoire d'amour", "我的初恋故事", 158, 161),
                lecon(32, "La 2CV", "两马力车", 162, 165),
                special("SF8", "Savoir-faire", "Savoir-faire 8", "学以致用", 166, 166),
            ],
        },
        {
            "id": "U9",
            "title_fr": "Unité 9 · On verra bien !",
            "title_zh": "走着瞧吧！",
            "cover_page": 167,
            "items": [
                lecon(33, "Beau fixe", "持续晴天", 168, 171),
                lecon(34, "Projets d'avenir", "未来计划", 172, 175),
                lecon(35, "Envie de changement", "作出改变的意愿", 176, 179),
                lecon(36, "Le pain, mangez-en !", "面包，吃吧！", 180, 183),
                special("SF9", "Savoir-faire", "Savoir-faire 9", "学以致用", 184, 184),
                special("EV3", "Évaluation 3", "DELF A1", "仿真模拟 3", 185, 186),
            ],
        },
        {
            "id": "AX",
            "title_fr": "Annexes",
            "title_zh": "附录",
            "cover_page": 187,
            "items": [
                special("AX1", "Vocabulaire thématique", "Vocabulaire thématique", "主题词汇表", 187, 191),
                special("AX2", "Transcriptions", "Transcriptions", "听力文本", 192, 198),
                special("AX3", "Mémento grammatical", "Mémento grammatical", "语法概要", 199, 209),
                special("AX4", "Tableau de conjugaison", "Tableau de conjugaison", "动词变位表", 210, 212),
                special("AX5", "Lexique trilingue", "Lexique trilingue", "总词汇表", 213, 224),
                special("AX6", "Tableau des contenus", "Tableau des contenus", "学习内容提要", 225, 231),
            ],
        },
    ]

    return {
        "book_title": "你好！法语 1（学生用书）",
        "book_subtitle": "Le Nouveau Taxi! 1 · A1",
        "total_pdf_pages": 239,
        "pdf_offset": PDF_OFFSET,
        "default_lesson_id": "L01",
        "units": units,
    }


def build_l01():
    """Authoritative 2-page reflowed content for Leçon 1 (Book P.20-21, PDF p.28-29)."""
    return {
        "id": "L01",
        "reflowed": True,
        "unit_fr": "Unité 1 · Rencontres",
        "unit_zh": "相遇",
        "code": "Leçon 1",
        "title_fr": "Bienvenue !",
        "title_zh": "欢迎！",
        "prototype_note": "两页精做样板（教材 P.20–21 / PDF p.28–29）：包含 4 段对话原声分句、29 词原声词汇表、注释、初识与动词变位表。确认体验满意后再批量扩展全书。",
        "page_images": [
            {"book_page": 20, "pdf_page": 28, "label": "P.20 · 对话 1–2 / 注释 / 词汇表"},
            {"book_page": 21, "pdf_page": 29, "label": "P.21 · 对话 3–4 / 初识 / 语法 1"},
        ],
        "audio_tracks": [
            {"file": "009.mp3", "label": "009 · 对话 1", "kind": "dialogue", "aligned": True},
            {"file": "010.mp3", "label": "010 · 对话 2", "kind": "dialogue", "aligned": True},
            {"file": "011.mp3", "label": "011 · 对话 3", "kind": "dialogue", "aligned": True},
            {"file": "012.mp3", "label": "012 · 对话 4", "kind": "dialogue", "aligned": True},
            {"file": "Lecon 01 Vocabulaire.mp3", "label": "词汇表原声", "kind": "vocabulaire", "aligned": True},
            {"file": "Lecon 01 Savoir dire.mp3", "label": "学会说原声 (P.22)", "kind": "savoir_dire", "aligned": False},
            {"file": "013.mp3", "label": "013 · 练习 4 (P.23)", "kind": "exercise", "aligned": False},
            {"file": "014.mp3", "label": "014 · 发音 (P.23)", "kind": "prononcez", "aligned": False},
        ],
        "dialogues": [
            {
                "id": "D1",
                "num": "1",
                "book_page": 20,
                "image": "/assets/crops/L01_a.jpg",
                "image_label": "图 a",
                "audio_file": "009.mp3",
                "lines": [
                    {
                        "id": "D1_L1",
                        "fr": "– Bonjour, monsieur. Vous vous appelez... ?",
                        "zh": "– 您好，先生。您叫……？",
                        "start": None,
                        "end": None,
                    },
                    {
                        "id": "D1_L2",
                        "fr": "– Doucet. Yves Doucet. Et voici ma femme, Alice.",
                        "zh": "– 杜赛。伊夫·杜赛。这是我夫人，爱丽丝。",
                        "start": None,
                        "end": None,
                    },
                    {
                        "id": "D1_L3",
                        "fr": "– Bonjour, madame.",
                        "zh": "– 您好，夫人。",
                        "start": None,
                        "end": None,
                    },
                ],
            },
            {
                "id": "D2",
                "num": "2",
                "book_page": 20,
                "image": "/assets/crops/L01_b.jpg",
                "image_label": "图 b",
                "audio_file": "010.mp3",
                "lines": [
                    {
                        "id": "D2_L1",
                        "fr": "– Bonjour. Je suis Alice Doucet. Vous êtes madame Falco ?",
                        "zh": "– 您好。我是爱丽丝·杜赛。您是法尔科夫人吗？",
                        "start": None,
                        "end": None,
                    },
                    {
                        "id": "D2_L2",
                        "fr": "– Bonjour. Oui, je m'appelle Nicole Falco. Aldo, mon mari.",
                        "zh": "– 您好。是的，我叫尼可·法尔科。（这是）阿尔多，我丈夫。",
                        "start": None,
                        "end": None,
                    },
                    {
                        "id": "D2_L3",
                        "fr": "– Arnaud ?",
                        "zh": "– 阿尔诺吗？",
                        "start": None,
                        "end": None,
                    },
                    {
                        "id": "D2_L4",
                        "fr": "– Non. Aldo. Il s'appelle Aldo.",
                        "zh": "– 不。阿尔多。他叫阿尔多。",
                        "start": None,
                        "end": None,
                    },
                ],
            },
            {
                "id": "D3",
                "num": "3",
                "book_page": 21,
                "image": "/assets/crops/L01_c.jpg",
                "image_label": "图 c",
                "audio_file": "011.mp3",
                "lines": [
                    {
                        "id": "D3_L1",
                        "fr": "– Qui est-ce ?",
                        "zh": "– 那是谁？",
                        "start": None,
                        "end": None,
                    },
                    {
                        "id": "D3_L2",
                        "fr": "– C'est Aldo. Aldo Falco.",
                        "zh": "– 是阿尔多。阿尔多·法尔科。",
                        "start": None,
                        "end": None,
                    },
                    {
                        "id": "D3_L3",
                        "fr": "– Aldo ? Il est italien ?",
                        "zh": "– 阿尔多？他是意大利人吗？",
                        "start": None,
                        "end": None,
                    },
                    {
                        "id": "D3_L4",
                        "fr": "– Oui, et elle, c'est Nicole, elle est française.",
                        "zh": "– 是的。她呢，是尼可，她是法国人。",
                        "start": None,
                        "end": None,
                    },
                ],
            },
            {
                "id": "D4",
                "num": "4",
                "book_page": 21,
                "image": "/assets/crops/L01_d.jpg",
                "image_label": "图 d",
                "audio_file": "012.mp3",
                "lines": [
                    {
                        "id": "D4_L1",
                        "fr": "– Tu t'appelles Giacomo ! Tu es italien ?",
                        "zh": "– 你叫贾科莫！你是意大利人？",
                        "start": None,
                        "end": None,
                    },
                    {
                        "id": "D4_L2",
                        "fr": "– Oui, oui. Je suis italien.",
                        "zh": "– 对，对。我是意大利人。",
                        "start": None,
                        "end": None,
                    },
                ],
            },
        ],
        "notes": [
            {
                "num": "1",
                "title": "vous 还是 tu ?",
                "paragraphs": [
                    "vous = “你们”或者“您”    tu = “你”",
                    "请注意：正式场合、初次见面、一般社会关系等语境中大多使用 vous 称呼对方，同时会使用“先生”、“夫人”等称谓（有时带姓氏）；而亲人、朋友、同事、同学之间则一般直呼其名并较多使用 tu。例如：",
                ],
                "examples": [
                    {"fr": "Bonjour, monsieur. Vous êtes italien ?", "mark": "✓"},
                    {"fr": "Bonjour, Alice. Vous êtes française ?", "mark": "✗"},
                    {"fr": "Bonjour, Alice. Tu es française ?", "mark": "✓"},
                ],
            },
            {
                "num": "2",
                "title": "et elle, c'est Nicole, elle est française.",
                "title_zh": "她呢，是尼可，她是法国人。",
                "paragraphs": [
                    "et elle 中，et 用来引出要介绍的对象。",
                    "française 是表示国籍的形容词，当它的首字母大写时，表示“法国人（女）”，是专有名词，例如：",
                ],
                "examples": [
                    {"fr": "C'est une Française.", "zh": "这是一个法国女人。"},
                ],
            },
        ],
        "vocabulaire": {
            "book_page": 20,
            "audio_file": "Lecon 01 Vocabulaire.mp3",
            "items": [
                {"id": "V01", "word": "appeler(s')", "speak": "s'appeler", "pos": "v.pr.", "zh": "名叫", "start": None, "end": None},
                {"id": "V02", "word": "bienvenue", "speak": "bienvenue", "pos": "n.f.", "zh": "欢迎", "start": None, "end": None},
                {"id": "V03", "word": "bonjour", "speak": "bonjour", "pos": "n.m.", "zh": "您好，早上好", "start": None, "end": None},
                {"id": "V04", "word": "ce", "speak": "ce", "pos": "pron.dém.", "zh": "这", "start": None, "end": None},
                {"id": "V05", "word": "elle", "speak": "elle", "pos": "pron.pers.", "zh": "她，它（做主语）", "start": None, "end": None},
                {"id": "V06", "word": "et", "speak": "et", "pos": "conj.", "zh": "和，而，且", "start": None, "end": None},
                {"id": "V07", "word": "être", "speak": "être", "pos": "v.i.", "zh": "是", "start": None, "end": None},
                {"id": "V08", "word": "étudiant(e)", "speak": "étudiant, étudiante", "pos": "n.", "zh": "大学生", "start": None, "end": None},
                {"id": "V09", "word": "femme", "speak": "femme", "pos": "n.f.", "zh": "女人；妻子", "start": None, "end": None},
                {"id": "V10", "word": "français(e)", "speak": "français, française", "pos": "adj.", "zh": "法国的", "start": None, "end": None},
                {"id": "V11", "word": "Français(e)", "speak": "Français, Française", "pos": "n.", "zh": "法国人", "start": None, "end": None},
                {"id": "V12", "word": "il", "speak": "il", "pos": "pron.pers.", "zh": "他，它（做主语）", "start": None, "end": None},
                {"id": "V13", "word": "italien(ne)", "speak": "italien, italienne", "pos": "adj.", "zh": "意大利的", "start": None, "end": None},
                {"id": "V14", "word": "Italien(ne)", "speak": "Italien, Italienne", "pos": "n.", "zh": "意大利人", "start": None, "end": None},
                {"id": "V15", "word": "je", "speak": "je", "pos": "pron.pers.", "zh": "我（做主语）", "start": None, "end": None},
                {"id": "V16", "word": "ma", "speak": "ma", "pos": "adj.poss.", "zh": "我的（后接单数阴性名词）", "start": None, "end": None},
                {"id": "V17", "word": "madame (pl. mesdames)", "speak": "madame", "pos": "n.f.", "zh": "夫人", "start": None, "end": None},
                {"id": "V18", "word": "mari", "speak": "mari", "pos": "n.m.", "zh": "丈夫", "start": None, "end": None},
                {"id": "V19", "word": "mon", "speak": "mon", "pos": "adj.poss.", "zh": "我的（后接单数阳性名词）", "start": None, "end": None},
                {"id": "V20", "word": "monsieur", "speak": "monsieur", "pos": "n.m.", "zh": "先生", "start": None, "end": None},
                {"id": "V21", "word": "nationalité", "speak": "nationalité", "pos": "n.f.", "zh": "国籍", "start": None, "end": None},
                {"id": "V22", "word": "nom", "speak": "nom", "pos": "n.m.", "zh": "姓氏", "start": None, "end": None},
                {"id": "V23", "word": "non", "speak": "non", "pos": "adv.", "zh": "不", "start": None, "end": None},
                {"id": "V24", "word": "oui", "speak": "oui", "pos": "adv.", "zh": "对，是的", "start": None, "end": None},
                {"id": "V25", "word": "prénom", "speak": "prénom", "pos": "n.m.", "zh": "名字", "start": None, "end": None},
                {"id": "V26", "word": "qui", "speak": "qui", "pos": "pron.interr.", "zh": "谁", "start": None, "end": None},
                {"id": "V27", "word": "tu", "speak": "tu", "pos": "pron.pers.", "zh": "你（做主语）", "start": None, "end": None},
                {"id": "V28", "word": "voici", "speak": "voici", "pos": "prép.", "zh": "这是，这儿是，这就是", "start": None, "end": None},
                {"id": "V29", "word": "vous", "speak": "vous", "pos": "pron.pers.", "zh": "您；你们（做主语）", "start": None, "end": None},
            ],
        },
        "decouvrez": {
            "book_page": 21,
            "num": "1",
            "title_fr": "Club Océan",
            "title_zh": "海洋俱乐部",
            "audio_label": "▶ 09–12",
            "audio_files": ["009.mp3", "010.mp3", "011.mp3", "012.mp3"],
            "instruction_fr": "Écoutez et associez les dialogues et les dessins.",
            "instruction_zh": "听录音，找出与每段对话相对应的图。",
            "badge_image": "/assets/crops/L01_badge.jpg",
            "badge_caption_fr": "La Baule",
            "badge_caption_zh": "拉波尔，法国西部海滨城市",
        },
        "grammaire": {
            "book_page": 21,
            "items": [
                {
                    "num": "1",
                    "title_fr": "La conjugaison des verbes",
                    "title_zh": "动词变位",
                    "bullets": [
                        "在实际会话中，同一个法语动词有很多不同的词形，这是因为说话时必须考虑说话者的身份（即主语人称），话语内容涉及的时间（即时态），说话者的意图（是陈述描写，发出指令，还是进行假设或表达某种主观情绪——即语式）等因素。所以法语的动词有各种变位形式。",
                        "法语动词变位也是有一定规律的，根据词尾的形式，动词可以分为三大组：第一组规则动词以 -er 结尾，第二组规则动词以 -ir 结尾，第三组动词为不规则动词。每一组动词的变位规则是基本一致的。",
                        "直陈式现在时是法语动词变位的基础。所谓直陈式，即话语对实际存在的动作或事实进行陈述或描写；所谓现在时，即说话者陈述的事实或动作发生在当下或者最近。",
                    ],
                    "tables": [
                        {
                            "verb": "être",
                            "color": "purple",
                            "rows": [
                                {"person": "1re personne 第一人称", "singular": "je suis", "plural": "nous sommes"},
                                {"person": "2e personne 第二人称", "singular": "tu es", "plural": "vous êtes"},
                                {"person": "3e personne 第三人称", "singular": "il/elle est", "plural": "ils/elles sont"},
                            ],
                        },
                        {
                            "verb": "s'appeler",
                            "color": "orange",
                            "rows": [
                                {"person": "1re personne 第一人称", "singular": "je m'appelle", "plural": "nous nous appelons"},
                                {"person": "2e personne 第二人称", "singular": "tu t'appelles", "plural": "vous vous appelez"},
                                {"person": "3e personne 第三人称", "singular": "il/elle s'appelle", "plural": "ils/elles s'appellent"},
                            ],
                        },
                    ],
                    "tips": [
                        "词典后面一般都附有动词变位表，可以用来查询不规则动词的变位。本书第 210~212 页列出了本册出现的动词的变位形式。",
                        "动词变位是法语学习的重点和难点之一，必须牢记各类变位规则（主要是不同的词尾变化规律）。",
                    ],
                }
            ],
        },
        "word_audio_map": {},
    }


def main():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    LESSONS_DIR.mkdir(parents=True, exist_ok=True)

    toc = build_toc()
    (DATA_DIR / "toc.json").write_text(json.dumps(toc, ensure_ascii=False, indent=2), encoding="utf-8")

    l01 = build_l01()
    (LESSONS_DIR / "L01.json").write_text(json.dumps(l01, ensure_ascii=False, indent=2), encoding="utf-8")

    total_lessons = sum(len(u["items"]) for u in toc["units"])
    print(f"Wrote toc.json ({len(toc['units'])} units, {total_lessons} entries) and L01.json (29 vocab items, 4 dialogues)")


if __name__ == "__main__":
    main()
