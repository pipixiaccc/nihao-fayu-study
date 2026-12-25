/* 《你好！法语 1》 Local Interactive E-Book App */

const state = {
  toc: null,
  flatLessons: [],
  currentLessonId: null,
  lesson: null,
  currentPageIdx: 0,
  globalWordAudio: {},
  bookIpaMap: {},
  tooltipWord: null,
  tooltipAnchor: null,
  vocabBook: [],
  blindMode: false,
  scanOpen: false,
  scanZoom: 100,
  scanPageIdx: 0,
  voice: localStorage.getItem("nf_voice") || "fr-FR-DeniseNeural",
  playbackRate: 1.0,
  volume: Number(localStorage.getItem("nf_volume") ?? 1),
  lastVolume: 1,
  muted: false,
  // Audio playback state
  currentTrack: null,      // e.g. "009.mp3" or "__tts__"
  sliceEnd: null,          // stop time in seconds for word/sentence slice
  sliceStart: null,        // start time in seconds for repeat
  sliceLoop: false,
  activeLineId: null,
  activeVocabId: null,
  abA: null,
  abB: null,
  watchTimer: null,
  noteSaveTimer: null,
  notesEditor: null,
  pendingNotesLessonId: null,
  loadedNotesLessonId: null,
  vocabListRenderLimit: 60,
  _vocabSrsPromise: null,
  _vocabSrsFetchedAt: 0,
  _vocabSearchTimer: null,
  isLoadingNotes: false,
  foldedRegions: new Set(),
  foldRaf: null,
  // Mistakes & Quiz Studio state
  mistakes: [],
  mistakesFilter: "pending",
  mistakesReviewScope: "all",
  quizResults: {},
  lessonQuizCache: {},
  quizMode: false,
  quizSession: null,
  // Drills Hub state
  drills: [],
  drillsLoaded: false,
  drillsHubMode: false,
  drillsFilter: "all",
  drillsUnitFilter: "all",
  lastSelectionRect: null,
  translateData: null,
  lastSelectionText: "",
  // AI Custom Reading Studio state
  aiReadingMode: false,
  // Translation Practice Studio (中译法实战) state
  translationMode: false,
  translationSets: [],
  activeTranslationSetId: null,
  translationHistoryTab: "todo", // "todo" | "done"
  // Dictation Studio (默写：动词变位 / 代词 / 每课短语)
  dictationMode: false,
  dictationTab: "verbs", // "verbs" | "pronouns" | "phrases"
  dictationIncludeExtraVerbs: false,
  dictationOnlyWrongCards: false,
  dictationHistory: { attempts: [], cell_stats: {} },
  dictationInputs: { verbs: {}, pronouns: {}, phrases: {} },
  dictationLastResult: { verbs: null, pronouns: null, phrases: null },
  dictationLastFocusKey: null,
  dictationExpandedAttempts: {},
  dictationPhrasesLessons: [],
  dictationPhraseLesson: "",
  dictationPhraseLimit: 15, // 15 or 0 (all)
  dictationPhraseSeed: 0,
  dictationPhraseHints: {},
  // Phrasebook Studio (短语本：按课遮罩背诵 / 翻卡 / 连播)
  phrasebookMode: false,
  phrasebookLessons: [],
  phrasebookMastery: {},
  phrasebookLesson: "",
  phrasebookView: "list", // "list" | "card"
  phrasebookMask: "show", // "show" | "hide_fr" | "hide_prep"
  phrasebookFilter: "all", // "all" | "unmastered" | "wrong"
  phrasebookRevealed: {},
  phrasebookAddOpen: false,
  phrasebookCardQueue: [],
  phrasebookCardIdx: 0,
  phrasebookCardFlipped: false,
  phrasebookAutoPlay: false,
  phrasebookAutoPlaySeq: 0,
  phrasebookAutoPlayIdx: -1,
  phrasebookAutoPlayTimer: null,
  translationEditor: null,
  translationSaveTimer: null,
  translationLoading: false,
  translationProfile: null,
  translationAiConfig: null,
  translationTrack: "sentence", // "sentence" | "phrase"
  translationConfigOpen: false,
  translationQuickLesson: "",
  translationSettings: {
    level_mode: "l1_drill",
    focus: "mixed",
    max_lesson_id: "",
    grammar_min: "",
    grammar_max: "",
    phrase_min: "",
    phrase_max: "",
    custom_note: "",
  },
  translationPhraseSettings: {
    level_mode: "phrase_flex",
    focus: "mixed",
    max_lesson_id: "",
    grammar_min: "",
    grammar_max: "",
    phrase_min: "",
    phrase_max: "",
    custom_note: "",
  },
  activeTranslationSetByTrack: { sentence: null, phrase: null },
  translationTimerSec: 0,
  translationTimerLeft: 0,
  translationTimerHandle: null,
  translationShowRefs: false,
  translationRevealedHints: {},
  translationHintsAllOpen: false,
  translationAutoGenTried: false,
  translationAutoGenTriedByTrack: { sentence: false, phrase: false },
  translationAutoGenTriggeredSets: new Set(),
  translationBgGenerating: false,
  formatPainter: { active: false, locked: false, targetKey: null, marks: [] },
  aiView: "studio", // "studio" | "reader"
  aiTab: "chat",    // "chat" | "history"
  aiConfigOpen: false,
  aiConfig: null,
  aiConfigDraft: null,
  aiProfile: null,
  aiCliStatus: {},
  aiReadings: [],
  aiActiveReading: null,
  aiShowZh: false,
  aiReadingAnswers: {},
  aiSettings: {
    max_lesson_id: "",
    comprehension_pct: 60,
    length: "short",
    include_mistakes: true,
    include_notes: true,
    include_vocab: true,
  },
  aiChatMessages: [],
  aiChatDraft: "",
  aiChatBusy: false,
  aiGenerateBusy: false,
  aiTestState: null,
  // Left Rail & Standalone Modes
  activeSidebarPanel: "notes", // "mistakes" | "notes" | "organized-notes"
  organizedNotes: null,
  orgNotesMode: "topic", // "topic" | "lesson"
  orgNotesLesson: "L01",
  orgNotesFollowLesson: false,
  orgHighlightBlockId: null,
  orgNotesFilter: "all",
  orgNotesSearch: "",
  orgNotesEditingId: null,
  orgNotesAllOpen: true,
  orgNotesOpenMap: {},
  orgNotesFullMode: false,
  dailyPlanMode: false,
  vocabStudioMode: false,
  vocabStudioTab: "practice", // "practice" | "list"
  vocabSrsData: null,
  vocabSrsLoading: false,
  vocabSrsQueue: [],
  vocabSrsIdx: 0,
  vocabSrsScope: "due_and_new", // "due_and_new" | "due" | "weak" | "all"
  vocabCardState: {
    input: "",
    selectedGender: "",
    hintLen: 0,
    status: "editing", // "editing" | "synonym" | "retype" | "passed" | "gender_wrong" | "wrong" | "revealed"
    feedback: null,
    graded: false,
    requeuedOnce: false,
  },
  vocabListSearch: "",
  vocabListFilter: "all",
  vocabListSort: "added_asc", // "added_asc" | "added_desc"
  vocabAddOpen: false,
  vocabEditId: null,
  vocabAiEnriching: false,
  ttsPrecacheBusy: false,
  ttsPrecacheLabel: "",
  ttsPrecacheAbort: false,
  trackTranscripts: {},
  activeTranscriptFile: null,
  activeTranscriptAnchor: null,
  selectionAutoSpeak: localStorage.getItem("nf_sel_auto_speak") !== "0",
  // TCF Canada NCLC 5 Sprint Center state
  tcfMode: false,
  tcfTab: "srs", // "srs" | "speaking"
  tcfConfigOpen: false,
  tcfSpeechConfig: { configured: false, azure_key_masked: "", azure_region: "canadacentral", locale: "fr-CA" },
  tcfPlayingKey: null,
  // SRS state
  tcfSrsSource: "vocab_a1", // "vocab_a1" | "a1_300" | "vocab" | "tcf"
  tcfSrsFrontMode: localStorage.getItem("nf_tcf_srs_front_mode") || "smart", // "smart" | "text" | "blind"
  tcfSrsTheme: "all",
  tcfSrsThemes: [],
  tcfSrsToday: null,
  tcfSrsQueue: [],
  tcfSrsIdx: 0,
  tcfSrsFlipped: false,
  tcfSrsRate: 1.0,
  tcfSrsLoading: false,
  tcfSrsBusy: false,
  // Speaking state
  tcfSpeakingPack: null,
  tcfSpeakingLoading: false,
  tcfSpeakTab: "t1", // "t1" | "t2" | "t3"
  tcfT1IntroOpen: false,
  tcfT1Idx: 0,
  tcfT1ShowPrompt: false,
  tcfT1ModelOpen: false,
  tcfT2DimOpen: false,
  tcfT2DimReg: "vous", // "vous" | "tu"
  tcfT2Idx: 0,
  tcfT2Phase: 1, // 1 = prep 2:00, 2 = speak 3:30
  tcfT2ModelOpen: false,
  tcfT3ExamMode: false,
  tcfT3FrameOpen: false,
  tcfT3ReasonsOpen: false,
  tcfT3Idx: 0,
  tcfT3ModelOpen: false,
  // Timer & Recorder state
  tcfTimerSeconds: 120,
  tcfTimerRunning: false,
  tcfRecActiveKey: null,
  tcfRecAssessMode: false,
  tcfRecAssessingKey: null,
  tcfRecordings: {},   // { [key]: { url, blob } }
  tcfAssessments: {},  // { [key]: { ...apiResult, savedMistake?: boolean, refText?: string } }
  // Progress & Roadmap state (Tab C)
  tcfProgressData: null,
  tcfProgressLoading: false,
  tcfProgressSubTab: "daily", // "daily" | "sprint" | "roadmap"
  tcfSelectedDate: "",
  tcfExamFormOpen: true,
  tcfExamDraft: { date: "", source: "Réussir TCF", co: "", eo: "", ce: "", ee: "", note: "" },
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const audioEl = $("#audio-el");
const quizAudioEl = new Audio();
let quizAudioTimer = null;
const tcfAudioEl = new Audio();
let tcfTimerInterval = null;
let tcfMediaRecorder = null;
let tcfMediaStream = null;

const THEME_PRESETS = {
  light: {
    preset: "light",
    bg: "#fafbfd",
    surface: "#ffffff",
    ink: "#182635",
    accent: "#0b6fa4",
    scanBrightness: 1.0,
  },
  dark: {
    preset: "dark",
    bg: "#11161d",
    surface: "#18202a",
    ink: "#dce5ef",
    accent: "#4ea8de",
    scanBrightness: 0.82,
  },
  midnight: {
    preset: "midnight",
    bg: "#0a0d12",
    surface: "#131820",
    ink: "#d4dee8",
    accent: "#60b6f0",
    scanBrightness: 0.78,
  },
  sepia: {
    preset: "sepia",
    bg: "#f3ede2",
    surface: "#fbf7ee",
    ink: "#2b241d",
    accent: "#0e6b8a",
    scanBrightness: 0.96,
  },
};

function hexToRgb(hex) {
  const h = String(hex || "#000000").replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
}

function mixHex(hexA, hexB, weightB) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w1 = 1 - weightB;
  return rgbToHex(r1 * w1 + r2 * weightB, g1 * w1 + g2 * weightB, b1 * w1 + b2 * weightB);
}

function isDarkHex(hex) {
  const [r, g, b] = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.45;
}

function loadSavedTheme() {
  try {
    const raw = localStorage.getItem("nf_theme_v1");
    if (raw) return { ...THEME_PRESETS.light, ...JSON.parse(raw) };
  } catch (_) {}
  return { ...THEME_PRESETS.light };
}

let currentTheme = loadSavedTheme();

function applyTheme(cfg, save = true) {
  currentTheme = { ...currentTheme, ...cfg };
  const root = document.documentElement;
  const { bg, surface, ink, accent, scanBrightness } = currentTheme;
  const dark = isDarkHex(bg);

  root.classList.add("theme-switching");
  root.dataset.themeMode = dark ? "dark" : "light";
  root.style.setProperty("--bg-page", bg);
  root.style.setProperty("--bg-surface", surface);
  root.style.setProperty("--ink", ink);
  root.style.setProperty("--cerulean", accent);

  // Derive harmonious companion tokens automatically
  root.style.setProperty("--ink-muted", mixHex(ink, bg, 0.34));
  root.style.setProperty("--ink-subtle", mixHex(ink, bg, 0.52));
  root.style.setProperty("--border", mixHex(surface, ink, dark ? 0.14 : 0.11));
  root.style.setProperty("--border-strong", mixHex(surface, ink, dark ? 0.24 : 0.2));
  root.style.setProperty("--bg-sky", mixHex(surface, accent, dark ? 0.16 : 0.09));
  root.style.setProperty("--bg-sky-strong", mixHex(surface, accent, dark ? 0.28 : 0.18));
  root.style.setProperty("--cerulean-dark", dark ? mixHex(accent, "#ffffff", 0.22) : mixHex(accent, "#000000", 0.22));
  root.style.setProperty("--cerulean-line", mixHex(surface, accent, dark ? 0.42 : 0.32));
  root.style.setProperty("--bg-amber-soft", dark ? mixHex(surface, "#d97a1e", 0.14) : "#fff6ea");
  root.style.setProperty("--border-amber", dark ? mixHex(surface, "#d97a1e", 0.4) : "#f0cfa4");
  root.style.setProperty("--ink-amber", dark ? "#f5b067" : "#b45d0e");
  root.style.setProperty("--ink-amber-body", dark ? "#f0c896" : "#7c4a12");
  root.style.setProperty("--bg-scan-pane", mixHex(bg, ink, dark ? 0.06 : 0.07));
  root.style.setProperty("--bg-img-frame", mixHex(surface, accent, dark ? 0.12 : 0.1));
  root.style.setProperty("--bg-tts-pill", mixHex(surface, ink, dark ? 0.12 : 0.06));
  root.style.setProperty("--bg-native-pill", dark ? mixHex(surface, "#1e8756", 0.26) : "#e6f6ee");
  root.style.setProperty("--bg-rose-soft", dark ? mixHex(surface, "#c23b67", 0.2) : "#fdf0f5");
  root.style.setProperty("--border-rose", dark ? mixHex(surface, "#c23b67", 0.45) : "#f2c2d2");
  root.style.setProperty("--ink-rose", dark ? "#f598b4" : "#b22854");
  root.style.setProperty("--bg-green-soft", dark ? mixHex(surface, "#1e8756", 0.2) : "#e7f6ee");
  root.style.setProperty("--border-green", dark ? mixHex(surface, "#1e8756", 0.45) : "#b5e3cc");
  root.style.setProperty("--ink-green", dark ? "#6fe0a8" : "#156e45");
  root.style.setProperty("--purple-soft", dark ? mixHex(surface, "#8b5cf6", 0.22) : "#f4effb");
  root.style.setProperty("--scan-brightness", String(scanBrightness ?? (dark ? 0.82 : 1)));
  root.style.setProperty("--img-brightness", String(dark ? Math.min(0.92, (scanBrightness ?? 0.82) + 0.08) : 1));

  // Sync UI controls if already mounted
  const qBtn = $("#btn-theme-quick");
  if (qBtn) qBtn.textContent = dark ? "☀" : "🌙";
  $$(".tp-preset").forEach((b) => b.classList.toggle("active", b.dataset.preset === currentTheme.preset));
  if ($("#cp-bg")) {
    $("#cp-bg").value = bg;
    $("#hex-bg").textContent = bg.toUpperCase();
    $("#cp-surface").value = surface;
    $("#hex-surface").textContent = surface.toUpperCase();
    $("#cp-ink").value = ink;
    $("#hex-ink").textContent = ink.toUpperCase();
    $("#cp-accent").value = accent;
    $("#hex-accent").textContent = accent.toUpperCase();
    const br = scanBrightness ?? 1;
    $("#tp-bright").value = String(br);
    $("#tp-bright-val").textContent = `${Math.round(br * 100)}%`;
  }

  // Sync Toast UI Editor dark/light class if initialized
  document.querySelectorAll("#notes-editor-host .toastui-editor-defaultUI, #tr-editor-host .toastui-editor-defaultUI").forEach((tuiUi) => {
    tuiUi.classList.toggle("toastui-editor-dark", dark);
  });

  if (save) {
    localStorage.setItem("nf_theme_v1", JSON.stringify(currentTheme));
  }

  void root.offsetHeight;
  requestAnimationFrame(() => {
    root.classList.remove("theme-switching");
  });
}

/* ==================== Utilities ==================== */
function fmtTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

let toastTimer = null;
function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 1900);
}

function getWordNativeInfo(word) {
  const k = word.toLowerCase().replace(/’/g, "'").trim();
  const stripped = k.replace(/^[smtlcdjn]'/i, "");
  for (const wmap of [state.lesson?.word_audio_map, state.globalWordAudio]) {
    if (!wmap) continue;
    if (wmap[k]) return wmap[k];
    if (stripped && wmap[stripped]) return wmap[stripped];
  }
  return null;
}

/**
 * Wrap French words in clickable <span class="fr-word"> while preserving
 * exact whitespace & punctuation so copying text stays 100% clean.
 */
function renderTrackScriptBtnHtml(file, isInline = false) {
  if (!file || !state.trackTranscripts || !state.trackTranscripts[file]) return "";
  const isAct = state.activeTranscriptFile === file;
  return `<button class="track-script-btn${isInline ? " inline-script-btn" : ""}${isAct ? " active" : ""}" data-script-file="${escapeHtml(file)}" title="查看附录听力文本" type="button">${isInline ? "文本" : "📄 文本"}</button>`;
}

function linkifyInlineTrackRefs(html) {
  const s = String(html || "");
  if (!/[▶►▷▸]/.test(s)) return s;
  const trackLabelMap = new Map();
  for (const t of state.lesson?.audio_tracks || []) {
    if (t && t.file) trackLabelMap.set(t.file, t.label || t.file.replace(".mp3", ""));
  }
  const rx = /[▶►▷▸]\s*(\d{1,3}(?:\s*[-–—~、,/]\s*\d{1,3})*)/g;
  return s.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, text) => {
    if (tag) return tag;
    return text.replace(rx, (_, numSpec) => {
      let nums = [];
      if (/[-–—~]/.test(numSpec)) {
        const parts = numSpec.split(/[-–—~]/).map((x) => parseInt(x.trim(), 10));
        if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1]) && parts[1] >= parts[0] && parts[1] - parts[0] <= 10) {
          for (let n = parts[0]; n <= parts[1]; n++) nums.push(n);
        } else {
          nums = parts.filter((n) => Number.isFinite(n));
        }
      } else {
        nums = numSpec
          .split(/[、,/]/)
          .map((x) => parseInt(x.trim(), 10))
          .filter((n) => Number.isFinite(n));
      }
      if (!nums.length) return _;
      return nums
        .map((n) => {
          const padded = String(n).padStart(3, "0");
          const file = `${padded}.mp3`;
          const label = trackLabelMap.get(file) || `${padded} · 教材原声`;
          const disp = n < 10 ? `0${n}` : String(n);
          const playBtn = `<button class="audio-chip inline-track-chip" data-file="${escapeHtml(file)}" data-label="${escapeHtml(label)}" title="播放教材原声 ${escapeHtml(file)}" type="button">▶ ${escapeHtml(disp)}</button>`;
          const scriptBtn = renderTrackScriptBtnHtml(file, true);
          return scriptBtn ? `<span class="track-chip-group">${playBtn}${scriptBtn}</span>` : playBtn;
        })
        .join(" ");
    });
  });
}

function tokenizeFrenchHtml(text) {
  const regex = /([A-Za-zÀ-ÖØ-öø-ÿŒœ]+(?:['’][A-Za-zÀ-ÖØ-öø-ÿŒœ]+)?(?:-[A-Za-zÀ-ÖØ-öø-ÿŒœ]+)*)/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) {
      out += escapeHtml(text.slice(last, m.index));
    }
    const token = m[0];
    const hasNative = !!getWordNativeInfo(token);
    out += `<span class="fr-word${hasNative ? " has-native" : ""}" data-word="${escapeHtml(token)}">${escapeHtml(token)}</span>`;
    last = m.index + token.length;
  }
  if (last < text.length) {
    out += escapeHtml(text.slice(last));
  }
  return linkifyInlineTrackRefs(out);
}

function countFrenchWords(text) {
  const m = String(text || "").match(/[A-Za-zÀ-ÖØ-öø-ÿŒœ]{2,}/g);
  return m ? m.length : 0;
}

function stripNonFrenchForSpeech(text) {
  return String(text || "")
    .replace(/[▶►▷▸]\s*\d{1,3}(?:\s*[-–—~、,/]\s*\d{1,3})*/g, " ")
    .replace(/[\u4e00-\u9fff〈〉《》「」【】（）()[\]]+/g, " ")
    .replace(/^[\s\-–—•·0-9.a-z]\s*[.)]?\s*(?=[A-ZÀ-ÖØ-Þ])/u, (m) => (/^[–—\-•·\s]+$/.test(m) ? "" : m))
    .replace(/^[\s\-–—•·]+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Split mixed French + Chinese text into playable French sentence + optional Chinese translation/prefix.
 */
function splitFrZhLine(text) {
  const s = String(text || "").trim();
  const hasCjk = /[\u4e00-\u9fff]/.test(s);
  const frCount = countFrenchWords(s);
  // Skip bare fill-in-the-blank templates or phonetic brackets like "un arbre [ ]"
  if (frCount < 2 || /\[\s*\]/.test(s)) {
    return { kind: "raw", raw: s };
  }
  if (!hasCjk) {
    return { kind: "fr", fr: s, zh: "", speak: stripNonFrenchForSpeech(s) };
  }
  // Pattern B: Chinese explanation/label followed by colon and French sentence (e.g., "描述普遍真理：Tous les hommes sont égaux.")
  const mZhFirst = s.match(/^([\u4e00-\u9fff][^:：]*[:：])\s*(.+)$/);
  if (mZhFirst && countFrenchWords(mZhFirst[2]) >= 2) {
    const frPart = mZhFirst[2].trim();
    return {
      kind: "zh_fr",
      prefixZh: mZhFirst[1].trim(),
      fr: frPart,
      speak: stripNonFrenchForSpeech(frPart),
    };
  }
  // Pattern A: French sentence followed by Chinese translation (e.g., "– Ce sont de grands arbres. 这是些高大的树。")
  const idxCjk = s.search(/[\u4e00-\u9fff〈《]/);
  if (idxCjk > 4) {
    const frPart = s.slice(0, idxCjk).trim();
    const zhPart = s.slice(idxCjk).trim();
    if (countFrenchWords(frPart) >= 2) {
      return {
        kind: "fr_zh",
        fr: frPart,
        zh: zhPart,
        speak: stripNonFrenchForSpeech(frPart),
      };
    }
  }
  return { kind: "raw", raw: s };
}

function renderBlockImages(images) {
  if (!images || !images.length) return "";
  return `<div class="block-images-grid">
    ${images
      .map(
        (im) => `<figure class="block-img-card" style="margin:0">
          <img class="zoomable-img" src="${escapeHtml(im.src)}" alt="${escapeHtml(im.caption || "教材插图")}" data-caption="${escapeHtml(im.caption || "")}" onerror="this.closest('.block-img-card')?.remove()" />
          ${im.caption ? `<figcaption class="block-img-cap">${escapeHtml(im.caption)}</figcaption>` : ""}
        </figure>`
      )
      .join("")}
  </div>`;
}

/* ==================== Audio Engine (Dual Native MP3 + Edge TTS) ==================== */
function setDeckStatus(badgeText, badgeKind, title) {
  const b = $("#deck-badge");
  b.textContent = badgeText;
  b.className = "source-badge" + (badgeKind ? ` ${badgeKind}` : "");
  $("#deck-title").textContent = title;
}

function clearSliceWatcher() {
  if (state.watchTimer) {
    clearInterval(state.watchTimer);
    state.watchTimer = null;
  }
}

function startPrecisionWatcher() {
  clearSliceWatcher();
  state.watchTimer = setInterval(() => {
    if (audioEl.paused) return;
    const t = audioEl.currentTime;

    // 1. A-B interval loop takes priority
    if (state.abA !== null && state.abB !== null && state.abB > state.abA) {
      if (t >= state.abB) {
        audioEl.currentTime = state.abA;
        return;
      }
    }

    // 2. Active word/sentence slice end-stop
    if (state.sliceEnd !== null && t >= state.sliceEnd) {
      if (state.sliceLoop && state.sliceStart !== null) {
        audioEl.currentTime = state.sliceStart;
      } else {
        audioEl.pause();
        state.sliceEnd = null;
        clearActiveHighlights();
      }
    }

    // 3. Live karaoke sentence sync when playing a full dialogue MP3
    syncActiveDialogueLine(t);
    updateSeekUI();
  }, 30);
}

function clearActiveHighlights() {
  $$(".dline.active-line").forEach((el) => el.classList.remove("active-line"));
  $$(".vocab-row.active-vocab").forEach((el) => el.classList.remove("active-vocab"));
  $$(".fr-word.speaking").forEach((el) => el.classList.remove("speaking"));
}

function syncActiveDialogueLine(t) {
  if (!state.lesson || !state.currentTrack || state.currentTrack === "__tts__") return;
  let matchedId = null;

  // Support both legacy v1 dialogues and schema_version 2 pages/blocks
  if (state.lesson.schema_version === 2) {
    const pg = (state.lesson.pages || [])[state.currentPageIdx];
    for (const blk of pg?.blocks || []) {
      if (blk.audio_file !== state.currentTrack) continue;
      if (blk.type === "dialogue" || blk.type === "transcription") {
        for (const line of blk.lines || []) {
          if (line.start !== null && line.end !== null && t >= line.start && t <= line.end) {
            matchedId = line.id;
            break;
          }
        }
      } else if (blk.type === "savoir_dire") {
        for (const grp of blk.groups || []) {
          for (const line of grp.lines || []) {
            if (line.start !== null && line.end !== null && t >= line.start && t <= line.end) {
              matchedId = line.id;
              break;
            }
          }
        }
      }
      if (matchedId) break;
    }
  } else if (state.lesson.dialogues) {
    for (const dlg of state.lesson.dialogues) {
      if (dlg.audio_file !== state.currentTrack) continue;
      for (const line of dlg.lines) {
        if (line.start !== null && line.end !== null && t >= line.start && t <= line.end) {
          matchedId = line.id;
          break;
        }
      }
    }
  }

  if (matchedId !== state.activeLineId) {
    state.activeLineId = matchedId;
    $$(".dline.active-line").forEach((el) => el.classList.remove("active-line"));
    if (matchedId) {
      const el = document.querySelector(`.dline[data-line-id="${matchedId}"]`);
      if (el) el.classList.add("active-line");
    }
  }
}

function updateAudioChipsUI() {
  $$(".audio-chip").forEach((chip) => {
    chip.classList.toggle("playing", chip.dataset.file === state.currentTrack && !audioEl.paused);
  });
}

function playTrack(filename, label, opts = {}) {
  const { start = 0, end = null, loop = false, badge = "原版 MP3", badgeKind = "native", source = "book" } = opts;
  const url = source === "drill" ? `/api/drill-audio/${encodeURIComponent(filename)}` : `/audio/${encodeURIComponent(filename)}`;
  const sameTrack = state.currentTrack === filename && audioEl.src.endsWith(url);

  // Reset A-B when switching tracks
  if (!sameTrack) {
    clearAB();
  }

  state.currentTrack = filename;
  state.sliceStart = start;
  state.sliceEnd = end;
  state.sliceLoop = loop;
  $("#btn-repeat").classList.toggle("active", !!loop);

  setDeckStatus(badge, badgeKind, label);

  const startAndPlay = () => {
    audioEl.playbackRate = state.playbackRate;
    try {
      audioEl.currentTime = Math.max(0, start);
    } catch (_) {}
    audioEl.play().catch((err) => {
      console.warn("Audio play blocked:", err);
    });
    startPrecisionWatcher();
    updateAudioChipsUI();
  };

  if (sameTrack && audioEl.readyState >= 1) {
    startAndPlay();
  } else {
    audioEl.src = url;
    audioEl.load();
    audioEl.addEventListener("loadedmetadata", startAndPlay, { once: true });
  }
}

function playTTS(text, labelOverride = null, wordEl = null) {
  const clean = text.trim();
  if (!clean) return;
  clearAB();
  state.currentTrack = "__tts__";
  state.sliceStart = 0;
  state.sliceEnd = null;
  state.sliceLoop = false;
  $("#btn-repeat").classList.remove("active");

  setDeckStatus("法语朗读", "tts", labelOverride || clean);

  if (wordEl) {
    clearActiveHighlights();
    wordEl.classList.add("speaking");
  }

  const url = `/api/tts?text=${encodeURIComponent(clean)}&voice=${encodeURIComponent(state.voice)}`;
  audioEl.src = url;
  audioEl.playbackRate = state.playbackRate;
  audioEl.play().catch((err) => console.warn("TTS play error:", err));
  startPrecisionWatcher();
  updateAudioChipsUI();
}

const prefetchedTtsKeys = new Set();
let ttsPrefetchQueue = [];
let ttsPrefetchRunning = false;

function enqueueTtsPrefetch(texts, voice = state.voice) {
  const v = voice || state.voice || "fr-FR-DeniseNeural";
  for (const raw of texts || []) {
    const clean = String(raw || "").trim();
    if (!clean) continue;
    const key = `${v}::${clean.toLowerCase()}`;
    if (prefetchedTtsKeys.has(key)) continue;
    if (ttsPrefetchQueue.some((it) => it.key === key)) continue;
    ttsPrefetchQueue.push({ key, text: clean, voice: v });
  }
  if (ttsPrefetchQueue.length > 16) {
    ttsPrefetchQueue = ttsPrefetchQueue.slice(-16);
  }
  drainTtsPrefetchQueue();
}

async function drainTtsPrefetchQueue() {
  if (ttsPrefetchRunning) return;
  ttsPrefetchRunning = true;
  try {
    while (ttsPrefetchQueue.length > 0) {
      const item = ttsPrefetchQueue.shift();
      if (!item || prefetchedTtsKeys.has(item.key)) continue;
      prefetchedTtsKeys.add(item.key);
      const url = `/api/tts?text=${encodeURIComponent(item.text)}&voice=${encodeURIComponent(item.voice)}`;
      try {
        await fetch(url, { priority: "low" });
      } catch (_) {
        prefetchedTtsKeys.delete(item.key);
      }
    }
  } finally {
    ttsPrefetchRunning = false;
  }
}

function prefetchVocabUpcoming() {
  const q = state.vocabSrsQueue || [];
  const idx = Number(state.vocabSrsIdx || 0);
  const cur = q[idx];
  const texts = [];
  if (cur) {
    const expected = state.vocabCardState?.articleTask?.expectedDisplay;
    if (expected) texts.push(normalizeVocabTtsText(cur, expected));
    const bare = cur.speak || cur.canonical || cur.word;
    if (bare) texts.push(normalizeVocabTtsText(cur, bare));
    const fullReveal = getVocabRevealSpeechText(cur, expected || "", state.vocabCardState?.articleTask || null);
    if (fullReveal) texts.push(normalizeVocabTtsText(cur, fullReveal));
  }
  for (let i = idx + 1; i <= Math.min(q.length - 1, idx + 3); i++) {
    const c = q[i];
    if (!c) continue;
    const bare = c.speak || c.canonical || c.word;
    if (bare) texts.push(normalizeVocabTtsText(c, bare));
    const fullReveal = getVocabRevealSpeechText(c, "", null);
    if (fullReveal) texts.push(normalizeVocabTtsText(c, fullReveal));
  }
  if (texts.length) enqueueTtsPrefetch(texts, state.voice);
}

function prefetchTcfSrsUpcoming() {
  const q = state.tcfSrsQueue || [];
  const idx = Number(state.tcfSrsIdx || 0);
  const texts = [];
  const cur = q[idx];
  if (cur && (cur.speak_word || cur.word)) {
    texts.push(cur.speak_word || cur.word);
  }
  for (let i = idx + 1; i <= Math.min(q.length - 1, idx + 3); i++) {
    const c = q[i];
    if (!c) continue;
    const sent = c.speak_sentence || c.sentence_fr;
    const word = c.speak_word || c.word;
    if (sent) texts.push(sent);
    if (word && word !== sent) texts.push(word);
  }
  if (texts.length) enqueueTtsPrefetch(texts, state.voice);
}

async function runBatchTtsPreCache(texts, onUpdate) {
  if (state.ttsPrecacheBusy) {
    state.ttsPrecacheAbort = true;
    showToast("正在停止预缓存…");
    return;
  }
  const unique = [...new Set((texts || []).map((t) => String(t || "").trim()).filter(Boolean))];
  if (!unique.length) {
    showToast("当前列表没有可预缓存的法语音频");
    return;
  }
  const voice = state.voice || "fr-FR-DeniseNeural";
  state.ttsPrecacheBusy = true;
  state.ttsPrecacheAbort = false;
  let done = 0;
  let cachedTotal = 0;
  let genTotal = 0;
  const chunkSize = 12;

  try {
    for (let i = 0; i < unique.length; i += chunkSize) {
      if (state.ttsPrecacheAbort) break;
      const chunk = unique.slice(i, i + chunkSize);
      state.ttsPrecacheLabel = `缓存 ${done}/${unique.length}`;
      if (typeof onUpdate === "function") onUpdate();
      const res = await fetch("/api/tts/prefetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts: chunk, voice }),
      });
      if (res.ok) {
        const d = await res.json();
        cachedTotal += Number(d.already_cached || 0);
        genTotal += Number(d.generated || 0);
      }
      done = Math.min(unique.length, i + chunk.length);
      state.ttsPrecacheLabel = `缓存 ${done}/${unique.length}`;
      if (typeof onUpdate === "function") onUpdate();
    }
    if (state.ttsPrecacheAbort) {
      showToast(`已停止预缓存（已完成 ${done}/${unique.length}）`);
    } else {
      showToast(`离线音频预缓存完成：共 ${unique.length} 条（已有 ${cachedTotal} · 新合成 ${genTotal}）`);
    }
  } catch (err) {
    console.warn("Batch TTS precache error:", err);
    showToast("预缓存中断，请稍后重试");
  } finally {
    state.ttsPrecacheBusy = false;
    state.ttsPrecacheAbort = false;
    state.ttsPrecacheLabel = "";
    if (typeof onUpdate === "function") onUpdate();
  }
}

function hideWordTooltip() {
  const tip = $("#word-tooltip");
  if (tip) tip.hidden = true;
  state.tooltipWord = null;
  state.tooltipAnchor = null;
}

function positionWordTooltip(anchorEl) {
  const tip = $("#word-tooltip");
  if (!tip || !anchorEl) return;
  const rect = anchorEl.getBoundingClientRect();
  tip.hidden = false;
  const tw = tip.offsetWidth || 180;
  const th = tip.offsetHeight || 62;
  let left = rect.left + rect.width / 2 - tw / 2;
  left = Math.max(12, Math.min(window.innerWidth - tw - 12, left));
  let top = rect.top - th - 8;
  if (top < 58) {
    top = rect.bottom + 8;
  }
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
}

async function showWordTooltip(word, anchorEl, sourceKind = "tts") {
  if (!anchorEl) return;
  const clean = String(word || "").trim();
  if (!clean) return;
  state.tooltipWord = clean;
  state.tooltipAnchor = anchorEl;

  $("#wt-word").textContent = clean;
  const badge = $("#wt-badge");
  badge.textContent = sourceKind === "native" ? "原声" : "法语";
  badge.className = "wt-badge" + (sourceKind === "native" ? " native" : "");

  const isSaved = state.vocabBook.some((v) => v.word.toLowerCase() === clean.toLowerCase());
  const saveBtn = $("#wt-save");
  saveBtn.textContent = isSaved ? "★" : "☆";
  saveBtn.classList.toggle("saved", isSaved);

  const key = clean.toLowerCase().replace(/’/g, "'");
  let ipa = state.bookIpaMap[key] || null;
  if (!ipa && key === "est-ce") ipa = "[ɛs]";
  if (!ipa && key === "qu'est-ce") ipa = "[kɛs]";
  $("#wt-ipa").textContent = ipa || "查询音标…";
  positionWordTooltip(anchorEl);

  if (!ipa) {
    try {
      const r = await fetch(`/api/ipa?word=${encodeURIComponent(clean)}`);
      const data = await r.json();
      if (state.tooltipWord === clean) {
        if (data.ipa) {
          state.bookIpaMap[key] = data.ipa;
          $("#wt-ipa").textContent = data.ipa;
        } else {
          $("#wt-ipa").textContent = "（专名/无音标）";
        }
        positionWordTooltip(anchorEl);
      }
    } catch (_) {
      if (state.tooltipWord === clean) {
        $("#wt-ipa").textContent = "—";
      }
    }
  }
}

function speakWord(word, wordEl = null) {
  const native = getWordNativeInfo(word);
  if (native && native.track && native.start !== null && native.end !== null) {
    if (wordEl) {
      clearActiveHighlights();
      wordEl.classList.add("speaking");
      showWordTooltip(word, wordEl, "native");
    }
    playTrack(native.track, `${word}（教材原声）`, {
      start: native.start,
      end: native.end,
      loop: false,
      badge: "原声切片",
      badgeKind: "native",
    });
  } else {
    if (wordEl) {
      showWordTooltip(word, wordEl, "tts");
    }
    playTTS(word, `${word}（Edge 法语）`, wordEl);
  }
}

function updateSeekUI() {
  const dur = audioEl.duration;
  const cur = audioEl.currentTime;
  $("#time-cur").textContent = fmtTime(cur);
  $("#time-dur").textContent = fmtTime(dur);
  if (Number.isFinite(dur) && dur > 0) {
    const pct = Math.min(100, Math.max(0, (cur / dur) * 100));
    $("#seek-fill").style.width = `${pct}%`;
    $("#seek-thumb").style.left = `${pct}%`;

    const abEl = $("#seek-ab-range");
    if (state.abA !== null && state.abB !== null && state.abB > state.abA) {
      abEl.hidden = false;
      abEl.style.left = `${(state.abA / dur) * 100}%`;
      abEl.style.width = `${((state.abB - state.abA) / dur) * 100}%`;
    } else {
      abEl.hidden = true;
    }
  }
}

function clearAB() {
  state.abA = null;
  state.abB = null;
  $("#btn-ab-a").classList.remove("ab-active");
  $("#btn-ab-b").classList.remove("ab-active");
  $("#btn-ab-clear").hidden = true;
  $("#seek-ab-range").hidden = true;
}

audioEl.addEventListener("play", () => {
  if (!quizAudioEl.paused) stopQuizAudio();
  $("#btn-play").textContent = "❚❚";
  startPrecisionWatcher();
  updateAudioChipsUI();
});

audioEl.addEventListener("pause", () => {
  $("#btn-play").textContent = "▶";
  updateAudioChipsUI();
});

audioEl.addEventListener("ended", () => {
  $("#btn-play").textContent = "▶";
  if (state.sliceLoop && state.sliceStart !== null) {
    audioEl.currentTime = state.sliceStart;
    audioEl.play().catch(() => {});
  } else {
    clearActiveHighlights();
    updateAudioChipsUI();
  }
});

audioEl.addEventListener("timeupdate", updateSeekUI);
audioEl.addEventListener("loadedmetadata", updateSeekUI);

/* ==================== TOC & Sidebar ==================== */
async function loadToc() {
  const res = await fetch("/api/toc");
  state.toc = await res.json();
  state.flatLessons = [];
  for (const u of state.toc.units) {
    for (const item of u.items) {
      state.flatLessons.push({ ...item, unit_id: u.id, unit_fr: u.title_fr, unit_zh: u.title_zh });
    }
  }
  renderTocTree();
}

function renderTocTree(filter = "") {
  const q = filter.trim().toLowerCase();
  const container = $("#toc-tree");
  let html = "";

  for (const unit of state.toc.units) {
    const matchedItems = unit.items.filter((it) => {
      if (!q) return true;
      const hay = `${unit.title_fr} ${unit.title_zh} ${it.code} ${it.title_fr} ${it.title_zh} p.${it.book_pages[0]}`.toLowerCase();
      return hay.includes(q);
    });
    if (q && matchedItems.length === 0) continue;

    // Expand Unité 1 by default (or when searching, or when unit contains active lesson)
    const containsActive = matchedItems.some((it) => it.id === state.currentLessonId);
    const collapsed = !q && !containsActive && unit.id !== "U1" && unit.id !== "U0";

    html += `<div class="unit-group${collapsed ? " collapsed" : ""}" data-unit="${unit.id}">`;
    html += `<button class="unit-header" type="button">
      <span>${escapeHtml(unit.title_fr)} <span class="unit-zh">${escapeHtml(unit.title_zh)}</span></span>
      <span class="unit-chevron">▾</span>
    </button>`;
    html += `<div class="unit-items">`;
    for (const it of matchedItems) {
      const isAct = it.id === state.currentLessonId;
      const audioCount = (it.audio_tracks || []).length;
      const qr = state.quizResults[it.id];
      const quizPill = qr
        ? `<span class="pill-quiz ${qr.passed ? "passed" : "attempt"}" title="本课验收最高分 ${qr.best_score}%">${qr.passed ? "✓ " : ""}${qr.best_score}%</span>`
        : "";
      html += `<button class="toc-item${isAct ? " active" : ""}" data-lesson="${it.id}" type="button">
        <span class="toc-item-main">
          <span class="toc-item-title">${escapeHtml(it.code)} · ${escapeHtml(it.title_fr)}</span>
          <span class="toc-item-sub">${escapeHtml(it.title_zh)} · P.${it.book_pages[0]}${it.book_pages[1] !== it.book_pages[0] ? `–${it.book_pages[1]}` : ""}</span>
        </span>
        <span class="toc-item-meta">
          ${quizPill}
          ${it.reflowed ? `<span class="pill-reflow">${escapeHtml(it.badge || "精排")}</span>` : ""}
          ${audioCount ? `<span class="pill-audio" title="${audioCount} 个配套音频">♫${audioCount}</span>` : ""}
        </span>
      </button>`;
    }
    html += `</div></div>`;
  }
  container.innerHTML = html || `<div class="vb-empty">没有匹配的目录项</div>`;
}

/* ==================== Lesson Rendering ==================== */
function renderCurrentLesson() {
  if (!state.lesson) return;
  if (state.lesson.schema_version === 2 && state.lesson.pages?.length) {
    renderSchemaV2Lesson(state.lesson);
  } else if (state.lesson.reflowed) {
    renderReflowedLesson(state.lesson);
  } else {
    renderFallbackLesson(state.lesson);
  }
}

async function loadLesson(lessonId, initialPageIdx = 0) {
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  state.drillsHubMode = false;
  state.quizMode = false;
  state.quizSession = null;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  syncLeftNavRail();
  state.currentLessonId = lessonId;
  state.currentPageIdx = initialPageIdx;
  state.scanPageIdx = initialPageIdx;
  $("#reader-content").innerHTML = `<div class="loading-state">正在加载 ${escapeHtml(lessonId)}…</div>`;

  const [res] = await Promise.all([
    fetch(`/api/lesson/${encodeURIComponent(lessonId)}`),
    fetchLessonQuiz(lessonId),
  ]);
  state.lesson = await res.json();
  const lessonPages = state.lesson?.page_images || state.lesson?.pages || [];
  if (lessonPages.length) {
    const safePage = Math.max(0, Math.min(lessonPages.length - 1, Number(state.currentPageIdx || 0)));
    state.currentPageIdx = safePage;
    state.scanPageIdx = safePage;
  } else {
    state.currentPageIdx = 0;
    state.scanPageIdx = 0;
  }

  // Update breadcrumb & prev/next buttons
  const fullTitleFr = state.lesson.code === state.lesson.title_fr ? state.lesson.title_fr : `${state.lesson.code} · ${state.lesson.title_fr}`;
  $("#crumb-lesson").textContent = `${fullTitleFr} ${state.lesson.title_zh}`.trim();
  const idx = state.flatLessons.findIndex((x) => x.id === lessonId);
  $("#btn-prev").disabled = idx <= 0;
  $("#btn-next").disabled = idx < 0 || idx >= state.flatLessons.length - 1;

  // Highlight in TOC
  renderTocTree($("#toc-search").value);

  // Render main content
  renderCurrentLesson();

  // Update Original Scan Drawer tabs (stays collapsed unless user opened it)
  renderScanDrawerTabs();
  if (state.scanOpen) {
    loadScanPage(state.currentPageIdx);
  }

  // Load lesson notes
  loadLessonNotes(lessonId);
  if (state.orgNotesFollowLesson) {
    state.orgNotesLesson = lessonId;
    if (state.organizedNotes) {
      renderOrganizedNotes();
      if (state.orgNotesFullMode) renderOrgNotesFullPane();
    }
  }
  if (state.mistakesReviewScope === "current_lesson") {
    renderMistakes();
  }
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function renderAudioDock(tracks) {
  if (!tracks || tracks.length === 0) return "";
  const chips = tracks
    .map((t) => {
      const playBtn = `<button class="audio-chip" data-file="${escapeHtml(t.file)}" data-label="${escapeHtml(t.label)}" type="button">
        <span>▶</span>
        <span>${escapeHtml(t.label)}</span>
      </button>`;
      const scriptBtn = renderTrackScriptBtnHtml(t.file, false);
      return scriptBtn ? `<span class="track-chip-group">${playBtn}${scriptBtn}</span>` : playBtn;
    })
    .join("");
  return `<section class="audio-dock collapsed">
    <button class="audio-dock-toggle" type="button" aria-expanded="false">
      <span>本课配套音频（局部对应 · 点击整轨播放）</span>
      <span class="audio-dock-toggle-right">
        <span>共 ${tracks.length} 轨</span>
        <span class="dock-arrow">展开 ▾</span>
      </span>
    </button>
    <div class="audio-dock-body">
      <div class="audio-chips">${chips}</div>
    </div>
  </section>`;
}

function renderPagePager(pages, currentIdx, isReflowed, position = "top") {
  if (!pages || pages.length === 0) return "";
  const cur = pages[currentIdx] || pages[0];
  const pills = pages
    .map(
      (p, i) => `<button class="pager-pill${i === currentIdx ? " active" : ""}" data-page-idx="${i}" type="button">P.${p.book_page}</button>`
    )
    .join("");
  return `<nav class="page-pager ${position}" aria-label="教材翻页">
    <div class="pager-nav">
      <button class="pager-btn" data-page-idx="${currentIdx - 1}" ${currentIdx <= 0 ? "disabled" : ""} type="button">‹ 上一页</button>
      <div class="pager-pills">${pills}</div>
      <button class="pager-btn" data-page-idx="${currentIdx + 1}" ${currentIdx >= pages.length - 1 ? "disabled" : ""} type="button">下一页 ›</button>
    </div>
    <div class="pager-info">
      <span>第 ${currentIdx + 1} / ${pages.length} 页 · ${escapeHtml(cur.label || `教材 P.${cur.book_page}`)}</span>
      ${isReflowed ? `<button class="page-jump-scan" data-scan-idx="${currentIdx}" type="button">对照 P.${cur.book_page} 原书</button>` : ""}
    </div>
  </nav>`;
}

function goToLessonPage(idx) {
  hideWordTooltip();
  const pages = state.lesson?.page_images || state.lesson?.pages || [];
  if (!pages.length) return;
  const clamped = Math.max(0, Math.min(pages.length - 1, idx));
  if (clamped === state.currentPageIdx) return;
  state.currentPageIdx = clamped;
  if (state.lesson.schema_version === 2 && state.lesson.pages?.length) {
    renderSchemaV2Lesson(state.lesson);
  } else if (state.lesson.reflowed) {
    renderReflowedLesson(state.lesson);
  } else {
    renderFallbackLesson(state.lesson);
  }
  $("#reader-pane").scrollTop = 0;
  if (state.scanOpen) {
    loadScanPage(clamped);
  }
  persistViewState();
}

function renderV2LineRow(line, audioFile, fallbackId) {
  const lid = line.id || fallbackId;
  const hasTs = audioFile && line.start !== null && line.start !== undefined && line.end !== null && line.end !== undefined;
  return `<div class="dline" data-line-id="${escapeHtml(lid)}" data-file="${escapeHtml(audioFile || "")}" data-start="${hasTs ? line.start : ""}" data-end="${hasTs ? line.end : ""}">
    <div class="line-btns">
      <button class="line-btn btn-line-play" title="${hasTs ? `播放本句原声 (${line.start}s–${line.end}s)` : "朗读本句"}" type="button">▶</button>
      ${hasTs ? `<button class="line-btn btn-line-loop" title="单句循环" type="button">↻</button>` : ""}
    </div>
    <div class="line-body">
      <div class="line-fr">${tokenizeFrenchHtml(line.fr || "")}</div>
      ${line.zh ? `<div class="line-zh zh-trans" title="盲听模式下点击可偷看">${escapeHtml(line.zh)}</div>` : ""}
    </div>
    <button class="line-copy" data-copy="${escapeHtml(line.fr || "")}" title="复制法语原句" type="button">复制</button>
  </div>`;
}

function renderV2Block(blk, blkIdx, savedSet) {
  const t = blk.type;

  if (t === "dialogue") {
    const linesHtml = (blk.lines || [])
      .map((line, i) => renderV2LineRow(line, blk.audio_file, `B${blkIdx}_L${i}`))
      .join("");
    const extraImgs = blk.images || [];
    return `<article class="dialogue-card" data-block-idx="${blkIdx}" style="margin-bottom:16px">
      ${blk.image ? `<div class="dialogue-img-wrap"><img class="zoomable-img" src="${escapeHtml(blk.image)}" alt="${escapeHtml(blk.title || "课文插图")}" data-caption="${escapeHtml(blk.title || "")}" loading="lazy" /></div>` : ""}
      ${extraImgs.length ? `<div style="padding:8px 12px 0">${renderBlockImages(extraImgs)}</div>` : ""}
      <div class="dialogue-head">
        <span class="dialogue-num">${escapeHtml(blk.title || `Dialogue ${blk.num || ""}`)}</span>
        ${blk.audio_file ? `<button class="dlg-play-all" data-file="${escapeHtml(blk.audio_file)}" data-label="${escapeHtml(blk.title || blk.audio_file)}" type="button">▶ 听完整音频</button>` : ""}
      </div>
      <div class="dialogue-lines">${linesHtml}</div>
    </article>`;
  }

  if (t === "notes") {
    const items = blk.items || [];
    return `<div class="sec-heading"><h2>Notes</h2><span class="sec-zh">注释</span></div>
    <section class="notes-box" data-block-idx="${blkIdx}"><div class="notes-grid">
      ${items
        .map(
          (n) => `<div class="note-item">
            <h3>${n.num ? `${escapeHtml(n.num)}. ` : ""}${tokenizeFrenchHtml(n.title || "")}${n.title_zh ? ` <span class="zh-trans" style="font-weight:500;color:var(--ink-muted)">${escapeHtml(n.title_zh)}</span>` : ""}</h3>
            ${(n.paragraphs || n.body || []).map((p) => `<p>${tokenizeFrenchHtml(p)}</p>`).join("")}
            ${
              (n.examples || []).length
                ? `<div class="note-examples">${n.examples
                    .map((ex) => {
                      const canPlay = countFrenchWords(ex.fr || "") >= 2;
                      const spk = stripNonFrenchForSpeech(ex.fr || "");
                      return `<div class="note-ex">
                        <div class="sent-row" style="flex:1">
                          ${canPlay ? `<button class="btn-sent-play" data-speak="${escapeHtml(spk)}" title="播放整句" type="button">▶</button>` : ""}
                          <span class="sent-row-body">${tokenizeFrenchHtml(ex.fr || "")}${ex.zh ? ` <span class="zh-trans" style="color:var(--ink-muted);margin-left:6px">${escapeHtml(ex.zh)}</span>` : ""}</span>
                        </div>
                        ${ex.mark ? `<span class="${ex.mark === "✓" ? "mark-ok" : "mark-no"}">${escapeHtml(ex.mark)}</span>` : ""}
                      </div>`;
                    })
                    .join("")}</div>`
                : ""
            }
          </div>`
        )
        .join("")}
    </div></section>`;
  }

  if (t === "vocab") {
    const items = blk.items || [];
    const unsavedCount = items.filter((v) => !savedSet.has((v.word || "").toLowerCase())).length;
    return `<div class="sec-heading"><h2>Vocabulaire</h2><span class="sec-zh">词汇表（点击任意词即播发音）</span></div>
    <section class="vocab-box" data-block-idx="${blkIdx}">
      <div class="vocab-toolbar">
        <span class="muted-hint">共 ${items.length} 词 · 标「原声」为教材原版 MP3 精准切片，其余由微软 Edge 法语补齐</span>
        <div class="vocab-toolbar-actions">
          <button class="vocab-add-all-btn${unsavedCount === 0 ? " all-saved" : ""}" type="button" ${unsavedCount === 0 ? "disabled" : ""} title="将本词汇表所有未收藏单词一次性加入生词本">${unsavedCount === 0 ? "★ 已全部在生词本" : `☆ 一键加入生词本 (${unsavedCount})`}</button>
          ${blk.audio_file ? `<button class="dlg-play-all" data-file="${escapeHtml(blk.audio_file)}" data-label="本课词汇表完整原声" type="button">▶ 连播完整词汇表</button>` : ""}
        </div>
      </div>
      <div class="vocab-grid">
        ${items
          .map((v, i) => {
            const hasNative = blk.audio_file && v.start !== null && v.start !== undefined && v.end !== null && v.end !== undefined;
            const isSaved = savedSet.has((v.word || "").toLowerCase());
            return `<div class="vocab-row" data-vocab-id="${escapeHtml(v.id || `V${blkIdx}_${i}`)}" data-word="${escapeHtml(v.word || "")}" data-speak="${escapeHtml(v.speak || v.word || "")}" data-pos="${escapeHtml(v.pos || "")}" data-zh="${escapeHtml(v.zh || "")}" data-start="${hasNative ? v.start : ""}" data-end="${hasNative ? v.end : ""}" data-file="${escapeHtml(blk.audio_file || "")}">
              <button class="v-play" title="${hasNative ? `播放教材原声 (${v.start}s–${v.end}s)` : "播放法语发音"}" type="button">▶</button>
              <div class="v-main">
                <span class="v-word">${escapeHtml(v.word || "")}</span>
                ${v.pos ? `<span class="v-pos">${escapeHtml(v.pos)}</span>` : ""}
                <span class="v-src${hasNative ? "" : " tts"}">${hasNative ? "原声" : "法语"}</span>
              </div>
              <span class="v-zh zh-trans">${escapeHtml(v.zh || "")}</span>
              <button class="v-star${isSaved ? " saved" : ""}" title="${isSaved ? "已在生词本中" : "加入生词本"}" type="button">${isSaved ? "★" : "☆"}</button>
            </div>`;
          })
          .join("")}
      </div>
    </section>`;
  }

  if (t === "savoir_dire") {
    return `<section class="savoir-dire-box" data-block-idx="${blkIdx}">
      <div class="sd-head">
        <h2 class="sd-title">${escapeHtml(blk.title || "Savoir dire 学会说")}</h2>
        ${blk.audio_file ? `<button class="dlg-play-all" data-file="${escapeHtml(blk.audio_file)}" data-label="Savoir dire 学会说原声" type="button">▶ 听完整学会说</button>` : ""}
      </div>
      ${(blk.groups || [])
        .map(
          (g, gi) => `<div class="sd-group">
            ${
              g.heading_fr || g.heading_zh
                ? `<div class="sd-group-title"><span class="sd-dot"></span><span>${tokenizeFrenchHtml(g.heading_fr || "")}</span>${g.heading_zh ? `<span class="zh-trans" style="color:var(--ink-muted);font-weight:500">${escapeHtml(g.heading_zh)}</span>` : ""}</div>`
                : ""
            }
            ${(g.lines || []).map((ln, li) => renderV2LineRow(ln, blk.audio_file, `SD_${blkIdx}_${gi}_${li}`)).join("")}
          </div>`
        )
        .join("")}
    </section>`;
  }

  if (t === "table") {
    const color = ["purple", "orange", "blue"].includes(blk.color) ? blk.color : "blue";
    let headers = Array.isArray(blk.headers) ? [...blk.headers] : [];
    let rows = Array.isArray(blk.rows) ? blk.rows.map((r) => (Array.isArray(r) ? [...r] : [])) : [];
    const titleStr = String(blk.title || "").trim();

    // 1. Auto-drop 100%-redundant column 0 when every row repeats the table title (e.g. "6个元音", "10个辅音", "3个半元音")
    if (rows.length >= 2 && titleStr && rows.every((r) => r.length >= 2 && String(r[0] ?? "").trim())) {
      const col0Set = new Set(rows.map((r) => String(r[0] ?? "").trim()));
      if (col0Set.size === 1) {
        const v0 = [...col0Set][0];
        if (v0 === titleStr || titleStr.includes(v0) || v0.includes(titleStr)) {
          if (headers.length === rows[0].length) headers = headers.slice(1);
          rows = rows.map((r) => r.slice(1));
        }
      }
    }

    const numCols = Math.max(headers.length, ...rows.map((r) => r.length), 1);

    // 2. Compute smart compact columns (short IPA/symbol/label columns get width: 1%; nowrap)
    const compactCol = new Array(numCols).fill(false);
    for (let c = 0; c < numCols; c++) {
      let maxLen = String(headers[c] ?? "").trim().length;
      for (const r of rows) {
        const s = String(r[c] ?? "").trim();
        if (s.length > maxLen) maxLen = s.length;
      }
      if (maxLen > 0 && maxLen <= 10) {
        compactCol[c] = true;
      }
    }

    // 3. Compute vertical rowspan merging on grouping column(s) (col 0, and col 1 if col 0 is grouped & numCols >= 4)
    const span = rows.map(() => new Array(numCols).fill(1));
    const maxGroupCol = numCols >= 4 ? 2 : 1;
    for (let c = 0; c < maxGroupCol; c++) {
      let r = 0;
      while (r < rows.length) {
        const val = String(rows[r][c] ?? "").trim();
        if (!val) {
          r++;
          continue;
        }
        let end = r + 1;
        while (end < rows.length) {
          const nextVal = String(rows[end][c] ?? "").trim();
          const sameParent = c === 0 || String(rows[end][c - 1] ?? "").trim() === String(rows[r][c - 1] ?? "").trim();
          if (nextVal === val && sameParent) {
            span[end][c] = 0; // covered by rowspan above
            end++;
          } else {
            break;
          }
        }
        span[r][c] = end - r;
        r = end;
      }
    }

    const hasAnyCol0Group = span.some((rowSp) => rowSp[0] > 1);
    const isDense = numCols >= 6;
    const headerText = headers.map((h) => String(h ?? "").toLowerCase()).join(" ");
    const isConjTable =
      /\b(présent|imparfait|futur|impératif|passé composé|infinitif|conjugaison)\b/i.test(headerText) ||
      /conjugaison|动词变位/i.test(titleStr);

    return `<div class="data-table-wrap" data-block-idx="${blkIdx}">
      <table class="conj-table ${color}${isDense ? " dense" : ""}">
        <thead>
          ${titleStr ? `<tr><th colspan="${numCols}" class="th-title">${tokenizeFrenchHtml(titleStr)}</th></tr>` : ""}
          ${
            headers.length
              ? `<tr>${headers
                  .map((h, ci) => {
                    const hs = String(h ?? "").trim();
                    const nw = hs.length <= 6 || compactCol[ci];
                    return `<th class="${nw ? "th-nowrap" : ""}" style="font-size:13px;opacity:0.95">${escapeHtml(hs)}</th>`;
                  })
                  .join("")}</tr>`
              : ""
          }
        </thead>
        <tbody>
          ${rows
            .map((r, ri) => {
              const isGroupStart = hasAnyCol0Group && ri > 0 && span[ri][0] >= 1;
              const cellsHtml = r
                .map((cell, ci) => {
                  if (ci < maxGroupCol && span[ri][ci] === 0) return "";
                  const rs = ci < maxGroupCol && span[ri][ci] > 1 ? ` rowspan="${span[ri][ci]}"` : "";
                  const isMerged = ci < maxGroupCol && span[ri][ci] > 1;
                  const s = String(cell ?? "").trim();
                  const isDash = s === "—" || s === "-";
                  const isPhoneme = /^\[[^\]]{1,12}\]$/.test(s);
                  const hasNl = s.includes("\n");
                  const hasCjk = /[\u4e00-\u9fff]/.test(s);
                  const frWords = countFrenchWords(s);
                  const isWordList = /[,，;、]/.test(s);

                  const cls = [];
                  if (compactCol[ci]) cls.push("col-compact");
                  if (isMerged) cls.push("table-group-cell");

                  if (isDash) {
                    cls.push("cell-dash");
                    return `<td${rs} class="${cls.join(" ")}">—</td>`;
                  }
                  if (isPhoneme) {
                    return `<td${rs} class="${cls.join(" ")}"><span class="phoneme-pill ${color}">${escapeHtml(s)}</span></td>`;
                  }
                  if (hasNl) {
                    cls.push(ci === 0 && !isMerged ? "conj-person" : "table-wordlist-cell");
                    const linesHtml = s
                      .split(/\r?\n/)
                      .map((ln) => ln.trim())
                      .filter(Boolean)
                      .map((ln) => `<div class="cell-line">${tokenizeFrenchHtml(ln)}</div>`)
                      .join("");
                    return `<td${rs} class="${cls.join(" ")}">${linesHtml}</td>`;
                  }
                  if (isWordList) {
                    cls.push("table-wordlist-cell");
                    return `<td${rs} class="${cls.join(" ")}">${tokenizeFrenchHtml(s)}</td>`;
                  }
                  const minWordsForPlay = isConjTable ? 1 : 2;
                  if (ci > 0 && !isMerged && !hasCjk && frWords >= minWordsForPlay && frWords <= 6 && !/\[.*\]/.test(s)) {
                    cls.push("table-phrase-cell");
                    const spk = s.replace(/\//g, ", ").replace(/\(e\)\(s\)|\(e\)s|\(e\)/g, "").trim();
                    return `<td${rs} class="${cls.join(" ")}">
                      <span class="cell-phrase-wrap">
                        <button class="cell-play-btn" data-speak="${escapeHtml(spk)}" title="朗读整组：${escapeHtml(s)}" type="button">▶</button>
                        <span>${tokenizeFrenchHtml(s)}</span>
                      </span>
                    </td>`;
                  }
                  if (ci === 0 && !isMerged) cls.push("conj-person");
                  else cls.push("table-wordlist-cell");
                  return `<td${rs} class="${cls.join(" ")}">${tokenizeFrenchHtml(s)}</td>`;
                })
                .join("");
              return `<tr${isGroupStart ? ' class="group-start"' : ""}>${cellsHtml}</tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>`;
  }

  if (t === "transcription") {
    return `<details class="trans-accordion" data-block-idx="${blkIdx}">
      <summary>
        <span>${escapeHtml(blk.title || "听力文本（点击展开对照）")}</span>
        ${blk.audio_file ? `<span style="font-size:12px;color:var(--cerulean)">♫ ${escapeHtml(blk.audio_file)}</span>` : ""}
      </summary>
      <div class="trans-accordion-body">
        ${blk.audio_file ? `<div style="margin-bottom:8px"><button class="dlg-play-all" data-file="${escapeHtml(blk.audio_file)}" data-label="${escapeHtml(blk.title || blk.audio_file)}" type="button">▶ 播放完整录音</button></div>` : ""}
        ${(blk.lines || []).map((ln, li) => renderV2LineRow(ln, blk.audio_file, `TR_${blkIdx}_${li}`)).join("")}
      </div>
    </details>`;
  }

  // Generic "section" block (GRAMMAIRE, DÉCOUVREZ, ENTRAÎNEZ-VOUS, COMMUNIQUEZ, PRONONCEZ, PHONÉTIQUE, SAVOIR-FAIRE, ÉVALUATION, ANNEXE)
  const badge = blk.badge || "SECTION";
  const audioBtns = (blk.audio_files || [])
    .map((f) => {
      const playBtn = `<button class="audio-chip" data-file="${escapeHtml(f)}" data-label="${escapeHtml(f.replace(".mp3", ""))} · ${escapeHtml(blk.title_zh || blk.title_fr || badge)}" type="button">▶ ${escapeHtml(f.replace(".mp3", ""))}</button>`;
      const scriptBtn = renderTrackScriptBtnHtml(f, false);
      return scriptBtn ? `<span class="track-chip-group">${playBtn}${scriptBtn}</span>` : playBtn;
    })
    .join("");
  const renderSubitem = (s) => {
    const parsed = splitFrZhLine(s);
    if (parsed.kind === "fr") {
      return `<li><div class="sent-row"><button class="btn-sent-play" data-speak="${escapeHtml(parsed.speak)}" title="播放整句" type="button">▶</button><div class="sent-row-body">${tokenizeFrenchHtml(parsed.fr)}</div></div></li>`;
    }
    if (parsed.kind === "fr_zh") {
      return `<li><div class="sent-row"><button class="btn-sent-play" data-speak="${escapeHtml(parsed.speak)}" title="播放整句" type="button">▶</button><div class="sent-row-body"><div>${tokenizeFrenchHtml(parsed.fr)}</div><div class="section-item-zh zh-trans">${linkifyInlineTrackRefs(escapeHtml(parsed.zh))}</div></div></div></li>`;
    }
    if (parsed.kind === "zh_fr") {
      return `<li><div class="sent-row"><button class="btn-sent-play" data-speak="${escapeHtml(parsed.speak)}" title="播放整句" type="button">▶</button><div class="sent-row-body"><span style="color:var(--ink-muted)">${escapeHtml(parsed.prefixZh)} </span><span>${tokenizeFrenchHtml(parsed.fr)}</span></div></div></li>`;
    }
    return `<li>${tokenizeFrenchHtml(parsed.raw)}</li>`;
  };

  return `<section class="section-card" data-block-idx="${blkIdx}">
    <div class="section-card-head">
      <div>
        <span class="sec-badge ${escapeHtml(badge)}">${escapeHtml(badge)}</span>
        <h3>${tokenizeFrenchHtml(blk.title_fr || "")}${blk.title_zh ? ` <span style="color:var(--ink-muted);font-weight:600;margin-left:6px">${escapeHtml(blk.title_zh)}</span>` : ""}</h3>
      </div>
      ${audioBtns ? `<div class="audio-chips">${audioBtns}</div>` : ""}
    </div>
    ${
      blk.image
        ? `<div style="margin:10px 0;display:flex;align-items:center;gap:14px;flex-wrap:wrap">
            <img class="zoomable-img" src="${escapeHtml(blk.image)}" alt="${escapeHtml(blk.title_fr || "")}" data-caption="${escapeHtml(blk.image_caption || blk.title_fr || "")}" style="max-width:190px;border-radius:8px;cursor:zoom-in" loading="lazy" />
            ${blk.image_caption ? `<span class="badge-cap">${tokenizeFrenchHtml(blk.image_caption)}</span>` : ""}
          </div>`
        : ""
    }
    ${renderBlockImages(blk.images)}
    ${
      (blk.paragraphs || []).length
        ? `<div class="section-paras">${blk.paragraphs
            .map((p) => {
              const pureFr = !/[\u4e00-\u9fff]/.test(p) && countFrenchWords(p) >= 3;
              if (pureFr) {
                return `<p><span class="sent-row"><button class="btn-sent-play" data-speak="${escapeHtml(stripNonFrenchForSpeech(p))}" title="播放整句" type="button">▶</button><span class="sent-row-body">${tokenizeFrenchHtml(p)}</span></span></p>`;
              }
              return `<p>${tokenizeFrenchHtml(p)}</p>`;
            })
            .join("")}</div>`
        : ""
    }
    ${
      (blk.items || []).length
        ? `<ul class="section-items">${blk.items
            .map((it) => {
              const frTxt = String(it.fr || "");
              const canPlayItem = countFrenchWords(frTxt) >= 2 && !/\[\s*\]/.test(frTxt);
              const subs = it.subitems || [];
              const anySubSent = subs.some((s) => splitFrZhLine(s).kind !== "raw");
              return `<li class="section-item">
                ${
                  frTxt
                    ? `<div class="sent-row">
                        ${canPlayItem ? `<button class="btn-sent-play" data-speak="${escapeHtml(stripNonFrenchForSpeech(frTxt))}" title="播放整句" type="button">▶</button>` : ""}
                        <div class="sent-row-body">
                          <div class="section-item-fr">${it.num ? `<strong>${escapeHtml(it.num)}.</strong> ` : ""}${tokenizeFrenchHtml(frTxt)}</div>
                          ${it.zh ? `<div class="section-item-zh zh-trans">${linkifyInlineTrackRefs(escapeHtml(it.zh))}</div>` : ""}
                        </div>
                      </div>`
                    : it.zh
                    ? `<div class="section-item-zh zh-trans">${linkifyInlineTrackRefs(escapeHtml(it.zh))}</div>`
                    : ""
                }
                ${subs.length ? `<ul class="section-subitems${anySubSent ? " has-sent" : ""}">${subs.map(renderSubitem).join("")}</ul>` : ""}
              </li>`;
            })
            .join("")}</ul>`
        : ""
    }
    ${
      (blk.tips || []).length
        ? `<div class="tips-box" style="margin-top:12px"><span class="tips-label">TIPS</span>${blk.tips.map((tp) => `<p>• ${tokenizeFrenchHtml(tp)}</p>`).join("")}</div>`
        : ""
    }
  </section>`;
}

function renderSchemaV2Lesson(lesson) {
  const pages = lesson.pages || [];
  const pageImages = lesson.page_images || pages.map((p) => ({ book_page: p.book_page, pdf_page: p.pdf_page, label: p.label }));
  const curIdx = Math.max(0, Math.min(pages.length - 1, state.currentPageIdx));
  const curPage = pages[curIdx];
  const savedSet = new Set(state.vocabBook.map((v) => v.word.toLowerCase()));
  const bp = lesson.book_pages || [pageImages[0]?.book_page, pageImages[pageImages.length - 1]?.book_page];

  // Group consecutive dialogue cards with images into 2-col grid nicely
  const blocks = curPage?.blocks || [];
  let blocksHtml = "";
  let i = 0;
  while (i < blocks.length) {
    if (blocks[i].type === "dialogue" && i + 1 < blocks.length && blocks[i + 1].type === "dialogue") {
      blocksHtml += `<div class="dialogues-grid">${renderV2Block(blocks[i], i, savedSet)}${renderV2Block(blocks[i + 1], i + 1, savedSet)}</div>`;
      i += 2;
    } else {
      blocksHtml += renderV2Block(blocks[i], i, savedSet);
      i += 1;
    }
  }

  const html = `
    <header class="lesson-hero">
      <div class="lesson-kicker">
        <span class="unit-tag">${escapeHtml(lesson.unit_fr)} · ${escapeHtml(lesson.unit_zh)}</span>
        <span class="page-tag">教材 P.${bp[0]}${bp[1] && bp[1] !== bp[0] ? `–${bp[1]}` : ""}</span>
      </div>
      <div class="lesson-title-row">
        <h1 class="lesson-title">
          <span class="fr-main">${lesson.code === lesson.title_fr ? tokenizeFrenchHtml(lesson.title_fr || "") : `${escapeHtml(lesson.code)} · ${tokenizeFrenchHtml(lesson.title_fr || "")}`}</span>
          <span class="zh-sub">${escapeHtml(lesson.title_zh || "")}</span>
        </h1>
        <div class="lesson-quiz-entry" id="lesson-quiz-entry">${renderLessonQuizEntryHtml(lesson.id)}</div>
      </div>
    </header>
    ${renderAudioDock(lesson.audio_tracks)}
    ${renderPagePager(pageImages, curIdx, true, "top")}
    ${renderBlockImages(curPage?.images)}
    ${blocksHtml}
    ${renderPagePager(pageImages, curIdx, true, "bottom")}
  `;
  $("#reader-content").innerHTML = html;
}

function renderDialogueCard(dlg) {
  const linesHtml = dlg.lines
    .map((line) => {
      const hasTs = line.start !== null && line.end !== null;
      return `<div class="dline" data-line-id="${line.id}" data-file="${escapeHtml(dlg.audio_file)}" data-start="${line.start ?? ""}" data-end="${line.end ?? ""}">
        <div class="line-btns">
          <button class="line-btn btn-line-play" title="${hasTs ? `播放本句原声 (${line.start}s–${line.end}s)` : "朗读本句"}" type="button">▶</button>
          ${hasTs ? `<button class="line-btn btn-line-loop" title="单句循环" type="button">↻</button>` : ""}
        </div>
        <div class="line-body">
          <div class="line-fr">${tokenizeFrenchHtml(line.fr)}</div>
          <div class="line-zh zh-trans" title="盲听模式下点击可偷看">${escapeHtml(line.zh)}</div>
        </div>
        <button class="line-copy" data-copy="${escapeHtml(line.fr)}" title="复制法语原句" type="button">复制</button>
      </div>`;
    })
    .join("");

  return `<article class="dialogue-card">
    <div class="dialogue-img-wrap">
      <img src="${escapeHtml(dlg.image)}" alt="对话 ${escapeHtml(dlg.num)} 插图 (${escapeHtml(dlg.image_label)})" loading="lazy" />
    </div>
    <div class="dialogue-head">
      <span class="dialogue-num">Dialogue ${escapeHtml(dlg.num)} · ${escapeHtml(dlg.image_label)}</span>
      <button class="dlg-play-all" data-file="${escapeHtml(dlg.audio_file)}" data-label="对话 ${escapeHtml(dlg.num)} (${escapeHtml(dlg.audio_file)})" type="button">▶ 听完整对话</button>
    </div>
    <div class="dialogue-lines">${linesHtml}</div>
  </article>`;
}

function renderReflowedLesson(lesson) {
  const pages = lesson.page_images || [];
  const curIdx = Math.max(0, Math.min(pages.length - 1, state.currentPageIdx));
  const curBookPage = pages[curIdx]?.book_page ?? 20;
  const savedSet = new Set(state.vocabBook.map((v) => v.word.toLowerCase()));

  let html = `
    <header class="lesson-hero">
      <div class="lesson-kicker">
        <span class="unit-tag">${escapeHtml(lesson.unit_fr)} · ${escapeHtml(lesson.unit_zh)}</span>
        <span class="page-tag">教材 P.20–21（PDF p.28–29）</span>
      </div>
      <div class="lesson-title-row">
        <h1 class="lesson-title">
          <span class="fr-main">${escapeHtml(lesson.code)} · ${tokenizeFrenchHtml(lesson.title_fr)}</span>
          <span class="zh-sub">${escapeHtml(lesson.title_zh)}</span>
        </h1>
        <div class="lesson-quiz-entry" id="lesson-quiz-entry">${renderLessonQuizEntryHtml(lesson.id)}</div>
      </div>
      ${lesson.prototype_note ? `<div class="prototype-banner">${escapeHtml(lesson.prototype_note)}</div>` : ""}
    </header>
    ${renderAudioDock(lesson.audio_tracks)}
    ${renderPagePager(pages, curIdx, true, "top")}
  `;

  if (curBookPage === 20) {
    // ===== PAGE 20 =====
    const p20Dlgs = lesson.dialogues.filter((d) => d.book_page === 20);
    html += `<div class="dialogues-grid">${p20Dlgs.map(renderDialogueCard).join("")}</div>`;

    // Notes
    html += `<div class="sec-heading"><h2>Notes</h2><span class="sec-zh">注释</span></div>`;
    html += `<section class="notes-box"><div class="notes-grid">`;
    for (const n of lesson.notes) {
      html += `<div class="note-item">
        <h3>${escapeHtml(n.num)}. ${tokenizeFrenchHtml(n.title)}${n.title_zh ? ` <span class="zh-trans" style="font-weight:500;color:var(--ink-muted)">${escapeHtml(n.title_zh)}</span>` : ""}</h3>
        ${n.paragraphs.map((p) => `<p>${tokenizeFrenchHtml(p)}</p>`).join("")}
        <div class="note-examples">
          ${n.examples
            .map(
              (ex) => `<div class="note-ex">
                <span>${tokenizeFrenchHtml(ex.fr)}${ex.zh ? ` <span class="zh-trans" style="color:var(--ink-muted);margin-left:6px">${escapeHtml(ex.zh)}</span>` : ""}</span>
                ${ex.mark ? `<span class="${ex.mark === "✓" ? "mark-ok" : "mark-no"}">${escapeHtml(ex.mark)}</span>` : ""}
              </div>`
            )
            .join("")}
        </div>
      </div>`;
    }
    html += `</div></section>`;

    // Vocabulaire
    const legacyUnsaved = lesson.vocabulaire.items.filter((v) => !savedSet.has((v.word || "").toLowerCase())).length;
    html += `<div class="sec-heading"><h2>Vocabulaire</h2><span class="sec-zh">词汇表（点击任意词即播发音）</span></div>`;
    html += `<section class="vocab-box">
      <div class="vocab-toolbar">
        <span class="muted-hint">共 ${lesson.vocabulaire.items.length} 词 · 标「原声」为教材原版 MP3 精准切片，其余由微软 Edge 法语补齐</span>
        <div class="vocab-toolbar-actions">
          <button class="vocab-add-all-btn${legacyUnsaved === 0 ? " all-saved" : ""}" type="button" ${legacyUnsaved === 0 ? "disabled" : ""} title="将本词汇表所有未收藏单词一次性加入生词本">${legacyUnsaved === 0 ? "★ 已全部在生词本" : `☆ 一键加入生词本 (${legacyUnsaved})`}</button>
          <button class="dlg-play-all" data-file="${escapeHtml(lesson.vocabulaire.audio_file)}" data-label="Leçon 1 词汇表完整原声" type="button">▶ 连播完整词汇表</button>
        </div>
      </div>
      <div class="vocab-grid">`;

    for (const v of lesson.vocabulaire.items) {
      const hasNative = v.start !== null && v.end !== null;
      const isSaved = savedSet.has(v.word.toLowerCase());
      html += `<div class="vocab-row" data-vocab-id="${v.id}" data-word="${escapeHtml(v.word)}" data-speak="${escapeHtml(v.speak)}" data-pos="${escapeHtml(v.pos)}" data-zh="${escapeHtml(v.zh)}" data-start="${v.start ?? ""}" data-end="${v.end ?? ""}" data-file="${escapeHtml(lesson.vocabulaire.audio_file)}">
        <button class="v-play" title="${hasNative ? `播放教材原声 (${v.start}s–${v.end}s)` : "播放法语发音"}" type="button">▶</button>
        <div class="v-main">
          <span class="v-word">${escapeHtml(v.word)}</span>
          <span class="v-pos">${escapeHtml(v.pos)}</span>
          <span class="v-src${hasNative ? "" : " tts"}">${hasNative ? "原声" : "法语"}</span>
        </div>
        <span class="v-zh zh-trans">${escapeHtml(v.zh)}</span>
        <button class="v-star${isSaved ? " saved" : ""}" title="${isSaved ? "已在生词本中" : "加入生词本"}" type="button">${isSaved ? "★" : "☆"}</button>
      </div>`;
    }
    html += `</div></section>`;
  } else {
    // ===== PAGE 21 =====
    const p21Dlgs = lesson.dialogues.filter((d) => d.book_page === 21);
    html += `<div class="dialogues-grid">${p21Dlgs.map(renderDialogueCard).join("")}</div>`;

    // Découvrez
    const dec = lesson.decouvrez;
    html += `<div class="sec-heading"><h2>DÉCOUVREZ</h2><span class="sec-zh">初识</span></div>`;
    html += `<section class="decouvrez-box">
      <div class="decouvrez-badge">
        <img src="${escapeHtml(dec.badge_image)}" alt="Club Océan 胸卡" loading="lazy" />
        <div class="badge-cap"><strong>${tokenizeFrenchHtml(dec.badge_caption_fr)}</strong> · <span class="zh-trans">${escapeHtml(dec.badge_caption_zh)}</span></div>
      </div>
      <div class="decouvrez-info">
        <h3>${escapeHtml(dec.num)}. ${tokenizeFrenchHtml(dec.title_fr)} <span style="color:var(--ink-muted);font-weight:600">${escapeHtml(dec.title_zh)}</span></h3>
        <p style="margin:6px 0;font-family:var(--font-fr)">${tokenizeFrenchHtml(dec.instruction_fr)}</p>
        <p class="zh-trans" style="margin:4px 0 12px;font-size:13.5px;color:var(--ink-muted)">${escapeHtml(dec.instruction_zh)}</p>
        <div class="audio-chips">
          ${dec.audio_files
            .map((f, i) => `<button class="audio-chip" data-file="${escapeHtml(f)}" data-label="Club Océan · 对话 ${i + 1}" type="button">▶ ${escapeHtml(f.replace(".mp3", ""))} 对话 ${i + 1}</button>`)
            .join("")}
        </div>
      </div>
    </section>`;

    // Grammaire
    html += `<div class="sec-heading"><h2>GRAMMAIRE</h2><span class="sec-zh">语法</span></div>`;
    for (const g of lesson.grammaire.items) {
      html += `<section class="grammar-box">
        <h3 style="margin:0 0 10px;color:var(--cerulean-dark);font-size:16px">
          ${escapeHtml(g.num)}. ${tokenizeFrenchHtml(g.title_fr)} <span style="color:var(--ink-muted);font-weight:600">${escapeHtml(g.title_zh)}</span>
        </h3>
        <ul class="grammar-bullets">
          ${g.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
        </ul>
        <div class="conj-grid">
          ${g.tables
            .map(
              (tb) => `<table class="conj-table ${escapeHtml(tb.color)}">
                <thead><tr><th colspan="3" class="conj-cell" data-speak="${escapeHtml(tb.verb)}">${escapeHtml(tb.verb)}</th></tr></thead>
                <tbody>
                  ${tb.rows
                    .map(
                      (r) => `<tr>
                        <td class="conj-person">${escapeHtml(r.person)}</td>
                        <td class="conj-cell" data-speak="${escapeHtml(r.singular)}" title="点击朗读">${escapeHtml(r.singular)}</td>
                        <td class="conj-cell" data-speak="${escapeHtml(r.plural)}" title="点击朗读">${escapeHtml(r.plural)}</td>
                      </tr>`
                    )
                    .join("")}
                </tbody>
              </table>`
            )
            .join("")}
        </div>
        <div class="tips-box">
          <span class="tips-label">TIPS</span>
          ${g.tips.map((t) => `<p>• ${escapeHtml(t)}</p>`).join("")}
        </div>
      </section>`;
    }
  }

  html += renderPagePager(pages, curIdx, true, "bottom");
  $("#reader-content").innerHTML = html;
}

function renderFallbackLesson(lesson) {
  const pages = lesson.page_images || [];
  const curIdx = Math.max(0, Math.min(pages.length - 1, state.currentPageIdx));
  const curPage = pages[curIdx];
  let html = `
    <header class="lesson-hero">
      <div class="lesson-kicker">
        <span class="unit-tag">${escapeHtml(lesson.unit_fr)} · ${escapeHtml(lesson.unit_zh)}</span>
        <span class="page-tag">教材 P.${lesson.book_pages[0]}${lesson.book_pages[1] !== lesson.book_pages[0] ? `–${lesson.book_pages[1]}` : ""}</span>
      </div>
      <div class="lesson-title-row">
        <h1 class="lesson-title">
          <span class="fr-main">${escapeHtml(lesson.code)} · ${escapeHtml(lesson.title_fr)}</span>
          <span class="zh-sub">${escapeHtml(lesson.title_zh)}</span>
        </h1>
        <div class="lesson-quiz-entry" id="lesson-quiz-entry">${renderLessonQuizEntryHtml(lesson.id)}</div>
      </div>
    </header>
    ${renderAudioDock(lesson.audio_tracks)}
    <div class="fallback-notice">
      当前展示的是两页精做样板（Leçon 1 P.20–21）。本课尚未做电子书重排，已为你直接按需加载原书高清页与配套音频；你确认样板满意后可一键批量扩展。
    </div>
    ${renderPagePager(pages, curIdx, false, "top")}
    ${
      curPage
        ? `<div class="fallback-pages">
            <div class="fallback-page-card">
              <div class="fallback-page-head">${escapeHtml(curPage.label)}（PDF 第 ${curPage.pdf_page} 页）</div>
              <img src="/api/page-image/${curPage.pdf_page}" alt="${escapeHtml(curPage.label)}" />
            </div>
          </div>`
        : ""
    }
    ${renderPagePager(pages, curIdx, false, "bottom")}
  `;
  $("#reader-content").innerHTML = html;
}

/* ==================== Right Non-Blocking Original Scan Drawer ==================== */
function renderScanDrawerTabs() {
  const pages = state.lesson?.page_images || [];
  const tabsEl = $("#scan-page-tabs");
  tabsEl.innerHTML = pages
    .map(
      (p, i) => `<button class="scan-tab${i === state.scanPageIdx ? " active" : ""}" data-idx="${i}" type="button">P.${p.book_page}</button>`
    )
    .join("");
}

function loadScanPage(idx) {
  const pages = state.lesson?.page_images || [];
  if (!pages[idx]) return;
  state.scanPageIdx = idx;
  $$(".scan-tab").forEach((b, i) => b.classList.toggle("active", i === idx));
  const img = $("#scan-img");
  img.src = `/api/page-image/${pages[idx].pdf_page}`;
  applyScanZoom();
}

function applyScanZoom() {
  const img = $("#scan-img");
  $("#scan-zoom-val").textContent = `${state.scanZoom}%`;
  img.style.width = `${state.scanZoom}%`;
  img.style.maxWidth = state.scanZoom > 100 ? "none" : "100%";
}

function setScanOpen(open, pageIdx = null) {
  state.scanOpen = open;
  if (open && window.innerWidth <= 1440) {
    $("#workspace").classList.add("sidebar-collapsed");
  }
  $("#workspace").classList.toggle("scan-open", open);
  $("#btn-scan").classList.toggle("active", open);
  $("#btn-scan").setAttribute("aria-pressed", String(open));
  $("#scan-pane").setAttribute("aria-hidden", String(!open));
  if (open) {
    loadScanPage(pageIdx !== null ? pageIdx : state.currentPageIdx);
  }
  persistViewState();
}

/* ==================== Vocab Book & Notes ==================== */
async function loadVocabBook() {
  const res = await fetch("/api/vocab-book");
  state.vocabBook = await res.json();
  renderVocabBook();
}

function renderVocabBook() {
  const legacyCount = $("#vocab-count");
  if (legacyCount) legacyCount.textContent = String(state.vocabBook.length);
  syncVocabRailBadge();
  const el = $("#vocab-book-list");
  if (!el) return;
  if (!state.vocabBook.length) {
    el.innerHTML = `<div class="vb-empty">生词本为空。<br>点击词汇表右侧 ☆ 或划选任意法语词加入。</div>`;
    return;
  }
  el.innerHTML = state.vocabBook
    .map(
      (it) => `<div class="vb-card" data-id="${escapeHtml(it.id)}">
        <div>
          <div class="vb-word" data-speak="${escapeHtml(it.speak || it.word)}">${escapeHtml(it.word)}</div>
          <div class="vb-zh">${escapeHtml(it.pos ? `${it.pos} ` : "")}${escapeHtml(it.zh || "")}</div>
        </div>
        <button class="vb-del" data-del="${escapeHtml(it.id)}" title="移除" type="button">✕</button>
      </div>`
    )
    .join("");
}

function syncVocabRailBadge() {
  const badge = $("#rail-vocab-badge");
  if (!badge) return;
  const due = state.vocabSrsData?.summary?.due || 0;
  const total = state.vocabSrsData?.summary?.total ?? state.vocabBook.length;
  const num = due > 0 ? due : total;
  badge.textContent = String(num);
  badge.hidden = num === 0;
  badge.classList.toggle("warn", due > 0);
}

async function addToVocabBook(payload) {
  const res = await fetch("/api/vocab-book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, lesson: state.currentLessonId || "L01" }),
  });
  const data = await res.json();
  if (data.ok) {
    state.vocabBook = data.items;
    renderVocabBook();
    syncVocabAddAllButtons();
    fetchVocabSrsSession(false);
    const zhTip = data.item?.zh ? ` · ${data.item.zh}` : "";
    showToast(`已加入生词本：${payload.word}${zhTip}`);
  }
}

function syncVocabAddAllButtons() {
  const savedSet = new Set(state.vocabBook.map((v) => (v.word || "").toLowerCase()));
  $$(".vocab-box").forEach((box) => {
    const btn = box.querySelector(".vocab-add-all-btn");
    if (!btn) return;
    const rows = [...box.querySelectorAll(".vocab-row")];
    const unsaved = rows.filter((r) => !savedSet.has((r.dataset.word || "").toLowerCase())).length;
    btn.classList.toggle("all-saved", unsaved === 0);
    btn.disabled = unsaved === 0;
    btn.textContent = unsaved === 0 ? "★ 已全部在生词本" : `☆ 一键加入生词本 (${unsaved})`;
  });
}

async function addBatchToVocabBook(entries, btnEl, boxEl) {
  if (!entries.length) return;
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = "⏳ 正在批量加入…";
  }
  try {
    const res = await fetch("/api/vocab-book/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: entries }),
    });
    const data = await res.json();
    if (data.ok) {
      state.vocabBook = data.items || state.vocabBook;
      renderVocabBook();
      if (boxEl) {
        boxEl.querySelectorAll(".v-star").forEach((star) => {
          star.classList.add("saved");
          star.textContent = "★";
          star.title = "已在生词本中";
        });
      }
      syncVocabAddAllButtons();
      fetchVocabSrsSession(false);
      const added = data.added_count || 0;
      const skipped = data.skipped_count || 0;
      if (added > 0) {
        showToast(skipped > 0 ? `已一键加入 ${added} 个新词至生词本（${skipped} 个已在生词本中）` : `已一键加入 ${added} 个新词至生词本`);
      } else {
        showToast("本词汇表所有单词已在生词本中");
      }
    } else {
      showToast(data.error || "批量加入失败");
      syncVocabAddAllButtons();
    }
  } catch (err) {
    showToast(`批量加入失败：${err.message || err}`);
    syncVocabAddAllButtons();
  }
}

async function removeFromVocabBook(id) {
  const res = await fetch(`/api/vocab-book/${encodeURIComponent(id)}`, { method: "DELETE" });
  const data = await res.json();
  if (data.ok) {
    state.vocabBook = data.items;
    renderVocabBook();
    fetchVocabSrsSession(false);
    if (state.lesson?.reflowed) {
      // Sync star icons without full re-render
      const savedSet = new Set(state.vocabBook.map((v) => v.word.toLowerCase()));
      $$(".vocab-row").forEach((row) => {
        const saved = savedSet.has((row.dataset.word || "").toLowerCase());
        const star = row.querySelector(".v-star");
        if (star) {
          star.classList.toggle("saved", saved);
          star.textContent = saved ? "★" : "☆";
        }
      });
    }
    syncVocabAddAllButtons();
  }
}

function disableEditorSpellcheck() {
  const host = $("#notes-editor-host");
  if (!host) return;
  host.querySelectorAll("[contenteditable], textarea, .ProseMirror").forEach((el) => {
    el.setAttribute("spellcheck", "false");
    el.setAttribute("autocorrect", "off");
    el.setAttribute("autocapitalize", "off");
  });
}

function normalizeMarkdownTables(md) {
  const lines = String(md || "").split(/\r?\n/);
  const out = [];
  const isPipeRow = (l) => /^\s*\|.*\|\s*$/.test(l);
  const isSepRow = (l) => /^\s*\|(?:\s*:?-{2,}:?\s*\|)+\s*$/.test(l);
  const splitCells = (l) => {
    const trimmed = l.trim().replace(/^\|/, "").replace(/\|$/, "");
    return trimmed.split("|").map((c) => c.trim());
  };

  let i = 0;
  while (i < lines.length) {
    if (i + 1 < lines.length && isPipeRow(lines[i]) && isSepRow(lines[i + 1])) {
      const start = i;
      i += 2;
      while (i < lines.length && isPipeRow(lines[i])) i++;
      const block = lines.slice(start, i);
      const parsed = block.map(splitCells);
      const sepRaw = parsed[1];
      const dataRows = [parsed[0], ...parsed.slice(2)];
      let maxCols = Math.max(...parsed.map((r) => r.length));

      // Pad all data rows to maxCols
      const padded = dataRows.map((r) => {
        const copy = [...r];
        while (copy.length < maxCols) copy.push("");
        return copy;
      });

      // Trim completely empty trailing ghost columns (e.g., header had extra |  | with empty body cells)
      while (maxCols > 1 && padded.every((r) => r[maxCols - 1] === "")) {
        maxCols -= 1;
        padded.forEach((r) => r.pop());
      }

      const sepCells = [];
      for (let c = 0; c < maxCols; c++) {
        sepCells.push(sepRaw[c] && /^:?-{2,}:?$/.test(sepRaw[c]) ? sepRaw[c] : "---");
      }

      out.push(`| ${padded[0].join(" | ")} |`);
      out.push(`| ${sepCells.join(" | ")} |`);
      for (let r = 1; r < padded.length; r++) {
        out.push(`| ${padded[r].join(" | ")} |`);
      }
    } else {
      out.push(lines[i]);
      i += 1;
    }
  }
  return out.join("\n");
}

function escapeFoldMarkersForMd(md) {
  // Prevent CommonMark from parsing /** ... **/ as bold (**...**)
  return normalizeMarkdownTables(md)
    .replace(/\/\\\*\*|\/\*\*/g, "/\\*\\*")
    .replace(/\\\*\\\*\/|\*\*\//g, "\\*\\*/");
}

function unescapeFoldMarkersForSave(md) {
  return normalizeMarkdownTables(
    String(md || "")
      .replace(/\/\\\*\\\*/g, "/**")
      .replace(/\\\*\\\*\//g, "**/")
  );
}

let isEnsuringTableParas = false;

function createSafeTextSelection(pmState, targetDoc, pos) {
  const curCtor = pmState.selection?.constructor;
  const baseCtor = curCtor ? Object.getPrototypeOf(curCtor) : null;
  const Sel =
    baseCtor && typeof baseCtor.near === "function"
      ? baseCtor
      : curCtor && typeof curCtor.near === "function"
        ? curCtor
        : null;
  if (!Sel) return null;
  const clamped = Math.max(0, Math.min(targetDoc.content.size, pos));
  try {
    return Sel.near(targetDoc.resolve(clamped));
  } catch (_) {
    return typeof Sel.atEnd === "function" ? Sel.atEnd(targetDoc) : null;
  }
}

function findEnclosingTableEndPos(pmState) {
  const $from = pmState?.selection?.$from;
  if (!$from) return null;
  for (let d = $from.depth; d >= 1; d--) {
    const node = $from.node(d);
    if (node && node.type.name === "table") {
      return { tableNode: node, afterPos: $from.after(d) };
    }
  }
  return null;
}

function ensureParagraphAfterAllTables(view) {
  if (!view || isEnsuringTableParas) return false;
  const { state: pmState, dispatch } = view;
  const { doc, schema } = pmState;
  const paraType = schema.nodes.paragraph;
  if (!paraType || doc.childCount === 0) return false;

  const insertPositions = [];
  let offset = 0;
  for (let i = 0; i < doc.childCount; i++) {
    const child = doc.child(i);
    const next = i + 1 < doc.childCount ? doc.child(i + 1) : null;
    const afterChild = offset + child.nodeSize;
    if (child.type.name === "table" && (!next || next.type.name !== "paragraph")) {
      insertPositions.push(afterChild);
    }
    offset = afterChild;
  }

  if (!insertPositions.length) return false;

  isEnsuringTableParas = true;
  try {
    let tr = pmState.tr;
    for (let i = insertPositions.length - 1; i >= 0; i--) {
      tr = tr.insert(insertPositions[i], paraType.create());
    }
    tr = tr.setMeta("addToHistory", false);
    dispatch(tr);
    return true;
  } catch (_) {
    return false;
  } finally {
    isEnsuringTableParas = false;
  }
}

function moveCursorAfterCurrentTable(view) {
  if (!view) return false;
  const { state: pmState, dispatch } = view;
  const { doc, schema } = pmState;
  const paraType = schema.nodes.paragraph;
  const info = findEnclosingTableEndPos(pmState);
  if (!info || !paraType) {
    return appendParagraphAfterLastBlockIfNeeded(true);
  }
  let tr = pmState.tr;
  const $after = doc.resolve(Math.min(doc.content.size, info.afterPos));
  const nodeAfter = $after.nodeAfter;
  let targetPos = info.afterPos + 1;
  if (!nodeAfter || nodeAfter.type.name !== "paragraph") {
    tr = tr.insert(info.afterPos, paraType.create());
    targetPos = info.afterPos + 1;
  }
  const sel = createSafeTextSelection(pmState, tr.doc, targetPos);
  if (sel) tr = tr.setSelection(sel);
  dispatch(tr.scrollIntoView());
  view.focus();
  return true;
}

function appendParagraphAfterLastBlockIfNeeded(focusEnd = false) {
  const ed = state.notesEditor;
  const view = ed?.wwEditor?.view;
  if (!view) return false;
  ensureParagraphAfterAllTables(view);
  const { state: pmState, dispatch } = view;
  const { doc, schema } = pmState;
  const last = doc.lastChild;
  if (!last) return false;
  const needsPara = last.type.name !== "paragraph";
  if (needsPara && schema.nodes.paragraph) {
    let tr = pmState.tr.insert(doc.content.size, schema.nodes.paragraph.create());
    if (focusEnd) {
      const sel = createSafeTextSelection(pmState, tr.doc, tr.doc.content.size - 1);
      if (sel) tr = tr.setSelection(sel);
    }
    dispatch(tr.scrollIntoView());
    if (focusEnd) view.focus();
    return true;
  }
  if (focusEnd) {
    const sel = createSafeTextSelection(pmState, doc, doc.content.size - 1);
    if (sel) {
      dispatch(pmState.tr.setSelection(sel).scrollIntoView());
    }
    view.focus();
  }
  return false;
}

function getFoldStorageKey() {
  return `nf_folds_${state.currentLessonId || "L01"}`;
}

function loadFoldState() {
  state.foldedRegions = new Set();
  try {
    const raw = localStorage.getItem(getFoldStorageKey());
    if (raw) {
      for (const id of JSON.parse(raw)) state.foldedRegions.add(id);
    }
  } catch (_) {}
}

function saveFoldState() {
  try {
    localStorage.setItem(getFoldStorageKey(), JSON.stringify([...state.foldedRegions]));
  } catch (_) {}
}

function scheduleFoldRefresh() {
  if (state.foldRaf) cancelAnimationFrame(state.foldRaf);
  state.foldRaf = requestAnimationFrame(() => {
    state.foldRaf = null;
    applyFoldStylesAndPills();
    decorateNoteCallouts();
  });
}

const NOTE_ACCENT_GROUPS = {
  e: { title: "E 系重音", lower: ["é", "è", "ê", "ë"], upper: ["É", "È", "Ê", "Ë"] },
  a: { title: "A 系重音", lower: ["à", "â", "æ"], upper: ["À", "Â", "Æ"] },
  u: { title: "U 系重音", lower: ["ù", "û", "ü"], upper: ["Ù", "Û", "Ü"] },
  o: { title: "O 系重音", lower: ["ô", "œ"], upper: ["Ô", "Œ"] },
  i: { title: "I 系重音", lower: ["î", "ï"], upper: ["Î", "Ï"] },
  c: { title: "C 与法语符号", lower: ["ç", "«", "»"], upper: ["Ç", "’", "€"] },
};

const NOTE_FG_COLORS = [
  { name: "红", val: "#f87171" },
  { name: "橙", val: "#fb923c" },
  { name: "黄", val: "#facc15" },
  { name: "绿", val: "#34d399" },
  { name: "蓝", val: "#38bdf8" },
  { name: "紫", val: "#c084fc" },
  { name: "粉", val: "#f472b6" },
  { name: "灰", val: "#94a3b8" },
];

const NOTE_BG_COLORS = [
  { name: "黄", val: "rgba(250, 204, 21, 0.30)", dot: "#facc15" },
  { name: "绿", val: "rgba(52, 211, 153, 0.28)", dot: "#34d399" },
  { name: "蓝", val: "rgba(56, 189, 248, 0.28)", dot: "#38bdf8" },
  { name: "粉", val: "rgba(244, 114, 182, 0.28)", dot: "#f472b6" },
  { name: "紫", val: "rgba(192, 132, 252, 0.28)", dot: "#c084fc" },
  { name: "橙", val: "rgba(251, 146, 60, 0.28)", dot: "#fb923c" },
  { name: "红", val: "rgba(248, 113, 113, 0.28)", dot: "#f87171" },
  { name: "灰", val: "rgba(148, 163, 184, 0.26)", dot: "#94a3b8" },
];

const NOTE_CALLOUT_BOXES = [
  { key: "blue", label: "蓝色 · 语法 / 提示", border: "#38bdf8", bg: "rgba(56, 189, 248, 0.14)" },
  { key: "amber", label: "橙色 · 易错 / 注意", border: "#f59e0b", bg: "rgba(245, 158, 11, 0.14)" },
  { key: "green", label: "绿色 · 例句 / 掌握", border: "#10b981", bg: "rgba(16, 185, 129, 0.14)" },
  { key: "rose", label: "红色 · 重点 / 红线", border: "#f43f5e", bg: "rgba(244, 63, 94, 0.14)" },
  { key: "purple", label: "紫色 · 联想 / 拓展", border: "#a855f7", bg: "rgba(168, 85, 247, 0.14)" },
];

const NOTE_CALLOUT_STYLES = {
  blue: { bg: "rgba(56, 189, 248, 0.14)", border: "rgba(56, 189, 248, 0.42)", left: "#38bdf8" },
  amber: { bg: "rgba(245, 158, 11, 0.14)", border: "rgba(245, 158, 11, 0.42)", left: "#f59e0b" },
  green: { bg: "rgba(16, 185, 129, 0.14)", border: "rgba(16, 185, 129, 0.42)", left: "#10b981" },
  rose: { bg: "rgba(244, 63, 94, 0.14)", border: "rgba(244, 63, 94, 0.42)", left: "#f43f5e" },
  purple: { bg: "rgba(168, 85, 247, 0.14)", border: "rgba(168, 85, 247, 0.42)", left: "#a855f7" },
};

function buildCalloutCssRules(baseSel) {
  const pm = document.querySelector(baseSel);
  if (!pm) return [];
  const rules = [];
  const children = Array.from(pm.children);
  for (let i = 0; i < children.length; i++) {
    const el = children[i];
    if (el.tagName !== "BLOCKQUOTE") continue;
    const txt = (el.textContent || "").replace(/^[\u200B-\u200D\uFEFF\s]+/, "");
    const m = txt.match(/^\[!(blue|amber|green|rose|purple)\]/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const st = NOTE_CALLOUT_STYLES[key];
    if (!st) continue;
    const nth = i + 1;
    rules.push(
      `${baseSel} > blockquote:nth-child(${nth}) { background: ${st.bg} !important; border: 1px solid ${st.border} !important; border-left: 4px solid ${st.left} !important; border-radius: 10px !important; padding: 10px 14px !important; margin: 10px 0 !important; color: var(--ink) !important; }`
    );
    rules.push(`${baseSel} > blockquote:nth-child(${nth}) p { color: var(--ink) !important; }`);
  }
  return rules;
}

function decorateNoteCallouts() {
  const host = $("#notes-editor-host");
  if (!host) return;
  // Also decorate non-ProseMirror markdown preview blockquotes
  host.querySelectorAll(".toastui-editor-md-preview blockquote").forEach((bq) => {
    const firstText = (bq.textContent || "").replace(/^[\u200B-\u200D\uFEFF\s]+/, "");
    const m = firstText.match(/^\[!(blue|amber|green|rose|purple)\]/i);
    if (m) {
      bq.dataset.callout = m[1].toLowerCase();
    } else if (bq.dataset.callout) {
      delete bq.dataset.callout;
    }
  });
}

function parseInlineStyleMap(styleStr) {
  const map = {};
  String(styleStr || "")
    .split(";")
    .forEach((part) => {
      const idx = part.indexOf(":");
      if (idx <= 0) return;
      const k = part.slice(0, idx).trim().toLowerCase();
      const v = part.slice(idx + 1).trim();
      if (k && v) map[k] = v;
    });
  return map;
}

function serializeInlineStyleMap(map) {
  return Object.entries(map)
    .filter(([, v]) => Boolean(v))
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
}

function applyNoteInlineColor(prop, value, targetEditor = null) {
  const editor = targetEditor || state.notesEditor;
  if (!editor) return;

  if (editor.isWysiwygMode()) {
    const view = editor.wwEditor?.view;
    if (!view) return;
    const { state: pmState, dispatch } = view;
    const { from, to } = pmState.selection;
    const spanType = pmState.schema.marks.span;
    if (!spanType) {
      showToast("当前编辑器未启用颜色标记");
      return;
    }
    if (from === to) {
      showToast("请先选中要改色的文字");
      return;
    }

    // Collect per-text-node merged style segments so color & background-color coexist cleanly
    const segments = [];
    pmState.doc.nodesBetween(from, to, (node, pos) => {
      if (!node.isText) return;
      const segFrom = Math.max(from, pos);
      const segTo = Math.min(to, pos + node.nodeSize);
      if (segFrom >= segTo) return;
      const existingSpan = node.marks.find((m) => m.type === spanType);
      const styleMap = parseInlineStyleMap(existingSpan?.attrs?.htmlAttrs?.style || "");
      if (value) {
        styleMap[prop] = value;
      } else {
        delete styleMap[prop];
      }
      segments.push({ from: segFrom, to: segTo, style: serializeInlineStyleMap(styleMap) });
    });

    let tr = pmState.tr;
    tr = tr.removeMark(from, to, spanType);
    for (const seg of segments) {
      if (seg.style) {
        tr = tr.addMark(seg.from, seg.to, spanType.create({ htmlAttrs: { style: seg.style } }));
      }
    }
    dispatch(tr);
    view.focus();
    return;
  }

  // Markdown mode fallback
  const selected = editor.getSelectedText ? editor.getSelectedText() : "";
  if (!selected) {
    showToast("请先选中要改色的文字");
    return;
  }
  if (!value) {
    const stripped = selected.replace(/<span\b[^>]*>([\s\S]*?)<\/span>/gi, "$1");
    editor.replaceSelection(stripped);
  } else {
    editor.replaceSelection(`<span style="${prop}: ${value}">${selected}</span>`);
  }
  editor.focus();
}

function toggleNoteUnderline(targetEditor = null) {
  const editor = targetEditor || state.notesEditor;
  if (!editor) return;

  if (editor.isWysiwygMode()) {
    const view = editor.wwEditor?.view;
    if (!view) return;
    const { state: pmState, dispatch } = view;
    const { from, to } = pmState.selection;
    const spanType = pmState.schema.marks.span;
    if (!spanType) {
      showToast("当前编辑器未启用下划线标记");
      return;
    }

    if (from === to) {
      const activeMarks = pmState.storedMarks || pmState.selection.$from.marks();
      const existingSpan = activeMarks.find((m) => m.type === spanType);
      const styleMap = parseInlineStyleMap(existingSpan?.attrs?.htmlAttrs?.style || "");
      const hasUnderline = /\bunderline\b/i.test(styleMap["text-decoration"] || "");
      if (hasUnderline) {
        delete styleMap["text-decoration"];
      } else {
        styleMap["text-decoration"] = "underline";
      }
      const nextStyle = serializeInlineStyleMap(styleMap);
      let tr = pmState.tr.removeStoredMark(spanType);
      if (nextStyle) {
        tr = tr.addStoredMark(spanType.create({ htmlAttrs: { style: nextStyle } }));
      }
      dispatch(tr);
      view.focus();
      return;
    }

    const segments = [];
    pmState.doc.nodesBetween(from, to, (node, pos) => {
      if (!node.isText) return;
      const segFrom = Math.max(from, pos);
      const segTo = Math.min(to, pos + node.nodeSize);
      if (segFrom >= segTo) return;
      const existingSpan = node.marks.find((m) => m.type === spanType);
      const styleMap = parseInlineStyleMap(existingSpan?.attrs?.htmlAttrs?.style || "");
      segments.push({ from: segFrom, to: segTo, styleMap });
    });

    const allUnderlined =
      segments.length > 0 &&
      segments.every((s) => /\bunderline\b/i.test(s.styleMap["text-decoration"] || ""));

    let tr = pmState.tr.removeMark(from, to, spanType);
    for (const seg of segments) {
      if (allUnderlined) {
        delete seg.styleMap["text-decoration"];
      } else {
        seg.styleMap["text-decoration"] = "underline";
      }
      const nextStyle = serializeInlineStyleMap(seg.styleMap);
      if (nextStyle) {
        tr = tr.addMark(seg.from, seg.to, spanType.create({ htmlAttrs: { style: nextStyle } }));
      }
    }
    dispatch(tr);
    view.focus();
    return;
  }

  // Markdown mode fallback
  const selected = editor.getSelectedText ? editor.getSelectedText() : "";
  if (!selected) {
    showToast("请先选中要加下划线的文字");
    return;
  }
  const spanUnderlineRe = /^<span\s+style=["']\s*text-decoration\s*:\s*underline\s*;?\s*["']\s*>([\s\S]*?)<\/span>$/i;
  const uTagRe = /^<u>([\s\S]*?)<\/u>$/i;
  if (spanUnderlineRe.test(selected)) {
    editor.replaceSelection(selected.replace(spanUnderlineRe, "$1"));
  } else if (uTagRe.test(selected)) {
    editor.replaceSelection(selected.replace(uTagRe, "$1"));
  } else {
    editor.replaceSelection(`<span style="text-decoration: underline">${selected}</span>`);
  }
  editor.focus();
}

/* ==================== Format Painter (格式刷: Notes + Translation Editor) ==================== */
const FMT_PAINTER_MARK_NAMES = ["strong", "emph", "em", "strike", "code", "span", "u"];

function sampleEditorInlineMarks(editor) {
  if (!editor || !editor.isWysiwygMode()) return [];
  const view = editor.wwEditor?.view;
  if (!view) return [];
  const { state: pmState } = view;
  const { from, to } = pmState.selection;
  let rawMarks = [];
  if (from < to) {
    let found = false;
    pmState.doc.nodesBetween(from, to, (node) => {
      if (found || !node.isText) return;
      rawMarks = node.marks || [];
      found = true;
    });
  } else {
    rawMarks = pmState.storedMarks || pmState.selection.$from.marks() || [];
  }
  const out = [];
  for (const m of rawMarks) {
    const name = m?.type?.name;
    if (!name || !FMT_PAINTER_MARK_NAMES.includes(name)) continue;
    let attrs = null;
    if (m.attrs && Object.keys(m.attrs).length) {
      try {
        attrs = JSON.parse(JSON.stringify(m.attrs));
      } catch (_) {
        attrs = { ...m.attrs };
      }
    }
    out.push({ name, attrs });
  }
  return out;
}

function describeSampledMarks(marks) {
  if (!Array.isArray(marks) || !marks.length) return "清除格式（普通文本）";
  const labels = [];
  for (const m of marks) {
    if (m.name === "strong") labels.push("加粗");
    else if (m.name === "emph" || m.name === "em") labels.push("斜体");
    else if (m.name === "strike") labels.push("删除线");
    else if (m.name === "code") labels.push("代码");
    else if (m.name === "u") labels.push("下划线");
    else if (m.name === "span") {
      const st = parseInlineStyleMap(m.attrs?.htmlAttrs?.style || "");
      if (/\bunderline\b/i.test(st["text-decoration"] || "")) labels.push("下划线");
      if (st["color"]) labels.push("字色");
      if (st["background-color"]) labels.push("背景");
    }
  }
  const uniq = Array.from(new Set(labels));
  return uniq.length ? uniq.join(" · ") : "已选样式";
}

function syncFormatPainterUI() {
  const fp = state.formatPainter;
  const pairs = [
    { key: "notes", btn: $("#btn-note-fmt-painter"), host: $("#notes-editor-host") },
    { key: "translation", btn: $("#tr-btn-fmt-painter"), host: $("#tr-editor-host") },
  ];
  for (const p of pairs) {
    const isMe = fp.active && fp.targetKey === p.key;
    if (p.btn) {
      p.btn.classList.toggle("fmt-active", isMe && !fp.locked);
      p.btn.classList.toggle("fmt-locked", isMe && fp.locked);
      p.btn.textContent = !isMe ? "🖌 格式刷" : fp.locked ? "🖌 锁定" : "🖌 刷一次";
    }
    if (p.host) {
      p.host.classList.toggle("nf-fmt-painter-active", isMe);
    }
  }
}

function cancelFormatPainter(showCancelToast = false) {
  if (!state.formatPainter.active) return;
  state.formatPainter = { active: false, locked: false, targetKey: null, marks: [] };
  syncFormatPainterUI();
  if (showCancelToast) showToast("已退出格式刷");
}

function handleFormatPainterButtonClick(targetKey, editor, e) {
  if (!editor) return;
  if (editor.isMarkdownMode()) {
    showToast("请切换到所见即所得模式使用格式刷");
    return;
  }
  const fp = state.formatPainter;
  if (fp.active && fp.targetKey === targetKey) {
    if (e && e.detail >= 2 && !fp.locked) {
      fp.locked = true;
      syncFormatPainterUI();
      showToast("🖌 格式刷已锁定（可连续刷多处，按 Esc 或再点按钮退出）");
      return;
    }
    if (!e || e.detail === 1) {
      cancelFormatPainter(true);
      return;
    }
    return;
  }
  const marks = sampleEditorInlineMarks(editor);
  state.formatPainter = { active: true, locked: false, targetKey, marks };
  syncFormatPainterUI();
  showToast(`🖌 已吸取：${describeSampledMarks(marks)}（拖选目标文字即可刷上，双击按钮可连续刷）`);
}

function applyFormatPainterToSelection(editor) {
  if (!state.formatPainter.active || !editor || !editor.isWysiwygMode()) return false;
  const view = editor.wwEditor?.view;
  if (!view) return false;
  const { state: pmState, dispatch } = view;
  const { from, to } = pmState.selection;
  if (from >= to) return false;

  let tr = pmState.tr;
  for (const name of FMT_PAINTER_MARK_NAMES) {
    const mt = pmState.schema.marks[name];
    if (mt) tr = tr.removeMark(from, to, mt);
  }
  for (const m of state.formatPainter.marks) {
    const mt = pmState.schema.marks[m.name];
    if (mt) {
      try {
        tr = tr.addMark(from, to, mt.create(m.attrs || undefined));
      } catch (_) {}
    }
  }
  dispatch(tr);
  view.focus();

  const hadMarks = state.formatPainter.marks.length > 0;
  if (!state.formatPainter.locked) {
    cancelFormatPainter(false);
  }
  showToast(hadMarks ? "✓ 已刷上格式" : "✓ 已清除格式");
  return true;
}

function insertNoteCalloutBox(colorKey, label) {
  const editor = state.notesEditor;
  if (!editor) return;

  // If cursor is inside an existing blockquote in WYSIWYG, recolor it in place!
  if (editor.isWysiwygMode()) {
    const view = editor.wwEditor?.view;
    if (view) {
      const { state: pmState, dispatch } = view;
      const { $from } = pmState.selection;
      for (let d = $from.depth; d > 0; d--) {
        const node = $from.node(d);
        if (node.type.name === "blockQuote") {
          const bqStart = $from.start(d);
          const firstChild = node.firstChild;
          if (firstChild && firstChild.isTextblock) {
            const paraStart = bqStart + 1;
            const paraText = firstChild.textContent || "";
            const m = paraText.match(/^\s*\[!(blue|amber|green|rose|purple)\]\s*/i);
            const tag = `[!${colorKey}] `;
            const tr = m
              ? pmState.tr.insertText(tag, paraStart, paraStart + m[0].length)
              : pmState.tr.insertText(tag, paraStart, paraStart);
            dispatch(tr);
            view.focus();
            scheduleFoldRefresh();
            showToast(`已切换为 ${label}`);
            return;
          }
        }
      }
    }
  }

  // Wrap selected text or insert a ready-to-edit colored box
  let selected = "";
  if (editor.isWysiwygMode()) {
    const view = editor.wwEditor?.view;
    if (view) {
      const { from, to } = view.state.selection;
      if (from < to) {
        selected = view.state.doc.textBetween(from, to, "\n").trim();
      }
    }
  } else if (editor.getSelectedText) {
    selected = editor.getSelectedText().trim();
  }

  const bodyLines = selected
    ? selected.split(/\r?\n/).map((ln) => `> ${ln}`)
    : [`> 在这里写内容（支持加粗、改色、换行）`];
  const tpl = [`> [!${colorKey}] ${label.split("·")[1]?.trim() || "重点"}`, ...bodyLines].join("\n");

  const cur = escapeFoldMarkersForMd(editor.getMarkdown().trimEnd());
  editor.setMarkdown((cur ? cur + "\n\n" : "") + tpl + "\n\n", true);
  appendParagraphAfterLastBlockIfNeeded(false);
  disableEditorSpellcheck();
  setTimeout(scheduleFoldRefresh, 40);
  showToast(`已插入 ${label}`);
}

let activeNoteFmtKind = null;

function hideNoteFormatPopover() {
  const pop = $("#note-format-popover");
  if (pop) pop.hidden = true;
  activeNoteFmtKind = null;
}

function openNoteFormatPopover(kind, anchorBtn) {
  const pop = $("#note-format-popover");
  if (!pop || !anchorBtn) return;
  if (!pop.hidden && activeNoteFmtKind === kind) {
    hideNoteFormatPopover();
    return;
  }
  activeNoteFmtKind = kind;

  if (kind.startsWith("accent:")) {
    const grp = NOTE_ACCENT_GROUPS[kind.slice(7)];
    if (!grp) return;
    pop.innerHTML = `
      <div class="nfp-head"><span>${grp.title}</span><span>点击插入</span></div>
      <div class="nfp-char-row">
        ${grp.lower.map((ch) => `<button class="nfp-char-btn" data-nfp-char="${escapeHtml(ch)}" type="button">${escapeHtml(ch)}</button>`).join("")}
      </div>
      <div class="nfp-char-row">
        ${grp.upper.map((ch) => `<button class="nfp-char-btn" data-nfp-char="${escapeHtml(ch)}" type="button">${escapeHtml(ch)}</button>`).join("")}
      </div>
    `;
  } else if (kind === "fg") {
    pop.innerHTML = `
      <div class="nfp-head"><span>字体颜色</span><span>先选中文字</span></div>
      <div class="nfp-grid">
        ${NOTE_FG_COLORS.map(
          (c) => `<button class="nfp-swatch" data-nfp-fg="${c.val}" type="button" title="${c.name}">
            <span class="nfp-dot" style="background:${c.val}"></span><span>${c.name}</span>
          </button>`
        ).join("")}
      </div>
      <button class="nfp-clear-btn" data-nfp-fg="" type="button">清除字体颜色</button>
    `;
  } else if (kind === "bg") {
    pop.innerHTML = `
      <div class="nfp-head"><span>背景高亮</span><span>先选中文字</span></div>
      <div class="nfp-grid">
        ${NOTE_BG_COLORS.map(
          (c) => `<button class="nfp-swatch" data-nfp-bg="${c.val}" type="button" title="${c.name}">
            <span class="nfp-dot" style="background:${c.dot}"></span><span>${c.name}</span>
          </button>`
        ).join("")}
      </div>
      <button class="nfp-clear-btn" data-nfp-bg="" type="button">清除背景高亮</button>
    `;
  } else {
    pop.innerHTML = `
      <div class="nfp-head"><span>带色重点框</span><span>支持框内直接编辑</span></div>
      <div class="nfp-box-list">
        ${NOTE_CALLOUT_BOXES.map(
          (b) => `<button class="nfp-box-item" data-nfp-box="${b.key}" data-nfp-label="${b.label}" style="border-left-color:${b.border};background:${b.bg}" type="button">
            <span>${b.label}</span><span>+</span>
          </button>`
        ).join("")}
      </div>
    `;
  }

  pop.hidden = false;
  const r = anchorBtn.getBoundingClientRect();
  const pw = pop.offsetWidth || 224;
  const ph = pop.offsetHeight || 160;
  let left = r.left;
  let top = r.bottom + 6;
  if (left + pw > window.innerWidth - 12) left = window.innerWidth - pw - 12;
  if (left < 12) left = 12;
  if (top + ph > window.innerHeight - 60) top = Math.max(54, r.top - ph - 6);
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
}

function scanFoldRegions() {
  const pm = document.querySelector("#notes-editor-host .toastui-editor-ww-container .ProseMirror");
  if (!pm) return [];
  const children = Array.from(pm.children);
  const regions = [];
  let i = 0;
  let seq = 0;
  while (i < children.length) {
    const el = children[i];
    const txt = (el.textContent || "").trim();
    if (txt.startsWith("/**")) {
      // Single-block inline /** ... **/
      if (txt.length >= 6 && txt.endsWith("**/")) {
        regions.push({
          id: `f_${seq++}_${txt.slice(0, 24)}`,
          startIdx: i + 1,
          endIdx: i + 1,
          count: 1,
          type: "single",
          anchorEl: el,
        });
        i += 1;
        continue;
      }
      // Multi-block /** ... **/
      let end = -1;
      for (let j = i + 1; j < children.length; j++) {
        const t2 = (children[j].textContent || "").trim();
        if (t2.endsWith("**/")) {
          end = j;
          break;
        }
      }
      if (end !== -1) {
        regions.push({
          id: `f_${seq++}_${txt.slice(0, 24)}`,
          startIdx: i + 1,
          endIdx: end + 1,
          count: Math.max(1, end - i - 1),
          type: "multi",
          anchorEl: el,
        });
        i = end + 1;
        continue;
      }
    }
    i += 1;
  }
  return regions;
}

function applyFoldStylesAndPills() {
  const host = $("#notes-editor-host");
  if (!host) return;
  let styleEl = $("#notes-fold-style");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "notes-fold-style";
    document.head.appendChild(styleEl);
  }
  let overlay = $("#notes-fold-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "notes-fold-overlay";
    overlay.className = "notes-fold-overlay";
    host.appendChild(overlay);
  }

  const ww = host.querySelector(".toastui-editor-ww-container");
  if (!ww || ww.style.display === "none") {
    styleEl.textContent = "";
    overlay.innerHTML = "";
    return;
  }

  const regions = scanFoldRegions();
  const baseSel = "#notes-editor-host .toastui-editor-ww-container .ProseMirror";
  const cssRules = [...buildCalloutCssRules(baseSel)];

  for (const reg of regions) {
    const isFolded = state.foldedRegions.has(reg.id);
    cssRules.push(
      `${baseSel} > :nth-child(${reg.startIdx}) { background: var(--bg-sky); border-left: 3px solid var(--cerulean); padding: 4px 86px 4px 8px; border-radius: 5px; }`
    );
    if (isFolded) {
      if (reg.type === "multi") {
        for (let k = reg.startIdx + 1; k <= reg.endIdx; k++) {
          cssRules.push(`${baseSel} > :nth-child(${k}) { display: none !important; }`);
        }
      } else {
        cssRules.push(
          `${baseSel} > :nth-child(${reg.startIdx}) { max-height: 29px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; opacity: 0.85; }`
        );
      }
    }
  }
  styleEl.textContent = cssRules.join("\n");

  // Clip overlay strictly to the editable ww-container viewport so pills NEVER drift over toolbar/footer
  const hostRect = host.getBoundingClientRect();
  const wwRect = ww.getBoundingClientRect();
  overlay.style.top = `${Math.round(wwRect.top - hostRect.top)}px`;
  overlay.style.height = `${Math.max(0, Math.round(wwRect.height))}px`;
  overlay.style.left = "0px";
  overlay.style.right = "0px";
  overlay.innerHTML = "";

  for (const reg of regions) {
    const r = reg.anchorEl.getBoundingClientRect();
    if (r.height === 0 || r.bottom <= wwRect.top + 2 || r.top >= wwRect.bottom - 2) continue;
    const isFolded = state.foldedRegions.has(reg.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `fold-pill-btn${isFolded ? " folded" : ""}`;
    btn.textContent = isFolded ? `▸ 展开 (${reg.count})` : "▾ 收起";
    btn.title = isFolded ? "展开折叠内容" : "折叠 /** ... **/ 内容";
    const topPx = Math.round(r.top - wwRect.top + 4);
    const rightPx = Math.max(10, Math.round(wwRect.right - r.right + 8));
    btn.style.top = `${topPx}px`;
    btn.style.right = `${rightPx}px`;
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.foldedRegions.has(reg.id)) {
        state.foldedRegions.delete(reg.id);
      } else {
        state.foldedRegions.add(reg.id);
      }
      saveFoldState();
      applyFoldStylesAndPills();
    });
    overlay.appendChild(btn);
  }
  applyNotesTableSizes();
}

const NOTES_TABLE_SIZES_KEY = "nf_notes_table_sizes_v1";
let notesTableSizesCache = null;

function loadNotesTableSizesStore() {
  if (notesTableSizesCache) return notesTableSizesCache;
  try {
    const raw = localStorage.getItem(NOTES_TABLE_SIZES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    notesTableSizesCache = parsed && typeof parsed === "object" ? parsed : {};
  } catch (_) {
    notesTableSizesCache = {};
  }
  return notesTableSizesCache;
}

function saveNotesTableSizesStore(store) {
  notesTableSizesCache = store && typeof store === "object" ? store : {};
  try {
    localStorage.setItem(NOTES_TABLE_SIZES_KEY, JSON.stringify(notesTableSizesCache));
  } catch (_) {}
}

function buildTableGrid(table) {
  const sections = [];
  if (table.tHead) sections.push({ name: "thead", el: table.tHead });
  for (const tb of Array.from(table.tBodies || [])) {
    sections.push({ name: "tbody", el: tb });
  }
  const occupied = [];
  const cells = [];
  const cellMap = new WeakMap();
  const rowEls = [];
  let r = 0;
  let totalCols = 0;

  for (const sec of sections) {
    const trs = Array.from(sec.el.children).filter((el) => el.tagName === "TR");
    trs.forEach((tr, idx) => {
      const secRowIdx = idx + 1;
      rowEls[r] = { tr, section: sec.name, secRowIdx };
      if (!occupied[r]) occupied[r] = [];
      let c = 0;
      const domCells = Array.from(tr.children).filter((el) => el.tagName === "TD" || el.tagName === "TH");
      domCells.forEach((cell, cIdx) => {
        while (occupied[r][c]) c++;
        const rowSpan = Math.max(1, Number(cell.rowSpan) || 1);
        const colSpan = Math.max(1, Number(cell.colSpan) || 1);
        const meta = {
          el: cell,
          r,
          c,
          rowSpan,
          colSpan,
          section: sec.name,
          secRowIdx,
          domChildIdx: cIdx + 1,
        };
        cells.push(meta);
        cellMap.set(cell, meta);
        for (let dr = 0; dr < rowSpan; dr++) {
          if (!occupied[r + dr]) occupied[r + dr] = [];
          for (let dc = 0; dc < colSpan; dc++) {
            occupied[r + dr][c + dc] = true;
          }
        }
        if (c + colSpan > totalCols) totalCols = c + colSpan;
        c += colSpan;
      });
      r += 1;
    });
  }

  return { totalRows: r, totalCols, cells, cellMap, rowEls };
}

function applyNotesTableSizes() {
  let styleEl = $("#notes-table-size-style");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "notes-table-size-style";
    document.head.appendChild(styleEl);
  }
  const host = $("#notes-editor-host");
  const ww = host?.querySelector(".toastui-editor-ww-container");
  const pm = ww?.querySelector(".ProseMirror");
  if (!ww || !pm || ww.style.display === "none") {
    styleEl.textContent = "";
    return;
  }

  const store = loadNotesTableSizesStore();
  const lessonKey = state.currentLessonId || "_";
  const lessonSizes = store[lessonKey];
  if (!lessonSizes || typeof lessonSizes !== "object") {
    styleEl.textContent = "";
    return;
  }

  const baseSel = "#notes-editor-host .toastui-editor-ww-container .ProseMirror";
  const tables = Array.from(pm.querySelectorAll("table"));
  const rules = [];

  tables.forEach((table, tIdx) => {
    const saved = lessonSizes[String(tIdx)];
    if (!saved || typeof saved !== "object") return;

    let topBlock = table;
    while (topBlock && topBlock.parentElement !== pm) {
      topBlock = topBlock.parentElement;
    }
    if (!topBlock) return;
    const blockIdx = Array.prototype.indexOf.call(pm.children, topBlock) + 1;
    if (blockIdx <= 0) return;

    const tblSel =
      topBlock === table
        ? `${baseSel} > table:nth-child(${blockIdx})`
        : `${baseSel} > :nth-child(${blockIdx}) table`;
    const grid = buildTableGrid(table);
    if (!grid.totalCols || !grid.totalRows) return;

    if (Array.isArray(saved.cols) && saved.cols.length === grid.totalCols) {
      const row0Cells = grid.cells.filter((c) => c.r === 0);
      const hasMergedHeader = row0Cells.some((c) => c.colSpan > 1);
      if (!hasMergedHeader && row0Cells.length === grid.totalCols) {
        rules.push(`${tblSel} { table-layout: fixed !important; width: 100% !important; }`);
        for (const c of row0Cells) {
          const pct = Number(saved.cols[c.c]);
          if (Number.isFinite(pct) && pct > 0) {
            rules.push(
              `${tblSel} ${c.section} tr:nth-child(${c.secRowIdx}) > :nth-child(${c.domChildIdx}) { width: ${pct.toFixed(2)}% !important; }`
            );
          }
        }
      } else {
        rules.push(`${tblSel} { table-layout: auto !important; width: 100% !important; }`);
        for (const c of grid.cells) {
          let spanSum = 0;
          for (let dc = 0; dc < c.colSpan; dc++) {
            spanSum += Number(saved.cols[c.c + dc]) || 0;
          }
          if (spanSum > 0) {
            rules.push(
              `${tblSel} ${c.section} tr:nth-child(${c.secRowIdx}) > :nth-child(${c.domChildIdx}) { width: ${spanSum.toFixed(2)}% !important; }`
            );
          }
        }
      }
    }

    if (saved.rows && typeof saved.rows === "object") {
      for (const [rKey, hVal] of Object.entries(saved.rows)) {
        const hPx = Math.round(Number(hVal));
        const rowMeta = grid.rowEls[Number(rKey)];
        if (!rowMeta || !Number.isFinite(hPx) || hPx < 28) continue;
        rules.push(`${tblSel} ${rowMeta.section} tr:nth-child(${rowMeta.secRowIdx}) { height: ${hPx}px !important; }`);
        rules.push(
          `${tblSel} ${rowMeta.section} tr:nth-child(${rowMeta.secRowIdx}) > td, ${tblSel} ${rowMeta.section} tr:nth-child(${rowMeta.secRowIdx}) > th { height: ${hPx}px !important; }`
        );
      }
    }
  });

  styleEl.textContent = rules.join("\n");
}

function isPointOnCellText(cell, clientX, clientY) {
  if (!cell) return false;
  const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node;
  while ((node = walker.nextNode())) {
    const val = node.nodeValue;
    if (!val || !val.trim()) continue;
    range.selectNodeContents(node);
    const rects = range.getClientRects();
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (r.width <= 0 || r.height <= 0) continue;
      if (clientX >= r.left - 2 && clientX <= r.right + 2 && clientY >= r.top - 1 && clientY <= r.bottom + 1) {
        return true;
      }
    }
  }
  return false;
}

window.__nfTableShouldStartCellSelection = function (e, cell) {
  if (!cell || e.button !== 0) return false;
  return !isPointOnCellText(cell, e.clientX, e.clientY);
};

function initNotesTableResizer(host) {
  if (!host || host.dataset.nfTableResizer === "1") return;
  const wwContainer = host.querySelector(".toastui-editor-ww-container");
  if (!wwContainer) return;
  host.dataset.nfTableResizer = "1";

  let guide = $("#notes-tbl-resize-guide");
  if (!guide) {
    guide = document.createElement("div");
    guide.id = "notes-tbl-resize-guide";
    guide.className = "notes-tbl-resize-guide";
    guide.hidden = true;
    document.body.appendChild(guide);
  }

  const EDGE_HIT_PX = 5;
  const MIN_COL_PX = 36;
  const MIN_ROW_PX = 28;
  const MAX_ROW_PX = 600;

  let drag = null;

  function hideGuide() {
    guide.hidden = true;
    guide.classList.remove("vertical", "horizontal", "dragging");
  }

  function showVerticalGuide(x, tableRect, isDragging) {
    guide.className = `notes-tbl-resize-guide vertical${isDragging ? " dragging" : ""}`;
    guide.style.left = `${Math.round(x - 1)}px`;
    guide.style.top = `${Math.round(tableRect.top)}px`;
    guide.style.height = `${Math.max(10, Math.round(tableRect.height))}px`;
    guide.style.width = "";
    guide.hidden = false;
  }

  function showHorizontalGuide(y, tableRect, isDragging) {
    guide.className = `notes-tbl-resize-guide horizontal${isDragging ? " dragging" : ""}`;
    guide.style.left = `${Math.round(tableRect.left)}px`;
    guide.style.top = `${Math.round(y - 1)}px`;
    guide.style.width = `${Math.max(10, Math.round(tableRect.width))}px`;
    guide.style.height = "";
    guide.hidden = false;
  }

  function detectTableBorderHit(e, pm) {
    const cell = e.target?.closest?.("td, th");
    if (!cell) return null;
    const table = cell.closest("table");
    if (!table || !pm.contains(table)) return null;
    const grid = buildTableGrid(table);
    const info = grid.cellMap.get(cell);
    if (!info) return null;

    const rect = cell.getBoundingClientRect();
    let bestV = Infinity;
    let colHit = null;
    if (info.c + info.colSpan < grid.totalCols) {
      const d = Math.abs(e.clientX - rect.right);
      if (d < bestV) {
        bestV = d;
        colHit = { type: "col", table, grid, colIdx: info.c + info.colSpan - 1, lineX: rect.right };
      }
    }
    if (info.c > 0) {
      const d = Math.abs(e.clientX - rect.left);
      if (d < bestV) {
        bestV = d;
        colHit = { type: "col", table, grid, colIdx: info.c - 1, lineX: rect.left };
      }
    }

    let bestH = Infinity;
    let rowHit = null;
    {
      const d = Math.abs(e.clientY - rect.bottom);
      if (d < bestH) {
        bestH = d;
        rowHit = { type: "row", table, grid, rowIdx: info.r + info.rowSpan - 1, lineY: rect.bottom };
      }
    }
    if (info.r > 0) {
      const d = Math.abs(e.clientY - rect.top);
      if (d < bestH) {
        bestH = d;
        rowHit = { type: "row", table, grid, rowIdx: info.r - 1, lineY: rect.top };
      }
    }

    if (bestV <= EDGE_HIT_PX && bestV <= bestH) return colHit;
    if (bestH <= EDGE_HIT_PX) return rowHit;
    return null;
  }

  function measureColumnWidthsPx(table, grid) {
    const tableRect = table.getBoundingClientRect();
    const totalW = Math.max(grid.totalCols * MIN_COL_PX, tableRect.width || 300);
    const widths = new Array(grid.totalCols).fill(null);

    for (const c of grid.cells) {
      if (c.colSpan === 1 && widths[c.c] === null) {
        const w = c.el.getBoundingClientRect().width;
        if (w > 0) widths[c.c] = w;
      }
    }

    let knownSum = 0;
    const missing = [];
    for (let i = 0; i < grid.totalCols; i++) {
      if (widths[i] === null) missing.push(i);
      else knownSum += widths[i];
    }
    if (missing.length > 0) {
      const rem = Math.max(missing.length * MIN_COL_PX, totalW - knownSum);
      const each = rem / missing.length;
      for (const idx of missing) widths[idx] = each;
    }

    const sum = widths.reduce((a, b) => a + b, 0) || totalW;
    return widths.map((w) => (w / sum) * totalW);
  }

  let hoverRaf = 0;
  let lastMoveEv = null;
  wwContainer.addEventListener("mousemove", (e) => {
    if (drag) return;
    if (!e.target?.closest?.("td, th, table")) {
      if (wwContainer.style.cursor) wwContainer.style.cursor = "";
      hideGuide();
      return;
    }
    lastMoveEv = e;
    if (hoverRaf) return;
    hoverRaf = requestAnimationFrame(() => {
      hoverRaf = 0;
      const ev = lastMoveEv;
      if (!ev || drag) return;
      const pm = wwContainer.querySelector(".ProseMirror");
      if (!pm) return;
      const hit = detectTableBorderHit(ev, pm);
      if (!hit) {
        if (wwContainer.style.cursor) wwContainer.style.cursor = "";
        hideGuide();
        return;
      }
      const tableRect = hit.table.getBoundingClientRect();
      if (hit.type === "col") {
        wwContainer.style.cursor = "col-resize";
        showVerticalGuide(hit.lineX, tableRect, false);
      } else {
        wwContainer.style.cursor = "row-resize";
        showHorizontalGuide(hit.lineY, tableRect, false);
      }
    });
  });

  wwContainer.addEventListener("mouseleave", () => {
    if (drag) return;
    wwContainer.style.cursor = "";
    hideGuide();
  });

  wwContainer.addEventListener(
    "mousedown",
    (e) => {
      if (e.button !== 0) return;
      const pm = wwContainer.querySelector(".ProseMirror");
      if (!pm) return;
      const hit = detectTableBorderHit(e, pm);
      if (!hit) return;

      e.preventDefault();
      e.stopPropagation();

      const tables = Array.from(pm.querySelectorAll("table"));
      const tableIdx = tables.indexOf(hit.table);
      if (tableIdx < 0) return;
      const tableRect = hit.table.getBoundingClientRect();

      if (hit.type === "col") {
        const initColsPx = measureColumnWidthsPx(hit.table, hit.grid);
        drag = {
          type: "col",
          table: hit.table,
          tableIdx,
          colIdx: hit.colIdx,
          startX: e.clientX,
          initLineX: hit.lineX,
          tableRect,
          initColsPx,
        };
        document.body.classList.add("nf-tbl-resizing-col");
        showVerticalGuide(hit.lineX, tableRect, true);
      } else {
        const rowMeta = hit.grid.rowEls[hit.rowIdx];
        if (!rowMeta?.tr) return;
        const initRowH = rowMeta.tr.getBoundingClientRect().height || 32;
        drag = {
          type: "row",
          table: hit.table,
          tableIdx,
          rowIdx: hit.rowIdx,
          tr: rowMeta.tr,
          startY: e.clientY,
          initRowH,
          tableRect,
        };
        document.body.classList.add("nf-tbl-resizing-row");
        showHorizontalGuide(hit.lineY, tableRect, true);
      }
    },
    true
  );

  document.addEventListener("mousemove", (e) => {
    if (!drag) return;
    const lessonKey = state.currentLessonId || "_";
    const store = loadNotesTableSizesStore();
    if (!store[lessonKey]) store[lessonKey] = {};
    const tKey = String(drag.tableIdx);
    if (!store[lessonKey][tKey]) store[lessonKey][tKey] = {};

    if (drag.type === "col") {
      const leftW = drag.initColsPx[drag.colIdx];
      const rightW = drag.initColsPx[drag.colIdx + 1];
      const minDx = -(leftW - MIN_COL_PX);
      const maxDx = rightW - MIN_COL_PX;
      const dx = Math.max(minDx, Math.min(maxDx, e.clientX - drag.startX));
      const nextPx = drag.initColsPx.slice();
      nextPx[drag.colIdx] = leftW + dx;
      nextPx[drag.colIdx + 1] = rightW - dx;
      const total = nextPx.reduce((a, b) => a + b, 0) || 1;
      const colsPct = nextPx.map((w) => Number(((w / total) * 100).toFixed(2)));
      const sumExceptLast = colsPct.slice(0, -1).reduce((a, b) => a + b, 0);
      colsPct[colsPct.length - 1] = Number(Math.max(1, 100 - sumExceptLast).toFixed(2));
      store[lessonKey][tKey].cols = colsPct;
      applyNotesTableSizes();
      const liveRect = drag.table.getBoundingClientRect();
      showVerticalGuide(drag.initLineX + dx, liveRect, true);
    } else {
      const newH = Math.round(Math.max(MIN_ROW_PX, Math.min(MAX_ROW_PX, drag.initRowH + (e.clientY - drag.startY))));
      if (!store[lessonKey][tKey].rows) store[lessonKey][tKey].rows = {};
      store[lessonKey][tKey].rows[String(drag.rowIdx)] = newH;
      applyNotesTableSizes();
      const liveRect = drag.table.getBoundingClientRect();
      const trRect = drag.tr.getBoundingClientRect();
      showHorizontalGuide(trRect.bottom, liveRect, true);
    }
  });

  document.addEventListener("mouseup", () => {
    if (!drag) return;
    drag = null;
    document.body.classList.remove("nf-tbl-resizing-col", "nf-tbl-resizing-row");
    wwContainer.style.cursor = "";
    hideGuide();
    saveNotesTableSizesStore(loadNotesTableSizesStore());
    scheduleFoldRefresh();
  });

  wwContainer.addEventListener(
    "dblclick",
    (e) => {
      const pm = wwContainer.querySelector(".ProseMirror");
      if (!pm) return;
      const hit = detectTableBorderHit(e, pm);
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();
      const tableIdx = Array.from(pm.querySelectorAll("table")).indexOf(hit.table);
      if (tableIdx < 0) return;
      const lessonKey = state.currentLessonId || "_";
      const store = loadNotesTableSizesStore();
      const entry = store[lessonKey]?.[String(tableIdx)];
      if (entry) {
        if (hit.type === "col") delete entry.cols;
        else delete entry.rows;
        if (!entry.cols && (!entry.rows || !Object.keys(entry.rows).length)) {
          delete store[lessonKey][String(tableIdx)];
        }
        saveNotesTableSizesStore(store);
      }
      applyNotesTableSizes();
      scheduleFoldRefresh();
      showToast(hit.type === "col" ? "已重置该表格列宽" : "已重置该表格行高");
    },
    true
  );
}

function initNotesOverlayGuards(host) {
  let lastCtxX = 120;
  let lastCtxY = 240;
  let lastClickX = 120;
  let lastClickY = 180;

  host.addEventListener(
    "contextmenu",
    (e) => {
      lastCtxX = e.clientX;
      lastCtxY = e.clientY;
      // Move ProseMirror selection into the right-clicked table cell so "删除列" works on direct right-click,
      // while preserving active multi-cell CellSelection when right-clicking inside selected cells for "合并单元格".
      const cell = e.target?.closest?.("td, th");
      const view = state.notesEditor?.wwEditor?.view;
      if (cell && view) {
        const keepMultiCell = Boolean(
          view.state.selection?.isCellSelection && cell.classList.contains("toastui-editor-cell-selected")
        );
        if (!keepMultiCell) {
          try {
            const pos = view.posAtDOM(cell, 0);
            const SelClass = view.state.selection.constructor;
            if (pos >= 0 && SelClass && typeof SelClass.near === "function") {
              const safePos = Math.min(view.state.doc.content.size, pos + 1);
              view.dispatch(view.state.tr.setSelection(SelClass.near(view.state.doc.resolve(safePos))));
            }
          } catch (_) {}
        }
      }
    },
    true
  );
  host.addEventListener(
    "click",
    (e) => {
      lastClickX = e.clientX;
      lastClickY = e.clientY;
    },
    true
  );

  // Capturing scroll listener catches scroll on ANY inner ProseMirror / Toast UI scrollable container
  host.addEventListener("scroll", scheduleFoldRefresh, true);

  // Allow clicking in the empty space below a trailing table/block to drop cursor & keep typing
  const wwContainer = host.querySelector(".toastui-editor-ww-container");
  if (wwContainer) {
    let justFocusedBelow = false;
    wwContainer.addEventListener(
      "mousedown",
      (e) => {
        const pm = wwContainer.querySelector(".ProseMirror");
        if (!pm || e.button !== 0) return;
        const lastEl = pm.lastElementChild;
        if (!lastEl) return;
        const lastRect = lastEl.getBoundingClientRect();
        if (e.clientY > lastRect.bottom - 2) {
          e.preventDefault();
          e.stopPropagation();
          justFocusedBelow = true;
          appendParagraphAfterLastBlockIfNeeded(true);
          setTimeout(() => {
            justFocusedBelow = false;
          }, 150);
        }
      },
      true
    );

    wwContainer.addEventListener(
      "click",
      (e) => {
        if (!justFocusedBelow) return;
        e.preventDefault();
        e.stopPropagation();
        justFocusedBelow = false;
        state.notesEditor?.wwEditor?.view?.focus();
      },
      true
    );

    // Escape below ANY table (1st, 2nd, ..., Nth) with Ctrl/Meta+Enter or ArrowDown from its last row
    wwContainer.addEventListener("keydown", (e) => {
      const view = state.notesEditor?.wwEditor?.view;
      if (!view) return;
      const sel = window.getSelection();
      const node = sel?.anchorNode;
      const cell = node ? (node.nodeType === 3 ? node.parentElement : node)?.closest("td, th") : null;
      if (!cell) return;
      const tbl = cell.closest("table");
      if (!tbl) return;
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        moveCursorAfterCurrentTable(view);
        return;
      }
      if (e.key === "ArrowDown") {
        const rows = tbl.querySelectorAll("tr");
        const lastRow = rows[rows.length - 1];
        if (lastRow && lastRow.contains(cell)) {
          e.preventDefault();
          moveCursorAfterCurrentTable(view);
        }
      }
    });
  }

  function resetCustomTablePicker(pop) {
    const picker = pop.querySelector(".nf-table-picker");
    if (!picker) return;
    picker.querySelectorAll(".nf-tp-cell").forEach((c) => c.classList.remove("active", "header-active"));
    const label = picker.querySelector(".nf-tp-label");
    if (label) label.textContent = "拖动选择行列（至少 2 行）";
  }

  function mountCustomTablePicker(pop) {
    const body = pop.querySelector(".toastui-editor-popup-body");
    if (!body || !body.querySelector(".toastui-editor-table-selection")) return;
    pop.classList.add("nf-has-custom-table-picker");

    if (pop.querySelector(".nf-table-picker")) {
      resetCustomTablePicker(pop);
      return;
    }

    const COLS = 8;
    const ROWS = 8;
    const wrap = document.createElement("div");
    wrap.className = "nf-table-picker";

    const title = document.createElement("div");
    title.className = "nf-tp-title";
    title.textContent = "插入表格";

    const grid = document.createElement("div");
    grid.className = "nf-tp-grid";
    grid.style.gridTemplateColumns = `repeat(${COLS}, 20px)`;

    const cells = [];
    for (let r = 1; r <= ROWS; r++) {
      for (let c = 1; c <= COLS; c++) {
        const cell = document.createElement("div");
        cell.className = r === 1 ? "nf-tp-cell is-header" : "nf-tp-cell";
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        grid.appendChild(cell);
        cells.push(cell);
      }
    }

    const label = document.createElement("div");
    label.className = "nf-tp-label";
    label.textContent = "拖动选择行列（至少 2 行）";

    function highlight(cols, rows) {
      for (const cell of cells) {
        const cr = Number(cell.dataset.row);
        const cc = Number(cell.dataset.col);
        const inRange = cr <= rows && cc <= cols;
        cell.classList.toggle("active", inRange);
        cell.classList.toggle("header-active", inRange && cr === 1);
      }
      label.textContent = `${cols} 列 × ${rows} 行`;
    }

    wrap.addEventListener("mousedown", (e) => {
      e.preventDefault();
    });

    grid.addEventListener("mouseover", (e) => {
      const cell = e.target.closest(".nf-tp-cell");
      if (!cell) return;
      const rows = Math.max(2, Number(cell.dataset.row));
      const cols = Math.max(1, Number(cell.dataset.col));
      highlight(cols, rows);
    });

    grid.addEventListener("mouseleave", () => {
      resetCustomTablePicker(pop);
    });

    grid.addEventListener("click", (e) => {
      const cell = e.target.closest(".nf-tp-cell");
      if (!cell) return;
      e.preventDefault();
      e.stopPropagation();
      const rows = Math.max(2, Number(cell.dataset.row));
      const cols = Math.max(1, Number(cell.dataset.col));

      // Close Toast UI popup & overflow dropdown cleanly
      resetCustomTablePicker(pop);
      delete pop.dataset.nfOpen;
      try {
        state.notesEditor?.eventEmitter?.emit("closePopup");
      } catch (_) {}
      pop.style.display = "none";
      const dd = host.querySelector(".toastui-editor-dropdown-toolbar");
      if (dd) dd.style.display = "none";

      // If caret is inside an existing table, step cleanly into a paragraph right below it first
      const ed = state.notesEditor;
      const view = ed?.wwEditor?.view;
      if (view && findEnclosingTableEndPos(view.state)) {
        moveCursorAfterCurrentTable(view);
      }

      if (ed) {
        ed.focus();
        ed.exec("addTable", { rowCount: rows, columnCount: cols });
        requestAnimationFrame(() => {
          ensureParagraphAfterAllTables(ed.wwEditor?.view);
          disableEditorSpellcheck();
          scheduleFoldRefresh();
        });
      }
    });

    wrap.appendChild(title);
    wrap.appendChild(grid);
    wrap.appendChild(label);
    body.appendChild(wrap);
  }

  let clamping = false;
  let mo = null;
  function clampFloatingMenus() {
    if (clamping) return;
    clamping = true;
    try {
      // 1. Right-click table context menu: force fixed + clamp cleanly inside viewport
      const ctx = host.querySelector(".toastui-editor-context-menu");
      if (ctx && getComputedStyle(ctx).display !== "none") {
        ctx.style.position = "fixed";
        ctx.style.zIndex = "9999";
        ctx.style.margin = "0";
        ctx.style.right = "auto";
        ctx.style.bottom = "auto";
        const rect = ctx.getBoundingClientRect();
        const mw = rect.width || 190;
        const mh = rect.height || 240;
        const maxLeft = Math.max(8, window.innerWidth - mw - 10);
        const targetLeft = Math.round(Math.max(8, Math.min(maxLeft, lastCtxX)));
        const preferUp = lastCtxY + mh + 14 > window.innerHeight - 70;
        const targetTop = Math.round(
          preferUp
            ? Math.max(8, lastCtxY - mh - 4)
            : Math.max(8, Math.min(window.innerHeight - mh - 10, lastCtxY))
        );
        if (ctx.style.left !== `${targetLeft}px`) ctx.style.left = `${targetLeft}px`;
        if (ctx.style.top !== `${targetTop}px`) ctx.style.top = `${targetTop}px`;
      }

      // 2. Toolbar popups (Table grid picker, Heading picker, etc.): anchor ONCE on open, never shift mid-hover
      host.querySelectorAll(".toastui-editor-popup").forEach((pop) => {
        if (getComputedStyle(pop).display === "none") {
          delete pop.dataset.nfOpen;
          return;
        }
        if (pop.dataset.nfOpen === "1") return;
        if (pop.querySelector(".toastui-editor-table-selection")) {
          mountCustomTablePicker(pop);
        }
        pop.style.position = "fixed";
        pop.style.zIndex = "9998";
        pop.style.margin = "0";
        pop.style.right = "auto";
        pop.style.bottom = "auto";
        const rect = pop.getBoundingClientRect();
        const pw = rect.width || 220;
        const ph = rect.height || 240;
        const dd = host.querySelector(".toastui-editor-dropdown-toolbar");
        const ddVisible = dd && getComputedStyle(dd).display !== "none";
        const anchorEl = ddVisible ? dd : host.querySelector(".toastui-editor-defaultUI-toolbar");
        const anchorBottom = anchorEl ? anchorEl.getBoundingClientRect().bottom + 4 : lastClickY + 14;
        const left = Math.round(Math.max(8, Math.min(window.innerWidth - pw - 10, lastClickX - 24)));
        const top = Math.round(Math.max(56, Math.min(window.innerHeight - ph - 76, anchorBottom)));
        pop.style.left = `${left}px`;
        pop.style.top = `${top}px`;
        pop.dataset.nfOpen = "1";
      });
    } finally {
      if (mo) mo.takeRecords();
      clamping = false;
    }
  }

  mo = new MutationObserver(() => {
    clampFloatingMenus();
  });
  mo.observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ["style", "class"] });

  const ww = host.querySelector(".toastui-editor-ww-container");
  if (ww && window.ResizeObserver) {
    new ResizeObserver(scheduleFoldRefresh).observe(ww);
  }
}

function sanitizeNoteMarkdown(md) {
  let s = String(md || "");
  if (!s) return s;
  // 1. Strip Gemini spans inside inline backticks: `<span ...data-path-to-node...>text</span>` -> `text`
  s = s.replace(/`<span\b[^>]*data-path-to-node[^>]*>([\s\S]*?)<\/span>`/gi, "`$1`");
  // 2. Unwrap junk Gemini <span> wrappers without user color/background styles
  const spanRx = /<span\b([^>]*)>([\s\S]*?)<\/span>/gi;
  for (let pass = 0; pass < 5; pass++) {
    const next = s.replace(spanRx, (full, attrs, inner) => {
      const a = String(attrs || "");
      const hasJunk = /data-path-to-node|ng-star-inserted|Google\s+Sans|margin-block/i.test(a);
      if (!hasJunk) return full;
      const hasColor = /style\s*=\s*["'][^"']*(?:background|(?:^|[;\s])color\s*:)[^"']*["']/i.test(a);
      if (hasColor) return full;
      return inner;
    });
    if (next === s) break;
    s = next;
  }
  // 3. Fix broken Gemini bold-inside-italic pattern like *na****tion*** -> na**tion**
  s = s.replace(/\*([A-Za-zÀ-ÖØ-öø-ÿŒœ'\s-]+?)\*\*\*\*([A-Za-zÀ-ÖØ-öø-ÿŒœ'-]+?)\*\*\*/g, "$1**$2**");
  // 4. Trim excess trailing empty cells on @cols=N: table rows that exceed separator column count
  const lines = s.split("\n");
  const out = [];
  for (let i = 0; i < lines.length; ) {
    if (
      i + 1 < lines.length &&
      lines[i].trimStart().startsWith("|") &&
      /^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/.test(lines[i + 1])
    ) {
      const sepCols = lines[i + 1].trim().replace(/^\|/, "").replace(/\|$/, "").split("|").length;
      const tbl = [];
      let j = i;
      while (j < lines.length && lines[j].trimStart().startsWith("|")) {
        tbl.push(lines[j]);
        j++;
      }
      for (let r = 0; r < tbl.length; r++) {
        const row = tbl[r];
        if (r === 1 || !row.includes("@cols=")) {
          out.push(row);
          continue;
        }
        const rawCells = row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|");
        const spanOf = (c) => {
          const m = c.match(/@cols=(\d+):/);
          return m ? Math.max(1, Number(m[1])) : 1;
        };
        let totalSpan = rawCells.reduce((acc, c) => acc + spanOf(c), 0);
        while (totalSpan > sepCols && rawCells.length > 1 && rawCells[rawCells.length - 1].trim() === "") {
          rawCells.pop();
          totalSpan = rawCells.reduce((acc, c) => acc + spanOf(c), 0);
        }
        out.push(`| ${rawCells.map((c) => c.trim()).join(" | ")} |`);
      }
      i = j;
    } else {
      out.push(lines[i]);
      i++;
    }
  }
  return out.join("\n");
}

function cleanGeminiPastedHtml(rawHtml) {
  const doc = new DOMParser().parseFromString(String(rawHtml || ""), "text/html");
  const body = doc.body;
  if (!body) return rawHtml;

  // 1. Unwrap any <span> inside <code> / <pre> so Toast UI never serializes HTML tags inside backticks
  body.querySelectorAll("code span, pre span").forEach((sp) => {
    const parent = sp.parentNode;
    if (!parent) return;
    while (sp.firstChild) parent.insertBefore(sp.firstChild, sp);
    parent.removeChild(sp);
  });

  // 2. Strip Gemini attributes & junk inline styles; unwrap spans with no remaining color/background
  const keepStyleProp = (prop) => /^(?:color|background|background-color)$/i.test(prop);
  body.querySelectorAll("*").forEach((el) => {
    el.removeAttribute("data-path-to-node");
    el.removeAttribute("data-index-in-node");
    if (el.classList && el.classList.contains("ng-star-inserted")) {
      el.classList.remove("ng-star-inserted");
      if (!el.className.trim()) el.removeAttribute("class");
    }
    const st = el.getAttribute("style");
    if (st) {
      const kept = st
        .split(";")
        .map((part) => part.trim())
        .filter((part) => {
          const idx = part.indexOf(":");
          if (idx <= 0) return false;
          const prop = part.slice(0, idx).trim();
          const val = part.slice(idx + 1).trim();
          if (!keepStyleProp(prop)) return false;
          if (/^(?:inherit|initial|unset|transparent|none|var\()/i.test(val)) return false;
          return true;
        });
      if (kept.length) el.setAttribute("style", kept.join("; "));
      else el.removeAttribute("style");
    }
  });

  // Unwrap plain <span> elements without style/class
  Array.from(body.querySelectorAll("span")).reverse().forEach((sp) => {
    if (!sp.getAttribute("style") && !sp.getAttribute("class")) {
      const parent = sp.parentNode;
      if (!parent) return;
      while (sp.firstChild) parent.insertBefore(sp.firstChild, sp);
      parent.removeChild(sp);
    }
  });

  // 3. Trim redundant trailing empty cells on table rows with colspan exceeding normal column count
  body.querySelectorAll("table").forEach((tbl) => {
    const rows = Array.from(tbl.querySelectorAll("tr"));
    if (!rows.length) return;
    const baseCols = rows.reduce((best, tr) => {
      const cells = Array.from(tr.children).filter((c) => c.tagName === "TH" || c.tagName === "TD");
      const hasColspan = cells.some((c) => (Number(c.getAttribute("colspan")) || 1) > 1);
      return hasColspan ? best : Math.max(best, cells.length);
    }, 0);
    if (!baseCols) return;
    rows.forEach((tr) => {
      const cells = Array.from(tr.children).filter((c) => c.tagName === "TH" || c.tagName === "TD");
      const spanOf = (c) => Math.max(1, Number(c.getAttribute("colspan")) || 1);
      let total = cells.reduce((acc, c) => acc + spanOf(c), 0);
      while (total > baseCols && cells.length > 1 && !(cells[cells.length - 1].textContent || "").trim()) {
        const last = cells.pop();
        last.remove();
        total = cells.reduce((acc, c) => acc + spanOf(c), 0);
      }
    });
  });

  return body.innerHTML;
}

function createPatchedTableMergedCellPlugin() {
  const basePlugin = window.toastui?.Editor?.plugin?.tableMergedCell;
  if (!basePlugin) return null;
  return function patchedTableMergedCell(context) {
    const res = basePlugin(context);
    const origTableCell = res?.markdownParsers?.tableCell;
    if (origTableCell) {
      res.markdownParsers.tableCell = function (node, ctx) {
        origTableCell.call(this, node, ctx);
        if (ctx.entering) {
          const parentRow = node.parent;
          const section = parentRow && parentRow.parent;
          if (
            section &&
            section.type === "tableHead" &&
            section.parent &&
            Array.isArray(section.parent.columns) &&
            node.endIdx >= section.parent.columns.length
          ) {
            node.ignored = true;
          }
        }
      };
    }
    return res;
  };
}

function initNotesEditor() {
  if (state.notesEditor) return;
  const host = $("#notes-editor-host");
  if (!host || !window.toastui || !window.toastui.Editor) return;
  const dark = isDarkHex(currentTheme.bg);
  const editorPlugins = [];
  const patchedTablePlugin = createPatchedTableMergedCellPlugin();
  if (patchedTablePlugin) {
    editorPlugins.push(patchedTablePlugin);
  }
  state.notesEditor = new window.toastui.Editor({
    el: host,
    height: "100%",
    initialEditType: "wysiwyg",
    previewStyle: "tab",
    language: "zh-CN",
    usageStatistics: false,
    placeholder: "在这里记笔记：支持插表格、/** 折叠 **/、标题、清单（无英文拼写红线）…",
    theme: dark ? "dark" : "default",
    plugins: editorPlugins,
    customHTMLRenderer: {
      htmlInline: {
        span(node, { entering }) {
          return entering
            ? { type: "openTag", tagName: "span", attributes: node.attrs || {} }
            : { type: "closeTag", tagName: "span" };
        },
        u(node, { entering }) {
          return entering
            ? { type: "openTag", tagName: "u", attributes: node.attrs || {} }
            : { type: "closeTag", tagName: "u" };
        },
      },
    },
    toolbarItems: [
      ["heading", "bold", "italic", "strike"],
      ["ul", "ol", "task"],
      ["table", "quote", "hr", "code"],
    ],
    events: {
      load: () => {
        disableEditorSpellcheck();
        scheduleFoldRefresh();
      },
      changeMode: () => {
        setTimeout(() => {
          disableEditorSpellcheck();
          ensureParagraphAfterAllTables(state.notesEditor?.wwEditor?.view);
          scheduleFoldRefresh();
        }, 40);
      },
      focus: () => disableEditorSpellcheck(),
      change: () => {
        scheduleFoldRefresh();
        if (!isEnsuringTableParas) {
          requestAnimationFrame(() => {
            ensureParagraphAfterAllTables(state.notesEditor?.wwEditor?.view);
          });
        }
        if (state.isLoadingNotes) return;
        $("#note-status").textContent = "编辑中…";
        clearTimeout(state.noteSaveTimer);
        state.noteSaveTimer = setTimeout(saveLessonNotes, 600);
      },
    },
  });
  disableEditorSpellcheck();
  initNotesOverlayGuards(host);
  initNotesTableResizer(host);
  const wwWrap = host.querySelector(".toastui-editor-ww-container");
  if (wwWrap && !wwWrap.dataset.nfPasteBound) {
    wwWrap.dataset.nfPasteBound = "1";
    wwWrap.addEventListener(
      "paste",
      (e) => {
        if (e._nfCleanedPaste) return;
        const cd = e.clipboardData;
        if (!cd) return;
        const html = cd.getData("text/html") || "";
        if (!html || !/data-path-to-node|ng-star-inserted|Google\s+Sans|colspan=/i.test(html)) return;
        try {
          const cleanedHtml = cleanGeminiPastedHtml(html);
          if (!cleanedHtml || cleanedHtml === html) return;
          const dt = new DataTransfer();
          dt.setData("text/html", cleanedHtml);
          const plain = cd.getData("text/plain") || "";
          if (plain) dt.setData("text/plain", plain);
          const synth = new ClipboardEvent("paste", {
            bubbles: true,
            cancelable: true,
            clipboardData: dt,
          });
          Object.defineProperty(synth, "_nfCleanedPaste", { value: true });
          e.preventDefault();
          e.stopImmediatePropagation();
          e.target.dispatchEvent(synth);
        } catch (_) {
          // Fallback to native paste + save-time Markdown sanitizer
        }
      },
      true
    );
  }
  scheduleFoldRefresh();
  window.addEventListener("resize", scheduleFoldRefresh);
}

function setSidebarWidth(px, save = true) {
  const maxW = Math.min(760, Math.floor(window.innerWidth * 0.65));
  const clamped = Math.max(240, Math.min(maxW, Math.round(px)));
  document.documentElement.style.setProperty("--sidebar-w", `${clamped}px`);
  const wideBtn = $("#btn-notes-wide");
  if (wideBtn) {
    const isWide = clamped >= 440;
    wideBtn.textContent = isWide ? "⤡" : "⤢";
    wideBtn.title = isWide ? "收窄笔记栏 (360px)" : "加宽笔记栏 (520px)";
    wideBtn.setAttribute("aria-label", isWide ? "收窄笔记栏" : "加宽笔记栏");
  }
  const orgWideBtn = $("#btn-org-wide");
  if (orgWideBtn) {
    const isWide = clamped >= 440;
    orgWideBtn.textContent = isWide ? "⤡" : "⤢";
    orgWideBtn.title = isWide ? "收窄整理笔记栏 (360px)" : "加宽整理笔记栏 (560px)";
    orgWideBtn.setAttribute("aria-label", isWide ? "收窄整理笔记栏" : "加宽整理笔记栏");
  }
  if (save) localStorage.setItem("nf_sidebar_w", String(clamped));
  scheduleFoldRefresh();
}

function initSidebarResizer() {
  const saved = Number(localStorage.getItem("nf_sidebar_w"));
  if (Number.isFinite(saved) && saved >= 240) {
    setSidebarWidth(saved, false);
  }
  const handle = $("#sidebar-resizer");
  if (!handle) return;

  let dragging = false;
  handle.addEventListener("mousedown", (e) => {
    e.preventDefault();
    dragging = true;
    document.body.classList.add("resizing");
  });

  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    setSidebarWidth(e.clientX, false);
  });

  document.addEventListener("mouseup", () => {
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove("resizing");
    const curW = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--sidebar-w"), 10) || 280;
    localStorage.setItem("nf_sidebar_w", String(curW));
  });

  handle.addEventListener("dblclick", () => {
    setSidebarWidth(280, true);
    showToast("侧栏宽度已重置为 280px");
  });

  $("#btn-notes-wide").addEventListener("click", () => {
    const curW = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--sidebar-w"), 10) || 280;
    setSidebarWidth(curW >= 440 ? 360 : 520, true);
  });

  $("#btn-org-wide")?.addEventListener("click", () => {
    const curW = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--sidebar-w"), 10) || 280;
    setSidebarWidth(curW >= 440 ? 360 : 560, true);
  });
}

async function loadLessonNotes(lessonId, { force = false } = {}) {
  cancelFormatPainter(false);
  loadFoldState();
  const ws = $("#workspace");
  const notesVisible = Boolean(ws && !ws.classList.contains("sidebar-collapsed") && state.activeSidebarPanel === "notes");
  if (!force && !notesVisible) {
    state.pendingNotesLessonId = lessonId;
    return;
  }
  if (!state.notesEditor) initNotesEditor();
  state.pendingNotesLessonId = null;
  const res = await fetch(`/api/notes/${encodeURIComponent(lessonId)}`);
  const data = await res.json();
  const text = escapeFoldMarkersForMd(sanitizeNoteMarkdown(data.content || ""));
  if (state.notesEditor) {
    state.isLoadingNotes = true;
    try {
      state.notesEditor.setMarkdown(text, false);
      appendParagraphAfterLastBlockIfNeeded(false);
      disableEditorSpellcheck();
      scheduleFoldRefresh();
      state.loadedNotesLessonId = lessonId;
    } finally {
      setTimeout(() => { state.isLoadingNotes = false; }, 50);
    }
  }
  $("#note-status").textContent = `${lessonId} 笔记 · 已同步`;
}

async function saveLessonNotes() {
  if (!state.currentLessonId || !state.notesEditor) return;
  const content = sanitizeNoteMarkdown(unescapeFoldMarkersForSave(state.notesEditor.getMarkdown()));
  $("#note-status").textContent = "保存中…";
  await fetch(`/api/notes/${encodeURIComponent(state.currentLessonId)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  $("#note-status").textContent = `${state.currentLessonId} 笔记 · 已保存`;
}

/* ==================== Topbar TOC Dropdown ==================== */
function positionTocDropdown() {
  const dd = $("#toc-dropdown");
  const btn = $("#btn-toc-dropdown");
  if (!dd || !btn) return;
  const r = btn.getBoundingClientRect();
  const ddW = Math.min(390, window.innerWidth - 24);
  const left = Math.max(12, Math.min(window.innerWidth - ddW - 12, Math.round(r.left)));
  const top = Math.round(r.bottom + 6);
  dd.style.left = `${left}px`;
  dd.style.top = `${top}px`;
}

function openTocDropdown() {
  const dd = $("#toc-dropdown");
  const btn = $("#btn-toc-dropdown");
  if (!dd || !btn) return;
  positionTocDropdown();
  dd.classList.add("open");
  dd.setAttribute("aria-hidden", "false");
  btn.classList.add("open");
  btn.setAttribute("aria-expanded", "true");
  requestAnimationFrame(() => {
    const activeItem = dd.querySelector(".toc-item.active");
    if (activeItem) {
      activeItem.scrollIntoView({ block: "nearest" });
    }
  });
}

function closeTocDropdown() {
  const dd = $("#toc-dropdown");
  const btn = $("#btn-toc-dropdown");
  if (!dd || !btn) return;
  dd.classList.remove("open");
  dd.setAttribute("aria-hidden", "true");
  btn.classList.remove("open");
  btn.setAttribute("aria-expanded", "false");
}

function toggleTocDropdown() {
  const dd = $("#toc-dropdown");
  if (!dd) return;
  if (dd.classList.contains("open")) closeTocDropdown();
  else openTocDropdown();
}

/* ==================== Mistakes Book (#panel-mistakes) ==================== */
function switchSidebarTab(tabName) {
  if (tabName === "vocab") {
    openVocabStudio();
    return;
  }
  if (tabName === "toc") {
    openTocDropdown();
    return;
  }
  const ws = $("#workspace");
  if (ws && ws.classList.contains("sidebar-collapsed")) {
    ws.classList.remove("sidebar-collapsed");
  }
  state.activeSidebarPanel = tabName;
  const titles = { mistakes: "错题本", notes: "本课笔记", "organized-notes": "整理版笔记" };
  const titleEl = $("#sidebar-drawer-title");
  if (titleEl) titleEl.textContent = titles[tabName] || "侧边栏";
  $$(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${tabName}`));
  if (tabName === "notes") {
    if (!state.notesEditor) initNotesEditor();
    const wantLid = state.pendingNotesLessonId || state.currentLessonId;
    if (wantLid && state.loadedNotesLessonId !== wantLid) {
      loadLessonNotes(wantLid, { force: true });
    } else {
      setTimeout(scheduleFoldRefresh, 40);
    }
  }
  if (tabName === "mistakes") renderMistakes();
  if (tabName === "organized-notes") loadOrganizedNotes();
  syncLeftNavRail();
}

function syncLeftNavRail() {
  const rail = $("#app-rail");
  if (!rail) return;
  const ws = $("#workspace");
  const drawerOpen = ws ? !ws.classList.contains("sidebar-collapsed") : true;

  let activeMain = "textbook";
  if (state.vocabStudioMode) activeMain = "vocab";
  else if (state.phrasebookMode) activeMain = "phrasebook";
  else if (state.orgNotesFullMode) activeMain = "organized_notes";
  else if (state.dailyPlanMode) activeMain = "daily_plan";
  else if (state.tcfMode) activeMain = "tcf";
  else if (state.aiReadingMode) activeMain = "ai_reading";
  else if (state.translationMode) activeMain = "translation";
  else if (state.dictationMode) activeMain = "dictation";
  else if (state.drillsHubMode || (state.quizMode && state.quizSession?.mode === "drill")) activeMain = "drills";
  else if (state.quizMode && state.quizSession?.mode === "mistakes") activeMain = "mistakes";

  rail.querySelectorAll(".rail-btn").forEach((btn) => {
    const nav = btn.dataset.nav;
    const isActive = nav === activeMain;
    const isDrawer =
      drawerOpen &&
      ((nav === "mistakes" && state.activeSidebarPanel === "mistakes") ||
        (nav === "notes" && state.activeSidebarPanel === "notes") ||
        (nav === "organized_notes" && state.activeSidebarPanel === "organized-notes"));
    btn.classList.toggle("active", isActive);
    btn.classList.toggle("drawer-open", !isActive && isDrawer);
    btn.setAttribute("aria-current", isActive ? "page" : "false");
  });
  persistViewState();
}

async function loadMistakes() {
  try {
    const res = await fetch("/api/mistakes");
    state.mistakes = await res.json();
    if (!Array.isArray(state.mistakes)) state.mistakes = [];
  } catch (_) {
    state.mistakes = [];
  }
  renderMistakes();
}

async function saveMistake(payload) {
  try {
    const res = await fetch("/api/mistakes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok && Array.isArray(data.items)) {
      state.mistakes = data.items;
      renderMistakes();
      return data.item;
    }
  } catch (err) {
    console.warn("Failed to save mistake:", err);
  }
  return null;
}

async function toggleMistakeMastered(id, mastered) {
  try {
    const res = await fetch(`/api/mistakes/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mastered }),
    });
    const data = await res.json();
    if (data.ok && Array.isArray(data.items)) {
      state.mistakes = data.items;
      renderMistakes();
      showToast(mastered ? "已标为攻克 ✓" : "已重新移回待攻克");
    }
  } catch (_) {}
}

async function deleteMistake(id) {
  try {
    const res = await fetch(`/api/mistakes/${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await res.json();
    if (data.ok && Array.isArray(data.items)) {
      state.mistakes = data.items;
      renderMistakes();
      showToast("已从错题本移除");
    }
  } catch (_) {}
}

function getScopedPendingMistakes(scope = state.mistakesReviewScope) {
  const pending = (state.mistakes || []).filter((m) => !m.mastered);
  if (scope === "current_lesson") {
    return pending.filter((m) => m.lesson_id && m.lesson_id === state.currentLessonId);
  }
  if (scope === "drill") {
    return pending.filter((m) => m.source === "drill");
  }
  return pending;
}

function isValidLessonId(lessonId) {
  if (!lessonId) return false;
  if (state.flatLessons && state.flatLessons.length) {
    return state.flatLessons.some((x) => x.id === lessonId);
  }
  return /^L\d/i.test(String(lessonId));
}

function formatStreakDots(streak) {
  const s = Math.max(0, Math.min(3, Number(streak || 0)));
  return ["●", "●", "●"].map((dot, i) => (i < s ? "●" : "○")).join(" ");
}

function renderMistakes() {
  const all = state.mistakes || [];
  const pending = all.filter((m) => !m.mastered);
  const mastered = all.filter((m) => !!m.mastered);

  const badge = $("#mistakes-count");
  if (badge) {
    badge.textContent = String(pending.length);
    badge.hidden = pending.length === 0;
  }
  const railBadge = $("#rail-mistakes-badge");
  if (railBadge) {
    railBadge.textContent = String(pending.length);
    railBadge.hidden = pending.length === 0;
  }
  if ($("#mf-count-pending")) $("#mf-count-pending").textContent = String(pending.length);
  if ($("#mf-count-mastered")) $("#mf-count-mastered").textContent = String(mastered.length);
  if ($("#mf-count-all")) $("#mf-count-all").textContent = String(all.length);

  // Sync review action bar
  const reviewBtn = $("#btn-mistakes-review");
  const scopeSel = $("#mistakes-review-scope");
  if (scopeSel) scopeSel.value = state.mistakesReviewScope;
  if (reviewBtn) {
    const scopedPending = getScopedPendingMistakes(state.mistakesReviewScope);
    if (scopedPending.length > 0) {
      reviewBtn.disabled = false;
      reviewBtn.textContent = `🔥 重刷待攻克错题 (${scopedPending.length})`;
    } else {
      reviewBtn.disabled = true;
      reviewBtn.textContent = state.mistakesReviewScope === "all" ? "✓ 全部已攻克" : "✓ 当前范围已攻克";
    }
  }

  $$(".mf-btn").forEach((b) => b.classList.toggle("active", b.dataset.mfilter === state.mistakesFilter));

  const list = state.mistakesFilter === "pending" ? pending : state.mistakesFilter === "mastered" ? mastered : all;
  const container = $("#mistakes-list");
  if (!container) return;

  if (!list.length) {
    const emptyMsg =
      state.mistakesFilter === "pending"
        ? `<div class="mk-empty-icon">✓</div><div>暂无待攻克错题！<br>完成「本课验收」或「专项训练」时答错的题目会自动收录于此。</div>`
        : state.mistakesFilter === "mastered"
        ? `<div class="mk-empty-icon">☆</div><div>还没有已攻克的错题。<br>重刷连续 3 次答对将自动毕业归档，也可手动标为已攻克。</div>`
        : `<div class="mk-empty-icon">✦</div><div>错题本空空如也。<br>点击课文顶部的「本课验收」或顶栏「🎯 专项训练」开始检验学习成果吧。</div>`;
    container.innerHTML = `<div class="mk-empty">${emptyMsg}</div>`;
    return;
  }

  container.innerHTML = list
    .map((m) => {
      const hasAudio = m.audio && m.audio.file;
      const audioSource = m.audio?.source || "book";
      const wrongCount = m.wrong_count || 1;
      const streak = Math.max(0, Math.min(3, Number(m.streak || 0)));
      const canLocate = isValidLessonId(m.lesson_id);
      const lessonLabel = m.lesson_code || m.lesson_id || m.drill_title || "专项";
      const lessonTagHtml = canLocate
        ? `<button class="mk-locate-btn" type="button" data-locate-mid="${escapeHtml(m.id)}" title="点击定位到课文对应知识点">📍 ${escapeHtml(lessonLabel)}</button>`
        : `<span class="mk-lesson-pill">${escapeHtml(lessonLabel)}</span>`;
      const sourceBadgeHtml = m.source === "drill" ? `<span class="mk-source-pill" title="${escapeHtml(m.drill_title || "专项训练")}">专项</span>` : "";
      const streakHtml = m.mastered
        ? `<span class="mk-streak graduated" title="已连续答对毕业归档">✓ 3/3 已毕业</span>`
        : `<span class="mk-streak${streak > 0 ? " progress" : ""}" title="重刷连续 3 次答对自动毕业">${formatStreakDots(streak)} ${streak}/3</span>`;

      return `<article class="mk-card${m.mastered ? " is-mastered" : ""}" data-mid="${escapeHtml(m.id)}">
        <div class="mk-head">
          ${lessonTagHtml}
          ${sourceBadgeHtml}
          <span class="mk-kp" title="${escapeHtml(m.knowledge_point || "")}">${escapeHtml(m.knowledge_point || "")}</span>
          ${streakHtml}
          ${m.mastered ? "" : `<span class="mk-wrong-pill">错 ${wrongCount} 次</span>`}
        </div>
        <div>
          <div class="mk-prompt">${escapeHtml(m.prompt || "")}</div>
          ${m.prompt_zh ? `<div class="mk-prompt-zh">${escapeHtml(m.prompt_zh)}</div>` : ""}
        </div>
        ${
          hasAudio
            ? `<button class="mk-audio-btn" type="button" data-source="${escapeHtml(audioSource)}" data-file="${escapeHtml(m.audio.file)}" data-start="${audioSource === "drill" ? 0 : (m.audio.start ?? 0)}" data-end="${audioSource === "drill" ? "" : (m.audio.end ?? "")}" data-label="${escapeHtml(`${lessonLabel} · ${m.question_id || ""} 原声`)}">▶ 重听原声</button>`
            : ""
        }
        <div class="mk-compare">
          <div class="mk-ans wrong"><strong>你的答案：</strong>${escapeHtml(m.user_answer || "（未作答）")}</div>
          <div class="mk-ans correct"><strong>正确答案：</strong>${escapeHtml(m.correct_answer || "")}</div>
        </div>
        ${
          m.explanation
            ? `<details class="mk-exp">
                <summary>查看解析</summary>
                <div class="mk-exp-body">${escapeHtml(m.explanation)}</div>
              </details>`
            : ""
        }
        <div class="mk-actions">
          ${
            m.mastered
              ? `<button class="mk-act-btn unmaster" data-toggle-master="${escapeHtml(m.id)}" data-next="false" type="button">↩ 重新标记待攻克</button>`
              : `<button class="mk-act-btn master" data-toggle-master="${escapeHtml(m.id)}" data-next="true" type="button">✓ 标为已攻克</button>`
          }
          <button class="mk-act-btn del" data-del-mistake="${escapeHtml(m.id)}" title="移除此错题" type="button">✕ 移除</button>
        </div>
      </article>`;
    })
    .join("");
}

/* ==================== Module 4: Smart Knowledge Point Locator ==================== */
function findBestKnowledgePointLocation(lessonData, mk) {
  const pages = lessonData?.pages || [];
  if (!pages.length) return { pageIdx: 0, blockIdx: 0, bookPage: lessonData?.book_pages?.[0] ?? null, score: 0 };

  const kpText = String(mk.knowledge_point || "");
  const expText = String(mk.explanation || "");
  const promptText = String(mk.prompt || "");
  const ansText = String(mk.correct_answer || "");
  const metaCombined = `${kpText} ${expText}`;

  // 1. Explicit book page hints (e.g. "P.25", "P29", "P. 21")
  const explicitPages = [];
  const pageRe = /P\.?\s*(\d{1,3})/gi;
  let pm;
  while ((pm = pageRe.exec(metaCombined)) !== null) {
    explicitPages.push(Number(pm[1]));
  }

  // 2. Extract Chinese grammar/topic keywords from knowledge_point
  const zhKeywords = kpText
    .split(/[·、/／()（）\[\]【】,，:：\s]+/)
    .map((s) => s.trim())
    .filter((s) => /[\u4e00-\u9fff]/.test(s) && s.length >= 2);

  // 3. Extract French content words from kp, correct_answer, prompt
  const frStop = new Set([
    "les", "des", "une", "est", "sont", "pas", "qui", "que", "dans", "pour", "avec", "sur", "par",
    "vous", "nous", "elle", "elles", "ils", "mais", "très", "bien", "plus", "tout", "comme", "cette",
  ]);
  const frTokens = new Set();
  const frRe = /[A-Za-zÀ-ÖØ-öø-ÿŒœ'-]{3,}/g;
  for (const src of [kpText, ansText, promptText]) {
    let fm;
    while ((fm = frRe.exec(src)) !== null) {
      const tok = fm[0].toLowerCase().replace(/^'+|'+$/g, "");
      if (tok.length >= 3 && !frStop.has(tok)) frTokens.add(tok);
    }
  }

  const intentGrammar = /语法|变位|动词|冠词|阴性|阳性|复数|介词|主有|疑问|否定|代词|缩合|时态|形容词/.test(kpText);
  const intentNotes = /注释|Notes|礼仪|称呼|区分/i.test(kpText);
  const intentVocab = /词汇|Vocabulaire|词义|拼写|国名|职业|国籍|数字/i.test(kpText);
  const intentSavoir = /学会说|Savoir dire|交际|表达|自我介绍|问候/i.test(kpText);
  const intentListen = /听力|辨音|发音|语调|连诵|音素|重音/.test(kpText) || mk.type === "listening" || mk.type === "listening_fill";

  let best = { pageIdx: 0, blockIdx: 0, bookPage: pages[0]?.book_page ?? null, score: -1 };

  pages.forEach((pg, pi) => {
    const pgBookPage = Number(pg.book_page);
    const pageBonus = explicitPages.includes(pgBookPage) ? 65 : 0;
    const blocks = pg.blocks || [];

    blocks.forEach((blk, bi) => {
      let score = pageBonus;

      const titleParts = [
        blk.badge,
        blk.title,
        blk.title_fr,
        blk.title_zh,
        ...(blk.headers || []),
        ...((blk.groups || []).map((g) => `${g.heading_fr || ""} ${g.heading_zh || ""}`)),
        ...((blk.items || []).map((it) => `${it.title || ""} ${it.title_zh || ""}`)),
      ];
      const titleText = titleParts.filter(Boolean).join(" ");
      const titleLower = titleText.toLowerCase();

      let bodyText = "";
      try {
        bodyText = JSON.stringify(blk).toLowerCase();
      } catch (_) {
        bodyText = titleLower;
      }

      // Audio file exact match for lesson listening questions
      if (mk.audio?.file && mk.audio.source !== "drill") {
        const targetFile = mk.audio.file;
        if (blk.audio_file === targetFile || (Array.isArray(blk.audio_files) && blk.audio_files.includes(targetFile))) {
          score += 80;
        }
      }

      // Section intent match
      if (intentGrammar) {
        if (blk.type === "table" || /grammaire|语法|变位|conjugaison/i.test(titleText)) score += 30;
      }
      if (intentNotes && blk.type === "notes") score += 32;
      if (intentVocab && (blk.type === "vocab" || /vocabulaire|词汇/i.test(titleText))) score += 26;
      if (intentSavoir && (blk.type === "savoir_dire" || /savoir dire|学会说/i.test(titleText))) score += 28;
      if (intentListen) {
        if (blk.type === "dialogue" || blk.type === "transcription" || /prononcez|phonétique|语音/i.test(titleText)) {
          score += 26;
        }
      }

      // Chinese keyword hits
      for (const kw of zhKeywords) {
        const kwLower = kw.toLowerCase();
        if (titleLower.includes(kwLower)) score += 24;
        else if (bodyText.includes(kwLower)) score += 9;
      }

      // French token hits
      for (const tok of frTokens) {
        if (titleLower.includes(tok)) score += 18;
        else if (bodyText.includes(tok)) score += 6;
      }

      if (score > best.score) {
        best = { pageIdx: pi, blockIdx: bi, bookPage: pg.book_page ?? null, score };
      }
    });
  });

  return best;
}

async function jumpToMistakeKnowledgePoint(mk) {
  if (!mk || !isValidLessonId(mk.lesson_id)) return;
  stopQuizAudio();
  stopTcfResources();
  state.drillsHubMode = false;
  state.quizMode = false;
  state.quizSession = null;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  syncLeftNavRail();

  if (state.currentLessonId !== mk.lesson_id || !state.lesson) {
    await loadLesson(mk.lesson_id, 0);
  }
  const best = findBestKnowledgePointLocation(state.lesson, mk);
  if (state.currentPageIdx !== best.pageIdx) {
    state.currentPageIdx = best.pageIdx;
  }
  renderCurrentLesson();
  if (state.scanOpen) {
    loadScanPage(state.currentPageIdx);
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const el = document.querySelector(`#reader-content [data-block-idx="${best.blockIdx}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.remove("kp-locate-flash");
        void el.offsetWidth;
        el.classList.add("kp-locate-flash");
        setTimeout(() => el.classList.remove("kp-locate-flash"), 2800);
      }
      const lessonName = state.lesson?.code || mk.lesson_code || mk.lesson_id;
      const pageStr = best.bookPage ? ` · P.${best.bookPage}` : "";
      showToast(`已定位到 ${lessonName}${pageStr} 对应知识点`);
    });
  });
}

/* ==================== Module 1: Drills Hub ==================== */
function syncDrillsNavButton() {
  syncLeftNavRail();
}

async function loadDrills(force = false) {
  if (state.drillsLoaded && !force) return state.drills;
  try {
    const res = await fetch("/api/drills");
    const data = await res.json();
    state.drills = Array.isArray(data.drills) ? data.drills : [];
    state.drillsLoaded = true;
  } catch (err) {
    console.warn("Failed to load drills:", err);
    if (!state.drillsLoaded) state.drills = [];
  }
  return state.drills;
}

function formatDrillTypeCounts(typeCounts) {
  if (!typeCounts || typeof typeCounts !== "object") return "";
  const labelMap = {
    fill: "填空",
    choice: "单选",
    listening_fill: "听写填空",
    listening: "盲听选择",
  };
  const order = ["fill", "choice", "listening", "listening_fill"];
  const parts = [];
  for (const key of order) {
    if (typeCounts[key] > 0) parts.push(`${typeCounts[key]} ${labelMap[key]}`);
  }
  for (const [k, v] of Object.entries(typeCounts)) {
    if (!order.includes(k) && v > 0) parts.push(`${v} ${k}`);
  }
  return parts.join(" · ");
}

async function openDrillsHub() {
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  state.quizMode = false;
  state.quizSession = null;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  state.drillsHubMode = true;
  syncLeftNavRail();
  $("#reader-content").innerHTML = `<div class="loading-state">正在加载专项训练营…</div>`;
  await loadDrills(true);
  renderDrillsHub();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function exitDrillsHub() {
  state.drillsHubMode = false;
  syncDrillsNavButton();
  renderCurrentLesson();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function renderDrillsHub() {
  const drills = state.drills || [];
  const pendingCount = (state.mistakes || []).filter((m) => !m.mastered).length;
  const units = [...new Set(drills.map((d) => d.unit).filter(Boolean))];
  if (state.drillsUnitFilter !== "all" && !units.includes(state.drillsUnitFilter)) {
    state.drillsUnitFilter = "all";
  }
  const byUnit =
    state.drillsUnitFilter === "all"
      ? drills
      : drills.filter((d) => d.unit === state.drillsUnitFilter);
  const filtered =
    state.drillsFilter === "all"
      ? byUnit
      : byUnit.filter((d) => d.category === state.drillsFilter);

  const cardsHtml = filtered.length
    ? filtered
        .map((d) => {
          const isListening = d.category === "listening";
          const catLabel = isListening ? "🎧 课外精听" : "✍️ 语法填空";
          const res = d.result;
          const scoreBadge = res
            ? res.passed
              ? `<span class="drill-score-badge passed">✓ ${res.best_score}%</span>`
              : `<span class="drill-score-badge attempt">${res.best_score}%</span>`
            : `<span class="drill-score-badge fresh">未开始</span>`;
          const typeTags = formatDrillTypeCounts(d.type_counts) || `${d.question_count || 0} 题`;

          return `<article class="drill-card">
            <div class="drill-card-meta">
              <div class="drill-meta-left">
                <span class="drill-cat-badge ${isListening ? "listening" : "grammar"}">${catLabel}</span>
                ${d.unit ? `<span class="drill-unit-pill">${escapeHtml(d.unit)}</span>` : ""}
              </div>
              ${scoreBadge}
            </div>
            <h3 class="drill-card-title">${escapeHtml(d.title || "")}</h3>
            ${d.subtitle ? `<p class="drill-card-sub">${escapeHtml(d.subtitle)}</p>` : ""}
            ${d.description ? `<p class="drill-card-desc">${escapeHtml(d.description)}</p>` : ""}
            <div class="drill-card-foot">
              <span class="drill-type-tags">${escapeHtml(typeTags)}</span>
              <button class="btn-start-drill" type="button" data-drill-id="${escapeHtml(d.id)}">开始训练 →</button>
            </div>
          </article>`;
        })
        .join("")
    : `<div class="mk-empty"><div class="mk-empty-icon">🎯</div><div>当前分类暂无专项训练题目。</div></div>`;

  $("#reader-content").innerHTML = `
    <div class="drills-hub">
      <header class="drills-hub-head">
        <div class="drills-hub-toprow">
          <button id="btn-drills-exit" class="quiz-back-btn" type="button">← 返回课文</button>
          ${
            pendingCount > 0
              ? `<button id="btn-drills-review-mistakes" class="btn-drills-review-hot" type="button">🔥 重刷错题本 (${pendingCount})</button>`
              : ""
          }
        </div>
        <h1 class="drills-hub-title">专项训练营</h1>
        <p class="drills-hub-sub">高强度主动输出填空 + 脱离课文的全新法语盲听，错题自动进入错题本</p>
      </header>

      <div class="drills-filter-bar" role="tablist" aria-label="专项分类筛选">
        <button class="drills-filter-pill${state.drillsFilter === "all" ? " active" : ""}" data-dfilter="all" type="button">全部专项 (${byUnit.length})</button>
        <button class="drills-filter-pill${state.drillsFilter === "grammar" ? " active" : ""}" data-dfilter="grammar" type="button">✍️ 语法与变位填空</button>
        <button class="drills-filter-pill${state.drillsFilter === "listening" ? " active" : ""}" data-dfilter="listening" type="button">🎧 课外附加听力</button>
      </div>

      ${
        units.length > 0
          ? `<div class="drills-unit-bar" role="tablist" aria-label="按单元筛选">
              <button class="drills-unit-filter-pill${state.drillsUnitFilter === "all" ? " active" : ""}" data-ufilter="all" type="button">全部单元</button>
              ${units
                .map(
                  (u) =>
                    `<button class="drills-unit-filter-pill${state.drillsUnitFilter === u ? " active" : ""}" data-ufilter="${escapeHtml(u)}" type="button">${escapeHtml(u)}</button>`
                )
                .join("")}
            </div>`
          : ""
      }

      <div class="drills-grid">${cardsHtml}</div>
    </div>
  `;
}

async function startDrill(drillId, subsetQuestions = null) {
  if (!drillId) return;
  hideWordTooltip();
  stopQuizAudio();
  if (!audioEl.paused) audioEl.pause();

  try {
    const res = await fetch(`/api/drills/${encodeURIComponent(drillId)}`);
    if (!res.ok) throw new Error("Drill not found");
    const drill = await res.json();
    const questions = subsetQuestions && subsetQuestions.length ? subsetQuestions : drill.questions || [];
    if (!questions.length) {
      showToast("该专项暂无题目");
      return;
    }
    stopTcfResources();
    state.drillsHubMode = false;
    state.aiReadingMode = false;
    state.tcfMode = false;
    state.dailyPlanMode = false;
    state.vocabStudioMode = false;
    state.quizMode = true;
    syncLeftNavRail();
    state.quizSession = {
      mode: "drill",
      drill,
      quiz: drill,
      questions,
      idx: 0,
      answers: {},
      isRetryMode: Boolean(subsetQuestions && subsetQuestions.length),
      finished: false,
      audioRate: 1.0,
    };
    syncDrillsNavButton();
    renderQuizStudio();
    $("#reader-pane").scrollTop = 0;
  } catch (err) {
    console.warn("Failed to start drill:", err);
    showToast("加载专项训练失败");
  }
}

/* ==================== Quiz Studio Engine ==================== */
async function loadQuizResults() {
  try {
    const res = await fetch("/api/quiz-results");
    state.quizResults = (await res.json()) || {};
  } catch (_) {
    state.quizResults = {};
  }
  if (state.toc) renderTocTree($("#toc-search")?.value || "");
  refreshLessonQuizEntry();
}

async function fetchLessonQuiz(lessonId) {
  if (!lessonId) return { available: false };
  if (state.lessonQuizCache[lessonId]) return state.lessonQuizCache[lessonId];
  try {
    const res = await fetch(`/api/quiz/${encodeURIComponent(lessonId)}`);
    const data = await res.json();
    state.lessonQuizCache[lessonId] = data;
    return data;
  } catch (_) {
    return { available: false, lesson_id: lessonId };
  }
}

function renderLessonQuizEntryHtml(lessonId) {
  const quiz = state.lessonQuizCache[lessonId];
  if (!quiz || !quiz.available) return "";
  const count = (quiz.questions || []).length;
  const qr = state.quizResults[lessonId];
  if (qr && qr.passed) {
    return `<button id="btn-start-quiz" class="btn-lesson-quiz passed" type="button" title="本课共 ${count} 题 · 已通过，点击重新测验">
      <span>✦ 本课验收</span>
      <span class="quiz-entry-badge">✓ ${qr.best_score}%</span>
    </button>`;
  }
  if (qr) {
    return `<button id="btn-start-quiz" class="btn-lesson-quiz" type="button" title="本课共 ${count} 题 · 历史最高 ${qr.best_score}%，点击继续冲刺">
      <span>✦ 本课验收</span>
      <span class="quiz-entry-badge warn">${qr.best_score}%</span>
    </button>`;
  }
  return `<button id="btn-start-quiz" class="btn-lesson-quiz" type="button" title="检验本课语法、词汇与原声听力掌握度">
    <span>✦ 本课验收</span>
    <span class="quiz-entry-badge">${count} 题</span>
  </button>`;
}

function refreshLessonQuizEntry() {
  const host = $("#lesson-quiz-entry");
  if (host && state.currentLessonId) {
    host.innerHTML = renderLessonQuizEntryHtml(state.currentLessonId);
  }
}

function stopQuizAudio() {
  if (quizAudioTimer) {
    clearInterval(quizAudioTimer);
    quizAudioTimer = null;
  }
  try {
    quizAudioEl.pause();
  } catch (_) {}
  updateQuizAudioUI(false);
}

function updateQuizAudioUI(isPlaying, curSec = null, durSec = null) {
  const btn = $("#btn-qa-play");
  if (btn) {
    btn.classList.toggle("playing", !!isPlaying);
    btn.textContent = isPlaying ? "⏸ 暂停" : "▶ 播放片段";
  }
  const fill = $("#qa-bar-fill");
  const curEl = $("#qa-time-cur");
  const durEl = $("#qa-time-dur");
  if (durSec !== null && durEl) durEl.textContent = fmtTime(durSec);
  if (curSec !== null && curEl) curEl.textContent = fmtTime(curSec);
  if (fill && curSec !== null && durSec && durSec > 0) {
    fill.style.width = `${Math.min(100, Math.max(0, (curSec / durSec) * 100))}%`;
  }
}

function getQuizAudioUrl(audioSpec) {
  if (!audioSpec || !audioSpec.file) return "";
  if (audioSpec.source === "drill") {
    return `/api/drill-audio/${encodeURIComponent(audioSpec.file)}`;
  }
  return `/audio/${encodeURIComponent(audioSpec.file)}`;
}

function playQuizAudio(audioSpec, rate = 1.0, forceRestart = false) {
  if (!audioSpec || !audioSpec.file) return;
  // Pause bottom deck audio so they never overlap
  if (!audioEl.paused) audioEl.pause();

  const isDrillFull = audioSpec.source === "drill";
  const start = isDrillFull ? 0 : Number(audioSpec.start || 0);
  const rawEnd = !isDrillFull && audioSpec.end !== null && audioSpec.end !== undefined ? Number(audioSpec.end) : null;
  const end = rawEnd !== null && rawEnd > start ? rawEnd : null;
  const dur = end !== null ? Math.max(0.1, end - start) : null;
  const url = getQuizAudioUrl(audioSpec);
  const sameSrc = quizAudioEl.src && quizAudioEl.src.endsWith(url);

  const begin = () => {
    quizAudioEl.volume = audioEl.muted ? 0 : audioEl.volume;
    quizAudioEl.playbackRate = rate;
    const totalDur = dur ?? (Number.isFinite(quizAudioEl.duration) ? Math.max(0.1, quizAudioEl.duration - start) : null);
    if (
      forceRestart ||
      !sameSrc ||
      quizAudioEl.currentTime < start ||
      (end !== null && quizAudioEl.currentTime >= end - 0.05) ||
      (end === null && Number.isFinite(quizAudioEl.duration) && quizAudioEl.currentTime >= quizAudioEl.duration - 0.05)
    ) {
      try {
        quizAudioEl.currentTime = start;
      } catch (_) {}
    }
    quizAudioEl.play().catch((err) => console.warn("Quiz audio play blocked:", err));
    updateQuizAudioUI(true, Math.max(0, quizAudioEl.currentTime - start), totalDur);

    if (quizAudioTimer) clearInterval(quizAudioTimer);
    quizAudioTimer = setInterval(() => {
      if (quizAudioEl.paused) {
        updateQuizAudioUI(false);
        return;
      }
      const elapsed = Math.max(0, quizAudioEl.currentTime - start);
      const total = dur ?? (Number.isFinite(quizAudioEl.duration) ? Math.max(0.1, quizAudioEl.duration - start) : 0);
      if (end !== null && quizAudioEl.currentTime >= end) {
        quizAudioEl.pause();
        try {
          quizAudioEl.currentTime = start;
        } catch (_) {}
        clearInterval(quizAudioTimer);
        quizAudioTimer = null;
        updateQuizAudioUI(false, total, total);
        return;
      }
      updateQuizAudioUI(true, elapsed, total);
    }, 35);
  };

  if (sameSrc && quizAudioEl.readyState >= 1) {
    begin();
  } else {
    quizAudioEl.src = url;
    quizAudioEl.load();
    quizAudioEl.addEventListener("loadedmetadata", begin, { once: true });
  }
}

function toggleQuizAudio(audioSpec) {
  if (!audioSpec || !audioSpec.file) return;
  const url = getQuizAudioUrl(audioSpec);
  if (!quizAudioEl.paused && quizAudioEl.src && quizAudioEl.src.endsWith(url)) {
    quizAudioEl.pause();
    updateQuizAudioUI(false);
  } else {
    const rate = state.quizSession?.audioRate || 1.0;
    playQuizAudio(audioSpec, rate, false);
  }
}

quizAudioEl.addEventListener("ended", () => {
  if (quizAudioTimer) {
    clearInterval(quizAudioTimer);
    quizAudioTimer = null;
  }
  const total = Number.isFinite(quizAudioEl.duration) ? quizAudioEl.duration : null;
  updateQuizAudioUI(false, total, total);
});

function normalizeFrenchAnswer(str) {
  return String(str || "")
    .trim()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function formatQuestionAnswer(q, val) {
  if (q.type === "choice" || q.type === "listening") {
    const idx = Number(val);
    const letter = ["A", "B", "C", "D"][idx] || "";
    const txt = (q.options || [])[idx] ?? "";
    return letter ? `${letter}. ${txt}` : String(txt);
  }
  return String(val ?? "");
}

function buildMistakePayload(session, q, userValue) {
  const isDrill = session.mode === "drill";
  const drill = session.drill;
  const quiz = session.quiz;
  return {
    source: isDrill ? "drill" : "lesson",
    drill_id: isDrill ? drill?.id || "" : "",
    drill_title: isDrill ? drill?.title || "" : "",
    lesson_id: isDrill ? (q.lesson_id || "") : (quiz?.lesson_id || state.currentLessonId || ""),
    lesson_code: isDrill ? (q.lesson_code || drill?.unit || "") : (quiz?.lesson_code || ""),
    question_id: q.id,
    type: q.type,
    knowledge_point: q.knowledge_point || "",
    prompt: q.prompt || "",
    prompt_zh: q.prompt_zh || "",
    placeholder: q.placeholder || "",
    audio: q.audio || null,
    transcript: q.transcript || "",
    speak_text: q.speak_text || "",
    options: q.options || [],
    answer: q.answer,
    acceptable_answers: Array.isArray(q.acceptable_answers) ? q.acceptable_answers : [],
    user_answer: formatQuestionAnswer(q, userValue),
    correct_answer: formatQuestionAnswer(q, q.answer),
    explanation: q.explanation || "",
  };
}

async function hydrateMistakeQuestions(list) {
  const lessonIds = [
    ...new Set(
      list
        .filter((mk) => mk.source !== "drill" && mk.lesson_id)
        .map((mk) => mk.lesson_id)
    ),
  ];
  const drillIds = [
    ...new Set(
      list
        .filter((mk) => mk.source === "drill" && mk.drill_id)
        .map((mk) => mk.drill_id)
    ),
  ];
  const drillOrigMap = {};
  await Promise.all([
    ...lessonIds.map((lid) => fetchLessonQuiz(lid)),
    ...drillIds.map(async (did) => {
      try {
        const res = await fetch(`/api/drills/${encodeURIComponent(did)}`);
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.questions)) {
            drillOrigMap[did] = data.questions;
          }
        }
      } catch (err) {
        console.warn("Failed to hydrate drill listening question:", did, err);
      }
    }),
  ]);

  return list.map((mk, idx) => {
    let orig = null;
    if (mk.source !== "drill" && mk.lesson_id) {
      const lq = state.lessonQuizCache[mk.lesson_id];
      if (lq && Array.isArray(lq.questions)) {
        orig = lq.questions.find((x) => x.id === mk.question_id) || null;
      }
    } else if (mk.source === "drill" && mk.drill_id && drillOrigMap[mk.drill_id]) {
      orig = drillOrigMap[mk.drill_id].find((x) => x.id === mk.question_id) || null;
    }

    const type = mk.type || orig?.type || ((Array.isArray(mk.options) && mk.options.length) || (orig?.options?.length) ? "choice" : "fill");
    const isChoiceType = type === "choice" || type === "listening";
    const useOrigLiveQuestion =
      Boolean(orig && orig.prompt) &&
      (!isChoiceType ||
        (Array.isArray(orig.options) &&
          orig.options.length > 0 &&
          (!Array.isArray(mk.options) || !mk.options.length || orig.options.length === mk.options.length)));
    const options =
      useOrigLiveQuestion && isChoiceType
        ? orig.options
        : Array.isArray(mk.options) && mk.options.length
        ? mk.options
        : orig?.options || [];

    let answer;
    if (isChoiceType) {
      if (typeof mk.answer === "number" && Number.isFinite(mk.answer)) {
        answer = mk.answer;
      } else if (typeof orig?.answer === "number" && Number.isFinite(orig.answer)) {
        answer = orig.answer;
      } else {
        const ca = String(mk.correct_answer || "").trim();
        const mLetter = ca.match(/^([A-D])\s*[.、:：\s]/i);
        let parsed = mLetter ? "ABCD".indexOf(mLetter[1].toUpperCase()) : -1;
        if (parsed < 0 && options.length) {
          const stripped = ca.replace(/^[A-D]\s*[.、:：]\s*/i, "").trim().toLowerCase();
          parsed = options.findIndex((o) => String(o || "").trim().toLowerCase() === stripped);
        }
        answer = parsed >= 0 ? parsed : 0;
      }
    } else {
      answer = mk.answer ?? orig?.answer ?? mk.correct_answer ?? "";
    }

    const acceptable_answers =
      Array.isArray(mk.acceptable_answers) && mk.acceptable_answers.length
        ? mk.acceptable_answers
        : Array.isArray(orig?.acceptable_answers) && orig.acceptable_answers.length
        ? orig.acceptable_answers
        : isChoiceType
        ? []
        : [String(answer)];

    return {
      id: mk.id || `MK_${idx + 1}`,
      display_qid: mk.question_id || `Q${idx + 1}`,
      type,
      lesson_id: mk.lesson_id || orig?.lesson_id || "",
      lesson_code: mk.lesson_code || orig?.lesson_code || mk.drill_title || "",
      knowledge_point: mk.knowledge_point || orig?.knowledge_point || "",
      prompt: useOrigLiveQuestion ? orig.prompt : mk.prompt || orig?.prompt || "",
      prompt_zh: useOrigLiveQuestion ? "" : mk.prompt_zh || orig?.prompt_zh || "",
      placeholder: mk.placeholder || orig?.placeholder || "请输入法语答案…",
      audio: mk.audio || orig?.audio || null,
      transcript: mk.transcript || orig?.transcript || "",
      speak_text: mk.speak_text || orig?.speak_text || "",
      options,
      answer,
      acceptable_answers,
      explanation: mk.explanation || orig?.explanation || "",
      _mistakeId: mk.id,
      _streak: Math.max(0, Math.min(3, Number(mk.streak || 0))),
      _source: mk.source || "lesson",
      _drillTitle: mk.drill_title || "",
    };
  });
}

function interleaveMistakes(list) {
  if (!Array.isArray(list) || list.length <= 1) return list || [];

  // Fisher-Yates shuffle helper
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Group into buckets by lesson / drill so same-lesson questions never cluster back-to-back
  const buckets = new Map();
  for (const mk of list) {
    const key = mk.drill_id || mk.lesson_id || mk.source || "other";
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(mk);
  }
  for (const [k, arr] of buckets.entries()) {
    buckets.set(k, shuffle(arr));
  }

  const result = [];
  let lastKey = null;
  let lastType = null;

  while (buckets.size > 0) {
    // Pick from non-empty buckets: prefer different lesson/drill key, largest remaining bucket first
    const entries = shuffle([...buckets.entries()]);
    const nonSame = entries.filter(([k]) => k !== lastKey);
    const pool = nonSame.length ? nonSame : entries;
    pool.sort((a, b) => {
      if (b[1].length !== a[1].length) return b[1].length - a[1].length;
      const aDiffType = a[1][0]?.type !== lastType ? 1 : 0;
      const bDiffType = b[1][0]?.type !== lastType ? 1 : 0;
      return bDiffType - aDiffType;
    });

    const [chosenKey, chosenArr] = pool[0];
    // Within chosen bucket, prefer an item with a different question type than lastType
    let pickIdx = chosenArr.findIndex((it) => it.type !== lastType);
    if (pickIdx < 0) pickIdx = 0;
    const [picked] = chosenArr.splice(pickIdx, 1);
    result.push(picked);
    lastKey = chosenKey;
    lastType = picked.type || null;

    if (chosenArr.length === 0) buckets.delete(chosenKey);
  }
  return result;
}

async function startMistakesReview(scope = "all") {
  const rawList = getScopedPendingMistakes(scope);
  if (!rawList.length) {
    showToast(scope === "current_lesson" ? "本课暂无待攻克错题" : scope === "drill" ? "专项训练暂无待攻克错题" : "暂无待攻克错题！");
    return;
  }
  const list = interleaveMistakes(rawList);
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  if (!audioEl.paused) audioEl.pause();

  state.drillsHubMode = false;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  state.quizMode = true;
  syncLeftNavRail();
  $("#reader-content").innerHTML = `<div class="loading-state">正在准备错题重刷（${list.length} 题）…</div>`;

  const questions = await hydrateMistakeQuestions(list);
  const scopeLabel = scope === "current_lesson" ? `本课 (${state.lesson?.code || state.currentLessonId})` : scope === "drill" ? "专项训练" : "全部待攻克";
  state.quizSession = {
    mode: "mistakes",
    scope,
    quiz: {
      lesson_code: "错题本重刷",
      title_fr: scopeLabel,
      pass_score: 80,
    },
    questions,
    idx: 0,
    answers: {},
    graduatedCount: 0,
    isRetryMode: false,
    finished: false,
    audioRate: 1.0,
  };
  renderQuizStudio();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

async function startQuiz(lessonId, subsetQuestions = null) {
  const quiz = await fetchLessonQuiz(lessonId);
  if (!quiz || !quiz.available || !quiz.questions?.length) {
    showToast("本课暂无验收测验题库");
    return;
  }
  hideWordTooltip();
  stopQuizAudio();
  if (!audioEl.paused) audioEl.pause();

  const questions = subsetQuestions && subsetQuestions.length ? subsetQuestions : quiz.questions;
  stopTcfResources();
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  state.quizMode = true;
  syncLeftNavRail();
  state.quizSession = {
    mode: "lesson",
    quiz,
    questions,
    idx: 0,
    answers: {}, // { [q.id]: { userValue, correct, bookmarked } }
    isRetryMode: Boolean(subsetQuestions && subsetQuestions.length),
    finished: false,
    audioRate: 1.0,
  };
  syncDrillsNavButton();
  renderQuizStudio();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function exitQuiz() {
  stopQuizAudio();
  stopTcfResources();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  syncLeftNavRail();
  renderCurrentLesson();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function renderQuizStudio() {
  const session = state.quizSession;
  if (!session) return;
  const { mode, quiz, drill, questions, idx, isRetryMode, finished } = session;
  const total = questions.length;
  const progressPct = finished ? 100 : Math.round(((idx + (session.answers[questions[idx]?.id] ? 1 : 0)) / total) * 100);

  const backBtnHtml =
    mode === "drill"
      ? `<button id="btn-quiz-back-drills" class="quiz-back-btn" type="button">← 返回专项大厅</button>`
      : `<button id="btn-quiz-exit" class="quiz-back-btn" type="button">← 返回课文</button>`;

  const titleText =
    mode === "drill"
      ? `${drill?.unit ? `${drill.unit} · ` : ""}${drill?.title || "专项训练"}`
      : mode === "mistakes"
      ? `🔥 错题本专项重刷 · ${quiz.title_fr || "全部待攻克"}`
      : `${quiz.lesson_code} · ${quiz.title_fr} 验收测验`;

  const modePillHtml =
    mode === "mistakes"
      ? `<span class="quiz-mode-pill">连续 3 次答对自动毕业</span>`
      : isRetryMode
      ? `<span class="quiz-mode-pill">错题重练模式</span>`
      : "";

  const topbarHtml = `
    <header class="quiz-topbar">
      <div class="quiz-topbar-row">
        ${backBtnHtml}
        <div class="quiz-topbar-title">
          <span>${escapeHtml(titleText)}</span>
          ${modePillHtml}
        </div>
        <span class="quiz-counter">${finished ? `完成 ${total} / ${total}` : `${idx + 1} / ${total}`}</span>
      </div>
      <div class="quiz-progress-track">
        <div class="quiz-progress-fill" style="width:${progressPct}%"></div>
      </div>
    </header>
  `;

  const bodyHtml = finished ? renderQuizSummaryHtml(session) : renderQuizQuestionHtml(session);
  $("#reader-content").innerHTML = `<div class="quiz-studio">${topbarHtml}${bodyHtml}</div>`;

  // Auto-focus fill input if unanswered
  if (!finished) {
    const q = questions[idx];
    if ((q?.type === "fill" || q?.type === "listening_fill") && !session.answers[q.id]) {
      const inp = $("#quiz-fill-input");
      if (inp) setTimeout(() => inp.focus(), 20);
    }
  }
}

function renderQuizQuestionHtml(session) {
  const { mode, questions, idx, answers, audioRate } = session;
  const q = questions[idx];
  const ans = answers[q.id] || null;
  const isLast = idx >= questions.length - 1;
  const isFillType = q.type === "fill" || q.type === "listening_fill";
  const isListeningType = q.type === "listening" || q.type === "listening_fill";

  const typeLabelMap = {
    listening: "听力理解",
    listening_fill: "听写填空",
    fill: "填空题",
    choice: "选择题",
  };
  const typeLabel = typeLabelMap[q.type] || "测验题";

  let audioHtml = "";
  if (q.audio?.file && (isListeningType || q.audio.source === "drill")) {
    const isDrillFull = q.audio.source === "drill";
    const clipDur =
      !isDrillFull && q.audio.end !== null && q.audio.end !== undefined && Number(q.audio.end) > Number(q.audio.start || 0)
        ? Math.max(0.1, Number(q.audio.end) - Number(q.audio.start || 0))
        : null;
    audioHtml = `
      <div class="quiz-audio-card">
        <button id="btn-qa-play" class="qa-play-btn" type="button">▶ 播放片段</button>
        <button id="btn-qa-replay" class="qa-replay-btn" type="button" title="从头重听">↻ 重听</button>
        <div class="qa-progress-wrap">
          <div class="qa-bar-track"><div id="qa-bar-fill" class="qa-bar-fill"></div></div>
          <div class="qa-time-row">
            <span id="qa-time-cur">00:00</span>
            <span id="qa-time-dur">${clipDur !== null ? fmtTime(clipDur) : "--:--"}</span>
          </div>
        </div>
        <div class="qa-speed-group" role="group" aria-label="听力倍速">
          <button class="qa-speed-btn${audioRate === 0.75 ? " active" : ""}" data-qrate="0.75" type="button">0.75× 慢速</button>
          <button class="qa-speed-btn${audioRate === 1 ? " active" : ""}" data-qrate="1" type="button">1.0× 原速</button>
          <button class="qa-speed-btn${audioRate === 1.15 ? " active" : ""}" data-qrate="1.15" type="button">1.15× 进阶</button>
        </div>
      </div>
    `;
  }

  let interactionHtml = "";
  if (q.type === "choice" || q.type === "listening") {
    const letters = ["A", "B", "C", "D"];
    interactionHtml = `<div class="quiz-opts">
      ${(q.options || [])
        .map((opt, oi) => {
          let cls = "quiz-opt";
          let mark = "";
          if (ans) {
            if (oi === q.answer) {
              cls += " is-correct";
              mark = "✓";
            } else if (oi === ans.userValue && !ans.correct) {
              cls += " is-wrong";
              mark = "✕";
            } else {
              cls += " is-dim";
            }
          }
          return `<button class="${cls}" data-opt-idx="${oi}" ${ans ? "disabled" : ""} type="button">
            <span class="quiz-opt-key">${letters[oi] || oi + 1}</span>
            <span class="quiz-opt-text">${escapeHtml(opt)}</span>
            <span class="quiz-opt-mark">${mark}</span>
          </button>`;
        })
        .join("")}
    </div>`;
  } else if (isFillType) {
    const accents = ["é", "è", "ê", "à", "ç", "ô", "û", "ï", "ë", "œ", "'"];
    const inpCls = ans ? (ans.correct ? " is-correct" : " is-wrong") : "";
    interactionHtml = `
      <div class="quiz-fill-wrap">
        <div class="quiz-fill-row">
          <input id="quiz-fill-input" class="quiz-fill-input${inpCls}" type="text" spellcheck="false" autocomplete="off"
            placeholder="${escapeHtml(q.placeholder || "请输入法语答案…")}"
            value="${escapeHtml(ans ? ans.userValue : "")}"
            ${ans ? "disabled" : ""} />
          <button id="btn-quiz-submit-fill" class="quiz-fill-submit" ${ans ? "disabled" : ""} type="button">提交答案</button>
        </div>
        ${
          !ans
            ? `<div class="quiz-accents">
                <span class="quiz-accents-label">法语重音：</span>
                ${accents.map((ch) => `<button class="quiz-accent-btn" data-qchar="${escapeHtml(ch)}" type="button">${escapeHtml(ch)}</button>`).join("")}
              </div>`
            : ""
        }
      </div>
    `;
  }

  let feedbackHtml = "";
  if (ans) {
    const transcriptHtml =
      isListeningType && q.transcript
        ? `<details class="quiz-transcript" open>
            <summary>听力原文（点击收起/展开）</summary>
            <div class="quiz-transcript-body">
              <div class="quiz-transcript-text">${escapeHtml(q.transcript).replace(/\n/g, "<br>")}</div>
              <button class="qa-replay-btn btn-qt-replay" type="button">↻ 重听原声</button>
            </div>
          </details>`
        : "";

    const fillRevealHtml =
      isFillType && !ans.correct
        ? `<div class="quiz-correct-reveal">正确答案：<code>${escapeHtml(q.answer)}</code></div>`
        : "";

    const speakBtnHtml = q.speak_text
      ? `<button class="btn-quiz-speak" data-speak="${escapeHtml(q.speak_text)}" type="button" title="听标准法语发音">🔊 听标准发音</button>`
      : "";

    let bannerCls = ans.correct ? "correct" : "wrong";
    let bannerMsg = ans.correct ? "✓ 回答正确！" : "✕ 回答有误 · 已自动加入错题本";
    if (mode === "mistakes") {
      if (ans.graduated) {
        bannerCls = "graduated";
        bannerMsg = "🎉 连续 3 次答对！已自动毕业摘出并归档至「已攻克」";
      } else if (ans.correct) {
        const st = ans.streakAfter ?? Math.min(3, (q._streak || 0) + 1);
        bannerMsg = `✓ 回答正确！连对进度 ${formatStreakDots(st)} ${st}/3（连对 3 次自动毕业）`;
      } else {
        bannerMsg = "✕ 回答有误 · 连对进度已重置为 0/3，再巩固一下！";
      }
    }

    const bookmarkBtnHtml =
      mode !== "mistakes" && ans.correct
        ? `<button class="btn-quiz-bookmark" ${ans.bookmarked ? "disabled" : ""} type="button">${ans.bookmarked ? "✓ 已收藏到错题本" : "+ 收藏到错题本"}</button>`
        : "";

    feedbackHtml = `
      <div class="quiz-feedback">
        <div class="quiz-banner ${bannerCls}">
          <span>${bannerMsg}</span>
          ${bookmarkBtnHtml}
        </div>
        ${transcriptHtml}
        <div class="quiz-exp-card">
          <div class="quiz-exp-head">
            <div class="quiz-exp-title">详细解析</div>
            ${speakBtnHtml}
          </div>
          ${fillRevealHtml}
          <div class="quiz-exp-text">${escapeHtml(q.explanation || "")}</div>
        </div>
        <div class="quiz-card-footer">
          <span class="quiz-kbd-hint">按 <kbd>Enter</kbd> ${isLast ? "查看报告" : "进入下一题"}</span>
          <button id="btn-quiz-next" class="quiz-next-btn" type="button">${isLast ? "查看验收报告 →" : "下一题 →"}</button>
        </div>
      </div>
    `;
  } else {
    const hint =
      q.type === "listening_fill"
        ? `点击播放音频听写关键词 · 按 <kbd>Enter</kbd> 提交答案`
        : q.type === "fill"
        ? `按 <kbd>Enter</kbd> 提交答案`
        : q.type === "listening"
        ? `按 <kbd>空格</kbd> 播/停录音 · <kbd>1–${(q.options || []).length}</kbd> 或 <kbd>A–${["A", "B", "C", "D"][(q.options || []).length - 1] || "D"}</kbd> 快速作答`
        : `按 <kbd>1–${(q.options || []).length}</kbd> 或 <kbd>A–${["A", "B", "C", "D"][(q.options || []).length - 1] || "D"}</kbd> 快速作答`;
    feedbackHtml = `<div class="quiz-card-footer"><span class="quiz-kbd-hint">${hint}</span></div>`;
  }

  let streakPillHtml = "";
  if (mode === "mistakes") {
    const curStreak = ans ? (ans.streakAfter ?? (ans.correct ? Math.min(3, (q._streak || 0) + 1) : 0)) : (q._streak || 0);
    const isGrad = ans?.graduated || curStreak >= 3;
    streakPillHtml = `<span class="quiz-streak-pill${isGrad ? " graduated" : ""}">
      <span>${isGrad ? "✓ 已毕业" : "连对进度"}</span>
      <span class="quiz-streak-dots">${formatStreakDots(curStreak)}</span>
      <span>${curStreak}/3</span>
    </span>`;
  }

  const extraTagHtml =
    mode === "mistakes" && q.lesson_code
      ? `<span class="quiz-kp-pill">${escapeHtml(q._source === "drill" ? `专项 · ${q.lesson_code}` : q.lesson_code)}</span>`
      : mode === "drill" && q.lesson_code
      ? `<span class="quiz-kp-pill">${escapeHtml(q.lesson_code)}</span>`
      : "";

  const kpPillText = !ans
    ? q.type === "listening"
      ? "Compréhension orale"
      : q.type === "choice"
        ? "Compréhension & Grammaire"
        : q.knowledge_point || ""
    : q.knowledge_point || "";

  return `
    <article class="quiz-card">
      <div class="quiz-meta-row">
        <div class="quiz-meta-left">
          <span class="quiz-type-badge ${escapeHtml(q.type)}">${typeLabel}</span>
          ${extraTagHtml}
          <span class="quiz-kp-pill">${escapeHtml(kpPillText)}</span>
        </div>
        <div class="quiz-meta-left">
          ${streakPillHtml}
          <span class="quiz-qid">${escapeHtml(q.display_qid || q.id || `Q${idx + 1}`)}</span>
        </div>
      </div>
      <h2 class="quiz-prompt">${escapeHtml(q.prompt || "")}</h2>
      ${q.prompt_zh ? `<p class="quiz-prompt-zh">${escapeHtml(q.prompt_zh)}</p>` : ""}
      ${audioHtml}
      ${interactionHtml}
      ${feedbackHtml}
    </article>
  `;
}

async function applyMistakeReviewPatch(session, q, correct, userValue) {
  if (!q._mistakeId) return;
  try {
    const body = correct
      ? { review_correct: true }
      : { review_correct: false, user_answer: formatQuestionAnswer(q, userValue) };
    const res = await fetch(`/api/mistakes/${encodeURIComponent(q._mistakeId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (data.ok) {
      if (Array.isArray(data.items)) {
        state.mistakes = data.items;
        renderMistakes();
      }
      const ans = session.answers[q.id];
      if (ans) {
        ans.streakAfter = data.item ? Number(data.item.streak || 0) : (correct ? Math.min(3, (q._streak || 0) + 1) : 0);
        ans.graduated = Boolean(data.graduated);
      }
      if (data.graduated) {
        session.graduatedCount = (session.graduatedCount || 0) + 1;
      }
      renderQuizStudio();
    }
  } catch (err) {
    console.warn("Failed to patch mistake review:", err);
  }
}

function submitQuizChoice(optIdx) {
  const session = state.quizSession;
  if (!session || session.finished) return;
  const q = session.questions[session.idx];
  if (!q || session.answers[q.id]) return;
  if (optIdx < 0 || optIdx >= (q.options || []).length) return;

  const correct = optIdx === q.answer;
  session.answers[q.id] = {
    userValue: optIdx,
    correct,
    bookmarked: false,
    streakAfter: session.mode === "mistakes" ? (correct ? Math.min(3, (q._streak || 0) + 1) : 0) : undefined,
    graduated: session.mode === "mistakes" ? (correct && (q._streak || 0) + 1 >= 3) : false,
  };

  if (session.mode === "mistakes") {
    renderQuizStudio();
    applyMistakeReviewPatch(session, q, correct, optIdx);
    return;
  }

  if (!correct) {
    saveMistake(buildMistakePayload(session, q, optIdx));
  }
  renderQuizStudio();
}

function submitQuizFill() {
  const session = state.quizSession;
  if (!session || session.finished) return;
  const q = session.questions[session.idx];
  if (!q || session.answers[q.id]) return;
  const inp = $("#quiz-fill-input");
  const raw = inp ? inp.value.trim() : "";
  if (!raw) {
    showToast("请先输入你的法语答案");
    if (inp) inp.focus();
    return;
  }

  const norm = normalizeFrenchAnswer(raw);
  const accepted = (q.acceptable_answers && q.acceptable_answers.length ? q.acceptable_answers : [q.answer]).map(normalizeFrenchAnswer);
  const correct = accepted.includes(norm);

  session.answers[q.id] = {
    userValue: raw,
    correct,
    bookmarked: false,
    streakAfter: session.mode === "mistakes" ? (correct ? Math.min(3, (q._streak || 0) + 1) : 0) : undefined,
    graduated: session.mode === "mistakes" ? (correct && (q._streak || 0) + 1 >= 3) : false,
  };

  if (session.mode === "mistakes") {
    renderQuizStudio();
    applyMistakeReviewPatch(session, q, correct, raw);
    return;
  }

  if (!correct) {
    saveMistake(buildMistakePayload(session, q, raw));
  }
  renderQuizStudio();
}

async function bookmarkCurrentQuizQuestion() {
  const session = state.quizSession;
  if (!session || session.finished || session.mode === "mistakes") return;
  const q = session.questions[session.idx];
  const ans = session.answers[q.id];
  if (!q || !ans || ans.bookmarked) return;

  ans.bookmarked = true;
  await saveMistake(buildMistakePayload(session, q, ans.userValue));
  showToast("已收藏到错题本");
  renderQuizStudio();
}

async function advanceQuiz() {
  const session = state.quizSession;
  if (!session || session.finished) return;
  stopQuizAudio();
  if (session.idx < session.questions.length - 1) {
    session.idx += 1;
    renderQuizStudio();
    $("#reader-pane").scrollTop = 0;
  } else {
    session.finished = true;
    const total = session.questions.length;
    const correct = session.questions.filter((q) => session.answers[q.id]?.correct).length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;

    if (!session.isRetryMode && session.mode === "lesson") {
      try {
        const res = await fetch(`/api/quiz-results/${encodeURIComponent(session.quiz.lesson_id)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ score, total, correct }),
        });
        const data = await res.json();
        if (data.ok && data.results) {
          state.quizResults = data.results;
          renderTocTree($("#toc-search")?.value || "");
        }
      } catch (err) {
        console.warn("Failed to save quiz result:", err);
      }
    } else if (!session.isRetryMode && session.mode === "drill" && session.drill?.id) {
      try {
        await fetch(`/api/drill-results/${encodeURIComponent(session.drill.id)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ score, total, correct, pass_score: session.drill.pass_score || 80 }),
        });
        await loadDrills(true);
      } catch (err) {
        console.warn("Failed to save drill result:", err);
      }
    }
    renderQuizStudio();
    $("#reader-pane").scrollTop = 0;
  }
}

function renderQuizSummaryHtml(session) {
  const { mode, quiz, drill, questions, answers, isRetryMode, graduatedCount = 0 } = session;
  const total = questions.length;
  const correct = questions.filter((q) => answers[q.id]?.correct).length;
  const wrongQs = questions.filter((q) => !answers[q.id]?.correct);
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passScore = (drill?.pass_score || quiz?.pass_score) || 80;
  const passed = score >= passScore;

  const r = 48;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);

  // Group by main knowledge category (prefix before "·")
  const groups = new Map();
  for (const q of questions) {
    const rawKp = String(q.knowledge_point || "综合");
    const cat = rawKp.includes("·") ? rawKp.split("·")[0].trim() : rawKp.trim();
    if (!groups.has(cat)) groups.set(cat, { total: 0, correct: 0 });
    const g = groups.get(cat);
    g.total += 1;
    if (answers[q.id]?.correct) g.correct += 1;
  }

  const kpRowsHtml = [...groups.entries()]
    .map(([cat, stat]) => {
      const pct = Math.round((stat.correct / stat.total) * 100);
      const barCls = pct >= 80 ? "perfect" : pct >= 50 ? "mid" : "low";
      return `<div class="quiz-kp-row">
        <div class="quiz-kp-head">
          <span class="quiz-kp-name">${escapeHtml(cat)}</span>
          <span class="quiz-kp-stat">${stat.correct} / ${stat.total} (${pct}%)</span>
        </div>
        <div class="quiz-kp-bar"><div class="quiz-kp-fill ${barCls}" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join("");

  if (mode === "mistakes") {
    const remainingPending = getScopedPendingMistakes(session.scope || "all").length;
    return `
      <section class="quiz-summary">
        <div class="quiz-summary-hero">
          <div class="quiz-ring-wrap">
            <svg class="quiz-ring-svg" viewBox="0 0 116 116">
              <circle class="quiz-ring-bg" cx="58" cy="58" r="${r}"></circle>
              <circle class="quiz-ring-fg ${passed ? "passed" : "retry"}" cx="58" cy="58" r="${r}"
                stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
            </svg>
            <div class="quiz-ring-center">
              <span class="quiz-ring-pct">${score}%</span>
              <span class="quiz-ring-sub">${correct} / ${total} 题</span>
            </div>
          </div>
          <div class="quiz-summary-info">
            <div class="quiz-status-pill ${remainingPending === 0 ? "passed" : "retry"}">
              ${remainingPending === 0 ? "🎉 当前范围错题已全部清零！" : `本次重刷完成 · 正确率 ${score}%`}
            </div>
            <h2 class="quiz-summary-title">${graduatedCount > 0 ? `成功毕业摘出 ${graduatedCount} 道错题！` : "错题巩固进度已更新"}</h2>
            <p class="quiz-summary-desc">每道错题累计连续 3 次答对后自动毕业归档至「已攻克」，答错则连对进度清零继续巩固。</p>
            <div class="quiz-summary-stats">
              <span class="quiz-stat-chip grad">🎉 本次毕业摘出：${graduatedCount} 题</span>
              <span class="quiz-stat-chip rem">🔥 剩余待攻克：${remainingPending} 题</span>
            </div>
          </div>
        </div>

        <div class="quiz-kp-section">
          <h3 class="quiz-kp-heading">本次重刷知识点拆解</h3>
          <div class="quiz-kp-list">${kpRowsHtml}</div>
        </div>

        <div class="quiz-summary-actions">
          ${
            remainingPending > 0
              ? `<button id="btn-quiz-review-remaining" class="quiz-act-btn primary" type="button">🔥 继续重刷剩余错题 (${remainingPending} 题)</button>`
              : ""
          }
          <button id="btn-quiz-open-mistakes" class="quiz-act-btn" type="button">查看错题本</button>
          <button id="btn-quiz-summary-exit" class="quiz-act-btn" type="button">返回课文</button>
        </div>
      </section>
    `;
  }

  const actionsHtml =
    mode === "drill"
      ? `
        ${wrongQs.length > 0 ? `<button id="btn-quiz-retry-wrong" class="quiz-act-btn warn" type="button">↻ 只重练错题 (${wrongQs.length} 题)</button>` : ""}
        <button id="btn-quiz-back-drills" class="quiz-act-btn primary" type="button">返回专项大厅</button>
        <button id="btn-quiz-restart" class="quiz-act-btn" type="button">重新完整训练</button>
        <button id="btn-quiz-open-mistakes" class="quiz-act-btn" type="button">查看错题本</button>
        <button id="btn-quiz-summary-exit" class="quiz-act-btn" type="button">返回课文</button>
      `
      : `
        ${wrongQs.length > 0 ? `<button id="btn-quiz-retry-wrong" class="quiz-act-btn warn" type="button">↻ 只重练错题 (${wrongQs.length} 题)</button>` : ""}
        <button id="btn-quiz-restart" class="quiz-act-btn primary" type="button">重新完整测验</button>
        <button id="btn-quiz-open-mistakes" class="quiz-act-btn" type="button">查看错题本</button>
        <button id="btn-quiz-summary-exit" class="quiz-act-btn" type="button">返回课文</button>
      `;

  return `
    <section class="quiz-summary">
      <div class="quiz-summary-hero">
        <div class="quiz-ring-wrap">
          <svg class="quiz-ring-svg" viewBox="0 0 116 116">
            <circle class="quiz-ring-bg" cx="58" cy="58" r="${r}"></circle>
            <circle class="quiz-ring-fg ${passed ? "passed" : "retry"}" cx="58" cy="58" r="${r}"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
          </svg>
          <div class="quiz-ring-center">
            <span class="quiz-ring-pct">${score}%</span>
            <span class="quiz-ring-sub">${correct} / ${total} 题</span>
          </div>
        </div>
        <div class="quiz-summary-info">
          <div class="quiz-status-pill ${passed ? "passed" : "retry"}">
            ${passed ? `✓ 已通过 (≥${passScore}%)` : `建议复盘错题（通过线 ${passScore}%）`}
          </div>
          <h2 class="quiz-summary-title">${isRetryMode ? "错题重练完成！" : passed ? (mode === "drill" ? "专项训练顺利达标！" : "本课验收顺利达标！") : "再巩固一下薄弱点吧"}</h2>
          <p class="quiz-summary-desc">
            ${
              wrongQs.length === 0
                ? "全部题目一次答对，语音、语法与听力理解掌握非常扎实！"
                : `本次共有 ${wrongQs.length} 道错题，已自动收录到左侧「错题本」，你可以立即针对错题重练或回看课文。`
            }
          </p>
        </div>
      </div>

      <div class="quiz-kp-section">
        <h3 class="quiz-kp-heading">按知识点掌握度拆解</h3>
        <div class="quiz-kp-list">${kpRowsHtml}</div>
      </div>

      <div class="quiz-summary-actions">${actionsHtml}</div>
    </section>
  `;
}

function cleanSelectedTextForSpeech(text) {
  return String(text || "")
    .replace(/\/\*\*|\*\*\//g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^\s*\|(?:\s*:?-{2,}:?\s*\|)+\s*$/gm, " ")
    .replace(/^\s*(?:#{1,6}\s+|[-*+]\s+(?:\[[ xX]\]\s+)?|>\s+)/gm, "")
    .replace(/\*\*|__|~~|`/g, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* ==================== Event Listeners ==================== */
function bindEvents() {
  // Theme quick toggle & custom color studio popover
  const themePop = $("#theme-popover");
  $("#btn-theme-quick").addEventListener("click", () => {
    const dark = isDarkHex(currentTheme.bg);
    applyTheme(dark ? THEME_PRESETS.light : THEME_PRESETS.dark);
    showToast(dark ? "已切换至经典亮色" : "已切换至暗色护眼模式");
  });

  $("#btn-theme-panel").addEventListener("click", (e) => {
    e.stopPropagation();
    themePop.hidden = !themePop.hidden;
    if (!themePop.hidden) applyTheme(currentTheme, false);
  });

  $$(".tp-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = THEME_PRESETS[btn.dataset.preset];
      if (p) applyTheme(p);
    });
  });

  [
    ["#cp-bg", "bg"],
    ["#cp-surface", "surface"],
    ["#cp-ink", "ink"],
    ["#cp-accent", "accent"],
  ].forEach(([sel, key]) => {
    $(sel).addEventListener("input", (e) => {
      applyTheme({ preset: "custom", [key]: e.target.value });
    });
  });

  $("#tp-bright").addEventListener("input", (e) => {
    applyTheme({ scanBrightness: Number(e.target.value) });
  });

  $("#tp-reset").addEventListener("click", () => {
    applyTheme(THEME_PRESETS.light);
    showToast("已恢复默认配色");
  });

  const shortcutsPop = $("#shortcuts-popover");
  const shortcutsBtn = $("#btn-shortcuts");
  if (shortcutsBtn && shortcutsPop) {
    shortcutsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = shortcutsPop.hidden;
      shortcutsPop.hidden = !willOpen;
      shortcutsBtn.classList.toggle("active", willOpen);
      shortcutsBtn.setAttribute("aria-expanded", String(willOpen));
    });
  }

  document.addEventListener("mousedown", (e) => {
    if (!themePop.hidden && !themePop.contains(e.target) && !e.target.closest("#btn-theme-panel")) {
      themePop.hidden = true;
    }
    if (shortcutsPop && !shortcutsPop.hidden && !shortcutsPop.contains(e.target) && !e.target.closest("#btn-shortcuts")) {
      shortcutsPop.hidden = true;
      if (shortcutsBtn) {
        shortcutsBtn.classList.remove("active");
        shortcutsBtn.setAttribute("aria-expanded", "false");
      }
    }
  });

  // Top bar controls
  $("#btn-toc-dropdown")?.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleTocDropdown();
  });

  document.addEventListener("mousedown", (e) => {
    const dd = $("#toc-dropdown");
    if (!dd || !dd.classList.contains("open")) return;
    if (e.target.closest("#toc-dropdown, #btn-toc-dropdown")) return;
    closeTocDropdown();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("#toc-dropdown")?.classList.contains("open")) {
      closeTocDropdown();
    }
  });

  window.addEventListener("resize", () => {
    if ($("#toc-dropdown")?.classList.contains("open")) {
      positionTocDropdown();
    }
  });

  $("#btn-sidebar-close")?.addEventListener("click", () => {
    $("#workspace").classList.add("sidebar-collapsed");
    syncLeftNavRail();
  });

  // Far-left icon-only navigation rail
  $("#app-rail")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".rail-btn");
    if (!btn) return;
    const nav = btn.dataset.nav;
    const ws = $("#workspace");
    const inTextbook =
      !state.vocabStudioMode &&
      !state.orgNotesFullMode &&
      !state.dailyPlanMode &&
      !state.tcfMode &&
      !state.aiReadingMode &&
      !state.translationMode &&
      !state.dictationMode &&
      !state.drillsHubMode &&
      !state.quizMode;

    if (nav === "textbook") {
      if (inTextbook) {
        toggleTocDropdown();
      } else {
        exitAllStudiosToTextbook();
      }
      return;
    }
    if (nav === "mistakes") {
      if (!ws.classList.contains("sidebar-collapsed") && state.activeSidebarPanel === "mistakes") {
        ws.classList.add("sidebar-collapsed");
        syncLeftNavRail();
      } else {
        switchSidebarTab("mistakes");
      }
      return;
    }
    if (nav === "notes") {
      if (!ws.classList.contains("sidebar-collapsed") && state.activeSidebarPanel === "notes") {
        ws.classList.add("sidebar-collapsed");
        syncLeftNavRail();
      } else {
        switchSidebarTab("notes");
      }
      return;
    }
    if (nav === "organized_notes") {
      if (state.orgNotesFullMode) {
        exitOrgNotesFullMode();
        switchSidebarTab("organized-notes");
      } else if (!ws.classList.contains("sidebar-collapsed") && state.activeSidebarPanel === "organized-notes") {
        ws.classList.add("sidebar-collapsed");
        syncLeftNavRail();
      } else {
        switchSidebarTab("organized-notes");
      }
      return;
    }
    if (nav === "vocab") {
      openVocabStudio();
      return;
    }
    if (nav === "phrasebook") {
      openPhrasebookStudio();
      return;
    }
    if (nav === "drills") {
      openDrillsHub();
      return;
    }
    if (nav === "ai_reading") {
      openAiReadingStudio();
      return;
    }
    if (nav === "translation") {
      openTranslationStudio();
      return;
    }
    if (nav === "dictation") {
      openDictationStudio();
      return;
    }
    if (nav === "tcf") {
      openTcfSprint();
      return;
    }
    if (nav === "daily_plan") {
      openDailyPlan();
      return;
    }
  });

  $("#btn-blind").addEventListener("click", () => {
    state.blindMode = !state.blindMode;
    document.body.classList.toggle("blind-mode", state.blindMode);
    $("#btn-blind").classList.toggle("active", state.blindMode);
    $("#btn-blind").setAttribute("aria-pressed", String(state.blindMode));
    showToast(state.blindMode ? "盲听模式已开启（点击单条中文可偷看）" : "已恢复显示中文翻译");
    persistViewState();
  });

  const selSpeakBtn = $("#btn-sel-speak");
  if (selSpeakBtn) {
    selSpeakBtn.classList.toggle("active", Boolean(state.selectionAutoSpeak));
    selSpeakBtn.setAttribute("aria-pressed", String(Boolean(state.selectionAutoSpeak)));
    selSpeakBtn.addEventListener("click", () => {
      state.selectionAutoSpeak = !state.selectionAutoSpeak;
      try {
        localStorage.setItem("nf_sel_auto_speak", state.selectionAutoSpeak ? "1" : "0");
      } catch (_) {}
      selSpeakBtn.classList.toggle("active", state.selectionAutoSpeak);
      selSpeakBtn.setAttribute("aria-pressed", String(state.selectionAutoSpeak));
      showToast(state.selectionAutoSpeak ? "选中读已开启" : "选中读已关闭（划词不再自动朗读）");
    });
  }

  $("#btn-scan").addEventListener("click", () => setScanOpen(!state.scanOpen));
  $("#scan-close").addEventListener("click", () => setScanOpen(false));

  $("#scan-page-tabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".scan-tab");
    if (btn) loadScanPage(Number(btn.dataset.idx));
  });

  $("#scan-zoom-in").addEventListener("click", () => {
    state.scanZoom = Math.min(220, state.scanZoom + 20);
    applyScanZoom();
  });
  $("#scan-zoom-out").addEventListener("click", () => {
    state.scanZoom = Math.max(60, state.scanZoom - 20);
    applyScanZoom();
  });
  $("#scan-zoom-fit").addEventListener("click", () => {
    state.scanZoom = 100;
    applyScanZoom();
  });

  const voiceSel = $("#voice-select");
  voiceSel.value = state.voice;
  voiceSel.addEventListener("change", () => {
    state.voice = voiceSel.value;
    localStorage.setItem("nf_voice", state.voice);
    showToast(`法语发音人已切换：${voiceSel.options[voiceSel.selectedIndex].text}`);
    if (state.vocabStudioMode) prefetchVocabUpcoming();
    if (state.tcfMode && state.tcfTab === "srs") prefetchTcfSrsUpcoming();
  });

  $("#btn-prev").addEventListener("click", () => {
    const idx = state.flatLessons.findIndex((x) => x.id === state.currentLessonId);
    if (idx > 0) loadLesson(state.flatLessons[idx - 1].id);
  });
  $("#btn-next").addEventListener("click", () => {
    const idx = state.flatLessons.findIndex((x) => x.id === state.currentLessonId);
    if (idx >= 0 && idx < state.flatLessons.length - 1) loadLesson(state.flatLessons[idx + 1].id);
  });

  // Sidebar tabs
  $$(".stab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".stab").forEach((t) => t.classList.remove("active"));
      $$(".tab-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      $(`#panel-${tab.dataset.tab}`).classList.add("active");
      if (tab.dataset.tab === "notes") setTimeout(scheduleFoldRefresh, 40);
    });
  });

  // TOC search & full-book search hits
  let searchTimer = null;
  $("#toc-search").addEventListener("input", (e) => {
    const q = e.target.value;
    renderTocTree(q);
    clearTimeout(searchTimer);
    if (q.trim().length >= 2) {
      searchTimer = setTimeout(async () => {
        try {
          const r = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`);
          const hits = await r.json();
          if ($("#toc-search").value.trim() !== q.trim()) return;
          const old = $("#full-search-hits");
          if (old) old.remove();
          if (hits.length) {
            const box = document.createElement("div");
            box.id = "full-search-hits";
            box.innerHTML = `<div class="search-section-label">全书全文搜索（${hits.length} 条）</div>` +
              hits.map((h) => `<button class="search-hit" data-hit-lesson="${escapeHtml(h.lesson_id)}" data-hit-page="${h.page_idx}" type="button">
                <span class="search-hit-head">${escapeHtml(h.code)} · P.${h.book_page}</span>
                <span class="search-hit-snip">${escapeHtml(h.snippet)}</span>
              </button>`).join("");
            $("#toc-tree").appendChild(box);
          }
        } catch (_) {}
      }, 250);
    }
  });
  $("#toc-tree").addEventListener("click", (e) => {
    const hit = e.target.closest(".search-hit");
    if (hit) {
      exitAllStudiosToTextbook();
      loadLesson(hit.dataset.hitLesson, Number(hit.dataset.hitPage || 0));
      closeTocDropdown();
      return;
    }
    const uHead = e.target.closest(".unit-header");
    if (uHead) {
      uHead.closest(".unit-group").classList.toggle("collapsed");
      return;
    }
    const item = e.target.closest(".toc-item");
    if (item) {
      exitAllStudiosToTextbook();
      loadLesson(item.dataset.lesson);
      closeTocDropdown();
    }
  });

  // Sidebar vocab book interactions (legacy guard)
  $("#vocab-book-list")?.addEventListener("click", (e) => {
    const del = e.target.closest(".vb-del");
    if (del) {
      removeFromVocabBook(del.dataset.del);
      return;
    }
    const w = e.target.closest(".vb-word");
    if (w) {
      speakWord(w.dataset.speak);
    }
  });

  // Sidebar mistakes book interactions
  $("#btn-mistakes-review")?.addEventListener("click", () => {
    startMistakesReview(state.mistakesReviewScope);
  });

  $("#mistakes-review-scope")?.addEventListener("change", (e) => {
    state.mistakesReviewScope = e.target.value || "all";
    renderMistakes();
  });

  $$(".mf-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mistakesFilter = btn.dataset.mfilter;
      renderMistakes();
    });
  });

  $("#btn-mistakes-refresh")?.addEventListener("click", () => {
    loadMistakes().then(() => showToast("错题本已刷新"));
  });

  $("#mistakes-list")?.addEventListener("click", (e) => {
    const locateBtn = e.target.closest(".mk-locate-btn");
    if (locateBtn) {
      const mid = locateBtn.dataset.locateMid;
      const mk = (state.mistakes || []).find((x) => x.id === mid);
      if (mk) jumpToMistakeKnowledgePoint(mk);
      return;
    }
    const audioBtn = e.target.closest(".mk-audio-btn");
    if (audioBtn) {
      stopQuizAudio();
      const source = audioBtn.dataset.source || "book";
      const start = source === "drill" ? 0 : (audioBtn.dataset.start !== "" ? Number(audioBtn.dataset.start) : 0);
      const end = source === "drill" ? null : (audioBtn.dataset.end !== "" ? Number(audioBtn.dataset.end) : null);
      playTrack(audioBtn.dataset.file, audioBtn.dataset.label || "错题原声", {
        start,
        end,
        loop: false,
        badge: source === "drill" ? "专项听力" : "错题原声",
        badgeKind: "native",
        source,
      });
      return;
    }
    const toggleBtn = e.target.closest("[data-toggle-master]");
    if (toggleBtn) {
      toggleMistakeMastered(toggleBtn.dataset.toggleMaster, toggleBtn.dataset.next === "true");
      return;
    }
    const delBtn = e.target.closest("[data-del-mistake]");
    if (delBtn) {
      deleteMistake(delBtn.dataset.delMistake);
    }
  });

  // French quick-insert accents & conjugation table template in Notes
  $$(".fr-accent-btn").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    btn.addEventListener("click", () => {
      if (!state.notesEditor) return;
      state.notesEditor.focus();
      state.notesEditor.insertText(btn.dataset.char);
    });
  });

  $("#btn-insert-fold").addEventListener("click", () => {
    if (!state.notesEditor) return;
    const tpl = [
      "/\\*\\* 折叠标题（可修改）",
      "",
      "在这里写要折叠的内容（支持段落、列表或表格）",
      "",
      "\\*\\*/",
    ].join("\n");
    const cur = escapeFoldMarkersForMd(state.notesEditor.getMarkdown().trimEnd());
    state.notesEditor.setMarkdown((cur ? cur + "\n\n" : "") + tpl, true);
    disableEditorSpellcheck();
    setTimeout(scheduleFoldRefresh, 40);
    showToast("已插入 /** ... **/ 可折叠区域");
  });

  $("#btn-insert-conj").addEventListener("click", () => {
    if (!state.notesEditor) return;
    const tpl = [
      "",
      "| 人称 | 变位 | 备注 |",
      "| :--- | :--- | :--- |",
      "| je / j' |  |  |",
      "| tu |  |  |",
      "| il / elle |  |  |",
      "| nous |  |  |",
      "| vous |  |  |",
      "| ils / elles |  |  |",
      "",
    ].join("\n");
    const cur = state.notesEditor.getMarkdown().trimEnd();
    state.notesEditor.setMarkdown((cur ? cur + "\n\n" : "") + tpl, true);
    appendParagraphAfterLastBlockIfNeeded(false);
    disableEditorSpellcheck();
    showToast("已插入 6 人称动词变位表");
  });

  // Notes grouped accent dropdowns + text color / highlight / callout box buttons
  $$(".fr-accent-group-btn").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    btn.addEventListener("click", () => openNoteFormatPopover(`accent:${btn.dataset.accentGroup}`, btn));
  });
  ["#btn-note-underline", "#btn-note-fg", "#btn-note-bg", "#btn-note-box", "#btn-note-fmt-painter", "#btn-note-merge", "#btn-note-split", "#btn-note-paste-gemini"].forEach((sel) => {
    $(sel)?.addEventListener("mousedown", (e) => e.preventDefault());
  });
  $("#btn-note-underline")?.addEventListener("click", () => toggleNoteUnderline());
  $("#btn-note-fg")?.addEventListener("click", (e) => openNoteFormatPopover("fg", e.currentTarget));
  $("#btn-note-bg")?.addEventListener("click", (e) => openNoteFormatPopover("bg", e.currentTarget));
  $("#btn-note-box")?.addEventListener("click", (e) => openNoteFormatPopover("box", e.currentTarget));
  $("#btn-note-fmt-painter")?.addEventListener("click", (e) => handleFormatPainterButtonClick("notes", state.notesEditor, e));
  $("#btn-note-merge")?.addEventListener("click", () => {
    if (!state.notesEditor) return;
    if (state.notesEditor.isMarkdownMode()) {
      showToast("请切换到所见即所得模式使用合并单元格");
      return;
    }
    const view = state.notesEditor.wwEditor?.view;
    if (!view?.state?.selection?.isCellSelection) {
      showToast("请先按住鼠标在表格中拖选多个相邻单元格");
      return;
    }
    try {
      state.notesEditor.exec("mergeCells");
      requestAnimationFrame(() => {
        applyNotesTableSizes();
        scheduleFoldRefresh();
      });
      showToast("已合并选中单元格");
    } catch (_) {
      showToast("当前选中区域无法合并");
    }
  });
  $("#btn-note-split")?.addEventListener("click", () => {
    if (!state.notesEditor) return;
    if (state.notesEditor.isMarkdownMode()) {
      showToast("请切换到所见即所得模式使用拆分单元格");
      return;
    }
    const pm = document.querySelector("#notes-editor-host .toastui-editor-ww-container .ProseMirror");
    const sel = window.getSelection();
    const anchorEl = sel?.anchorNode ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode) : null;
    const activeCell = anchorEl?.closest?.("td, th");
    const hasMergedSelected = Boolean(
      (activeCell && (activeCell.colSpan > 1 || activeCell.rowSpan > 1)) ||
      pm?.querySelector?.("td.toastui-editor-cell-selected[colspan], td.toastui-editor-cell-selected[rowspan], th.toastui-editor-cell-selected[colspan], th.toastui-editor-cell-selected[rowspan]")
    );
    if (!hasMergedSelected) {
      showToast("请先点击或选中已合并的单元格");
      return;
    }
    try {
      state.notesEditor.exec("splitCells");
      requestAnimationFrame(() => {
        applyNotesTableSizes();
        scheduleFoldRefresh();
      });
      showToast("已取消合并单元格");
    } catch (_) {
      showToast("当前单元格无法拆分");
    }
  });
  $("#btn-note-paste-gemini")?.addEventListener("click", () => {
    pasteGeminiFeedbackFromClipboard(applyGeminiFeedbackIntoNotesEditor);
  });

  $("#note-format-popover")?.addEventListener("mousedown", (e) => e.preventDefault());
  $("#note-format-popover")?.addEventListener("click", (e) => {
    const charBtn = e.target.closest("[data-nfp-char]");
    if (charBtn) {
      if (state.notesEditor) {
        state.notesEditor.focus();
        state.notesEditor.insertText(charBtn.dataset.nfpChar);
      }
      hideNoteFormatPopover();
      return;
    }
    const fgBtn = e.target.closest("[data-nfp-fg]");
    if (fgBtn) {
      const val = fgBtn.dataset.nfpFg || null;
      applyNoteInlineColor("color", val);
      const letter = $("#btn-note-fg .nf-fg-letter");
      if (letter && val) letter.style.borderBottomColor = val;
      hideNoteFormatPopover();
      return;
    }
    const bgBtn = e.target.closest("[data-nfp-bg]");
    if (bgBtn) {
      const val = bgBtn.dataset.nfpBg || null;
      applyNoteInlineColor("background-color", val);
      const chip = $("#btn-note-bg .nf-bg-chip");
      if (chip && val) chip.style.background = val;
      hideNoteFormatPopover();
      return;
    }
    const boxBtn = e.target.closest("[data-nfp-box]");
    if (boxBtn) {
      insertNoteCalloutBox(boxBtn.dataset.nfpBox, boxBtn.dataset.nfpLabel || "带色框");
      hideNoteFormatPopover();
    }
  });

  document.addEventListener("mousedown", (e) => {
    const pop = $("#note-format-popover");
    if (!pop || pop.hidden) return;
    if (pop.contains(e.target) || e.target.closest("#btn-note-fg, #btn-note-bg, #btn-note-box, .fr-accent-group-btn")) return;
    hideNoteFormatPopover();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideNoteFormatPopover();
      if (state.formatPainter.active) cancelFormatPainter(true);
    }
  });

  document.addEventListener("mouseup", (e) => {
    const fp = state.formatPainter;
    if (!fp.active || e.button !== 0) return;
    if (e.target?.closest?.("#btn-note-fmt-painter, #tr-btn-fmt-painter")) return;
    const hostSel = fp.targetKey === "translation" ? "#tr-editor-host .toastui-editor-ww-container" : "#notes-editor-host .toastui-editor-ww-container";
    if (!e.target?.closest?.(hostSel)) return;
    const ed = fp.targetKey === "translation" ? state.translationEditor : state.notesEditor;
    setTimeout(() => {
      applyFormatPainterToSelection(ed);
    }, 15);
  });

  document.addEventListener(
    "keydown",
    (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "u") {
        const notesHost = $("#notes-editor-host");
        const trHost = $("#tr-editor-host");
        if (notesHost && notesHost.contains(document.activeElement)) {
          e.preventDefault();
          e.stopPropagation();
          toggleNoteUnderline(state.notesEditor);
        } else if (trHost && trHost.contains(document.activeElement)) {
          e.preventDefault();
          e.stopPropagation();
          toggleNoteUnderline(state.translationEditor);
        }
      }
    },
    true
  );

  initFrenchAccentCycleShortcut();
  initNotesTabIndent();
  bindOrganizedNotesEvents();
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    if (!state.vocabStudioMode || state.vocabStudioTab !== "practice") return;
    const cs = state.vocabCardState;
    if (
      cs._revealing ||
      cs._submitting ||
      ["passed", "gender_wrong", "wrong", "revealed"].includes(cs.status)
    ) {
      e.preventDefault();
    }
  });

  // Reader Pane mousedown guard for quiz accent buttons (keep focus in fill input)
  $("#reader-pane").addEventListener("mousedown", (e) => {
    if (e.target.closest(".quiz-accent-btn")) {
      e.preventDefault();
    }
  });

  // Reader Pane delegated clicks
  $("#reader-pane").addEventListener("click", (e) => {
    // 0. Drills Hub actions
    if (e.target.closest("#btn-drills-exit")) {
      exitDrillsHub();
      return;
    }
    if (e.target.closest("#btn-drills-review-mistakes")) {
      startMistakesReview("all");
      return;
    }
    const dFilterBtn = e.target.closest(".drills-filter-pill");
    if (dFilterBtn) {
      state.drillsFilter = dFilterBtn.dataset.dfilter || "all";
      renderDrillsHub();
      return;
    }
    const uFilterBtn = e.target.closest(".drills-unit-filter-pill");
    if (uFilterBtn) {
      state.drillsUnitFilter = uFilterBtn.dataset.ufilter || "all";
      renderDrillsHub();
      return;
    }
    const startDrillBtn = e.target.closest(".btn-start-drill");
    if (startDrillBtn) {
      startDrill(startDrillBtn.dataset.drillId);
      return;
    }

    // 0. Quiz Studio & Entry actions
    if (e.target.closest("#btn-start-quiz")) {
      startQuiz(state.currentLessonId);
      return;
    }
    if (e.target.closest("#btn-quiz-back-drills")) {
      openDrillsHub();
      return;
    }
    if (e.target.closest("#btn-quiz-exit, #btn-quiz-summary-exit")) {
      exitQuiz();
      return;
    }
    const qSpeakBtn = e.target.closest(".btn-quiz-speak");
    if (qSpeakBtn && qSpeakBtn.dataset.speak) {
      stopQuizAudio();
      playTTS(qSpeakBtn.dataset.speak, qSpeakBtn.dataset.speak.slice(0, 48));
      return;
    }
    if (e.target.closest("#btn-qa-play")) {
      const q = state.quizSession?.questions?.[state.quizSession.idx];
      if (q?.audio) toggleQuizAudio(q.audio);
      return;
    }
    if (e.target.closest("#btn-qa-replay, .btn-qt-replay")) {
      const q = state.quizSession?.questions?.[state.quizSession.idx];
      if (q?.audio) playQuizAudio(q.audio, state.quizSession?.audioRate || 1.0, true);
      return;
    }
    const qSpeedBtn = e.target.closest(".qa-speed-btn");
    if (qSpeedBtn && state.quizSession) {
      const rate = Number(qSpeedBtn.dataset.qrate || 1);
      state.quizSession.audioRate = rate;
      quizAudioEl.playbackRate = rate;
      $$(".qa-speed-btn").forEach((b) => b.classList.toggle("active", Number(b.dataset.qrate) === rate));
      return;
    }
    const qOpt = e.target.closest(".quiz-opt");
    if (qOpt && !qOpt.disabled) {
      submitQuizChoice(Number(qOpt.dataset.optIdx));
      return;
    }
    if (e.target.closest("#btn-quiz-submit-fill")) {
      submitQuizFill();
      return;
    }
    const qAcc = e.target.closest(".quiz-accent-btn");
    if (qAcc) {
      const inp = $("#quiz-fill-input");
      if (inp && !inp.disabled) {
        const ch = qAcc.dataset.qchar || "";
        const s = inp.selectionStart ?? inp.value.length;
        const en = inp.selectionEnd ?? inp.value.length;
        inp.value = inp.value.slice(0, s) + ch + inp.value.slice(en);
        const nextPos = s + ch.length;
        inp.focus();
        inp.setSelectionRange(nextPos, nextPos);
      }
      return;
    }
    if (e.target.closest(".btn-quiz-bookmark")) {
      bookmarkCurrentQuizQuestion();
      return;
    }
    if (e.target.closest("#btn-quiz-next")) {
      advanceQuiz();
      return;
    }
    if (e.target.closest("#btn-quiz-retry-wrong") && state.quizSession) {
      const wrongQs = state.quizSession.questions.filter((q) => !state.quizSession.answers[q.id]?.correct);
      if (wrongQs.length) {
        if (state.quizSession.mode === "drill" && state.quizSession.drill?.id) {
          startDrill(state.quizSession.drill.id, wrongQs);
        } else {
          startQuiz(state.quizSession.quiz.lesson_id, wrongQs);
        }
      }
      return;
    }
    if (e.target.closest("#btn-quiz-restart") && state.quizSession) {
      if (state.quizSession.mode === "drill" && state.quizSession.drill?.id) {
        startDrill(state.quizSession.drill.id);
      } else if (state.quizSession.mode === "mistakes") {
        startMistakesReview(state.quizSession.scope || "all");
      } else {
        startQuiz(state.quizSession.quiz.lesson_id);
      }
      return;
    }
    if (e.target.closest("#btn-quiz-review-remaining") && state.quizSession) {
      startMistakesReview(state.quizSession.scope || "all");
      return;
    }
    if (e.target.closest("#btn-quiz-open-mistakes")) {
      switchSidebarTab("mistakes");
      return;
    }

    // 0a. Toggle collapsible local audio dock
    const dockToggle = e.target.closest(".audio-dock-toggle");
    if (dockToggle) {
      const dock = dockToggle.closest(".audio-dock");
      const nowCollapsed = dock.classList.toggle("collapsed");
      dockToggle.setAttribute("aria-expanded", String(!nowCollapsed));
      const arrow = dockToggle.querySelector(".dock-arrow");
      if (arrow) arrow.textContent = nowCollapsed ? "展开 ▾" : "收起 ▴";
      return;
    }

    // 0b. Page pager buttons & pills
    const pagerTarget = e.target.closest(".pager-btn, .pager-pill");
    if (pagerTarget && !pagerTarget.disabled) {
      goToLessonPage(Number(pagerTarget.dataset.pageIdx));
      return;
    }

    // 0.5. Appendix listening transcript tooltip trigger
    const scriptBtn = e.target.closest(".track-script-btn");
    if (scriptBtn) {
      e.stopPropagation();
      openTranscriptPopover(scriptBtn.dataset.scriptFile, scriptBtn);
      return;
    }

    // 1. Lesson-level or inline audio chip / "听完整对话 / 连播完整词汇表" (must precede blindMode zh-trans check!)
    const chip = e.target.closest(".audio-chip, .dlg-play-all");
    if (chip) {
      playTrack(chip.dataset.file, chip.dataset.label, { start: 0, end: null, loop: false });
      return;
    }

    // 2. Blind-mode peek toggle on Chinese translation
    const zhEl = e.target.closest(".zh-trans");
    if (zhEl && state.blindMode) {
      zhEl.classList.toggle("peeked");
      return;
    }

    // 3. Jump to original scan page
    const jumpScan = e.target.closest(".page-jump-scan");
    if (jumpScan) {
      setScanOpen(true, Number(jumpScan.dataset.scanIdx));
      return;
    }

    // 4. Dialogue line copy button
    const copyBtn = e.target.closest(".line-copy");
    if (copyBtn) {
      navigator.clipboard.writeText(copyBtn.dataset.copy).then(() => showToast("已复制法语原句"));
      return;
    }

    // 5. Dialogue line play / loop buttons
    const linePlay = e.target.closest(".btn-line-play, .btn-line-loop");
    if (linePlay) {
      const row = linePlay.closest(".dline");
      const file = row.dataset.file;
      const start = row.dataset.start !== "" ? Number(row.dataset.start) : null;
      const end = row.dataset.end !== "" ? Number(row.dataset.end) : null;
      const isLoopBtn = linePlay.classList.contains("btn-line-loop");
      const frText = row.querySelector(".line-fr")?.textContent || "";

      $$(".btn-line-loop.looping").forEach((b) => b.classList.remove("looping"));
      if (start !== null && end !== null) {
        const shouldLoop = isLoopBtn && !(state.sliceLoop && state.sliceStart === start);
        if (shouldLoop) linePlay.classList.add("looping");
        clearActiveHighlights();
        row.classList.add("active-line");
        playTrack(file, frText, {
          start,
          end,
          loop: shouldLoop,
          badge: shouldLoop ? "单句循环" : "原声分句",
          badgeKind: "native",
        });
      } else {
        playTTS(frText);
      }
      return;
    }

    // 5b. Batch add entire lesson vocab table to vocab book
    const addAllBtn = e.target.closest(".vocab-add-all-btn");
    if (addAllBtn && !addAllBtn.disabled) {
      const box = addAllBtn.closest(".vocab-box");
      if (box) {
        const entries = [...box.querySelectorAll(".vocab-row")]
          .map((row) => {
            const start = row.dataset.start !== "" ? Number(row.dataset.start) : null;
            const end = row.dataset.end !== "" ? Number(row.dataset.end) : null;
            const audio =
              row.dataset.file && start !== null && end !== null
                ? { file: row.dataset.file, start, end }
                : null;
            return {
              word: row.dataset.word || "",
              speak: row.dataset.speak || row.dataset.word || "",
              pos: row.dataset.pos || "",
              zh: row.dataset.zh || "",
              lesson: state.currentLessonId || "L01",
              audio,
            };
          })
          .filter((x) => x.word);
        addBatchToVocabBook(entries, addAllBtn, box);
      }
      return;
    }

    // 6. Vocab row play / word click / star save
    const vRow = e.target.closest(".vocab-row");
    if (vRow) {
      const star = e.target.closest(".v-star");
      if (star) {
        if (star.classList.contains("saved")) {
          const found = state.vocabBook.find((x) => x.word.toLowerCase() === vRow.dataset.word.toLowerCase());
          if (found) removeFromVocabBook(found.id);
        } else {
          addToVocabBook({
            word: vRow.dataset.word,
            speak: vRow.dataset.speak,
            pos: vRow.dataset.pos,
            zh: vRow.dataset.zh,
          });
          star.classList.add("saved");
          star.textContent = "★";
        }
        return;
      }

      if (e.target.closest(".v-play, .v-word")) {
        if (window.getSelection().toString().trim().length > 0) return;
        const start = vRow.dataset.start !== "" ? Number(vRow.dataset.start) : null;
        const end = vRow.dataset.end !== "" ? Number(vRow.dataset.end) : null;
        const anchor = vRow.querySelector(".v-word") || vRow;
        const lookupTok = (vRow.dataset.speak || vRow.dataset.word || "").split(/[,/]/)[0].trim();
        clearActiveHighlights();
        vRow.classList.add("active-vocab");
        if (start !== null && end !== null) {
          showWordTooltip(lookupTok, anchor, "native");
          playTrack(vRow.dataset.file, `${vRow.dataset.word} · ${vRow.dataset.zh}`, {
            start,
            end,
            loop: false,
            badge: "原声词汇",
            badgeKind: "native",
          });
        } else {
          showWordTooltip(lookupTok, anchor, "tts");
          playTTS(vRow.dataset.speak || vRow.dataset.word, `${vRow.dataset.word} · ${vRow.dataset.zh}`);
        }
        return;
      }
    }

    // 7. Click-to-zoom illustration lightbox
    const zoomImg = e.target.closest(".zoomable-img");
    if (zoomImg) {
      $("#lightbox-img").src = zoomImg.src;
      $("#lightbox-cap").textContent = zoomImg.dataset.caption || zoomImg.alt || "";
      $("#img-lightbox").hidden = false;
      return;
    }

    // 8. Explicit whole-sentence / whole-phrase play buttons
    const sentPlay = e.target.closest(".btn-sent-play, .cell-play-btn");
    if (sentPlay && sentPlay.dataset.speak) {
      playTTS(sentPlay.dataset.speak, sentPlay.dataset.speak.slice(0, 48));
      return;
    }

    // 9. Any French word token click (ALWAYS prioritized over table cell fallback, guarded against text selection!)
    const wordEl = e.target.closest(".fr-word");
    if (wordEl) {
      if (window.getSelection().toString().trim().length > 0) return;
      speakWord(wordEl.dataset.word, wordEl);
      return;
    }

    // 10. Legacy conjugation cell fallback (only if user clicked outside a .fr-word span)
    const conjCell = e.target.closest(".conj-cell");
    if (conjCell && conjCell.dataset.speak) {
      if (window.getSelection().toString().trim().length > 0) return;
      playTTS(conjCell.dataset.speak.replace(/\//g, ", "), conjCell.dataset.speak);
      return;
    }
  });

  // Close image lightbox & word tooltip on click outside / Esc / scroll
  $("#img-lightbox").addEventListener("click", () => {
    $("#img-lightbox").hidden = true;
  });
  $("#wt-replay").addEventListener("click", (e) => {
    e.stopPropagation();
    if (state.tooltipWord) speakWord(state.tooltipWord, state.tooltipAnchor);
  });
  $("#wt-save").addEventListener("click", (e) => {
    e.stopPropagation();
    if (!state.tooltipWord) return;
    addToVocabBook({ word: state.tooltipWord, speak: state.tooltipWord, pos: "", zh: "" });
    $("#wt-save").textContent = "★";
    $("#wt-save").classList.add("saved");
  });
  document.addEventListener("mousedown", (e) => {
    const tip = $("#word-tooltip");
    if (!tip.hidden && !tip.contains(e.target) && !e.target.closest(".fr-word, .v-word, .v-play")) {
      hideWordTooltip();
    }
  });
  $("#reader-pane").addEventListener("scroll", () => {
    if (!$("#word-tooltip").hidden) hideWordTooltip();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("#img-lightbox").hidden) $("#img-lightbox").hidden = true;
      if (!$("#word-tooltip").hidden) hideWordTooltip();
      if (typeof state.closeTranslatePopover === "function") state.closeTranslatePopover();
      else {
        const trp = $("#translate-popover");
        if (trp && !trp.hidden) trp.hidden = true;
      }
      if (!$("#theme-popover").hidden) $("#theme-popover").hidden = true;
      const sp = $("#shortcuts-popover");
      if (sp && !sp.hidden) {
        sp.hidden = true;
        const sb = $("#btn-shortcuts");
        if (sb) {
          sb.classList.remove("active");
          sb.setAttribute("aria-expanded", "false");
        }
      }
      document.querySelectorAll(".toastui-editor-context-menu").forEach((ctx) => {
        ctx.style.display = "none";
      });
    }
  });

  // Right-click any French word, active selection, or link to read it aloud immediately
  // (bubble phase without stopPropagation keeps Toast UI's custom table context menu working)
  function extractFrenchWordAtPoint(x, y) {
    let textNode = null;
    let offset = 0;
    if (typeof document.caretRangeFromPoint === "function") {
      const range = document.caretRangeFromPoint(x, y);
      if (range && range.startContainer && range.startContainer.nodeType === 3) {
        textNode = range.startContainer;
        offset = range.startOffset;
      }
    } else if (typeof document.caretPositionFromPoint === "function") {
      const pos = document.caretPositionFromPoint(x, y);
      if (pos && pos.offsetNode && pos.offsetNode.nodeType === 3) {
        textNode = pos.offsetNode;
        offset = pos.offset;
      }
    }
    if (!textNode) return "";
    const str = textNode.textContent || "";
    if (!str.trim()) return "";

    // Verify click actually landed near the character (avoid speaking distant text from blank margin clicks)
    try {
      const checkIdx = Math.max(0, Math.min(str.length - 1, offset > 0 ? offset - 1 : 0));
      const r = document.createRange();
      r.setStart(textNode, checkIdx);
      r.setEnd(textNode, Math.min(str.length, checkIdx + 1));
      const rect = r.getBoundingClientRect();
      if (
        rect &&
        (rect.width > 0 || rect.height > 0) &&
        (x < rect.left - 28 || x > rect.right + 28 || y < rect.top - 22 || y > rect.bottom + 22)
      ) {
        return "";
      }
    } catch (_) {}

    const isWordChar = (ch) => /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ'’-]/.test(ch);
    let idx = Math.max(0, Math.min(str.length - 1, offset));
    if (!isWordChar(str[idx]) && idx > 0 && isWordChar(str[idx - 1])) {
      idx -= 1;
    }
    if (!isWordChar(str[idx])) return "";

    let start = idx;
    let end = idx + 1;
    while (start > 0 && isWordChar(str[start - 1])) start -= 1;
    while (end < str.length && isWordChar(str[end])) end += 1;

    const word = str
      .slice(start, end)
      .replace(/^['’-]+|['’-]+$/g, "")
      .trim();
    return /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]/.test(word) ? word : "";
  }

  function speakRightClickedTarget(e) {
    const target = e.target;
    if (!target || typeof target.closest !== "function") return;
    // Keep Toast UI's custom table context menu undisturbed inside Notes tables
    if (target.closest("#notes-editor-host td, #notes-editor-host th")) return;
    // Ignore form inputs/selects
    if (target.closest("input, textarea, select")) return;

    const hasFrench = (s) => /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]/.test(s || "");

    // 1. Active non-empty selection
    const sel = window.getSelection();
    const selText = sel ? sel.toString().trim() : "";
    if (selText && selText.length <= 260 && hasFrench(selText)) {
      const cleaned = cleanSelectedTextForSpeech(selText);
      if (cleaned && hasFrench(cleaned)) {
        if (!/\s/.test(cleaned)) {
          speakWord(cleaned, null);
        } else {
          playTTS(cleaned, cleaned.slice(0, 36));
        }
        showToast(`🔊 ${cleaned.slice(0, 36)}`);
        return;
      }
    }

    // 2. Textbook .fr-word span (native slice + IPA tooltip)
    const wordEl = target.closest(".fr-word");
    if (wordEl) {
      const w = (wordEl.dataset.word || wordEl.textContent || "").trim();
      if (w && hasFrench(w)) {
        speakWord(w, wordEl);
        return;
      }
    }

    // 3. Any <a> link
    const linkEl = target.closest("a");
    if (linkEl) {
      const rawLink = cleanSelectedTextForSpeech(linkEl.textContent || "");
      const toSpeak =
        rawLink.length > 60
          ? extractFrenchWordAtPoint(e.clientX, e.clientY) || rawLink.slice(0, 80)
          : rawLink;
      if (toSpeak && hasFrench(toSpeak)) {
        if (!/\s/.test(toSpeak)) {
          speakWord(toSpeak, null);
        } else {
          playTTS(toSpeak, toSpeak.slice(0, 36));
        }
        showToast(`🔊 ${toSpeak.slice(0, 36)}`);
        return;
      }
    }

    // 4. Exact French word under mouse pointer anywhere on the page
    const hitWord = extractFrenchWordAtPoint(e.clientX, e.clientY);
    if (hitWord) {
      speakWord(hitWord, null);
      showToast(`🔊 ${hitWord}`);
      return;
    }

    // 5. Fallback for short French vocab/TOC/organized-notes code chip padding
    const chipEl = target.closest(".v-word, .vb-word, .toc-title-fr, .org-md code");
    if (chipEl) {
      const txt = cleanSelectedTextForSpeech(chipEl.textContent || "");
      if (txt && hasFrench(txt)) {
        if (!/\s/.test(txt)) {
          speakWord(txt, null);
        } else {
          playTTS(txt, txt.slice(0, 36));
        }
        showToast(`🔊 ${txt.slice(0, 36)}`);
      }
    }
  }

  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (e.target?.closest?.("#notes-editor-host table, .toastui-editor-context-menu")) return;
    speakRightClickedTarget(e);
  });

  // Floating selection bar for easy Copy / Speak / Translate / Save (Reader + Notes + Mistakes)
  const selBar = $("#selection-bar");
  const trp = $("#translate-popover");
  selBar.addEventListener("mousedown", (e) => {
    // Prevent Notes editor blur & selection collapse when clicking toolbar buttons
    e.preventDefault();
  });

  function positionTranslatePopover(anchorRect) {
    if (!trp) return;
    trp.hidden = false;
    const bodyEl = trp.querySelector(".trp-body");
    if (bodyEl) bodyEl.style.maxHeight = "";

    const minX = 12;
    const maxX = window.innerWidth - 12;
    const minY = 56;
    const maxY = window.innerHeight - 76;
    const gap = 12;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

    const pw = trp.offsetWidth || 410;
    let ph = trp.offsetHeight || 220;
    const base = anchorRect || {
      left: window.innerWidth / 2 - 60,
      right: window.innerWidth / 2 + 60,
      top: 140,
      bottom: 165,
      width: 120,
    };
    const centerX = clamp(base.left + (base.width || 0) / 2 - pw / 2, minX, Math.max(minX, maxX - pw));

    let left = centerX;
    let top = base.bottom + gap;

    if (base.bottom + gap + ph <= maxY) {
      // 1. Below selected word (zero overlap)
      left = centerX;
      top = base.bottom + gap;
    } else if (base.top - gap - ph >= minY) {
      // 2. Above selected word (zero overlap)
      left = centerX;
      top = base.top - gap - ph;
    } else if (base.right + gap + pw <= maxX) {
      // 3. To the right of selected word (zero overlap)
      left = base.right + gap;
      top = clamp(base.top - 32, minY, Math.max(minY, maxY - ph));
    } else if (base.left - gap - pw >= minX) {
      // 4. To the left of selected word (zero overlap)
      left = base.left - gap - pw;
      top = clamp(base.top - 32, minY, Math.max(minY, maxY - ph));
    } else {
      // 5. Narrow viewport fallback: shrink .trp-body height so it fits strictly below or above without covering the word
      const spaceBelow = maxY - (base.bottom + gap);
      const spaceAbove = (base.top - gap) - minY;
      const placeBelow = spaceBelow >= spaceAbove;
      const avail = Math.max(180, placeBelow ? spaceBelow : spaceAbove);
      if (bodyEl) {
        const chromeH = Math.max(88, ph - (bodyEl.offsetHeight || 0));
        bodyEl.style.maxHeight = `${Math.max(100, Math.floor(avail - chromeH))}px`;
        ph = trp.offsetHeight || ph;
      }
      left = centerX;
      top = placeBelow
        ? base.bottom + gap
        : Math.max(minY, base.top - gap - ph);
    }

    trp.style.left = `${Math.round(left)}px`;
    trp.style.top = `${Math.round(top)}px`;
  }

  function closeTranslatePopover() {
    clearTimeout(state.selTranslateTimer);
    state.selTranslateTimer = null;
    state.translateSeq = (state.translateSeq || 0) + 1;
    if (state.translateAbortCtrl) {
      try {
        state.translateAbortCtrl.abort();
      } catch (_) {}
      state.translateAbortCtrl = null;
    }
    if (trp) trp.hidden = true;
  }
  state.closeTranslatePopover = closeTranslatePopover;

  function speakSelectionFrench(text) {
    const cleaned = cleanSelectedTextForSpeech(text);
    if (!cleaned || !/[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]/.test(cleaned)) return false;
    if (!/\s/.test(cleaned)) {
      speakWord(cleaned, null);
    } else {
      playTTS(cleaned, cleaned.slice(0, 36));
    }
    return true;
  }

  async function openTranslatePopover(rawText, anchorRect, opts = {}) {
    const cleaned = cleanSelectedTextForSpeech(rawText);
    if (!cleaned || !trp) {
      showToast("未检测到可翻译文本");
      return;
    }
    if (state.translateAbortCtrl) {
      try {
        state.translateAbortCtrl.abort();
      } catch (_) {}
      state.translateAbortCtrl = null;
    }
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    state.translateAbortCtrl = ctrl;
    const reqSeq = (state.translateSeq = (state.translateSeq || 0) + 1);
    const shouldAutoSpeak = opts.autoSpeak !== false;
    const isZhQuery = /[\u4e00-\u9fff]/.test(cleaned) && !/[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]/.test(cleaned);
    if (shouldAutoSpeak && !isZhQuery) {
      speakSelectionFrench(cleaned);
    }

    state.translateData = null;
    $("#trp-dir").textContent = /[\u4e00-\u9fff]/.test(cleaned) ? "中 → 法" : "法 → 中";
    const posEl = $("#trp-pos");
    const bookEl = $("#trp-book");
    const tipEl = $("#trp-tcf-tip");
    const phrasesEl = $("#trp-phrases");
    const examplesEl = $("#trp-examples");
    const synsEl = $("#trp-synonyms");
    if (posEl) { posEl.hidden = true; posEl.textContent = ""; }
    if (bookEl) { bookEl.hidden = true; bookEl.textContent = ""; }
    if (tipEl) { tipEl.hidden = true; tipEl.innerHTML = ""; }
    if (phrasesEl) { phrasesEl.hidden = true; phrasesEl.innerHTML = ""; }
    if (examplesEl) { examplesEl.hidden = true; examplesEl.innerHTML = ""; }
    if (synsEl) { synsEl.hidden = true; synsEl.innerHTML = ""; }
    $("#trp-ipa").hidden = true;
    $("#trp-ipa").textContent = "";
    $("#trp-source").textContent = cleaned;
    const resEl = $("#trp-result");
    resEl.className = "trp-result loading";
    resEl.textContent = "查询词典与翻译中…";
    const dictEl = $("#trp-dict");
    dictEl.hidden = true;
    dictEl.innerHTML = "";
    positionTranslatePopover(anchorRect);

    try {
      const resp = await fetch(`/api/translate?text=${encodeURIComponent(cleaned)}`, ctrl ? { signal: ctrl.signal } : undefined);
      const data = await resp.json();
      if (reqSeq !== state.translateSeq || !trp || trp.hidden) return;
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || "翻译失败");
      }
      state.translateData = data;
      if (shouldAutoSpeak && isZhQuery && data.direction === "zh→fr" && data.translation && trp && !trp.hidden) {
        speakSelectionFrench(data.translation);
      }
      $("#trp-dir").textContent = data.direction === "zh→fr" ? "中 → 法" : "法 → 中";
      if (posEl && data.pos_badge) {
        posEl.textContent = data.pos_badge;
        posEl.hidden = false;
      }
      if (bookEl && data.textbook_match?.lesson) {
        bookEl.textContent = `📘 ${data.textbook_match.lesson}`;
        bookEl.title = `教材 ${data.textbook_match.lesson} 词汇：${data.textbook_match.word}（${data.textbook_match.zh || ""}）`;
        bookEl.hidden = false;
      }
      if (data.ipa) {
        $("#trp-ipa").textContent = data.ipa;
        $("#trp-ipa").hidden = false;
      }
      if (data.lemma && data.lemma.toLowerCase() !== cleaned.toLowerCase()) {
        $("#trp-source").innerHTML = `${escapeHtml(cleaned)} <span class="trp-lemma-hint">→ 词根 ${escapeHtml(data.lemma)}</span>`;
      }
      resEl.className = "trp-result";
      resEl.textContent = data.translation;
      if (tipEl && data.tcf_tip) {
        tipEl.innerHTML = `<strong>⚠️ TCF 听力提醒：</strong>${escapeHtml(data.tcf_tip)}`;
        tipEl.hidden = false;
      }
      if (Array.isArray(data.dict) && data.dict.length) {
        dictEl.innerHTML = data.dict
          .map(
            (d) =>
              `<div class="trp-dict-row"><span class="trp-dict-pos">${escapeHtml(d.pos || "释义")}</span><span class="trp-dict-terms">${escapeHtml((d.terms || []).join("；"))}</span></div>`
          )
          .join("");
        dictEl.hidden = false;
      }
      if (phrasesEl && Array.isArray(data.phrases) && data.phrases.length) {
        phrasesEl.innerHTML = `
          <div class="trp-sec-title">常用短语与搭配</div>
          <div class="trp-phrase-list">
            ${data.phrases
              .map(
                (p) => `<div class="trp-phrase-row">
                  <button class="trp-mini-speak" data-trp-speak="${escapeHtml(p.fr)}" type="button" title="朗读此短语">🔊</button>
                  <div class="trp-phrase-text">
                    <span class="trp-phrase-fr">${escapeHtml(p.fr)}</span>
                    <span class="trp-phrase-zh">${escapeHtml(p.zh)}</span>
                    ${p.source === "笔记" ? `<span class="trp-phrase-src">笔记</span>` : ""}
                  </div>
                </div>`
              )
              .join("")}
          </div>`;
        phrasesEl.hidden = false;
      }
      if (examplesEl && Array.isArray(data.examples) && data.examples.length) {
        examplesEl.innerHTML = `
          <div class="trp-sec-title">双语例句</div>
          <div class="trp-ex-list">
            ${data.examples
              .map(
                (ex) => `<div class="trp-ex-item">
                  <div class="trp-ex-fr-row">
                    <span class="trp-ex-fr">${escapeHtml(ex.fr)}</span>
                    ${ex.source === "TCF" ? `<span class="trp-phrase-src tcf">TCF</span>` : ""}
                    <button class="trp-mini-speak" data-trp-speak="${escapeHtml(ex.fr)}" type="button" title="朗读例句">🔊</button>
                  </div>
                  <div class="trp-ex-zh">${escapeHtml(ex.zh)}</div>
                </div>`
              )
              .join("")}
          </div>`;
        examplesEl.hidden = false;
      }
      if (synsEl && Array.isArray(data.synonyms) && data.synonyms.length) {
        synsEl.innerHTML = `
          <div class="trp-sec-title">法语近义 / 相关词（点击反查）</div>
          <div class="trp-syn-row">
            ${data.synonyms
              .map(
                (s) => `<button class="trp-syn-chip" data-trp-lookup="${escapeHtml(s)}" type="button" title="查词：${escapeHtml(s)}">${escapeHtml(s)}</button>`
              )
              .join("")}
          </div>`;
        synsEl.hidden = false;
      }
      // Re-clamp after content expands (never reopen if user already dismissed!)
      if (reqSeq !== state.translateSeq || !trp || trp.hidden) return;
      positionTranslatePopover(anchorRect);
    } catch (err) {
      if (err?.name === "AbortError" || reqSeq !== state.translateSeq || !trp || trp.hidden) return;
      resEl.className = "trp-result error";
      resEl.textContent = `翻译失败：${err.message || "网络不可用"}`;
    }
  }

  function computeSmartSnappedRange(rawRange) {
    if (!rawRange || rawRange.collapsed) return null;
    try {
      const IS_KEEP_CHAR = /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ0-9\u4e00-\u9fff]/;
      const IS_FR_LETTER = /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]/;
      const IS_FR_JOINER = /['’-]/;

      const root = rawRange.commonAncestorContainer;
      const segments = [];
      if (root.nodeType === 3) {
        const sOff = Math.max(0, Math.min(root.nodeValue.length, rawRange.startOffset));
        const eOff = Math.max(sOff, Math.min(root.nodeValue.length, rawRange.endOffset));
        if (eOff > sOff) segments.push({ node: root, start: sOff, end: eOff });
      } else {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        let tn;
        while ((tn = walker.nextNode())) {
          const val = tn.nodeValue || "";
          if (!val.length) continue;
          let intersects = false;
          try {
            intersects = rawRange.intersectsNode(tn);
          } catch (_) {
            intersects = false;
          }
          if (!intersects) continue;
          const sOff = tn === rawRange.startContainer ? rawRange.startOffset : 0;
          const eOff = tn === rawRange.endContainer ? rawRange.endOffset : val.length;
          if (eOff > sOff) {
            segments.push({ node: tn, start: sOff, end: eOff });
          }
        }
      }
      if (!segments.length) return null;

      // Phase 1: Trim leading punctuation/symbols/whitespace across segments
      let firstIdx = 0;
      let startOff = segments[0].start;
      while (firstIdx < segments.length) {
        const seg = segments[firstIdx];
        const str = seg.node.nodeValue || "";
        let pos = firstIdx === 0 ? startOff : seg.start;
        while (pos < seg.end && !IS_KEEP_CHAR.test(str[pos])) {
          pos += 1;
        }
        if (pos < seg.end) {
          startOff = pos;
          break;
        }
        firstIdx += 1;
      }
      if (firstIdx >= segments.length) return null;

      // Phase 1b: Trim trailing punctuation/symbols/whitespace across segments
      let lastIdx = segments.length - 1;
      let endOff = segments[lastIdx].end;
      while (lastIdx >= firstIdx) {
        const seg = segments[lastIdx];
        const str = seg.node.nodeValue || "";
        const minBound = lastIdx === firstIdx ? startOff : seg.start;
        let pos = lastIdx === segments.length - 1 ? endOff : seg.end;
        while (pos > minBound && !IS_KEEP_CHAR.test(str[pos - 1])) {
          pos -= 1;
        }
        if (pos > minBound) {
          endOff = pos;
          break;
        }
        lastIdx -= 1;
      }
      if (lastIdx < firstIdx) return null;

      const startNode = segments[firstIdx].node;
      const endNode = segments[lastIdx].node;
      const startStr = startNode.nodeValue || "";
      const endStr = endNode.nodeValue || "";

      // Phase 2: Expand cut-off French/Latin words at start & end (preserving internal ' / ’ / -)
      if (startOff < startStr.length && IS_FR_LETTER.test(startStr[startOff])) {
        while (startOff > 0) {
          const prev = startStr[startOff - 1];
          if (IS_FR_LETTER.test(prev)) {
            startOff -= 1;
          } else if (IS_FR_JOINER.test(prev) && startOff >= 2 && IS_FR_LETTER.test(startStr[startOff - 2])) {
            startOff -= 2;
          } else {
            break;
          }
        }
      }
      if (endOff > 0 && IS_FR_LETTER.test(endStr[endOff - 1])) {
        while (endOff < endStr.length) {
          const nxt = endStr[endOff];
          if (IS_FR_LETTER.test(nxt)) {
            endOff += 1;
          } else if (IS_FR_JOINER.test(nxt) && endOff + 1 < endStr.length && IS_FR_LETTER.test(endStr[endOff + 1])) {
            endOff += 2;
          } else {
            break;
          }
        }
      }

      const snappedRange = document.createRange();
      snappedRange.setStart(startNode, startOff);
      snappedRange.setEnd(endNode, endOff);
      const snappedText = snappedRange.toString().trim();
      if (!snappedText || snappedText.length > 320) return null;
      return { range: snappedRange, text: snappedText };
    } catch (_) {
      return null;
    }
  }

  document.addEventListener("mouseup", (e) => {
    if (e.button !== 0) return;
    if (selBar.contains(e.target) || (trp && trp.contains(e.target))) return;
    if (state.formatPainter?.active) return;
    clearTimeout(state.selTranslateTimer);
    state.selTranslateTimer = setTimeout(() => {
      state.selTranslateTimer = null;
      selBar.hidden = true;
      if (state.formatPainter?.active) return;
      const sel = window.getSelection();
      const rawText = sel ? sel.toString().trim() : "";
      if (!rawText || rawText.length > 320 || !sel.rangeCount) {
        return;
      }
      const anchor = sel.anchorNode;
      const anchorEl = anchor ? (anchor.nodeType === 3 ? anchor.parentNode : anchor) : null;
      const inReader = anchorEl && $("#reader-pane")?.contains(anchorEl);
      const inNotes = anchorEl && $("#notes-editor-host")?.contains(anchorEl);
      const inTr = anchorEl && $("#tr-editor-host")?.contains(anchorEl);
      const inMistakes = anchorEl && $("#panel-mistakes")?.contains(anchorEl);
      const inOrgNotes = anchorEl && $("#panel-organized-notes")?.contains(anchorEl);
      const inTranscript = anchorEl && $("#transcript-popover")?.contains(anchorEl);
      if (!inReader && !inNotes && !inTr && !inMistakes && !inOrgNotes && !inTranscript) {
        return;
      }

      const isEditable = Boolean(
        inNotes ||
          inTr ||
          anchorEl?.closest?.('input, textarea, [contenteditable="true"]')
      );
      let activeRange = sel.getRangeAt(0);
      let finalText = rawText;
      const snapped = computeSmartSnappedRange(activeRange);
      if (snapped) {
        finalText = snapped.text;
        if (!isEditable) {
          sel.removeAllRanges();
          sel.addRange(snapped.range);
          activeRange = snapped.range;
        }
      }

      const rect = activeRange.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        return;
      }
      state.lastSelectionText = finalText;
      state.lastSelectionRect = {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      };
      if (!$("#word-tooltip").hidden) hideWordTooltip();
      openTranslatePopover(finalText, state.lastSelectionRect, { autoSpeak: Boolean(state.selectionAutoSpeak) });
    }, 10);
  });

  document.addEventListener("keydown", (e) => {
    if (!trp || trp.hidden) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target;
    if (target?.closest?.("#notes-editor-host, #tr-editor-host")) {
      if (e.key === "Backspace" || e.key === "Delete" || e.key === "Enter" || e.key.length === 1) {
        closeTranslatePopover();
      }
    }
  });

  document.addEventListener("mousedown", (e) => {
    if (!selBar.contains(e.target)) {
      selBar.hidden = true;
    }
    if (trp && !trp.contains(e.target) && !selBar.contains(e.target)) {
      closeTranslatePopover();
    }
  });

  document.addEventListener("selectionchange", () => {
    const sel = window.getSelection();
    if (!sel || !sel.toString().trim()) {
      clearTimeout(state.selTranslateTimer);
      state.selTranslateTimer = null;
    }
  });

  $("#sel-copy").addEventListener("click", () => {
    const t = state.lastSelectionText || window.getSelection().toString().trim();
    if (t) navigator.clipboard.writeText(t).then(() => showToast("已复制到剪贴板"));
    selBar.hidden = true;
  });
  $("#sel-speak").addEventListener("click", () => {
    const raw = state.lastSelectionText || window.getSelection().toString().trim();
    const cleaned = cleanSelectedTextForSpeech(raw);
    if (cleaned) {
      playTTS(cleaned, cleaned.slice(0, 36));
    } else {
      showToast("未检测到可朗读文本");
    }
    selBar.hidden = true;
  });
  $("#sel-translate").addEventListener("click", () => {
    const raw = state.lastSelectionText || window.getSelection().toString().trim();
    selBar.hidden = true;
    openTranslatePopover(raw, state.lastSelectionRect);
  });
  $("#sel-save").addEventListener("click", () => {
    const raw = state.lastSelectionText || window.getSelection().toString().trim();
    const cleaned = cleanSelectedTextForSpeech(raw);
    if (cleaned) addToVocabBook({ word: cleaned, speak: cleaned, pos: "", zh: "" });
    selBar.hidden = true;
  });

  trp?.querySelector(".trp-actions")?.addEventListener("mousedown", (e) => {
    e.preventDefault();
  });
  $("#trp-close")?.addEventListener("click", () => {
    closeTranslatePopover();
  });
  $("#trp-speak")?.addEventListener("click", () => {
    const d = state.translateData;
    const frText = d ? (d.direction === "zh→fr" ? d.translation : d.source_text) : (state.lastSelectionText || $("#trp-source")?.textContent?.trim());
    if (frText && !speakSelectionFrench(frText)) {
      playTTS(frText, frText.slice(0, 36));
    }
  });
  $("#trp-copy-src")?.addEventListener("click", () => {
    const t = state.translateData?.source_text || state.lastSelectionText || $("#trp-source")?.textContent?.trim();
    if (t) navigator.clipboard.writeText(t).then(() => showToast("原文已复制"));
  });
  $("#trp-copy")?.addEventListener("click", () => {
    const t = state.translateData?.translation || $("#trp-result")?.textContent?.trim();
    if (t) navigator.clipboard.writeText(t).then(() => showToast("译文已复制"));
  });
  $("#trp-save")?.addEventListener("click", () => {
    const d = state.translateData;
    if (!d) {
      const cleaned = cleanSelectedTextForSpeech(state.lastSelectionText || "");
      if (cleaned) addToVocabBook({ word: cleaned, speak: cleaned, pos: "", zh: "" });
      return;
    }
    const frWord = d.direction === "zh→fr" ? d.translation : d.source_text;
    const zhMeaning = d.direction === "zh→fr" ? d.source_text : d.translation;
    const firstPos = (d.pos_badge || "").split(/\s+/)[0] || d.dict?.[0]?.pos || "";
    addToVocabBook({ word: frWord, speak: frWord, pos: firstPos, zh: zhMeaning });
  });
  $("#trp-save-phrase")?.addEventListener("click", async () => {
    const d = state.translateData;
    const frRaw = d ? (d.direction === "zh→fr" ? d.translation : d.source_text) : cleanSelectedTextForSpeech(state.lastSelectionText || "");
    const zhRaw = d ? (d.direction === "zh→fr" ? d.source_text : d.translation) : "";
    const fr = String(frRaw || "").trim();
    const zh = String(zhRaw || "").trim();
    if (!fr || !zh) {
      showToast("请等待译文加载后再加入短语本");
      return;
    }
    const lid = /^L\d{2}$/.test(state.currentLessonId || "") ? state.currentLessonId : "L01";
    await addCustomPhrase(lid, fr, zh);
  });

  trp?.addEventListener("click", (e) => {
    const speakBtn = e.target.closest("[data-trp-speak]");
    if (speakBtn) {
      e.preventDefault();
      e.stopPropagation();
      const txt = speakBtn.dataset.trpSpeak || "";
      if (txt) playTTS(txt, txt.slice(0, 36));
      return;
    }
    const lookupBtn = e.target.closest("[data-trp-lookup]");
    if (lookupBtn) {
      e.preventDefault();
      e.stopPropagation();
      const w = lookupBtn.dataset.trpLookup || "";
      if (w) openTranslatePopover(w, state.lastSelectionRect, { autoSpeak: Boolean(state.selectionAutoSpeak) });
    }
  });

  // Sticky Audio Deck Controls
  $("#btn-play").addEventListener("click", () => {
    if (!audioEl.src) {
      if (state.lesson?.audio_tracks?.[0]) {
        const first = state.lesson.audio_tracks[0];
        playTrack(first.file, first.label);
      }
      return;
    }
    if (audioEl.paused) audioEl.play().catch(() => {});
    else audioEl.pause();
  });

  $("#btn-back3").addEventListener("click", () => {
    if (audioEl.src) audioEl.currentTime = Math.max(0, audioEl.currentTime - 3);
  });
  $("#btn-fwd3").addEventListener("click", () => {
    if (audioEl.src && Number.isFinite(audioEl.duration)) {
      audioEl.currentTime = Math.min(audioEl.duration, audioEl.currentTime + 3);
    }
  });

  $("#btn-repeat").addEventListener("click", () => {
    state.sliceLoop = !state.sliceLoop;
    $("#btn-repeat").classList.toggle("active", state.sliceLoop);
    showToast(state.sliceLoop ? "单句/片段循环已开启" : "单句/片段循环已关闭");
  });

  $$(".speed-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.playbackRate = Number(btn.dataset.rate);
      audioEl.playbackRate = state.playbackRate;
      $$(".speed-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // A-B Loop
  $("#btn-ab-a").addEventListener("click", () => {
    if (!audioEl.src) return showToast("请先播放一段音频");
    state.abA = audioEl.currentTime;
    state.abB = null;
    $("#btn-ab-a").classList.add("ab-active");
    $("#btn-ab-b").classList.remove("ab-active");
    $("#btn-ab-clear").hidden = false;
    showToast(`已设起点 A：${fmtTime(state.abA)}`);
  });

  $("#btn-ab-b").addEventListener("click", () => {
    if (state.abA === null) return showToast("请先点击 A 设置起点");
    const b = audioEl.currentTime;
    if (b <= state.abA + 0.3) return showToast("终点 B 必须晚于起点 A");
    state.abB = b;
    $("#btn-ab-b").classList.add("ab-active");
    $("#btn-ab-clear").hidden = false;
    audioEl.currentTime = state.abA;
    audioEl.play().catch(() => {});
    updateSeekUI();
    showToast(`A-B 循环已开启：${fmtTime(state.abA)} – ${fmtTime(state.abB)}`);
  });

  $("#btn-ab-clear").addEventListener("click", () => {
    clearAB();
    showToast("已清除 A-B 循环");
  });

  // Seek bar click
  $("#seek-bar").addEventListener("click", (e) => {
    if (!Number.isFinite(audioEl.duration) || audioEl.duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audioEl.currentTime = ratio * audioEl.duration;
    state.sliceEnd = null;
    updateSeekUI();
  });

  // Volume & Mute Controls
  const volSlider = $("#volume-slider");
  const muteBtn = $("#btn-mute");

  function syncVolumeUI() {
    const eff = audioEl.muted ? 0 : audioEl.volume;
    quizAudioEl.volume = eff;
    volSlider.value = String(eff);
    muteBtn.textContent = eff === 0 ? "🔇" : eff < 0.5 ? "🔉" : "🔊";
    muteBtn.title = audioEl.muted ? "取消静音" : `静音（当前音量 ${Math.round(eff * 100)}%）`;
  }

  audioEl.volume = Number.isFinite(state.volume) ? Math.min(1, Math.max(0, state.volume)) : 1;
  state.lastVolume = audioEl.volume > 0 ? audioEl.volume : 1;
  syncVolumeUI();

  volSlider.addEventListener("input", () => {
    const v = Number(volSlider.value);
    audioEl.volume = v;
    audioEl.muted = v === 0;
    if (v > 0) state.lastVolume = v;
    state.volume = v;
    localStorage.setItem("nf_volume", String(v));
    syncVolumeUI();
  });

  muteBtn.addEventListener("click", () => {
    if (audioEl.muted || audioEl.volume === 0) {
      audioEl.muted = false;
      audioEl.volume = state.lastVolume > 0 ? state.lastVolume : 1;
      state.volume = audioEl.volume;
    } else {
      state.lastVolume = audioEl.volume;
      audioEl.muted = true;
    }
    localStorage.setItem("nf_volume", String(audioEl.muted ? 0 : audioEl.volume));
    syncVolumeUI();
  });

  // Global Keyboard Shortcuts (ignored when typing in inputs/textarea/notes editor)
  document.addEventListener("keydown", (e) => {
    // Quiz Studio keyboard handling
    if (state.quizMode && state.quizSession && !state.quizSession.finished) {
      const q = state.quizSession.questions[state.quizSession.idx];
      const ans = q ? state.quizSession.answers[q.id] : null;
      if (e.target && e.target.id === "quiz-fill-input") {
        if (e.key === "Enter") {
          e.preventDefault();
          if (!ans) submitQuizFill();
          else advanceQuiz();
        }
        return;
      }
      const qTag = (e.target.tagName || "").toLowerCase();
      if (qTag !== "input" && qTag !== "textarea" && qTag !== "select" && !e.target.isContentEditable && !e.target.closest("#notes-editor-host, #tr-editor-host") && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (ans && e.key === "Enter") {
          e.preventDefault();
          advanceQuiz();
          return;
        }
        if (q && (q.type === "choice" || q.type === "listening") && !ans) {
          const map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
          const keyIdx = map[e.key.toLowerCase()];
          if (keyIdx !== undefined && keyIdx < (q.options || []).length) {
            e.preventDefault();
            submitQuizChoice(keyIdx);
            return;
          }
        }
        if (q && (q.type === "listening" || q.type === "listening_fill") && q.audio?.file && e.code === "Space") {
          e.preventDefault();
          toggleQuizAudio(q.audio);
          return;
        }
      }
    }

    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable || e.target.closest("#notes-editor-host, #tr-editor-host")) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    // TCF Auditory SRS Flashcards keyboard handling
    if (state.tcfMode && state.tcfTab === "srs") {
      const card = state.tcfSrsQueue[state.tcfSrsIdx];
      if (card) {
        if (e.code === "Space") {
          e.preventDefault();
          const spoken = card.speak_sentence || card.sentence_fr || card.speak_word || card.word;
          if (spoken) playTcfTts(spoken, "srs-sentence", state.tcfSrsRate);
          return;
        }
        if (e.key === "w" || e.key === "W") {
          e.preventDefault();
          const wordSpoken = card.speak_word || card.word;
          if (wordSpoken) playTcfTts(wordSpoken, "srs-word", state.tcfSrsRate);
          return;
        }
        if (e.key === "Enter" && !state.tcfSrsFlipped) {
          e.preventDefault();
          state.tcfSrsFlipped = true;
          renderTcfSprintPane();
          return;
        }
        if (state.tcfSrsFlipped && ["1", "2", "3", "4"].includes(e.key)) {
          e.preventDefault();
          submitTcfSrsReview(Number(e.key));
          return;
        }
      }
    }

    if (e.code === "Space") {
      e.preventDefault();
      $("#btn-play").click();
    } else if (e.code === "ArrowLeft") {
      e.preventDefault();
      $("#btn-back3").click();
    } else if (e.code === "ArrowRight") {
      e.preventDefault();
      $("#btn-fwd3").click();
    } else if (e.key === "[" || e.code === "PageUp") {
      e.preventDefault();
      goToLessonPage(state.currentPageIdx - 1);
    } else if (e.key === "]" || e.code === "PageDown") {
      e.preventDefault();
      goToLessonPage(state.currentPageIdx + 1);
    } else if (e.key === "r" || e.key === "R") {
      if (state.sliceStart !== null && audioEl.src) {
        audioEl.currentTime = state.sliceStart;
        audioEl.play().catch(() => {});
      }
    } else if (e.key === "b" || e.key === "B") {
      toggleTocDropdown();
    } else if (e.key === "m" || e.key === "M") {
      $("#btn-blind").click();
    } else if (e.key === "o" || e.key === "O") {
      $("#btn-scan").click();
    } else if (e.key === "t" || e.key === "T") {
      $("#btn-theme-quick").click();
    }
  });
}

/* ==================== Module: AI Custom Reading Studio ==================== */
const AI_PROVIDER_META = {
  agy_cli: { label: "Antigravity CLI (agy)", desc: "默认 · Antigravity 套餐额度", cliKey: "agy" },
  claude_cli: { label: "Claude Code CLI", desc: "订阅套餐额度", cliKey: "claude" },
  http_api: { label: "HTTP API", desc: "DeepSeek / OpenAI 等兼容接口", cliKey: null },
  ollama: { label: "Ollama", desc: "本地模型 · 完全免费离线", cliKey: "ollama" },
};

const AI_QUICK_IDEAS = [
  "温哥华咖啡馆交友",
  "多练 aller 和 avoir",
  "餐厅点餐日常",
  "职场自我介绍",
  "幽默短对话",
];

const AI_DEFAULT_GREETING =
  "你好！我是你的法语定制阅读私教。先告诉我你想看什么主题、场景、风格或重点语法（比如「温哥华咖啡馆交友」「多练 aller 和 avoir」「轻松幽默的短对话」），我们先聊清方向、敲定蓝图；聊满意后再点击「✨ 生成正式文章」即可！";

function syncAiReadingNavButton() {
  syncLeftNavRail();
}

function getAiProviderLabel(provider) {
  return AI_PROVIDER_META[provider]?.label || provider || "Antigravity CLI (agy)";
}

function ensureAiGreeting() {
  if (!state.aiChatMessages.length) {
    state.aiChatMessages = [{ role: "assistant", content: AI_DEFAULT_GREETING }];
  }
}

async function fetchAiStatus(maxLessonId = "") {
  const q = maxLessonId ? `?max_lesson_id=${encodeURIComponent(maxLessonId)}` : "";
  const res = await fetch(`/api/ai/status${q}`);
  const data = await res.json();
  if (data.ok) {
    state.aiConfig = data.config || {};
    state.aiProfile = data.profile || {};
    state.aiCliStatus = data.cli_status || {};
    if (!state.aiConfigDraft) {
      state.aiConfigDraft = { ...state.aiConfig, api_key: "" };
    }
    if (!state.aiSettings.max_lesson_id) {
      state.aiSettings.max_lesson_id =
        state.aiProfile.detected_max_lesson || state.aiProfile.max_lesson_id || "L03";
    }
  }
  return data;
}

async function fetchAiReadings() {
  const res = await fetch("/api/ai/readings");
  const data = await res.json();
  if (data.ok && Array.isArray(data.readings)) {
    state.aiReadings = data.readings;
  }
  return state.aiReadings;
}

async function openAiReadingStudio() {
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  cleanupTranslationStudio();
  state.aiReadingMode = true;
  syncLeftNavRail();
  ensureAiGreeting();

  $("#reader-content").innerHTML = `<div class="loading-state">正在加载 AI 定制阅读工作室…</div>`;
  try {
    await Promise.all([
      fetchAiStatus(state.aiSettings.max_lesson_id || ""),
      fetchAiReadings(),
    ]);
  } catch (err) {
    console.warn("Failed to load AI studio:", err);
  }
  renderAiReadingPane();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function exitAiReadingStudio() {
  state.aiReadingMode = false;
  syncAiReadingNavButton();
  renderCurrentLesson();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function buildLessonIdOptions(selectedId) {
  const opts = [];
  for (let i = 1; i <= 36; i++) {
    const id = `L${String(i).padStart(2, "0")}`;
    opts.push(`<option value="${id}"${id === selectedId ? " selected" : ""}>${id}</option>`);
  }
  return opts.join("");
}

function renderAiConfigPanelHtml() {
  const cfg = state.aiConfigDraft || state.aiConfig || { provider: "agy_cli" };
  const prov = cfg.provider || "agy_cli";
  const cli = state.aiCliStatus || {};

  const cardsHtml = Object.entries(AI_PROVIDER_META)
    .map(([key, meta]) => {
      let badgeHtml = `<span class="ai-cli-badge neutral">通用接口</span>`;
      if (meta.cliKey) {
        const installed = !!cli[meta.cliKey];
        badgeHtml = installed
          ? `<span class="ai-cli-badge ok">已安装 ✓</span>`
          : `<span class="ai-cli-badge miss">未检测到</span>`;
      }
      return `
        <button type="button" class="ai-provider-card${prov === key ? " selected" : ""}" data-ai-provider="${key}">
          <div class="ai-provider-top">
            <span class="ai-provider-name">${escapeHtml(meta.label)}</span>
            ${badgeHtml}
          </div>
          <span class="ai-provider-desc">${escapeHtml(meta.desc)}</span>
        </button>
      `;
    })
    .join("");

  let fieldsHtml = "";
  if (prov === "agy_cli") {
    fieldsHtml = `
      <div class="ai-field full">
        <label for="ai-cfg-agy-model">模型名（可选，留空使用 Antigravity CLI 默认模型）</label>
        <input id="ai-cfg-agy-model" class="ai-input" type="text" placeholder="留空默认（可通过 agy models 查看可选模型）" value="${escapeHtml(cfg.agy_model || "")}" />
      </div>
      <div class="ai-tip-banner full">
        💡 走你的 Antigravity 套餐额度，不产生 API 计费；如未登录请在终端运行 <code>agy</code> 授权一次。
      </div>
    `;
  } else if (prov === "claude_cli") {
    fieldsHtml = `
      <div class="ai-field full">
        <label for="ai-cfg-claude-model">Claude 模型名（可选，留空使用 CLI 默认模型）</label>
        <input id="ai-cfg-claude-model" class="ai-input" type="text" placeholder="例如 sonnet（留空默认）" value="${escapeHtml(cfg.claude_model || "")}" />
      </div>
    `;
  } else if (prov === "http_api") {
    const keyPlaceholder = state.aiConfig?.has_api_key
      ? `已保存 (${state.aiConfig.api_key || "****"})，留空保持不变`
      : "输入 API Key (sk-...)";
    fieldsHtml = `
      <div class="ai-field full">
        <label for="ai-cfg-base-url">API Base URL</label>
        <input id="ai-cfg-base-url" class="ai-input" type="text" placeholder="https://api.deepseek.com/v1" value="${escapeHtml(cfg.api_base_url || "")}" />
      </div>
      <div class="ai-field">
        <label for="ai-cfg-api-key">API Key</label>
        <input id="ai-cfg-api-key" class="ai-input" type="password" autocomplete="off" placeholder="${escapeHtml(keyPlaceholder)}" value="${escapeHtml(cfg.api_key || "")}" />
      </div>
      <div class="ai-field">
        <label for="ai-cfg-api-model">模型名 (Model)</label>
        <input id="ai-cfg-api-model" class="ai-input" type="text" placeholder="deepseek-chat" value="${escapeHtml(cfg.api_model || "")}" />
      </div>
    `;
  } else if (prov === "ollama") {
    fieldsHtml = `
      <div class="ai-field">
        <label for="ai-cfg-ollama-url">Ollama 地址</label>
        <input id="ai-cfg-ollama-url" class="ai-input" type="text" placeholder="http://127.0.0.1:11434" value="${escapeHtml(cfg.ollama_url || "http://127.0.0.1:11434")}" />
      </div>
      <div class="ai-field">
        <label for="ai-cfg-ollama-model">本地模型名</label>
        <input id="ai-cfg-ollama-model" class="ai-input" type="text" placeholder="qwen2.5:7b" value="${escapeHtml(cfg.ollama_model || "qwen2.5:7b")}" />
      </div>
    `;
  }

  const testHtml = state.aiTestState
    ? `<div class="ai-test-result ${state.aiTestState.status}">${escapeHtml(state.aiTestState.message)}</div>`
    : `<span></span>`;

  return `
    <section class="ai-config-panel" id="ai-config-panel">
      <div class="ai-config-head">
        <h3>⚙ AI 引擎设置</h3>
        <button id="ai-close-config" class="ai-btn ai-btn-sm" type="button">收起</button>
      </div>
      <div class="ai-provider-grid">${cardsHtml}</div>
      <div class="ai-config-fields">${fieldsHtml}</div>
      <div class="ai-config-footer">
        ${testHtml}
        <div class="ai-config-actions">
          <button id="ai-btn-test" class="ai-btn" type="button" ${state.aiTestState?.status === "loading" ? "disabled" : ""}>🔌 测试连接</button>
          <button id="ai-btn-save-cfg" class="ai-btn ai-btn-primary" type="button">保存设置</button>
        </div>
      </div>
    </section>
  `;
}

function renderAiStudioView() {
  const prof = state.aiProfile || {};
  const maxL = state.aiSettings.max_lesson_id || prof.max_lesson_id || "L03";
  const mistakesCnt = prof.pending_mistakes_count ?? 0;
  const notesCnt = prof.notes_lessons_count ?? 0;
  const vocabCnt = prof.vocab_book_count ?? 0;
  const curProvLabel = getAiProviderLabel(state.aiConfig?.provider || "agy_cli");
  const comp = Number(state.aiSettings.comprehension_pct || 60);
  const newPct = Math.max(0, 100 - comp);
  const len = state.aiSettings.length || "short";

  const headHtml = `
    <div class="ai-studio-head">
      <div class="ai-head-left">
        <button id="ai-back-lesson" class="ai-btn" type="button">← 返回课文</button>
        <div class="ai-head-title-wrap">
          <h2 class="ai-studio-title">✨ AI 定制阅读</h2>
          <div class="ai-profile-badge">
            <span class="ai-profile-pill">已识别进度 L01–${escapeHtml(maxL)}</span>
            <span>· ${mistakesCnt} 错题 · ${notesCnt} 课笔记 · ${vocabCnt} 生词</span>
          </div>
        </div>
      </div>
      <button id="ai-toggle-config" class="ai-btn${state.aiConfigOpen ? " active" : ""}" type="button">
        ⚙ AI 引擎 · ${escapeHtml(curProvLabel)}
      </button>
    </div>
  `;

  const configHtml = state.aiConfigOpen ? renderAiConfigPanelHtml() : "";

  const tabsHtml = `
    <div class="ai-tabs" role="tablist">
      <button type="button" class="ai-tab-btn${state.aiTab === "chat" ? " active" : ""}" data-ai-tab="chat">
        💬 定制新文章
      </button>
      <button type="button" class="ai-tab-btn${state.aiTab === "history" ? " active" : ""}" data-ai-tab="history">
        📚 历史文章 <span class="ai-tab-count">${state.aiReadings.length}</span>
      </button>
    </div>
  `;

  let bodyHtml = "";
  if (state.aiTab === "chat") {
    const msgsHtml = state.aiChatMessages
      .map((m) => {
        if (m.role === "error") {
          return `
            <div class="ai-msg error">
              <div class="ai-msg-role">⚠ 连接或生成提示</div>
              <div class="ai-msg-bubble">
                <div>${escapeHtml(m.content)}</div>
                <div><button type="button" class="ai-btn ai-btn-sm ai-open-cfg-inline">⚙ 打开 AI 引擎设置</button></div>
              </div>
            </div>
          `;
        }
        const isUser = m.role === "user";
        return `
          <div class="ai-msg ${isUser ? "user" : "assistant"}">
            <div class="ai-msg-role">${isUser ? "我" : "AI 法语私教"}</div>
            <div class="ai-msg-bubble">${escapeHtml(m.content)}</div>
          </div>
        `;
      })
      .join("");

    let busyHtml = "";
    if (state.aiChatBusy) {
      busyHtml = `<div class="ai-msg-status"><span class="ai-spinner"></span>AI 私教正在构思阅读方向…</div>`;
    } else if (state.aiGenerateBusy) {
      busyHtml = `<div class="ai-msg-status"><span class="ai-spinner"></span>正在按你的进度与聊好的蓝图创作法语文章、新词表与理解题（约 15–40 秒）…</div>`;
    }

    const chipsHtml = AI_QUICK_IDEAS.map(
      (idea) => `<button type="button" class="ai-chip" data-ai-idea="${escapeHtml(idea)}">${escapeHtml(idea)}</button>`
    ).join("");

    const isBusy = state.aiChatBusy || state.aiGenerateBusy;

    bodyHtml = `
      <section class="ai-params-card">
        <div class="ai-params-row">
          <div class="ai-param-group">
            <label class="ai-param-label" for="ai-max-lesson">学习进度上限</label>
            <select id="ai-max-lesson" class="ai-select">${buildLessonIdOptions(maxL)}</select>
          </div>
          <div class="ai-param-group">
            <label class="ai-param-label" for="ai-comp-range">目标可懂度</label>
            <div class="ai-range-wrap">
              <input id="ai-comp-range" type="range" min="50" max="90" step="5" value="${comp}" />
              <span id="ai-comp-val" class="ai-range-val">${comp}% 已知 · ${newPct}% 新词</span>
            </div>
          </div>
          <div class="ai-param-group">
            <span class="ai-param-label">篇幅</span>
            <div class="ai-len-pills">
              <button type="button" class="ai-len-pill${len === "short" ? " active" : ""}" data-ai-len="short">短篇 ~100词</button>
              <button type="button" class="ai-len-pill${len === "medium" ? " active" : ""}" data-ai-len="medium">中篇 ~180词</button>
              <button type="button" class="ai-len-pill${len === "long" ? " active" : ""}" data-ai-len="long">长篇 ~260词</button>
            </div>
          </div>
        </div>
        <div class="ai-params-row">
          <label class="ai-check-label">
            <input id="ai-inc-mistakes" type="checkbox" ${state.aiSettings.include_mistakes ? "checked" : ""} />
            <span>优先融入我的错题本</span>
          </label>
          <label class="ai-check-label">
            <input id="ai-inc-notes" type="checkbox" ${state.aiSettings.include_notes ? "checked" : ""} />
            <span>结合我的个人笔记</span>
          </label>
          <label class="ai-check-label">
            <input id="ai-inc-vocab" type="checkbox" ${state.aiSettings.include_vocab ? "checked" : ""} />
            <span>融入生词本词汇</span>
          </label>
        </div>
      </section>

      <section class="ai-chat-card">
        <div class="ai-chat-top">
          <div class="ai-chips-row">
            <span class="ai-chips-label">快捷灵感：</span>
            ${chipsHtml}
          </div>
          <button id="ai-clear-chat" class="ai-btn ai-btn-sm" type="button" ${isBusy ? "disabled" : ""}>清空对话</button>
        </div>
        <div class="ai-chat-thread" id="ai-chat-thread">
          ${msgsHtml}
          ${busyHtml}
        </div>
        <div class="ai-composer">
          <textarea id="ai-chat-input" class="ai-textarea" placeholder="告诉 AI 你想读的主题、场景、风格或想练的语法（例如：想读一段温哥华咖啡馆的幽默对话，重点练 aller 和 être）…" ${isBusy ? "disabled" : ""}>${escapeHtml(state.aiChatDraft)}</textarea>
          <div class="ai-composer-bar">
            <span class="ai-composer-hint">Ctrl+Enter 发送聊方向 · 聊满意后点右侧按钮生成全文</span>
            <div class="ai-composer-btns">
              <button id="ai-btn-chat" class="ai-btn ai-btn-soft" type="button" ${isBusy ? "disabled" : ""}>💬 和 AI 聊方向</button>
              <button id="ai-btn-generate" class="ai-btn ai-btn-primary" type="button" ${isBusy ? "disabled" : ""}>✨ 生成正式文章</button>
            </div>
          </div>
        </div>
      </section>
    `;
  } else {
    if (!state.aiReadings.length) {
      bodyHtml = `
        <div class="ai-history-empty">
          <div>还没有生成过定制法语文章。先去和 AI 聊一个你感兴趣的主题吧！</div>
          <button id="ai-goto-chat" class="ai-btn ai-btn-primary" type="button">💬 去定制第一篇文章</button>
        </div>
      `;
    } else {
      const cards = state.aiReadings
        .map((r) => {
          const tags = (r.topic_tags || [])
            .map((t) => `<span class="ai-meta-tag">${escapeHtml(t)}</span>`)
            .join("");
          return `
            <article class="ai-history-card">
              <div class="ai-history-main">
                <div class="ai-history-title-fr">${escapeHtml(r.title_fr || "Lecture sur mesure")}</div>
                <div class="ai-history-title-zh">${escapeHtml(r.title_zh || "")}</div>
                <div class="ai-history-meta">
                  ${r.level_note ? `<span class="ai-meta-tag accent">${escapeHtml(r.level_note)}</span>` : ""}
                  ${r.created_at ? `<span class="ai-meta-tag">🕒 ${escapeHtml(r.created_at)}</span>` : ""}
                  ${tags}
                </div>
              </div>
              <div class="ai-history-actions">
                <button type="button" class="ai-btn ai-btn-primary" data-ai-open-id="${escapeHtml(r.id)}">开始精读 →</button>
                <button type="button" class="ai-btn ai-btn-danger" data-ai-del-id="${escapeHtml(r.id)}" title="删除这篇文章">✕ 删除</button>
              </div>
            </article>
          `;
        })
        .join("");
      bodyHtml = `<div class="ai-history-list">${cards}</div>`;
    }
  }

  return `<div class="ai-studio">${headHtml}${configHtml}${tabsHtml}${bodyHtml}</div>`;
}

function renderAiImmersiveReaderView() {
  const r = state.aiActiveReading;
  if (!r) {
    state.aiView = "studio";
    return renderAiStudioView();
  }
  const ansMap = state.aiReadingAnswers[r.id] || {};
  const savedVocabSet = new Set((state.vocabBook || []).map((v) => String(v.word || "").toLowerCase()));

  const topbarHtml = `
    <div class="ai-reader-topbar">
      <button id="ai-reader-back" class="ai-btn" type="button">← 返回定制 / 历史</button>
      <div class="ai-reader-actions">
        <button id="ai-reader-speak-all" class="ai-btn ai-btn-soft" type="button">🔊 朗读全文</button>
        <button id="ai-reader-toggle-zh" class="ai-btn${state.aiShowZh ? " active" : ""}" type="button">
          ${state.aiShowZh ? "🙈 隐藏中文对照" : "👁 显示中文对照"}
        </button>
        <button id="ai-reader-new" class="ai-btn ai-btn-primary" type="button">✨ 再定制一篇</button>
      </div>
    </div>
  `;

  const tagsHtml = [
    r.level_note ? `<span class="ai-meta-tag accent">${escapeHtml(r.level_note)}</span>` : "",
    ...(r.topic_tags || []).map((t) => `<span class="ai-meta-tag">${escapeHtml(t)}</span>`),
  ]
    .filter(Boolean)
    .join("");

  const parasHtml = (r.paragraphs || [])
    .map((p, idx) => {
      const frText = String(p.fr || "");
      const zhText = String(p.zh || "");
      return `
        <div class="ai-para-block">
          <div class="ai-para-row">
            <p class="ai-para-fr">${tokenizeFrenchHtml(frText)}</p>
            <button type="button" class="ai-btn ai-btn-sm ai-para-speak" data-ai-speak-para="${idx}" title="朗读本段">▶ 读本段</button>
          </div>
          ${state.aiShowZh && zhText ? `<p class="ai-para-zh">${escapeHtml(zhText)}</p>` : ""}
        </div>
      `;
    })
    .join("");

  const articleHtml = `
    <article class="ai-article-card">
      <header class="ai-article-head">
        <h1 class="ai-article-title-fr">${tokenizeFrenchHtml(r.title_fr || "Lecture sur mesure")}</h1>
        ${r.title_zh ? `<div class="ai-article-title-zh">${escapeHtml(r.title_zh)}</div>` : ""}
        <div class="ai-article-tags">${tagsHtml}</div>
      </header>
      <div class="ai-paragraphs">${parasHtml}</div>
    </article>
  `;

  const grammarHtml =
    Array.isArray(r.grammar_highlights) && r.grammar_highlights.length
      ? `
        <section class="ai-section-card">
          <h3 class="ai-section-title">🎯 本篇巩固的语法与错题</h3>
          <ul class="ai-grammar-list">
            ${r.grammar_highlights.map((g) => `<li>${escapeHtml(g)}</li>`).join("")}
          </ul>
        </section>
      `
      : "";

  const newWordsHtml =
    Array.isArray(r.new_words) && r.new_words.length
      ? `
        <section class="ai-section-card">
          <h3 class="ai-section-title">📖 本篇超纲新词表（${r.new_words.length} 词）</h3>
          <div class="ai-words-grid">
            ${r.new_words
              .map((w, idx) => {
                const word = String(w.word || "").trim();
                const isSaved = savedVocabSet.has(word.toLowerCase());
                return `
                  <div class="ai-word-card">
                    <div class="ai-word-top">
                      <div class="ai-word-head">
                        <span class="ai-word-fr">${tokenizeFrenchHtml(word)}</span>
                        ${w.pos ? `<span class="ai-word-pos">${escapeHtml(w.pos)}</span>` : ""}
                        ${w.ipa ? `<span class="ai-word-ipa">${escapeHtml(w.ipa)}</span>` : ""}
                      </div>
                    </div>
                    <div class="ai-word-zh">${escapeHtml(w.zh || "")}</div>
                    ${w.example_fr ? `<div class="ai-word-ex">${tokenizeFrenchHtml(w.example_fr)}</div>` : ""}
                    <div class="ai-word-actions">
                      <button type="button" class="ai-btn ai-btn-sm" data-ai-speak-word="${idx}">▶ 朗读</button>
                      <button type="button" class="ai-btn ai-btn-sm${isSaved ? " ai-btn-soft" : ""}" data-ai-save-word="${idx}" ${isSaved ? "disabled" : ""}>
                        ${isSaved ? "✓ 已在生词本" : "+ 存生词本"}
                      </button>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </section>
      `
      : "";

  const letters = ["A", "B", "C", "D", "E", "F"];
  const questionsHtml =
    Array.isArray(r.questions) && r.questions.length
      ? `
        <section class="ai-section-card">
          <h3 class="ai-section-title">📝 配套阅读理解（${r.questions.length} 题）</h3>
          <div class="ai-questions-list">
            ${r.questions
              .map((q, qIdx) => {
                const qid = q.id || `RQ${qIdx + 1}`;
                const ans = ansMap[qid];
                const answered = !!ans;
                const optsHtml = (q.options || [])
                  .map((opt, oIdx) => {
                    let cls = "ai-q-opt";
                    if (answered) {
                      if (oIdx === Number(q.answer)) cls += " correct";
                      else if (oIdx === ans.chosenIdx && !ans.correct) cls += " wrong";
                    }
                    return `
                      <button type="button" class="${cls}" data-ai-q-idx="${qIdx}" data-ai-opt-idx="${oIdx}" ${answered ? "disabled" : ""}>
                        <span class="ai-q-opt-letter">${letters[oIdx] || oIdx + 1}.</span>
                        <span>${escapeHtml(opt)}</span>
                      </button>
                    `;
                  })
                  .join("");

                let feedbackHtml = "";
                if (answered) {
                  const saveBtnHtml = !ans.correct
                    ? `<button type="button" class="ai-btn ai-btn-sm${ans.savedMistake ? " ai-btn-soft" : " ai-btn-danger"}" data-ai-save-mistake="${qIdx}" ${ans.savedMistake ? "disabled" : ""}>
                        ${ans.savedMistake ? "✓ 已收入错题本" : "+ 收入错题本"}
                      </button>`
                    : "";
                  feedbackHtml = `
                    <div class="ai-q-feedback ${ans.correct ? "ok" : "err"}">
                      <div>
                        <strong>${ans.correct ? "✓ 回答正确！" : "✕ 回答有误。"}</strong>
                        ${q.explanation ? `<span> ${escapeHtml(q.explanation)}</span>` : ""}
                      </div>
                      ${saveBtnHtml}
                    </div>
                  `;
                }

                return `
                  <div class="ai-q-card">
                    <div class="ai-q-prompt">${qIdx + 1}. ${escapeHtml(q.prompt || "")}</div>
                    <div class="ai-q-options">${optsHtml}</div>
                    ${feedbackHtml}
                  </div>
                `;
              })
              .join("")}
          </div>
        </section>
      `
      : "";

  return `<div class="ai-reader">${topbarHtml}${articleHtml}${grammarHtml}${newWordsHtml}${questionsHtml}</div>`;
}

function syncAiConfigDraftFromDom() {
  if (!state.aiConfigDraft) state.aiConfigDraft = { ...(state.aiConfig || {}), api_key: "" };
  const d = state.aiConfigDraft;
  const aModel = $("#ai-cfg-agy-model");
  if (aModel) d.agy_model = aModel.value.trim();
  const cModel = $("#ai-cfg-claude-model");
  if (cModel) d.claude_model = cModel.value.trim();
  const baseUrl = $("#ai-cfg-base-url");
  if (baseUrl) d.api_base_url = baseUrl.value.trim();
  const apiKey = $("#ai-cfg-api-key");
  if (apiKey) d.api_key = apiKey.value.trim();
  const apiModel = $("#ai-cfg-api-model");
  if (apiModel) d.api_model = apiModel.value.trim();
  const ollamaUrl = $("#ai-cfg-ollama-url");
  if (ollamaUrl) d.ollama_url = ollamaUrl.value.trim();
  const ollamaModel = $("#ai-cfg-ollama-model");
  if (ollamaModel) d.ollama_model = ollamaModel.value.trim();
  return d;
}

async function saveAiConfigFromPanel(silentToast = false) {
  const payload = syncAiConfigDraftFromDom();
  const res = await fetch("/api/ai/config", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (data.ok && data.config) {
    state.aiConfig = data.config;
    state.aiConfigDraft = { ...data.config, api_key: "" };
    if (!silentToast) showToast("AI 引擎设置已保存 ✓");
  }
  return data;
}

async function handleAiTestConnection() {
  state.aiTestState = { status: "loading", message: "正在测试连接（最多 20 秒）…" };
  renderAiReadingPane();
  try {
    await saveAiConfigFromPanel(true);
    const res = await fetch("/api/ai/test", { method: "POST" });
    const data = await res.json();
    if (data.ok) {
      state.aiTestState = { status: "ok", message: `✓ ${data.message || "连接成功"}` };
    } else {
      state.aiTestState = { status: "err", message: `✕ ${data.error || "连接失败"}` };
    }
  } catch (err) {
    state.aiTestState = { status: "err", message: `✕ 请求异常：${err.message || err}` };
  }
  renderAiReadingPane();
}

async function handleAiSendChat() {
  if (state.aiChatBusy || state.aiGenerateBusy) return;
  const input = $("#ai-chat-input");
  const text = (input ? input.value : state.aiChatDraft).trim();
  if (!text) {
    showToast("先输入你想聊的主题、场景或语法重点吧");
    input?.focus();
    return;
  }
  state.aiChatDraft = "";
  state.aiChatMessages.push({ role: "user", content: text });
  state.aiChatBusy = true;
  renderAiReadingPane();
  scrollAiChatToBottom();

  const cleanMessages = state.aiChatMessages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({ role: m.role, content: m.content }));

  try {
    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: cleanMessages,
        settings: { ...state.aiSettings },
      }),
    });
    const data = await res.json();
    if (data.ok) {
      if (data.profile) state.aiProfile = data.profile;
      state.aiChatMessages.push({ role: "assistant", content: data.reply || "收到！可以点击「生成正式文章」了。" });
    } else {
      state.aiChatMessages.push({ role: "error", content: data.error || "AI 对话失败，请检查 AI 引擎设置。" });
    }
  } catch (err) {
    state.aiChatMessages.push({ role: "error", content: `网络请求失败：${err.message || err}` });
  } finally {
    state.aiChatBusy = false;
    renderAiReadingPane();
    scrollAiChatToBottom();
  }
}

async function handleAiGenerateReading() {
  if (state.aiChatBusy || state.aiGenerateBusy) return;
  const input = $("#ai-chat-input");
  const customReq = (input ? input.value : state.aiChatDraft).trim();
  state.aiChatDraft = "";
  if (customReq) {
    state.aiChatMessages.push({ role: "user", content: customReq });
  }
  state.aiGenerateBusy = true;
  renderAiReadingPane();
  scrollAiChatToBottom();

  const cleanMessages = state.aiChatMessages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({ role: m.role, content: m.content }));

  try {
    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: cleanMessages,
        custom_request: customReq,
        settings: { ...state.aiSettings },
      }),
    });
    const data = await res.json();
    if (data.ok && data.reading) {
      if (Array.isArray(data.readings)) state.aiReadings = data.readings;
      state.aiActiveReading = data.reading;
      state.aiShowZh = false;
      state.aiView = "reader";
      showToast("✨ 定制法语文章已生成！");
      renderAiReadingPane();
      $("#reader-pane").scrollTop = 0;
      return;
    } else {
      state.aiChatMessages.push({ role: "error", content: data.error || "生成文章失败，请检查 AI 引擎设置。" });
    }
  } catch (err) {
    state.aiChatMessages.push({ role: "error", content: `生成请求异常：${err.message || err}` });
  } finally {
    state.aiGenerateBusy = false;
    if (state.aiView !== "reader") {
      renderAiReadingPane();
      scrollAiChatToBottom();
    }
  }
}

function scrollAiChatToBottom() {
  const thread = $("#ai-chat-thread");
  if (thread) thread.scrollTop = thread.scrollHeight;
}

function bindAiReadingEvents() {
  // Studio header & config panel
  $("#ai-back-lesson")?.addEventListener("click", () => exitAiReadingStudio());
  $("#ai-toggle-config")?.addEventListener("click", () => {
    state.aiConfigOpen = !state.aiConfigOpen;
    if (state.aiConfigOpen) {
      state.aiConfigDraft = { ...(state.aiConfig || { provider: "agy_cli" }), api_key: "" };
    }
    renderAiReadingPane();
  });
  $("#ai-close-config")?.addEventListener("click", () => {
    state.aiConfigOpen = false;
    renderAiReadingPane();
  });
  $$("[data-ai-provider]").forEach((btn) => {
    btn.addEventListener("click", () => {
      syncAiConfigDraftFromDom();
      state.aiConfigDraft.provider = btn.dataset.aiProvider;
      state.aiTestState = null;
      renderAiReadingPane();
    });
  });
  $("#ai-btn-save-cfg")?.addEventListener("click", async () => {
    try {
      await saveAiConfigFromPanel(false);
      renderAiReadingPane();
    } catch (err) {
      showToast(`保存失败：${err.message || err}`);
    }
  });
  $("#ai-btn-test")?.addEventListener("click", () => handleAiTestConnection());

  // Studio tabs
  $$("[data-ai-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.aiTab = btn.dataset.aiTab;
      renderAiReadingPane();
    });
  });

  // Parameter controls
  $("#ai-max-lesson")?.addEventListener("change", async (e) => {
    state.aiSettings.max_lesson_id = e.target.value;
    try {
      await fetchAiStatus(state.aiSettings.max_lesson_id);
    } catch (_) {}
    renderAiReadingPane();
  });
  $("#ai-comp-range")?.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    state.aiSettings.comprehension_pct = val;
    const badge = $("#ai-comp-val");
    if (badge) badge.textContent = `${val}% 已知 · ${Math.max(0, 100 - val)}% 新词`;
  });
  $$("[data-ai-len]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.aiSettings.length = btn.dataset.aiLen;
      renderAiReadingPane();
    });
  });
  $("#ai-inc-mistakes")?.addEventListener("change", (e) => {
    state.aiSettings.include_mistakes = e.target.checked;
  });
  $("#ai-inc-notes")?.addEventListener("change", (e) => {
    state.aiSettings.include_notes = e.target.checked;
  });
  $("#ai-inc-vocab")?.addEventListener("change", (e) => {
    state.aiSettings.include_vocab = e.target.checked;
  });

  // Chat composer & chips
  $$("[data-ai-idea]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idea = btn.dataset.aiIdea || "";
      const ta = $("#ai-chat-input");
      if (ta) {
        ta.value = idea;
        state.aiChatDraft = idea;
        ta.focus();
      }
    });
  });
  $("#ai-clear-chat")?.addEventListener("click", () => {
    state.aiChatMessages = [{ role: "assistant", content: AI_DEFAULT_GREETING }];
    state.aiChatDraft = "";
    renderAiReadingPane();
  });
  $$(".ai-open-cfg-inline").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.aiConfigOpen = true;
      state.aiConfigDraft = { ...(state.aiConfig || { provider: "agy_cli" }), api_key: "" };
      renderAiReadingPane();
      $("#reader-pane").scrollTop = 0;
    });
  });
  $("#ai-chat-input")?.addEventListener("input", (e) => {
    state.aiChatDraft = e.target.value;
  });
  $("#ai-chat-input")?.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleAiSendChat();
    }
  });
  $("#ai-btn-chat")?.addEventListener("click", () => handleAiSendChat());
  $("#ai-btn-generate")?.addEventListener("click", () => handleAiGenerateReading());

  // History list
  $("#ai-goto-chat")?.addEventListener("click", () => {
    state.aiTab = "chat";
    renderAiReadingPane();
  });
  $$("[data-ai-open-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rid = btn.dataset.aiOpenId;
      const found = state.aiReadings.find((x) => x.id === rid);
      if (found) {
        state.aiActiveReading = found;
        state.aiShowZh = false;
        state.aiView = "reader";
        renderAiReadingPane();
        $("#reader-pane").scrollTop = 0;
      }
    });
  });
  $$("[data-ai-del-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const rid = btn.dataset.aiDelId;
      try {
        const res = await fetch(`/api/ai/readings/${encodeURIComponent(rid)}`, { method: "DELETE" });
        const data = await res.json();
        if (data.ok && Array.isArray(data.readings)) {
          state.aiReadings = data.readings;
          if (state.aiActiveReading?.id === rid) state.aiActiveReading = null;
          showToast("已删除该篇定制文章");
          renderAiReadingPane();
        }
      } catch (_) {
        showToast("删除失败，请重试");
      }
    });
  });

  // Immersive Reader actions
  $("#ai-reader-back")?.addEventListener("click", () => {
    state.aiView = "studio";
    renderAiReadingPane();
    $("#reader-pane").scrollTop = 0;
  });
  $("#ai-reader-new")?.addEventListener("click", () => {
    state.aiView = "studio";
    state.aiTab = "chat";
    renderAiReadingPane();
    $("#reader-pane").scrollTop = 0;
  });
  $("#ai-reader-toggle-zh")?.addEventListener("click", () => {
    const scrollTop = $("#reader-pane").scrollTop;
    state.aiShowZh = !state.aiShowZh;
    renderAiReadingPane();
    $("#reader-pane").scrollTop = scrollTop;
  });
  $("#ai-reader-speak-all")?.addEventListener("click", () => {
    const r = state.aiActiveReading;
    if (!r) return;
    const fullText = (r.paragraphs || []).map((p) => String(p.fr || "").trim()).filter(Boolean).join(" ");
    if (fullText) playTTS(fullText, r.title_fr || "AI 定制阅读全文");
  });
  $$("[data-ai-speak-para]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.aiSpeakPara);
      const p = state.aiActiveReading?.paragraphs?.[idx];
      if (p?.fr) playTTS(p.fr, `第 ${idx + 1} 段`);
    });
  });
  $$("[data-ai-speak-word]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.aiSpeakWord);
      const w = state.aiActiveReading?.new_words?.[idx];
      if (w?.word) playTTS(w.word, w.word);
    });
  });
  $$("[data-ai-save-word]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const idx = Number(btn.dataset.aiSaveWord);
      const w = state.aiActiveReading?.new_words?.[idx];
      if (!w?.word) return;
      btn.disabled = true;
      await addToVocabBook({
        word: w.word,
        pos: w.pos || "",
        zh: w.zh || "",
      });
      btn.textContent = "✓ 已在生词本";
      btn.classList.add("ai-btn-soft");
    });
  });
  $$("[data-ai-q-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = state.aiActiveReading;
      if (!r) return;
      const qIdx = Number(btn.dataset.aiQIdx);
      const oIdx = Number(btn.dataset.aiOptIdx);
      const q = r.questions?.[qIdx];
      if (!q) return;
      const qid = q.id || `RQ${qIdx + 1}`;
      if (!state.aiReadingAnswers[r.id]) state.aiReadingAnswers[r.id] = {};
      if (state.aiReadingAnswers[r.id][qid]) return;
      const correct = oIdx === Number(q.answer);
      state.aiReadingAnswers[r.id][qid] = { chosenIdx: oIdx, correct, savedMistake: false };
      const scrollTop = $("#reader-pane").scrollTop;
      renderAiReadingPane();
      $("#reader-pane").scrollTop = scrollTop;
    });
  });
  $$("[data-ai-save-mistake]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const r = state.aiActiveReading;
      if (!r) return;
      const qIdx = Number(btn.dataset.aiSaveMistake);
      const q = r.questions?.[qIdx];
      if (!q) return;
      const qid = q.id || `RQ${qIdx + 1}`;
      const ans = state.aiReadingAnswers[r.id]?.[qid];
      if (!ans || ans.savedMistake) return;
      btn.disabled = true;
      const opts = Array.isArray(q.options) ? q.options : [];
      const userAnsText = opts[ans.chosenIdx] ?? String(ans.chosenIdx);
      const correctAnsText = opts[Number(q.answer)] ?? String(q.answer);
      const saved = await saveMistake({
        source: "ai_reading",
        drill_id: r.id,
        drill_title: r.title_fr || "AI 定制阅读",
        lesson_id: r.settings?.max_lesson_id || state.currentLessonId || "L01",
        lesson_code: "AI阅读",
        question_id: `${r.id}_${qid}`,
        type: "choice",
        knowledge_point: r.title_fr || "AI 定制阅读理解",
        prompt: q.prompt || "",
        prompt_zh: "",
        options: opts,
        answer: Number(q.answer),
        user_answer: userAnsText,
        correct_answer: correctAnsText,
        explanation: q.explanation || "",
      });
      if (saved) {
        ans.savedMistake = true;
        showToast("已收入错题本 ✓");
        const scrollTop = $("#reader-pane").scrollTop;
        renderAiReadingPane();
        $("#reader-pane").scrollTop = scrollTop;
      } else {
        btn.disabled = false;
      }
    });
  });
}

function renderAiReadingPane() {
  if (!state.aiReadingMode) return;
  const host = $("#reader-content");
  if (!host) return;
  host.innerHTML = state.aiView === "reader" ? renderAiImmersiveReaderView() : renderAiStudioView();
  bindAiReadingEvents();
}

/* ==================== Module: TCF Canada NCLC 5 Sprint Center ==================== */
function syncTcfNavButton() {
  syncLeftNavRail();
}

function stopTcfAudio() {
  try {
    tcfAudioEl.pause();
    tcfAudioEl.currentTime = 0;
  } catch (_) {}
  state.tcfPlayingKey = null;
  document.querySelectorAll(".tcf-play-active").forEach((el) => el.classList.remove("tcf-play-active", "playing"));
}

function stopTcfTimer() {
  if (tcfTimerInterval) {
    clearInterval(tcfTimerInterval);
    tcfTimerInterval = null;
  }
  state.tcfTimerRunning = false;
}

function stopTcfMediaStream() {
  if (tcfMediaRecorder && tcfMediaRecorder.state !== "inactive") {
    try {
      tcfMediaRecorder.onstop = null;
      tcfMediaRecorder.stop();
    } catch (_) {}
  }
  tcfMediaRecorder = null;
  if (tcfMediaStream) {
    try {
      tcfMediaStream.getTracks().forEach((t) => t.stop());
    } catch (_) {}
    tcfMediaStream = null;
  }
  state.tcfRecActiveKey = null;
  state.tcfRecAssessMode = false;
}

function stopTcfResources() {
  stopTcfAudio();
  stopTcfTimer();
  stopTcfMediaStream();
  state.tcfRecAssessingKey = null;
}

tcfAudioEl.addEventListener("ended", () => {
  state.tcfPlayingKey = null;
  document.querySelectorAll(".tcf-play-active").forEach((el) => el.classList.remove("tcf-play-active", "playing"));
});

tcfAudioEl.addEventListener("error", () => {
  state.tcfPlayingKey = null;
  document.querySelectorAll(".tcf-play-active").forEach((el) => el.classList.remove("tcf-play-active", "playing"));
});

function playTcfTts(text, playKey = "tts", rate = 1.0) {
  const clean = String(text || "").trim();
  if (!clean) return;
  if (!audioEl.paused) audioEl.pause();
  stopQuizAudio();

  if (state.tcfPlayingKey === playKey && !tcfAudioEl.paused) {
    stopTcfAudio();
    return;
  }
  stopTcfAudio();
  state.tcfPlayingKey = playKey;
  const url = `/api/tts?text=${encodeURIComponent(clean)}&voice=${encodeURIComponent(state.voice)}`;
  tcfAudioEl.src = url;
  tcfAudioEl.playbackRate = rate || 1.0;
  tcfAudioEl.onloadedmetadata = () => {
    tcfAudioEl.playbackRate = rate || 1.0;
  };
  document.querySelectorAll(`[data-tcf-playkey="${CSS.escape(playKey)}"]`).forEach((el) => {
    el.classList.add("tcf-play-active", "playing");
  });
  tcfAudioEl.play().catch((err) => {
    console.warn("TCF TTS playback failed:", err);
    stopTcfAudio();
  });
}

function encodeWav16kMonoBase64(samples, sampleRate = 16000) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, 1, true);  // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function blobTo16kMonoWavBase64(blob) {
  const arrayBuf = await blob.arrayBuffer();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!AudioCtx || !OfflineCtx) {
    throw new Error("当前浏览器不支持 Web Audio WAV 转码");
  }
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
    const targetRate = 16000;
    const frameCount = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offline = new OfflineCtx(1, frameCount, targetRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();
    return encodeWav16kMonoBase64(rendered.getChannelData(0), targetRate);
  } finally {
    ctx.close().catch(() => {});
  }
}

async function toggleTcfRecording(targetKey, { assessRefText = null } = {}) {
  // If already recording this target, stop it
  if (state.tcfRecActiveKey === targetKey && tcfMediaRecorder && tcfMediaRecorder.state === "recording") {
    try {
      tcfMediaRecorder.stop();
    } catch (_) {
      stopTcfMediaStream();
      renderTcfSprintPanePreserveScroll();
    }
    return;
  }

  // Stop any other active recording or audio
  stopTcfMediaStream();
  stopTcfAudio();
  if (!audioEl.paused) audioEl.pause();

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
    showToast("当前浏览器或环境不支持麦克风录音");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    tcfMediaStream = stream;
    const mimeCandidates = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    const chunks = [];

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = async () => {
      const wasAssess = state.tcfRecAssessMode && !!assessRefText;
      if (tcfMediaStream) {
        try {
          tcfMediaStream.getTracks().forEach((t) => t.stop());
        } catch (_) {}
        tcfMediaStream = null;
      }
      tcfMediaRecorder = null;
      state.tcfRecActiveKey = null;
      state.tcfRecAssessMode = false;

      if (!chunks.length) {
        renderTcfSprintPanePreserveScroll();
        return;
      }

      const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" });
      if (state.tcfRecordings[targetKey]?.url) {
        try { URL.revokeObjectURL(state.tcfRecordings[targetKey].url); } catch (_) {}
      }
      const url = URL.createObjectURL(blob);
      state.tcfRecordings[targetKey] = { url, blob };

      if (wasAssess) {
        state.tcfRecAssessingKey = targetKey;
        renderTcfSprintPanePreserveScroll();
        try {
          const wavB64 = await blobTo16kMonoWavBase64(blob);
          const res = await fetch("/api/tcf/pronunciation-assess", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              audio_wav_b64: wavB64,
              reference_text: assessRefText,
              locale: state.tcfSpeechConfig?.locale || "fr-CA",
            }),
          });
          const data = await res.json();
          if (data.ok) {
            state.tcfAssessments[targetKey] = { ...data, refText: assessRefText, savedMistake: false };
            showToast(`发音评估完成 · 综合 ${Math.round(data.scores?.pron_score ?? 0)} 分`);
          } else {
            showToast(data.error || "发音评估失败，已保留本地录音回放");
          }
        } catch (err) {
          console.warn("Pronunciation assess failed:", err);
          showToast("发音评估请求失败，已保留本地录音回放");
        } finally {
          state.tcfRecAssessingKey = null;
          renderTcfSprintPanePreserveScroll();
        }
      } else {
        showToast("录音完成 · 可点击下方播放器对比回放");
        renderTcfSprintPanePreserveScroll();
      }
    };

    tcfMediaRecorder = recorder;
    state.tcfRecActiveKey = targetKey;
    state.tcfRecAssessMode = !!assessRefText;
    recorder.start();
    renderTcfSprintPanePreserveScroll();
  } catch (err) {
    console.warn("Microphone error:", err);
    stopTcfMediaStream();
    showToast("无法访问麦克风，请检查浏览器权限或设备连接");
  }
}

function scoreLevelClass(val) {
  const n = Number(val ?? 0);
  if (n >= 80) return "good";
  if (n >= 60) return "mid";
  return "low";
}

function renderPronAssessmentHtml(targetKey) {
  if (state.tcfRecAssessingKey === targetKey) {
    return `<div class="tcf-pron-card"><div class="tcf-subtitle">🎙️ 正在转码 16kHz WAV 并进行 Azure 音素级发音评估…</div></div>`;
  }
  const res = state.tcfAssessments[targetKey];
  if (!res || !res.ok) return "";
  const sc = res.scores || {};
  const pronScore = Math.round(sc.pron_score ?? sc.accuracy ?? 0);
  const wordsHtml = (res.words || [])
    .map((w) => {
      const acc = Math.round(w.accuracy ?? 0);
      const cls = scoreLevelClass(acc);
      const phonemes = (w.phonemes || [])
        .map((p) => `/${p.phoneme}/ ${Math.round(p.accuracy ?? 0)}`)
        .join(" · ");
      const errNote = w.error_type && w.error_type !== "None" ? ` [${w.error_type}]` : "";
      const tipText = phonemes ? `${w.word} (${acc}分${errNote})：${phonemes}` : `${w.word} (${acc}分${errNote})`;
      return `
        <span class="tcf-pron-word ${cls}" title="${escapeHtml(tipText)}">
          <span>${escapeHtml(w.word)}</span>
          <span class="tcf-pron-word-acc">${acc}</span>
          ${phonemes ? `<span class="tcf-pron-phoneme-tip">${escapeHtml(phonemes)}</span>` : ""}
        </span>
      `;
    })
    .join("");

  const needMistake = pronScore < 75;
  return `
    <div class="tcf-pron-card">
      <div class="tcf-pron-head">
        <div class="tcf-pron-scores">
          <span class="tcf-score-pill ${scoreLevelClass(pronScore)}">综合 ${pronScore}</span>
          <span class="tcf-score-pill ${scoreLevelClass(sc.accuracy)}">准确 ${Math.round(sc.accuracy ?? 0)}</span>
          <span class="tcf-score-pill ${scoreLevelClass(sc.fluency)}">流利 ${Math.round(sc.fluency ?? 0)}</span>
          <span class="tcf-score-pill ${scoreLevelClass(sc.completeness)}">完整 ${Math.round(sc.completeness ?? 0)}</span>
          ${sc.prosody !== undefined && sc.prosody !== null ? `<span class="tcf-score-pill ${scoreLevelClass(sc.prosody)}">韵律 ${Math.round(sc.prosody)}</span>` : ""}
        </div>
        ${
          needMistake
            ? `<button class="tcf-btn tcf-btn-sm ${res.savedMistake ? "tcf-btn-green" : "tcf-btn-danger"}" data-tcf-save-pron="${escapeHtml(targetKey)}" ${res.savedMistake ? "disabled" : ""} type="button">${res.savedMistake ? "✓ 已入错题本" : "+ 一键加入错题本"}</button>`
            : ""
        }
      </div>
      ${wordsHtml ? `<div class="tcf-pron-words">${wordsHtml}</div>` : ""}
      ${res.recognized_text ? `<div class="tcf-subtitle">识别结果：${escapeHtml(res.recognized_text)}</div>` : ""}
    </div>
  `;
}

async function savePronunciationMistake(targetKey) {
  const res = state.tcfAssessments[targetKey];
  if (!res || res.savedMistake) return;
  const sc = res.scores || {};
  const pronScore = Math.round(sc.pron_score ?? sc.accuracy ?? 0);
  const weakWords = (res.words || [])
    .filter((w) => Number(w.accuracy ?? 100) < 75)
    .map((w) => {
      const ph = (w.phonemes || [])
        .filter((p) => Number(p.accuracy ?? 100) < 75)
        .map((p) => `/${p.phoneme}/(${Math.round(p.accuracy ?? 0)})`)
        .join(" ");
      return `${w.word}(${Math.round(w.accuracy ?? 0)}分${ph ? " " + ph : ""})`;
    });
  const explanation = weakWords.length
    ? `薄弱词与音素：${weakWords.join("，")}。综合 ${pronScore} / 准确 ${Math.round(sc.accuracy ?? 0)} / 流利 ${Math.round(sc.fluency ?? 0)} / 完整 ${Math.round(sc.completeness ?? 0)}。`
    : `综合得分 ${pronScore}（准确 ${Math.round(sc.accuracy ?? 0)} · 流利 ${Math.round(sc.fluency ?? 0)} · 完整 ${Math.round(sc.completeness ?? 0)}），建议慢速跟读重练。`;

  const saved = await saveMistake({
    source: "tcf_pronunciation",
    drill_id: "tcf_pronunciation",
    drill_title: "TCF 发音纠错",
    lesson_id: "TCF",
    lesson_code: "TCF 发音",
    question_id: `tcf_pron_${targetKey}`,
    type: "choice",
    knowledge_point: "TCF 发音评估",
    prompt: `TCF 发音跟读：${res.refText || ""}`,
    user_answer: `综合 ${pronScore} 分（识别：${res.recognized_text || "—"}）`,
    correct_answer: res.refText || "",
    explanation,
  });
  if (saved) {
    res.savedMistake = true;
    showToast("已将发音薄弱句加入错题本 ✓");
    renderTcfSprintPanePreserveScroll();
  }
}

/* ---------- API Fetchers ---------- */
async function fetchTcfSpeechConfig() {
  try {
    const res = await fetch("/api/tcf/speech-config");
    const data = await res.json();
    if (data.ok && data.config) {
      state.tcfSpeechConfig = data.config;
    }
  } catch (err) {
    console.warn("Failed to load TCF speech config:", err);
  }
}

async function saveTcfSpeechConfig({ clearKey = false } = {}) {
  const keyInput = $("#tcf-cfg-key");
  const regionInput = $("#tcf-cfg-region");
  const localeSel = $("#tcf-cfg-locale");
  const payload = {
    azure_key: clearKey ? "" : (keyInput?.value || "").trim(),
    azure_region: (regionInput?.value || "canadacentral").trim() || "canadacentral",
    locale: localeSel?.value || "fr-CA",
    clear_key: clearKey,
  };
  try {
    const res = await fetch("/api/tcf/speech-config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok && data.config) {
      state.tcfSpeechConfig = data.config;
      showToast(clearKey ? "已清除 Azure Key，切换回本地回放模式" : "发音纠错设置已保存 ✓");
      renderTcfSprintPanePreserveScroll();
    } else {
      showToast(data.error || "保存失败");
    }
  } catch (err) {
    console.warn("Save speech config failed:", err);
    showToast("保存发音设置失败");
  }
}

async function fetchTcfSrsCards(extra = 0, autoPlayFirst = true) {
  stopTcfAudio();
  stopTcfMediaStream();
  state.tcfSrsLoading = true;
  renderTcfSprintPanePreserveScroll();
  try {
    const qs = new URLSearchParams({
      source: state.tcfSrsSource,
      theme_id: state.tcfSrsSource === "tcf" ? state.tcfSrsTheme : "all",
      extra: String(extra ? 1 : 0),
    });
    const res = await fetch(`/api/tcf/srs-cards?${qs.toString()}`);
    const data = await res.json();
    if (data.ok) {
      state.tcfSrsThemes = Array.isArray(data.themes) ? data.themes : [];
      state.tcfSrsToday = data.today || null;
      state.tcfSrsQueue = Array.isArray(data.queue) ? data.queue : [];
      state.tcfSrsIdx = 0;
      state.tcfSrsFlipped = false;
    }
  } catch (err) {
    console.warn("Failed to load TCF SRS cards:", err);
    showToast("加载 SRS 闪卡队列失败");
  } finally {
    state.tcfSrsLoading = false;
    renderTcfSprintPane();
    if (autoPlayFirst && state.tcfMode && state.tcfTab === "srs") {
      autoPlayCurrentSrsCard();
    }
  }
}

function autoPlayCurrentSrsCard() {
  const card = state.tcfSrsQueue[state.tcfSrsIdx];
  if (!card) return;
  const spoken = card.speak_sentence || card.sentence_fr || card.speak_word || card.word;
  if (spoken) {
    setTimeout(() => {
      if (state.tcfMode && state.tcfTab === "srs" && state.tcfSrsQueue[state.tcfSrsIdx]?.id === card.id) {
        playTcfTts(spoken, "srs-sentence", state.tcfSrsRate);
      }
    }, 120);
  }
  prefetchTcfSrsUpcoming();
}

async function submitTcfSrsReview(rating) {
  const card = state.tcfSrsQueue[state.tcfSrsIdx];
  if (!card || state.tcfSrsBusy) return;
  state.tcfSrsBusy = true;
  stopTcfAudio();
  stopTcfMediaStream();
  try {
    const res = await fetch("/api/tcf/srs-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ card_id: card.id, rating }),
    });
    const data = await res.json();
    if (data.ok && data.today) {
      const prev = state.tcfSrsToday || {};
      const prevDue = Number(prev.due_count ?? 0);
      const nextDue =
        typeof data.today.due_count === "number"
          ? data.today.due_count
          : card.is_new && rating === 1
            ? prevDue + 1
            : !card.is_new && rating >= 2
              ? Math.max(0, prevDue - 1)
              : prevDue;
      const wasMastered = Boolean(card.srs && Number(card.srs.interval_days || 0) >= 6);
      const nowMastered = Boolean(data.card_state && Number(data.card_state.interval_days || 0) >= 6);
      const prevMastered = Number(prev.mastered_count ?? 0);
      const nextMastered =
        typeof data.today.mastered_count === "number"
          ? data.today.mastered_count
          : Math.max(0, prevMastered + (nowMastered ? 1 : 0) - (wasMastered ? 1 : 0));
      state.tcfSrsToday = {
        ...prev,
        ...data.today,
        due_count: nextDue,
        mastered_count: nextMastered,
        total_cards: typeof data.today.total_cards === "number" ? data.today.total_cards : Number(prev.total_cards ?? 0),
      };
    }
    // If rated 1 ("忘了"), re-queue 3–4 cards ahead in this session
    if (rating === 1) {
      const insertAt = Math.min(state.tcfSrsQueue.length, state.tcfSrsIdx + 4);
      state.tcfSrsQueue.splice(insertAt, 0, {
        ...card,
        is_new: false,
        srs: data.card_state || card.srs,
      });
      showToast("忘了 · 已排到几张后重新盲听");
    }
    state.tcfSrsIdx += 1;
    state.tcfSrsFlipped = false;
  } catch (err) {
    console.warn("SRS review submit failed:", err);
    showToast("提交复习评分失败");
  } finally {
    state.tcfSrsBusy = false;
    renderTcfSprintPane();
    if (state.tcfSrsQueue[state.tcfSrsIdx]) {
      autoPlayCurrentSrsCard();
    }
  }
}

async function updateTcfDailyLimit(limit) {
  try {
    const res = await fetch("/api/tcf/srs-settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ daily_new_limit: Number(limit) }),
    });
    const data = await res.json();
    if (data.ok) {
      showToast(`每日新卡上限已调整为 ${data.daily_new_limit} 张`);
      await fetchTcfSrsCards(0, false);
    }
  } catch (err) {
    console.warn("Failed to update daily limit:", err);
  }
}

async function fetchTcfSpeakingPack() {
  if (state.tcfSpeakingPack) return state.tcfSpeakingPack;
  state.tcfSpeakingLoading = true;
  renderTcfSprintPanePreserveScroll();
  try {
    const res = await fetch("/api/tcf/speaking-pack");
    const data = await res.json();
    if (data.ok) {
      state.tcfSpeakingPack = data;
    }
  } catch (err) {
    console.warn("Failed to load TCF speaking pack:", err);
    showToast("加载口语演练题库失败");
  } finally {
    state.tcfSpeakingLoading = false;
    renderTcfSprintPane();
  }
}

/* ---------- Speaking Timer Engine ---------- */
function getDefaultTimerSecondsForSpeakTab() {
  if (state.tcfSpeakTab === "t1") return 120;
  if (state.tcfSpeakTab === "t2") return state.tcfT2Phase === 1 ? 120 : 210;
  return 270;
}

function formatTcfClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function updateTcfTimerDom() {
  const el = $("#tcf-timer-display");
  if (!el) return;
  el.textContent = formatTcfClock(state.tcfTimerSeconds);
  el.classList.toggle("warn", state.tcfTimerSeconds > 0 && state.tcfTimerSeconds <= 30);
  el.classList.toggle("danger", state.tcfTimerSeconds === 0);
}

function startTcfTimer() {
  if (state.tcfTimerRunning) return;
  if (state.tcfTimerSeconds <= 0) {
    state.tcfTimerSeconds = getDefaultTimerSecondsForSpeakTab();
  }
  state.tcfTimerRunning = true;
  tcfTimerInterval = setInterval(() => {
    if (state.tcfTimerSeconds > 0) {
      state.tcfTimerSeconds -= 1;
      updateTcfTimerDom();
    }
    if (state.tcfTimerSeconds <= 0) {
      stopTcfTimer();
      if (state.tcfSpeakTab === "t2" && state.tcfT2Phase === 1) {
        state.tcfT2Phase = 2;
        state.tcfTimerSeconds = 210;
        showToast("2:00 准备时间结束 · 已自动切入 3:30 提问录音阶段！");
        renderTcfSprintPanePreserveScroll();
        startTcfTimer();
      } else {
        showToast("⏱️ 倒计时结束！");
        renderTcfSprintPanePreserveScroll();
      }
    }
  }, 1000);
  renderTcfSprintPanePreserveScroll();
}

function pauseTcfTimer() {
  stopTcfTimer();
  renderTcfSprintPanePreserveScroll();
}

function resetTcfTimer(resetT2Phase = false) {
  stopTcfTimer();
  if (resetT2Phase && state.tcfSpeakTab === "t2") {
    state.tcfT2Phase = 1;
  }
  state.tcfTimerSeconds = getDefaultTimerSecondsForSpeakTab();
  renderTcfSprintPanePreserveScroll();
}

function switchTcfSpeakSubTab(subTab) {
  stopTcfAudio();
  stopTcfTimer();
  stopTcfMediaStream();
  state.tcfSpeakTab = subTab;
  if (subTab === "t2") state.tcfT2Phase = 1;
  state.tcfTimerSeconds = getDefaultTimerSecondsForSpeakTab();
  renderTcfSprintPane();
}

/* ---------- Open / Exit TCF Sprint Center ---------- */
async function openTcfSprint() {
  hideWordTooltip();
  stopQuizAudio();
  if (!audioEl.paused) audioEl.pause();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  state.tcfMode = true;
  if (state.tcfTab !== "srs" && state.tcfTab !== "speaking") state.tcfTab = "srs";
  syncLeftNavRail();

  $("#reader-content").innerHTML = `<div class="loading-state">正在加载 TCF Canada 听说 NCLC 5 冲刺中心…</div>`;
  const initTasks = [fetchTcfSpeechConfig(), fetchTcfSrsCards(0, false)];
  if (state.tcfTab === "speaking" && !state.tcfSpeakingPack) initTasks.push(fetchTcfSpeakingPack());
  await Promise.all(initTasks);
  if (state.tcfMode) {
    renderTcfSprintPane();
    $("#reader-pane").scrollTop = 0;
    if (state.tcfTab === "srs") autoPlayCurrentSrsCard();
  }
}

function exitAllStudiosToTextbook() {
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  syncLeftNavRail();
  renderCurrentLesson();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

/* ---------- Standalone Daily Plan & Roadmap Module ---------- */
async function openDailyPlan() {
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  state.dailyPlanMode = true;
  syncLeftNavRail();

  if (!state.tcfProgressData) {
    $("#reader-content").innerHTML = `<div class="loading-state">正在加载每日计划与进度看板…</div>`;
    await fetchTcfProgress();
  }
  if (state.dailyPlanMode) {
    renderDailyPlanPane();
    $("#reader-pane").scrollTop = 0;
  }
}

function exitDailyPlan() {
  state.dailyPlanMode = false;
  syncLeftNavRail();
  renderCurrentLesson();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function renderDailyPlanPane() {
  if (!state.dailyPlanMode) return;
  const host = $("#reader-content");
  if (!host) return;

  host.innerHTML = `
    <div class="tcf-shell">
      <div class="tcf-topbar">
        <div class="tcf-topbar-left">
          <button id="daily-back-lesson" class="tcf-back-btn" type="button">← 返回课文</button>
          <div class="tcf-title-wrap">
            <h2 class="tcf-title">📅 每日计划与长途进度看板</h2>
            <span class="tcf-subtitle">每日时间块打卡 · 29 天冲刺作战表 · 长途路线图 · 模考 NCLC 自动换算 · 移民节点</span>
          </div>
        </div>
      </div>

      ${renderTcfProgressTabHtml()}
    </div>
  `;

  $("#daily-back-lesson")?.addEventListener("click", exitDailyPlan);
  bindTcfProgressEvents();
}

function renderDailyPlanPanePreserveScroll() {
  if (!state.dailyPlanMode) return;
  const pane = $("#reader-pane");
  const top = pane ? pane.scrollTop : 0;
  renderDailyPlanPane();
  if (pane) pane.scrollTop = top;
}

function exitTcfSprint() {
  stopTcfResources();
  state.tcfMode = false;
  syncTcfNavButton();
  renderCurrentLesson();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

/* ---------- Renderers ---------- */
function renderTcfSpeechConfigDrawerHtml() {
  if (!state.tcfConfigOpen) return "";
  const cfg = state.tcfSpeechConfig || {};
  return `
    <div class="tcf-config-drawer">
      <div class="tcf-config-head">
        <span class="tcf-config-title">🎙️ Azure 发音纠错设置（可选 · 逐词与 IPA 音素级打分）</span>
        <button id="tcf-cfg-close" class="tcf-btn tcf-btn-sm" type="button">收起</button>
      </div>
      <div class="tcf-config-grid">
        <div class="tcf-field">
          <label for="tcf-cfg-key">Azure Speech Key</label>
          <input id="tcf-cfg-key" class="tcf-input" type="password" autocomplete="off" placeholder="${escapeHtml(cfg.configured ? (cfg.azure_key_masked || "已配置（留空保持不变）") : "输入 Azure Speech Key")}" />
        </div>
        <div class="tcf-field">
          <label for="tcf-cfg-region">Azure Region</label>
          <input id="tcf-cfg-region" class="tcf-input" type="text" value="${escapeHtml(cfg.azure_region || "canadacentral")}" placeholder="如 canadacentral / eastus" />
        </div>
        <div class="tcf-field">
          <label for="tcf-cfg-locale">评估语种</label>
          <select id="tcf-cfg-locale" class="tcf-select">
            <option value="fr-CA"${(cfg.locale || "fr-CA") === "fr-CA" ? " selected" : ""}>fr-CA 加拿大法语</option>
            <option value="fr-FR"${cfg.locale === "fr-FR" ? " selected" : ""}>fr-FR 法国法语</option>
          </select>
        </div>
      </div>
      <div class="tcf-config-actions">
        <button id="tcf-cfg-save" class="tcf-btn tcf-btn-primary tcf-btn-sm" type="button">保存设置</button>
        ${cfg.configured ? `<button id="tcf-cfg-clear" class="tcf-btn tcf-btn-danger tcf-btn-sm" type="button">清除 Key</button>` : ""}
      </div>
      <div class="tcf-config-hint">
        💡 无 Key 时所有录音跟读与原声对比回放均 <strong>100% 本地可用、零报错</strong>；配置 Azure Speech Key 后自动解锁逐词与 IPA 音素级发音打分（总分 &lt;75 可一键收入错题本）。
      </div>
    </div>
  `;
}

function renderTcfSrsTabHtml() {
  const today = state.tcfSrsToday || {
    due_count: 0,
    new_seen_today: 0,
    daily_new_limit: 20,
    reviewed_today: 0,
    mastered_count: 0,
    total_cards: 0,
  };
  const limitOptions = [20, 40, 50, 80, 100, 130, 150, 200]
    .map((n) => `<option value="${n}"${Number(today.daily_new_limit) === n ? " selected" : ""}>${n} 张/天</option>`)
    .join("");
  const quickLimits = [50, 80, 100, 130]
    .map(
      (n) =>
        `<button class="tcf-speed-btn${Number(today.daily_new_limit) === n ? " active" : ""}" data-tcf-quick-limit="${n}" type="button" title="快捷设为每日 ${n} 张新卡">${n}</button>`
    )
    .join("");
  const themeAllLabel =
    state.tcfSrsSource === "vocab_a1"
      ? "全部连刷（原词 → A1_01..06）"
      : state.tcfSrsSource === "a1_300"
        ? "全部 6 组（A1_01 → A1_06）"
        : "全部 8 大主题混刷";
  const themeOptions = [
    `<option value="all"${state.tcfSrsTheme === "all" ? " selected" : ""}>${themeAllLabel}</option>`,
    ...state.tcfSrsThemes.map(
      (t) => `<option value="${escapeHtml(t.id)}"${state.tcfSrsTheme === t.id ? " selected" : ""}>${escapeHtml(t.title)} (${t.count})</option>`
    ),
  ].join("");

  const controlsHtml = `
    <div class="tcf-srs-controls">
      <div class="tcf-srs-ctrl-row">
        <div class="tcf-pill-switch" role="tablist" aria-label="闪卡数据源">
          <button class="tcf-pill-opt${state.tcfSrsSource === "vocab_a1" ? " active" : ""}" data-tcf-source="vocab_a1" type="button">🚀 生词本 + A1 300 连刷</button>
          <button class="tcf-pill-opt${state.tcfSrsSource === "a1_300" ? " active" : ""}" data-tcf-source="a1_300" type="button">🌱 A1 起飞 300 词</button>
          <button class="tcf-pill-opt${state.tcfSrsSource === "vocab" ? " active" : ""}" data-tcf-source="vocab" type="button">📚 仅我的生词本</button>
          <button class="tcf-pill-opt${state.tcfSrsSource === "tcf" ? " active" : ""}" data-tcf-source="tcf" type="button">🎯 TCF NCLC 5 核心 160</button>
        </div>
        ${
          state.tcfSrsThemes.length > 1
            ? `<select id="tcf-srs-theme" class="tcf-select" aria-label="按主题筛选">${themeOptions}</select>`
            : ""
        }
      </div>
      <div class="tcf-srs-ctrl-row">
        <div class="tcf-pill-switch" role="group" aria-label="闪卡正面学习模式">
          <button class="tcf-pill-opt${state.tcfSrsFrontMode === "smart" ? " active" : ""}" data-tcf-front-mode="smart" type="button" title="新词看字+听音，熟词自动切纯盲听">🧠 智能两步</button>
          <button class="tcf-pill-opt${state.tcfSrsFrontMode === "text" ? " active" : ""}" data-tcf-front-mode="text" type="button" title="所有卡正面显示法语词句与音标（隐藏中文）">👀 新词看字</button>
          <button class="tcf-pill-opt${state.tcfSrsFrontMode === "blind" ? " active" : ""}" data-tcf-front-mode="blind" type="button" title="所有卡正面只播音不显字（考前冲刺）">🎧 纯盲听</button>
        </div>
        <div class="tcf-limit-wrap">
          <span>每日新卡</span>
          <div class="tcf-speed-group" role="group" aria-label="每日新卡上限快切">${quickLimits}</div>
          <select id="tcf-srs-limit" class="tcf-limit-select" aria-label="每日新卡上限">${limitOptions}</select>
        </div>
      </div>
      <div class="tcf-srs-stats-row">
        <div class="tcf-srs-stat-badges">
          <span class="tcf-stat-chip">今日待复习 ${today.due_count ?? 0} 张 · 今日新卡 ${today.new_seen_today ?? 0} / ${today.daily_new_limit ?? 20}</span>
          <span class="tcf-stat-chip green">已掌握 ${today.mastered_count ?? 0} / ${today.total_cards ?? 0}</span>
          <button id="tcf-srs-precache" class="tcf-btn tcf-btn-sm" type="button" title="把当前闪卡队列的法语音频提前缓存到本地硬盘，实现 0 延迟秒播">${state.ttsPrecacheBusy ? `⏹ ${escapeHtml(state.ttsPrecacheLabel || "缓存中…")}` : "⚡ 预缓存音频"}</button>
        </div>
      </div>
    </div>
  `;

  if (state.tcfSrsLoading) {
    return `${controlsHtml}<div class="tcf-card"><div class="loading-state">正在拉取听觉 SRS 队列…</div></div>`;
  }

  const card = state.tcfSrsQueue[state.tcfSrsIdx];
  if (!card) {
    const emptyMsg =
      state.tcfSrsSource === "vocab" && (today.total_cards ?? 0) === 0
        ? "你的生词本里还没有单词，先在课文或 TCF 闪卡里收藏生词，或切回「TCF NCLC 5 核心 160 句块」开刷！"
        : `太棒了！今日已复习 ${today.reviewed_today ?? 0} 次，当前队列全部清零！`;
    return `
      ${controlsHtml}
      <div class="tcf-done-card">
        <div class="tcf-done-icon">🎉</div>
        <h3 class="tcf-done-title">今日听觉队列已完成！</h3>
        <p class="tcf-done-sub">${escapeHtml(emptyMsg)}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
          <button id="tcf-srs-extra" class="tcf-btn tcf-btn-primary" type="button">🔥 继续加练额外新卡</button>
          ${state.tcfSrsSource === "vocab" ? `<button class="tcf-btn" data-tcf-source="tcf" type="button">切回 TCF 核心 160 句块</button>` : ""}
        </div>
      </div>
    `;
  }

  const speedBtns = [0.75, 1, 1.15]
    .map(
      (r) =>
        `<button class="tcf-speed-btn${Math.abs(state.tcfSrsRate - r) < 0.01 ? " active" : ""}" data-tcf-rate="${r}" type="button">${r}×</button>`
    )
    .join("");

  const metaHtml = `
    <div class="tcf-card-meta">
      <div class="tcf-card-tags">
        ${card.theme_title ? `<span class="tcf-tag">${escapeHtml(card.theme_title)}</span>` : ""}
        ${card.level ? `<span class="tcf-tag level">${escapeHtml(card.level)}</span>` : ""}
        <span class="tcf-tag ${card.is_new ? "new-card" : "review-card"}">${card.is_new ? "新卡" : "待复习"}</span>
      </div>
      <span class="tcf-queue-progress">第 ${state.tcfSrsIdx + 1} / ${state.tcfSrsQueue.length} 张</span>
    </div>
  `;

  // FRONT: Smart Two-Step / Text-Visible / Pure Blind Auditory Mode
  if (!state.tcfSrsFlipped) {
    const reps = Number(card.srs?.reps || 0);
    const showFrenchOnFront =
      state.tcfSrsFrontMode === "text" || (state.tcfSrsFrontMode === "smart" && reps === 0);
    const frontCaption = showFrenchOnFront
      ? state.tcfSrsFrontMode === "smart"
        ? "👀 新词看字建联（reps=0）· 看法语词句 + 听音，翻面核对中文意思"
        : "👀 新词看字模式 · 显示法语词句与音标（隐藏中文）"
      : state.tcfSrsFrontMode === "smart"
        ? "🎧 熟词纯盲听检验（reps≥1）· 凭耳朵辨词与理解句意"
        : "🎧 纯听觉盲听阶段 · 请先凭耳朵辨词与理解句意";
    const showSentLine =
      card.sentence_fr && card.sentence_fr.trim().toLowerCase() !== (card.word || "").trim().toLowerCase();

    return `
      ${controlsHtml}
      <div class="tcf-card">
        ${metaHtml}
        <div class="tcf-front-stage">
          <div class="tcf-blind-caption">${frontCaption}</div>
          ${
            showFrenchOnFront
              ? `<div class="tcf-front-preview">
                  <div class="tcf-front-word-row">
                    <span class="tcf-front-word">${tokenizeFrenchHtml(card.word || "")}</span>
                    ${card.pos ? `<span class="tcf-word-pos">${escapeHtml(card.pos)}${card.gender && card.gender !== "—" ? " · " + escapeHtml(card.gender) : ""}</span>` : ""}
                    ${card.ipa ? `<span class="tcf-word-ipa">${escapeHtml(card.ipa)}</span>` : ""}
                  </div>
                  ${showSentLine ? `<div class="tcf-front-sentence">${tokenizeFrenchHtml(card.sentence_fr)}</div>` : ""}
                </div>`
              : ""
          }
          <button id="tcf-srs-play-sent" class="tcf-hero-play${state.tcfPlayingKey === "srs-sentence" ? " playing tcf-play-active" : ""}" data-tcf-playkey="srs-sentence" type="button">
            <span class="tcf-hero-play-icon">🔊</span>
            <span class="tcf-hero-play-lbl">播放整句</span>
          </button>
          <div class="tcf-audio-subrow">
            ${card.speak_word || card.word ? `<button id="tcf-srs-play-word" class="tcf-btn tcf-btn-sm" data-tcf-playkey="srs-word" type="button">▶ 切播核心词 (W)</button>` : ""}
            <div class="tcf-speed-group" role="group" aria-label="闪卡语速">${speedBtns}</div>
          </div>
          <div class="tcf-shortcut-hint">快捷键：<kbd>Space</kbd> 重播整句 · <kbd>W</kbd> 播核心词 · <kbd>Enter</kbd> 翻面核对</div>
          <button id="tcf-srs-flip" class="tcf-btn tcf-btn-primary tcf-flip-cta" type="button">翻面核对 (Enter)</button>
        </div>
      </div>
    `;
  }

  // BACK: Revealed sentence, word/IPA/zh, listening trap, shadowing + Azure assess, SM-2 rating
  const recKey = `srs_${card.id}`;
  const recItem = state.tcfRecordings[recKey];
  const isRecLocal = state.tcfRecActiveKey === recKey && !state.tcfRecAssessMode;
  const isRecAssess = state.tcfRecActiveKey === recKey && state.tcfRecAssessMode;
  const intervals = card.next_intervals || {};
  const azureOn = !!state.tcfSpeechConfig?.configured;

  return `
    ${controlsHtml}
    <div class="tcf-card">
      ${metaHtml}
      <div class="tcf-back-stage">
        <div class="tcf-sentence-box">
          <div class="tcf-sentence-fr">${tokenizeFrenchHtml(card.sentence_fr || card.word || "")}</div>
          ${card.sentence_zh ? `<div class="tcf-sentence-zh">${escapeHtml(card.sentence_zh)}</div>` : ""}
        </div>

        <div class="tcf-word-box">
          <span class="tcf-word-main">${tokenizeFrenchHtml(card.word || "")}</span>
          ${card.pos ? `<span class="tcf-word-pos">${escapeHtml(card.pos)}${card.gender ? " · " + escapeHtml(card.gender) : ""}</span>` : ""}
          ${card.ipa ? `<span class="tcf-word-ipa">${escapeHtml(card.ipa)}</span>` : ""}
          ${card.zh ? `<span class="tcf-word-zh">${escapeHtml(card.zh)}</span>` : ""}
        </div>

        ${
          card.listening_trap
            ? `<div class="tcf-trap-box"><strong>⚠️ 听力陷阱</strong><span>${escapeHtml(card.listening_trap)}</span></div>`
            : ""
        }

        <div class="tcf-shadow-row">
          <button id="tcf-srs-play-sent" class="tcf-btn tcf-btn-sm" data-tcf-playkey="srs-sentence" type="button">▶ 重听整句 (Space)</button>
          ${card.speak_word || card.word ? `<button id="tcf-srs-play-word" class="tcf-btn tcf-btn-sm" data-tcf-playkey="srs-word" type="button">▶ 重听词 (W)</button>` : ""}
          <div class="tcf-speed-group" role="group" aria-label="闪卡语速">${speedBtns}</div>
          <button class="tcf-btn tcf-btn-sm${isRecLocal ? " recording" : ""}" data-tcf-rec="${escapeHtml(recKey)}" type="button">${isRecLocal ? "■ 停止录音" : "🎙️ 录音跟读"}</button>
          ${
            azureOn
              ? `<button class="tcf-btn tcf-btn-sm tcf-btn-amber${isRecAssess ? " recording" : ""}" data-tcf-assess-key="${escapeHtml(recKey)}" data-tcf-assess-text="${escapeHtml(card.sentence_fr || card.word || "")}" type="button">${isRecAssess ? "■ 停止并打分" : "🎙️ 录音打分"}</button>`
              : ""
          }
        </div>

        ${
          recItem
            ? `<div class="tcf-rec-audio-wrap"><span class="tcf-subtitle">你的跟读录音：</span><audio controls src="${escapeHtml(recItem.url)}"></audio></div>`
            : ""
        }

        ${renderPronAssessmentHtml(recKey)}

        <div class="tcf-rating-grid">
          <button class="tcf-rate-btn r1" data-tcf-rate-score="1" ${state.tcfSrsBusy ? "disabled" : ""} type="button">
            <span class="tcf-rate-title">1 忘了</span>
            <span class="tcf-rate-sub">${escapeHtml(intervals["1"] || "1 分钟后")}</span>
          </button>
          <button class="tcf-rate-btn r2" data-tcf-rate-score="2" ${state.tcfSrsBusy ? "disabled" : ""} type="button">
            <span class="tcf-rate-title">2 模糊</span>
            <span class="tcf-rate-sub">${escapeHtml(intervals["2"] || "1 天")}</span>
          </button>
          <button class="tcf-rate-btn r3" data-tcf-rate-score="3" ${state.tcfSrsBusy ? "disabled" : ""} type="button">
            <span class="tcf-rate-title">3 记住</span>
            <span class="tcf-rate-sub">${escapeHtml(intervals["3"] || "3 天")}</span>
          </button>
          <button class="tcf-rate-btn r4" data-tcf-rate-score="4" ${state.tcfSrsBusy ? "disabled" : ""} type="button">
            <span class="tcf-rate-title">4 秒懂</span>
            <span class="tcf-rate-sub">${escapeHtml(intervals["4"] || "6 天")}</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderTcfWorkbenchHtml(recKey, { phaseBadge = "", showNextPhaseBtn = false } = {}) {
  const isRec = state.tcfRecActiveKey === recKey && !state.tcfRecAssessMode;
  const recItem = state.tcfRecordings[recKey];
  const warnCls = state.tcfTimerSeconds === 0 ? "danger" : state.tcfTimerSeconds <= 30 ? "warn" : "";

  return `
    <div class="tcf-workbench">
      <div class="tcf-wb-row">
        <div class="tcf-timer-block">
          ${phaseBadge ? `<span class="tcf-timer-badge${state.tcfSpeakTab === "t2" && state.tcfT2Phase === 2 ? " phase2" : ""}">${escapeHtml(phaseBadge)}</span>` : ""}
          <span id="tcf-timer-display" class="tcf-timer-display ${warnCls}">${formatTcfClock(state.tcfTimerSeconds)}</span>
          <div class="tcf-wb-controls">
            ${
              state.tcfTimerRunning
                ? `<button id="tcf-timer-pause" class="tcf-btn tcf-btn-sm tcf-btn-amber" type="button">⏸ 暂停</button>`
                : `<button id="tcf-timer-start" class="tcf-btn tcf-btn-sm tcf-btn-primary" type="button">▶ 开始计时</button>`
            }
            <button id="tcf-timer-reset" class="tcf-btn tcf-btn-sm" type="button">↻ 重置</button>
            ${showNextPhaseBtn ? `<button id="tcf-t2-next-phase" class="tcf-btn tcf-btn-sm tcf-btn-green" type="button">立即进入提问 →</button>` : ""}
          </div>
        </div>
        <div class="tcf-wb-controls">
          <button class="tcf-btn tcf-btn-sm${isRec ? " recording" : " tcf-btn-danger"}" data-tcf-rec="${escapeHtml(recKey)}" type="button">
            <span class="tcf-rec-dot"></span>
            <span>${isRec ? "■ 停止录音" : "● 开始录音"}</span>
          </button>
        </div>
      </div>
      ${
        recItem
          ? `<div class="tcf-rec-audio-wrap"><span class="tcf-subtitle">本次口语演练录音：</span><audio controls src="${escapeHtml(recItem.url)}"></audio></div>`
          : ""
      }
    </div>
  `;
}

function renderAssessBtnHtml(assessKey, refText) {
  if (!state.tcfSpeechConfig?.configured || !refText) return "";
  const isRec = state.tcfRecActiveKey === assessKey && state.tcfRecAssessMode;
  return `<button class="tcf-btn tcf-btn-sm tcf-btn-amber${isRec ? " recording" : ""}" data-tcf-assess-key="${escapeHtml(assessKey)}" data-tcf-assess-text="${escapeHtml(refText)}" type="button">${isRec ? "■ 停止并打分" : "🎙️ 录音打分"}</button>`;
}

function splitFrenchSentences(text) {
  const clean = String(text || "").trim();
  if (!clean) return [];
  const matches = clean.match(/[^.!?…]+[.!?…]+(?:\s|$)|[^.!?…]+$/g);
  return (matches || [clean]).map((s) => s.trim()).filter(Boolean);
}

function renderTcfSpeakingTabHtml() {
  if (state.tcfSpeakingLoading || !state.tcfSpeakingPack) {
    return `<div class="tcf-card"><div class="loading-state">正在加载 TCF 口语 T1 / T2 / T3 演练题库…</div></div>`;
  }
  const pack = state.tcfSpeakingPack;
  const subTabsHtml = `
    <div class="tcf-subtabs" role="tablist">
      <button class="tcf-subtab${state.tcfSpeakTab === "t1" ? " active" : ""}" data-tcf-speaktab="t1" type="button">Tâche 1 · 引导对话 (2:00)</button>
      <button class="tcf-subtab${state.tcfSpeakTab === "t2" ? " active" : ""}" data-tcf-speaktab="t2" type="button">Tâche 2 · 信息提问 (2:00 + 3:30)</button>
      <button class="tcf-subtab${state.tcfSpeakTab === "t3" ? " active" : ""}" data-tcf-speaktab="t3" type="button">Tâche 3 · 观点论述 (4:30)</button>
    </div>
  `;

  // ---------- Tâche 1 ----------
  if (state.tcfSpeakTab === "t1") {
    const t1 = pack.tache1 || {};
    const introChunks = t1.yaoxuan_intro_chunks || [];
    const qs = t1.follow_up_questions || [];
    const idx = Math.max(0, Math.min(state.tcfT1Idx, Math.max(0, qs.length - 1)));
    const q = qs[idx] || {};
    const recKey = `t1_${q.id || idx}`;
    const sampleAssessKey = `t1_sample_${q.id || idx}`;

    return `
      ${subTabsHtml}
      ${t1.strategy ? `<div class="tcf-strategy-bar"><strong>🎯 T1 策略：</strong>${escapeHtml(t1.strategy)}</div>` : ""}

      <button id="tcf-t1-intro-toggle" class="tcf-collapse-btn" type="button">
        <span>📦 个人自然介绍弹药库（${introChunks.length} 段）</span>
        <span>${state.tcfT1IntroOpen ? "收起 ▴" : "展开 ▾"}</span>
      </button>
      ${
        state.tcfT1IntroOpen
          ? `<div class="tcf-collapse-body"><div class="tcf-chunk-list">${introChunks
              .map((c, i) => {
                const aKey = `t1_intro_${i}`;
                return `
                  <div class="tcf-chunk-item">
                    <div class="tcf-chunk-head">
                      <span class="tcf-chunk-label">${escapeHtml(c.label || `段落 ${i + 1}`)}</span>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button class="tcf-btn tcf-btn-sm" data-tcf-tts="${escapeHtml(c.fr)}" data-tcf-playkey="t1-intro-${i}" type="button">▶ TTS 跟读</button>
                        ${renderAssessBtnHtml(aKey, c.fr)}
                      </div>
                    </div>
                    <div class="tcf-chunk-fr">${tokenizeFrenchHtml(c.fr || "")}</div>
                    <div class="tcf-chunk-zh">${escapeHtml(c.zh || "")}</div>
                    ${renderPronAssessmentHtml(aKey)}
                  </div>
                `;
              })
              .join("")}</div></div>`
          : ""
      }

      <div class="tcf-panel">
        <div class="tcf-panel-head">
          <h3 class="tcf-panel-title">🎤 考官随机追问（${idx + 1} / ${qs.length}）</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button id="tcf-t1-rand" class="tcf-btn tcf-btn-sm tcf-btn-amber" type="button">🎲 随机抽一题</button>
            <button id="tcf-t1-prev" class="tcf-btn tcf-btn-sm" ${idx <= 0 ? "disabled" : ""} type="button">‹ 上一题</button>
            <button id="tcf-t1-next" class="tcf-btn tcf-btn-sm" ${idx >= qs.length - 1 ? "disabled" : ""} type="button">下一题 ›</button>
          </div>
        </div>

        <div class="tcf-examiner-box">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <button class="tcf-btn tcf-btn-primary" data-tcf-tts="${escapeHtml(q.examiner_fr || "")}" data-tcf-playkey="t1-examiner" type="button">🔊 播放考官提问</button>
            <button id="tcf-t1-show-prompt" class="tcf-btn tcf-btn-sm" type="button">${state.tcfT1ShowPrompt ? "🙈 隐藏考官原话" : "👁 显示考官原话"}</button>
          </div>
          ${
            state.tcfT1ShowPrompt
              ? `<div style="margin-top:12px;"><div class="tcf-chunk-fr">${tokenizeFrenchHtml(q.examiner_fr || "")}</div><div class="tcf-chunk-zh">${escapeHtml(q.examiner_zh || "")}</div></div>`
              : `<div class="tcf-blind-mask">🎧 盲听模式已开启 · 先点「🔊 播放考官提问」听清问题并作答，听不清再点「👁 显示考官原话」</div>`
          }
        </div>

        ${renderTcfWorkbenchHtml(recKey, { phaseBadge: "T1 引导对话 · 2:00" })}

        <button id="tcf-t1-model-toggle" class="tcf-collapse-btn" type="button" style="margin-bottom:0;">
          <span>📖 展开参考示范答法</span>
          <span>${state.tcfT1ModelOpen ? "收起 ▴" : "展开 ▾"}</span>
        </button>
        ${
          state.tcfT1ModelOpen
            ? `<div class="tcf-collapse-body" style="margin-top:8px;margin-bottom:0;">
                <div class="tcf-chunk-head">
                  <span class="tcf-chunk-label">NCLC 5 地道参考答法</span>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="tcf-btn tcf-btn-sm" data-tcf-tts="${escapeHtml(q.sample_answer_fr || "")}" data-tcf-playkey="t1-sample" type="button">▶ TTS 跟读</button>
                    ${renderAssessBtnHtml(sampleAssessKey, q.sample_answer_fr)}
                  </div>
                </div>
                <div class="tcf-chunk-fr">${tokenizeFrenchHtml(q.sample_answer_fr || "")}</div>
                <div class="tcf-chunk-zh">${escapeHtml(q.sample_answer_zh || "")}</div>
                ${renderPronAssessmentHtml(sampleAssessKey)}
              </div>`
            : ""
        }
      </div>
    `;
  }

  // ---------- Tâche 2 ----------
  if (state.tcfSpeakTab === "t2") {
    const t2 = pack.tache2 || {};
    const dims = t2.seven_universal_dimensions || [];
    const scenarios = t2.scenarios || [];
    const idx = Math.max(0, Math.min(state.tcfT2Idx, Math.max(0, scenarios.length - 1)));
    const sc = scenarios[idx] || {};
    const isTu = String(sc.register || "").toLowerCase().includes("tu");
    const recKey = `t2_${sc.id || idx}`;

    const scOptions = scenarios
      .map((s, i) => `<option value="${i}"${i === idx ? " selected" : ""}>${i + 1}. ${escapeHtml(s.title)} (${escapeHtml(s.register || "")})</option>`)
      .join("");

    return `
      ${subTabsHtml}
      ${t2.strategy ? `<div class="tcf-strategy-bar"><strong>🎯 T2 策略：</strong>${escapeHtml(t2.strategy)}</div>` : ""}

      <button id="tcf-t2-dim-toggle" class="tcf-collapse-btn" type="button">
        <span>🧰 7 大万能提问维度速查抽屉（vous 正式 / tu 熟悉）</span>
        <span>${state.tcfT2DimOpen ? "收起 ▴" : "展开 ▾"}</span>
      </button>
      ${
        state.tcfT2DimOpen
          ? `<div class="tcf-collapse-body">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                <span class="tcf-subtitle">切换语域后点击任意句型即可听读</span>
                <div class="tcf-pill-switch">
                  <button class="tcf-pill-opt${state.tcfT2DimReg === "vous" ? " active" : ""}" data-tcf-dimreg="vous" type="button">vous 正式</button>
                  <button class="tcf-pill-opt${state.tcfT2DimReg === "tu" ? " active" : ""}" data-tcf-dimreg="tu" type="button">tu 熟悉</button>
                </div>
              </div>
              <div class="tcf-dim-grid">
                ${dims
                  .map((d, di) => {
                    const lines = d[state.tcfT2DimReg] || [];
                    return `
                      <div class="tcf-dim-card">
                        <div class="tcf-dim-title">${escapeHtml(d.dimension || "")}</div>
                        ${lines
                          .map(
                            (line, li) => `
                              <div class="tcf-dim-line">
                                <span>${tokenizeFrenchHtml(line)}</span>
                                <button class="tcf-btn tcf-btn-sm" data-tcf-tts="${escapeHtml(line)}" data-tcf-playkey="t2-dim-${di}-${li}" type="button">▶</button>
                              </div>
                            `
                          )
                          .join("")}
                      </div>
                    `;
                  })
                  .join("")}
              </div>
            </div>`
          : ""
      }

      <div class="tcf-panel">
        <div class="tcf-panel-head">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:200px;">
            <select id="tcf-t2-select" class="tcf-select" style="max-width:340px;">${scOptions}</select>
            <span class="tcf-tag ${isTu ? "tu" : "vous"}">${isTu ? "tu 熟悉语域" : "vous 正式语域"}</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button id="tcf-t2-rand" class="tcf-btn tcf-btn-sm tcf-btn-amber" type="button">🎲 随机场景</button>
            <button id="tcf-t2-prev" class="tcf-btn tcf-btn-sm" ${idx <= 0 ? "disabled" : ""} type="button">‹</button>
            <button id="tcf-t2-next" class="tcf-btn tcf-btn-sm" ${idx >= scenarios.length - 1 ? "disabled" : ""} type="button">›</button>
          </div>
        </div>

        <div class="tcf-examiner-box">
          <div class="tcf-chunk-fr">${tokenizeFrenchHtml(sc.prompt_fr || "")}</div>
          <div class="tcf-chunk-zh" style="margin-bottom:10px;">${escapeHtml(sc.prompt_zh || "")}</div>
          ${
            sc.opening_fr
              ? `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-top:10px;border-top:1px dashed var(--border);">
                  <div><span class="tcf-chunk-label">开场白：</span><span class="tcf-chunk-fr" style="font-size:14px;">${tokenizeFrenchHtml(sc.opening_fr)}</span></div>
                  <button class="tcf-btn tcf-btn-sm" data-tcf-tts="${escapeHtml(sc.opening_fr)}" data-tcf-playkey="t2-open" type="button">▶ 听开场白</button>
                </div>`
              : ""
          }
        </div>

        ${renderTcfWorkbenchHtml(recKey, {
          phaseBadge: state.tcfT2Phase === 1 ? "阶段 1 · 2:00 准备" : "阶段 2 · 3:30 提问录音",
          showNextPhaseBtn: state.tcfT2Phase === 1,
        })}

        <button id="tcf-t2-model-toggle" class="tcf-collapse-btn" type="button" style="margin-bottom:0;">
          <span>📖 ${(sc.questions || []).length} 个高频参考问句</span>
          <span>${state.tcfT2ModelOpen ? "收起 ▴" : "展开 ▾"}</span>
        </button>
        ${
          state.tcfT2ModelOpen
            ? `<div class="tcf-collapse-body" style="margin-top:8px;margin-bottom:0;"><div class="tcf-chunk-list">
                ${(sc.questions || [])
                  .map((qItem, qi) => {
                    const aKey = `t2_q_${sc.id || idx}_${qi}`;
                    return `
                      <div class="tcf-chunk-item">
                        <div class="tcf-chunk-head">
                          <span class="tcf-chunk-label">问句 ${qi + 1}</span>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button class="tcf-btn tcf-btn-sm" data-tcf-tts="${escapeHtml(qItem.fr || "")}" data-tcf-playkey="t2-q-${qi}" type="button">▶ 听示范</button>
                            ${renderAssessBtnHtml(aKey, qItem.fr)}
                          </div>
                        </div>
                        <div class="tcf-chunk-fr">${tokenizeFrenchHtml(qItem.fr || "")}</div>
                        <div class="tcf-chunk-zh">${escapeHtml(qItem.zh || "")}</div>
                        ${renderPronAssessmentHtml(aKey)}
                      </div>
                    `;
                  })
                  .join("")}
              </div></div>`
            : ""
        }
      </div>
    `;
  }

  // ---------- Tâche 3 ----------
  const t3 = pack.tache3 || {};
  const frames = t3.five_step_frame || [];
  const reasons = t3.twelve_universal_reasons || [];
  const topics = t3.topics || [];
  const idx = Math.max(0, Math.min(state.tcfT3Idx, Math.max(0, topics.length - 1)));
  const tp = topics[idx] || {};
  const recKey = `t3_${tp.id || idx}`;
  const modelSents = splitFrenchSentences(tp.model_b1_fr || "");

  const tpOptions = topics
    .map((t, i) => `<option value="${i}"${i === idx ? " selected" : ""}>${i + 1}. [${escapeHtml(t.theme || "辩论")}] ${escapeHtml((t.prompt_zh || t.prompt_fr || "").slice(0, 28))}</option>`)
    .join("");

  return `
    ${subTabsHtml}
    ${t3.strategy ? `<div class="tcf-strategy-bar"><strong>🎯 T3 策略：</strong>${escapeHtml(t3.strategy)}</div>` : ""}

    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
      <span class="tcf-subtitle">${state.tcfT3ExamMode ? "模拟考模式已开启：全部辅助框架与万能积木已隐藏" : "练习模式：可按需展开五段保命结构与 12 个万能理由积木"}</span>
      <button id="tcf-t3-exam-toggle" class="tcf-exam-toggle${state.tcfT3ExamMode ? " active" : ""}" type="button">
        <span>${state.tcfT3ExamMode ? "🎯 模拟考模式：开启中" : "🎯 模拟考模式（隐藏辅助）"}</span>
      </button>
    </div>

    ${
      !state.tcfT3ExamMode
        ? `
          <button id="tcf-t3-frame-toggle" class="tcf-collapse-btn" type="button">
            <span>🧱 五段保命结构（${frames.length} 步）</span>
            <span>${state.tcfT3FrameOpen ? "收起 ▴" : "展开 ▾"}</span>
          </button>
          ${
            state.tcfT3FrameOpen
              ? `<div class="tcf-collapse-body"><div class="tcf-chunk-list">${frames
                  .map(
                    (f, fi) => `
                      <div class="tcf-chunk-item">
                        <div class="tcf-chunk-head">
                          <span class="tcf-chunk-label">${escapeHtml(f.step || `步骤 ${fi + 1}`)}</span>
                          <button class="tcf-btn tcf-btn-sm" data-tcf-tts="${escapeHtml(f.fr || "")}" data-tcf-playkey="t3-frame-${fi}" type="button">▶ TTS</button>
                        </div>
                        <div class="tcf-chunk-fr">${tokenizeFrenchHtml(f.fr || "")}</div>
                        <div class="tcf-chunk-zh">${escapeHtml(f.zh || "")}</div>
                      </div>
                    `
                  )
                  .join("")}</div></div>`
              : ""
          }

          <button id="tcf-t3-reasons-toggle" class="tcf-collapse-btn" type="button">
            <span>🧩 12 个万能理由积木</span>
            <span>${state.tcfT3ReasonsOpen ? "收起 ▴" : "展开 ▾"}</span>
          </button>
          ${
            state.tcfT3ReasonsOpen
              ? `<div class="tcf-collapse-body"><div class="tcf-reasons-grid">${reasons
                  .map(
                    (r, ri) => `
                      <div class="tcf-chunk-item">
                        <div class="tcf-chunk-head">
                          <span class="tcf-tag">${escapeHtml(r.tag || `理由 ${ri + 1}`)}</span>
                          <button class="tcf-btn tcf-btn-sm" data-tcf-tts="${escapeHtml(r.fr || "")}" data-tcf-playkey="t3-reason-${ri}" type="button">▶</button>
                        </div>
                        <div class="tcf-chunk-fr" style="font-size:13.5px;">${tokenizeFrenchHtml(r.fr || "")}</div>
                        <div class="tcf-chunk-zh">${escapeHtml(r.zh || "")}</div>
                      </div>
                    `
                  )
                  .join("")}</div></div>`
              : ""
          }
        `
        : ""
    }

    <div class="tcf-panel">
      <div class="tcf-panel-head">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:200px;">
          <select id="tcf-t3-select" class="tcf-select" style="max-width:340px;">${tpOptions}</select>
          ${tp.theme ? `<span class="tcf-tag">${escapeHtml(tp.theme)}</span>` : ""}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button id="tcf-t3-rand" class="tcf-btn tcf-btn-sm tcf-btn-amber" type="button">🎲 随机抽题</button>
          <button id="tcf-t3-prev" class="tcf-btn tcf-btn-sm" ${idx <= 0 ? "disabled" : ""} type="button">‹</button>
          <button id="tcf-t3-next" class="tcf-btn tcf-btn-sm" ${idx >= topics.length - 1 ? "disabled" : ""} type="button">›</button>
        </div>
      </div>

      <div class="tcf-examiner-box">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <span class="tcf-chunk-label">辩论题目（${idx + 1} / ${topics.length}）</span>
          <button class="tcf-btn tcf-btn-sm tcf-btn-primary" data-tcf-tts="${escapeHtml(tp.prompt_fr || "")}" data-tcf-playkey="t3-prompt" type="button">🔊 考官念题</button>
        </div>
        <div class="tcf-chunk-fr">${tokenizeFrenchHtml(tp.prompt_fr || "")}</div>
        <div class="tcf-chunk-zh">${escapeHtml(tp.prompt_zh || "")}</div>
      </div>

      ${renderTcfWorkbenchHtml(recKey, { phaseBadge: "T3 观点论述 · 4:30" })}

      <button id="tcf-t3-model-toggle" class="tcf-collapse-btn" type="button" style="margin-bottom:0;">
        <span>📖 展开 B1 示范稿（逐句跟读对照 · ${modelSents.length} 句）</span>
        <span>${state.tcfT3ModelOpen ? "收起 ▴" : "展开 ▾"}</span>
      </button>
      ${
        state.tcfT3ModelOpen
          ? `<div class="tcf-collapse-body" style="margin-top:8px;margin-bottom:0;">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                <span class="tcf-subtitle">点击任意句卡逐句跟读，或整篇连听</span>
                <button class="tcf-btn tcf-btn-sm tcf-btn-primary" data-tcf-tts="${escapeHtml(tp.model_b1_fr || "")}" data-tcf-playkey="t3-model-all" type="button">🔊 整篇示范朗读</button>
              </div>
              <div class="tcf-chunk-list">
                ${modelSents
                  .map((sent, si) => {
                    const aKey = `t3_s_${tp.id || idx}_${si}`;
                    return `
                      <div class="tcf-chunk-item" style="padding:10px 12px;">
                        <div class="tcf-model-sent" style="padding:0;border:none;background:transparent;">
                          <div class="tcf-model-sent-text">${tokenizeFrenchHtml(sent)}</div>
                          <div style="display:flex;gap:5px;flex-shrink:0;flex-wrap:wrap;">
                            <button class="tcf-btn tcf-btn-sm" data-tcf-tts="${escapeHtml(sent)}" data-tcf-playkey="t3-sent-${si}" type="button">▶ 跟读</button>
                            ${renderAssessBtnHtml(aKey, sent)}
                          </div>
                        </div>
                        ${renderPronAssessmentHtml(aKey)}
                      </div>
                    `;
                  })
                  .join("")}
              </div>
            </div>`
          : ""
      }
    </div>
  `;
}

/* ---------- Tab C: Daily Plan, 29-Day Sprint & Roadmap ---------- */
async function fetchTcfProgress() {
  state.tcfProgressLoading = true;
  if (state.dailyPlanMode) renderDailyPlanPanePreserveScroll();
  try {
    const res = await fetch("/api/tcf/progress");
    const data = await res.json();
    if (data && data.ok) {
      state.tcfProgressData = {
        roadmap: data.roadmap || {},
        progress: data.progress || {},
        summary: data.summary || {},
      };
      const today = data.summary?.today_date || new Date().toISOString().slice(0, 10);
      if (!state.tcfSelectedDate) state.tcfSelectedDate = today;
      if (!state.tcfExamDraft.date) state.tcfExamDraft.date = today;
    } else {
      showToast("加载进度数据失败");
    }
  } catch (err) {
    showToast(`加载进度失败：${err.message || err}`);
  } finally {
    state.tcfProgressLoading = false;
    if (state.dailyPlanMode) renderDailyPlanPanePreserveScroll();
  }
}

async function postTcfProgress(payload, { silent = false, toastMsg = "" } = {}) {
  try {
    const res = await fetch("/api/tcf/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data && data.ok) {
      if (!state.tcfProgressData) {
        await fetchTcfProgress();
      } else {
        state.tcfProgressData.progress = data.progress || state.tcfProgressData.progress;
        state.tcfProgressData.summary = data.summary || state.tcfProgressData.summary;
        if (state.dailyPlanMode) {
          renderDailyPlanPanePreserveScroll();
        }
      }
      if (!silent && toastMsg) showToast(toastMsg);
      return true;
    }
    if (!silent) showToast(data?.error || "保存失败");
    return false;
  } catch (err) {
    if (!silent) showToast(`保存失败：${err.message || err}`);
    return false;
  }
}

async function copyTcfProgressMarkdown() {
  try {
    const res = await fetch("/api/tcf/progress/export-md");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast("✅ 已复制进度摘要 Markdown，可直接发给法语私教复盘！");
  } catch (err) {
    showToast(`复制失败：${err.message || err}`);
  }
}

function calcTcfNclcLevel(skill, rawVal, scoreTable) {
  if (rawVal === null || rawVal === undefined || String(rawVal).trim() === "") return null;
  const val = Number(rawVal);
  if (!Number.isFinite(val)) return null;
  if (val <= 0) return 0;
  const bands = (scoreTable && scoreTable[skill]) || [];
  if (!bands.length) return null;
  for (const b of bands) {
    if (val >= Number(b.min) && val <= Number(b.max)) return Number(b.nclc);
  }
  const last = bands[bands.length - 1];
  if (val > Number(last.max)) return Number(last.nclc);
  return Math.max(0, Number(bands[0].nclc) - 1);
}

function renderTcfNclcPillHtml(skill, level) {
  if (level === null || level === undefined) {
    return `<span class="tcf-nclc-pill">${escapeHtml(skill)} —</span>`;
  }
  const cls = level >= 7 ? "lvl-7" : level >= 5 ? "lvl-5" : "lvl-low";
  return `<span class="tcf-nclc-pill ${cls}">${escapeHtml(skill)} NCLC ${level}</span>`;
}

async function handleTcfQuickAction(action) {
  if (!action || action === "none") return;
  if (action === "open_reader") {
    exitAllStudiosToTextbook();
    return;
  }
  if (action === "open_mistakes") {
    switchSidebarTab("mistakes");
    showToast("已展开左侧错题本");
    return;
  }
  if (action === "open_tcf_roadmap") {
    state.tcfProgressSubTab = "roadmap";
    if (state.dailyPlanMode) {
      renderDailyPlanPane();
    } else {
      await openDailyPlan();
    }
    return;
  }
  if (action === "open_tcf_srs") {
    state.tcfTab = "srs";
    await openTcfSprint();
    return;
  }
  if (action === "open_tcf_speaking_t1" || action === "open_tcf_speaking_t2" || action === "open_tcf_speaking_t3") {
    const sub = action.endsWith("t1") ? "t1" : action.endsWith("t2") ? "t2" : "t3";
    state.tcfTab = "speaking";
    state.tcfSpeakTab = sub;
    if (sub === "t2") state.tcfT2Phase = 1;
    state.tcfTimerSeconds = getDefaultTimerSecondsForSpeakTab();
    await openTcfSprint();
  }
}

function getDeadlineCardClass(dl) {
  if (dl.id === "dl_nclc5_stretch") return "is-stretch";
  if (dl.id === "dl_job_start") return "is-job";
  if (dl.id === "dl_nclc7_target") return "is-nclc7";
  if (dl.id === "dl_sowp_expiry" || dl.type === "hard_deadline") return "is-hardline";
  if (dl.type === "decision") return "is-decision";
  return "";
}

function formatDaysLeftText(days) {
  if (days === null || days === undefined) return "—";
  if (days === 0) return "就是今天";
  if (days < 0) return `已过 ${Math.abs(days)} 天`;
  return `还有 ${days} 天`;
}

function renderTcfDailyTrackerHtml(roadmap, progress, summary) {
  const todayDate = summary.today_date || new Date().toISOString().slice(0, 10);
  const selectedDate = state.tcfSelectedDate || todayDate;
  const templates = roadmap.daily_templates || [];
  const dailyLogs = progress.daily_logs || {};
  const dayLog = dailyLogs[selectedDate] || {};
  const activeTplId = dayLog.template_id || progress.active_template_id || (templates[0]?.id || "tpl_phase_a");
  const tpl = templates.find((t) => t.id === activeTplId) || templates[0] || { id: activeTplId, name: "默认模板", blocks: [] };
  const checkedSet = new Set(dayLog.checked_blocks || []);
  const hoursVal = dayLog.hours !== undefined && dayLog.hours !== null ? dayLog.hours : 0;
  const reflectionVal = dayLog.reflection || "";
  const blocks = tpl.blocks || [];

  return `
    <div class="tcf-card">
      <div class="tcf-daily-toolbar">
        <div class="tcf-daily-date-group">
          <label for="tcf-daily-date">打卡日期</label>
          <input id="tcf-daily-date" class="tcf-input" type="date" value="${escapeHtml(selectedDate)}" />
          ${selectedDate !== todayDate ? `<button id="tcf-daily-today" class="tcf-btn tcf-btn-sm" type="button">回到今天</button>` : ""}
        </div>
        <div class="tcf-tpl-pills" role="group" aria-label="每日模板切换">
          ${templates
            .map(
              (t) => `
            <button class="tcf-tpl-pill${t.id === tpl.id ? " active" : ""}" data-tcf-tpl="${escapeHtml(t.id)}" type="button">
              ${escapeHtml(t.name)}${t.target_hours ? ` · ${t.target_hours}h` : ""}
            </button>`
            )
            .join("")}
        </div>
      </div>

      <div class="tcf-block-list">
        ${blocks
          .map((blk) => {
            const isChecked = checkedSet.has(blk.id);
            const hasQuick = blk.quick_action && blk.quick_action !== "none";
            return `
            <div class="tcf-block-card${isChecked ? " done" : ""}">
              <label class="tcf-block-main">
                <input class="tcf-block-chk" type="checkbox" data-tcf-block-chk="${escapeHtml(blk.id)}"${isChecked ? " checked" : ""} />
                <div class="tcf-block-body">
                  <div class="tcf-block-title-row">
                    <span class="tcf-block-min">${Number(blk.minutes || 0)} min</span>
                    <span class="tcf-block-title">${escapeHtml(blk.title || "")}</span>
                  </div>
                  ${blk.detail ? `<div class="tcf-block-detail">${escapeHtml(blk.detail)}</div>` : ""}
                </div>
              </label>
              ${
                hasQuick
                  ? `<button class="tcf-quick-btn" data-tcf-quick-action="${escapeHtml(blk.quick_action)}" type="button">去练习 →</button>`
                  : ""
              }
            </div>`;
          })
          .join("")}
      </div>

      <div class="tcf-daily-footer">
        <div class="tcf-hours-group">
          <label for="tcf-daily-hours">实际投入小时数（h）</label>
          <div class="tcf-hours-row">
            <input id="tcf-daily-hours" class="tcf-input tcf-hours-input" type="number" min="0" max="24" step="0.1" value="${escapeHtml(String(hoursVal))}" />
            <button id="tcf-hours-estimate" class="tcf-btn tcf-btn-sm" type="button" title="根据当前已勾选时间块自动换算小时">⏱ 按已勾选估算</button>
            <button id="tcf-hours-plus" class="tcf-btn tcf-btn-sm" type="button">+0.5h</button>
          </div>
        </div>
        <div class="tcf-reflect-group">
          <label for="tcf-daily-reflection">今日一句复盘（卡壳点 / 明日调整）</label>
          <input id="tcf-daily-reflection" class="tcf-input" type="text" value="${escapeHtml(reflectionVal)}" placeholder="例：盲听第 2 遍听出连诵，明天加练 2 组 T2 租房提问…" />
        </div>
        <button id="tcf-daily-save" class="tcf-btn tcf-btn-primary" type="button">💾 保存今日打卡</button>
      </div>
    </div>
  `;
}

function renderTcfSprintBoardHtml(roadmap, progress, summary) {
  const todayDate = summary.today_date || new Date().toISOString().slice(0, 10);
  const plan = roadmap.daily_sprint_plan || [];
  const sprintDays = progress.sprint_days || {};
  const phaseLabelMap = { phase_a: "阶段 A", phase_b: "阶段 B", phase_c: "阶段 C", phase_d: "阶段 D" };

  return `
    <div class="tcf-card tcf-sprint-header">
      <div class="tcf-sprint-header-top">
        <div class="tcf-sprint-stat-text">
          阶段一总进度：已完成 <strong>${summary.sprint_completed_tasks || 0} / ${summary.sprint_total_tasks || 0}</strong> 项任务（${summary.sprint_pct || 0}%）· 已完结 <strong>${summary.sprint_completed_days || 0} / ${summary.sprint_total_days || plan.length}</strong> 天
        </div>
        <button id="tcf-sprint-jump-today" class="tcf-btn tcf-btn-primary tcf-btn-sm" type="button">📍 定位到今天</button>
      </div>
      <div class="tcf-progress-bar">
        <div class="tcf-progress-fill" style="width:${Math.min(100, Math.max(0, Number(summary.sprint_pct || 0)))}%"></div>
      </div>
    </div>

    <div class="tcf-sprint-grid">
      ${plan
        .map((dayItem) => {
          const dkey = String(dayItem.date || "");
          const sd = sprintDays[dkey] || {};
          const checkedArr = (sd.checked_tasks || []).map((n) => Number(n));
          const checkedSet = new Set(checkedArr);
          const tasks = dayItem.tasks || [];
          const allTasksChecked = tasks.length > 0 && tasks.every((_, i) => checkedSet.has(i));
          const isDone = !!sd.done || allTasksChecked;
          const isToday = dkey === todayDate;
          const phaseText = phaseLabelMap[dayItem.phase] || dayItem.phase || "";

          return `
          <div id="tcf-sprint-day-${escapeHtml(dkey)}" class="tcf-sprint-card${isToday ? " is-today" : ""}${isDone ? " is-done" : ""}">
            <div class="tcf-sprint-card-head">
              <div class="tcf-sprint-meta">
                <span class="tcf-day-badge">Day ${escapeHtml(String(dayItem.day))}</span>
                <span class="tcf-sprint-date">${escapeHtml(dkey)}</span>
                ${phaseText ? `<span class="tcf-phase-tag">${escapeHtml(phaseText)}</span>` : ""}
                ${isToday ? `<span class="tcf-today-badge">今天</span>` : ""}
              </div>
              <button class="tcf-btn tcf-btn-sm${isDone ? " tcf-btn-green" : ""}" data-tcf-sprint-done="${escapeHtml(dkey)}" type="button">
                ${isDone ? "✓ 本日已完成" : "✓ 标记本日完成"}
              </button>
            </div>
            <h4 class="tcf-sprint-title">${escapeHtml(dayItem.title || "")}</h4>
            <div class="tcf-sprint-tasks">
              ${tasks
                .map((taskText, idx) => {
                  const isChk = checkedSet.has(idx);
                  return `
                  <label class="tcf-sprint-task${isChk ? " checked" : ""}">
                    <input type="checkbox" data-tcf-sprint-task-date="${escapeHtml(dkey)}" data-tcf-sprint-task-idx="${idx}"${isChk ? " checked" : ""} />
                    <span>${escapeHtml(taskText)}</span>
                  </label>`;
                })
                .join("")}
            </div>
            <div class="tcf-sprint-note-row">
              <input class="tcf-input tcf-sprint-note-input" type="text" data-tcf-sprint-note="${escapeHtml(dkey)}" value="${escapeHtml(sd.note || "")}" placeholder="临时调速备注 / 卡壳记录…" />
              <button class="tcf-btn tcf-btn-sm" data-tcf-sprint-note-save="${escapeHtml(dkey)}" type="button">保存</button>
            </div>
          </div>`;
        })
        .join("")}
    </div>
  `;
}

function renderTcfExamPreviewInnerHtml(draft, scoreTable) {
  const coLvl = calcTcfNclcLevel("CO", draft.co, scoreTable);
  const eoLvl = calcTcfNclcLevel("EO", draft.eo, scoreTable);
  const ceLvl = calcTcfNclcLevel("CE", draft.ce, scoreTable);
  const eeLvl = calcTcfNclcLevel("EE", draft.ee, scoreTable);
  const double5 = coLvl !== null && coLvl >= 5 && eoLvl !== null && eoLvl >= 5;
  const quad7 = [coLvl, eoLvl, ceLvl, eeLvl].every((v) => v !== null && v >= 7);

  return `
    <div class="tcf-exam-preview-pills">
      <span style="font-weight:700;color:var(--ink);">实时 NCLC 换算：</span>
      ${renderTcfNclcPillHtml("CO", coLvl)}
      ${renderTcfNclcPillHtml("EO", eoLvl)}
      ${renderTcfNclcPillHtml("CE", ceLvl)}
      ${renderTcfNclcPillHtml("EE", eeLvl)}
    </div>
    <div class="tcf-exam-preview-pills">
      ${double5 ? `<span class="tcf-goal-badge double5">✅ 达成双 5（C16 门槛）</span>` : ""}
      ${quad7 ? `<span class="tcf-goal-badge quad7">🏆 达成四 7（EE 法语定向）</span>` : ""}
      ${!double5 && !quad7 ? `<span style="font-size:12px;">输入 CO/EO/CE/EE 分数实时换算</span>` : ""}
    </div>
  `;
}

function renderTcfRoadmapSectionHtml(roadmap, progress, summary) {
  const phases = roadmap.long_term_phases || [];
  const phaseStatuses = progress.phase_statuses || {};
  const examRecords = progress.exam_records || [];
  const scoreTable = roadmap.nclc_score_table || {};
  const milestones = roadmap.immigration_milestones || [];
  const msOverrides = progress.milestone_overrides || {};
  const draft = state.tcfExamDraft;

  return `
    <!-- A. 五阶段长途路线图 -->
    <div class="tcf-card">
      <div class="tcf-sec-head">
        <h3 class="tcf-sec-title">🗺️ A. 五阶段长途路线图（零基础 → 双 5 → 四 7 → PR）</h3>
      </div>
      <div class="tcf-phase-list">
        ${phases
          .map((ph) => {
            const st = phaseStatuses[ph.id] || ph.status || "pending";
            return `
            <div class="tcf-phase-row is-${escapeHtml(st)}">
              <div class="tcf-phase-left">
                <span class="tcf-phase-dot"></span>
                <div class="tcf-phase-info">
                  <div class="tcf-phase-title-line">
                    <span class="tcf-phase-title">${escapeHtml(ph.title || "")}</span>
                    ${ph.date_range ? `<span class="tcf-phase-range">${escapeHtml(ph.date_range)}</span>` : ""}
                  </div>
                  ${ph.kpi ? `<div class="tcf-phase-kpi">KPI：${escapeHtml(ph.kpi)}</div>` : ""}
                </div>
              </div>
              <select class="tcf-select" data-tcf-phase-status="${escapeHtml(ph.id)}" aria-label="阶段状态">
                <option value="pending"${st === "pending" ? " selected" : ""}>待开始</option>
                <option value="in_progress"${st === "in_progress" ? " selected" : ""}>进行中</option>
                <option value="done"${st === "done" ? " selected" : ""}>已完成</option>
              </select>
            </div>`;
          })
          .join("")}
      </div>
    </div>

    <!-- B. TCF 模考 / 真考流水账 -->
    <div class="tcf-card">
      <div class="tcf-sec-head">
        <h3 class="tcf-sec-title">🎯 B. TCF 模考 / 真考成绩流水账（自动 NCLC 换算）</h3>
        <button id="tcf-exam-form-toggle" class="tcf-btn tcf-btn-sm${state.tcfExamFormOpen ? " tcf-btn-primary" : ""}" type="button">
          ${state.tcfExamFormOpen ? "收起录入表单" : "+ 记录一次模考 / 真考成绩"}
        </button>
      </div>

      ${
        state.tcfExamFormOpen
          ? `
        <div class="tcf-exam-form">
          <div class="tcf-exam-row-2">
            <div class="tcf-field">
              <label for="tcf-ex-date">考试日期</label>
              <input id="tcf-ex-date" class="tcf-input" type="date" value="${escapeHtml(draft.date || summary.today_date || "")}" />
            </div>
            <div class="tcf-field">
              <label for="tcf-ex-source">考试来源</label>
              <input id="tcf-ex-source" class="tcf-input" type="text" list="tcf-ex-source-list" value="${escapeHtml(draft.source || "")}" placeholder="Réussir TCF / TV5MONDE / 外教模考 / TCF 真考" />
              <datalist id="tcf-ex-source-list">
                <option value="Réussir TCF 模考"></option>
                <option value="TV5MONDE 模考"></option>
                <option value="italki 外教口语模考"></option>
                <option value="TCF Canada 真考"></option>
              </datalist>
            </div>
          </div>

          <div class="tcf-exam-scores-grid">
            <div class="tcf-field">
              <label for="tcf-ex-co">听力 CO (0–699)</label>
              <input id="tcf-ex-co" class="tcf-input" type="number" min="0" max="699" step="1" value="${escapeHtml(String(draft.co ?? ""))}" placeholder="双5≥369 / 四7≥458" />
            </div>
            <div class="tcf-field">
              <label for="tcf-ex-eo">口语 EO (0–20)</label>
              <input id="tcf-ex-eo" class="tcf-input" type="number" min="0" max="20" step="0.5" value="${escapeHtml(String(draft.eo ?? ""))}" placeholder="双5≥6 / 四7≥10" />
            </div>
            <div class="tcf-field">
              <label for="tcf-ex-ce">阅读 CE (0–699)</label>
              <input id="tcf-ex-ce" class="tcf-input" type="number" min="0" max="699" step="1" value="${escapeHtml(String(draft.ce ?? ""))}" placeholder="四7≥453" />
            </div>
            <div class="tcf-field">
              <label for="tcf-ex-ee">写作 EE (0–20)</label>
              <input id="tcf-ex-ee" class="tcf-input" type="number" min="0" max="20" step="0.5" value="${escapeHtml(String(draft.ee ?? ""))}" placeholder="四7≥10" />
            </div>
          </div>

          <div id="tcf-ex-preview" class="tcf-exam-preview">
            ${renderTcfExamPreviewInnerHtml(draft, scoreTable)}
          </div>

          <div class="tcf-exam-submit-row">
            <input id="tcf-ex-note" class="tcf-input" style="flex:1;min-width:200px;" type="text" value="${escapeHtml(draft.note || "")}" placeholder="备注（如：第11-25题转折词失分 / 外教反馈连诵自然）" />
            <button id="tcf-ex-submit" class="tcf-btn tcf-btn-primary" type="button">💾 保存成绩记录</button>
          </div>
        </div>`
          : ""
      }

      ${
        examRecords.length
          ? `
        <div class="tcf-exam-list">
          ${examRecords
            .map((rec) => {
              const nclc = rec.nclc || {};
              const skills = [
                { key: "CO", raw: rec.co, max: 699 },
                { key: "EO", raw: rec.eo, max: 20 },
                { key: "CE", raw: rec.ce, max: 699 },
                { key: "EE", raw: rec.ee, max: 20 },
              ];
              return `
              <div class="tcf-exam-item">
                <div class="tcf-exam-item-left">
                  <div class="tcf-exam-item-meta">
                    <span>📅 ${escapeHtml(rec.date || "")}</span>
                    <span>· ${escapeHtml(rec.source || "TCF 模考")}</span>
                    ${rec.reached_double5 ? `<span class="tcf-goal-badge double5">✅ 双 5</span>` : ""}
                    ${rec.reached_quad7 ? `<span class="tcf-goal-badge quad7">🏆 四 7</span>` : ""}
                  </div>
                  <div class="tcf-exam-item-scores">
                    ${skills
                      .map((s) => {
                        const rawText = s.raw !== null && s.raw !== undefined ? `${s.raw}/${s.max}` : "—";
                        return `
                        <span class="tcf-exam-score-chip">
                          <span>${s.key} <strong>${escapeHtml(rawText)}</strong></span>
                          ${renderTcfNclcPillHtml("", nclc[s.key])}
                        </span>`;
                      })
                      .join("")}
                  </div>
                  ${rec.note ? `<div class="tcf-exam-note">📝 ${escapeHtml(rec.note)}</div>` : ""}
                </div>
                <button class="tcf-btn tcf-btn-sm tcf-btn-danger" data-tcf-del-exam="${escapeHtml(rec.id)}" type="button">✕ 删除</button>
              </div>`;
            })
            .join("")}
        </div>`
          : `<div class="tcf-empty-box">暂无模考记录。完成任意一次听力/口语模考或真考后在此录入，系统自动换算 NCLC 等级并同步顶部仪表盘。</div>`
      }
    </div>

    <!-- C. 10 项移民与考试联动里程碑 -->
    <div class="tcf-card">
      <div class="tcf-sec-head">
        <h3 class="tcf-sec-title">🛂 C. 10 项移民与考试联动里程碑（支持直接修改预约考试日与备注）</h3>
      </div>
      <div class="tcf-ms-list">
        ${milestones
          .map((baseMs) => {
            const ov = msOverrides[baseMs.id] || {};
            const done = ov.done !== undefined ? !!ov.done : !!baseMs.done;
            const dateVal = ov.date !== undefined ? ov.date : baseMs.date || "";
            const noteVal = ov.note !== undefined ? ov.note : baseMs.note || "";
            return `
            <div class="tcf-ms-row${done ? " done" : ""}">
              <input class="tcf-block-chk" type="checkbox" data-tcf-ms-done="${escapeHtml(baseMs.id)}"${done ? " checked" : ""} aria-label="完成里程碑" />
              <span class="tcf-ms-cat">${escapeHtml(baseMs.category || "")}</span>
              <input class="tcf-input tcf-ms-date-input" type="date" data-tcf-ms-date="${escapeHtml(baseMs.id)}" value="${escapeHtml(dateVal)}" title="点击可修改目标/预约日期" />
              <div class="tcf-ms-content">
                <div class="tcf-ms-title">${escapeHtml(baseMs.title || "")}</div>
                <input class="tcf-input tcf-ms-note-input" type="text" data-tcf-ms-note="${escapeHtml(baseMs.id)}" value="${escapeHtml(noteVal)}" placeholder="备注 / 考点 / 进度更新…" />
              </div>
              <button class="tcf-btn tcf-btn-sm" data-tcf-ms-save="${escapeHtml(baseMs.id)}" type="button">保存</button>
            </div>`;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderTcfProgressTabHtml() {
  if (state.tcfProgressLoading || !state.tcfProgressData) {
    return `<div class="loading-state">正在加载每日计划、29 天作战表与移民联动路线图…</div>`;
  }
  const { roadmap, progress, summary } = state.tcfProgressData;
  const deadlines = summary.deadlines || [];
  const todayTotal = Number(summary.today_total_blocks || 0);
  const todayChecked = Number(summary.today_checked_blocks || 0);
  const todayPct = todayTotal > 0 ? Math.round((todayChecked / todayTotal) * 100) : 0;
  const latestExam = summary.latest_exam;

  return `
    <div class="tcf-prog-wrap">
      <!-- Dashboard Top Bar -->
      <div class="tcf-prog-dash-head">
        <h3 class="tcf-prog-dash-title">📊 冲刺总览仪表盘 · ${escapeHtml(summary.today_date || "")}</h3>
        <div class="tcf-prog-dash-actions">
          <button id="tcf-copy-md" class="tcf-btn tcf-btn-sm" type="button">📋 复制 MD 摘要</button>
          <a id="tcf-export-md" class="tcf-btn tcf-btn-sm tcf-btn-primary" href="/api/tcf/progress/export-md" download="tcf_study_progress.md" style="text-decoration:none;">📥 导出进度摘要 MD</a>
        </div>
      </div>

      <!-- 5 Key Deadlines Countdown Strip -->
      <div class="tcf-deadlines-strip">
        ${deadlines
          .map(
            (dl) => `
          <div class="tcf-dl-card ${getDeadlineCardClass(dl)}">
            <div class="tcf-dl-top">
              <span class="tcf-dl-date">${escapeHtml(dl.date || "")}</span>
            </div>
            <div class="tcf-dl-days">${escapeHtml(formatDaysLeftText(dl.days_left))}</div>
            <div class="tcf-dl-label">${escapeHtml(dl.label || "")}</div>
            ${dl.target_desc ? `<div class="tcf-dl-desc">${escapeHtml(dl.target_desc)}</div>` : ""}
          </div>`
          )
          .join("")}
      </div>

      <!-- 4 Core KPI Cards -->
      <div class="tcf-kpi-grid">
        <div class="tcf-kpi-card">
          <div class="tcf-kpi-label"><span>⏱ 累计学习</span></div>
          <div class="tcf-kpi-val">${escapeHtml(String(summary.total_hours ?? 0))} h</div>
          <div class="tcf-kpi-sub">今日已记 ${escapeHtml(String(summary.today_hours ?? 0))} h</div>
        </div>
        <div class="tcf-kpi-card">
          <div class="tcf-kpi-label"><span>🔥 连续打卡</span></div>
          <div class="tcf-kpi-val">${escapeHtml(String(summary.streak_days ?? 0))} 天 🔥</div>
          <div class="tcf-kpi-sub">阶段一已完成 ${summary.sprint_pct || 0}% 任务</div>
        </div>
        <div class="tcf-kpi-card">
          <div class="tcf-kpi-label"><span>✅ 今日时间块</span><span>${todayPct}%</span></div>
          <div class="tcf-kpi-val">${todayChecked} / ${todayTotal}</div>
          <div class="tcf-mini-bar"><div class="tcf-mini-bar-fill" style="width:${todayPct}%"></div></div>
        </div>
        <div class="tcf-kpi-card">
          <div class="tcf-kpi-label"><span>🎯 最新模考 NCLC</span>${latestExam ? `<span>${escapeHtml(latestExam.date || "")}</span>` : ""}</div>
          ${
            latestExam
              ? `
            <div class="tcf-kpi-exam-badges">
              ${renderTcfNclcPillHtml("CO", latestExam.nclc?.CO)}
              ${renderTcfNclcPillHtml("EO", latestExam.nclc?.EO)}
              ${renderTcfNclcPillHtml("CE", latestExam.nclc?.CE)}
              ${renderTcfNclcPillHtml("EE", latestExam.nclc?.EE)}
            </div>
            <div class="tcf-kpi-exam-badges">
              ${latestExam.reached_double5 ? `<span class="tcf-goal-badge double5">✅ 双 5</span>` : ""}
              ${latestExam.reached_quad7 ? `<span class="tcf-goal-badge quad7">🏆 四 7</span>` : ""}
              <span class="tcf-kpi-sub">${escapeHtml(latestExam.source || "")}</span>
            </div>`
              : `
            <div class="tcf-kpi-val" style="font-size:18px;color:var(--ink-muted);">待首次模考</div>
            <div class="tcf-kpi-sub">在「路线图 · 模考」中录入后自动换算</div>`
          }
        </div>
      </div>

      <!-- 3 Sub-Views Switcher -->
      <div class="tcf-prog-subtabs" role="tablist">
        <button class="tcf-prog-subtab${state.tcfProgressSubTab === "daily" ? " active" : ""}" data-tcf-progsub="daily" type="button">✅ 今日打卡 & 每日时间块</button>
        <button class="tcf-prog-subtab${state.tcfProgressSubTab === "sprint" ? " active" : ""}" data-tcf-progsub="sprint" type="button">🗓️ 29 天逐日作战表（${summary.sprint_pct || 0}%）</button>
        <button class="tcf-prog-subtab${state.tcfProgressSubTab === "roadmap" ? " active" : ""}" data-tcf-progsub="roadmap" type="button">🗺️ 路线图 · 模考 · 移民节点</button>
      </div>

      ${
        state.tcfProgressSubTab === "daily"
          ? renderTcfDailyTrackerHtml(roadmap, progress, summary)
          : state.tcfProgressSubTab === "sprint"
            ? renderTcfSprintBoardHtml(roadmap, progress, summary)
            : renderTcfRoadmapSectionHtml(roadmap, progress, summary)
      }
    </div>
  `;
}

function updateTcfExamPreviewDom() {
  const preview = $("#tcf-ex-preview");
  if (!preview || !state.tcfProgressData) return;
  preview.innerHTML = renderTcfExamPreviewInnerHtml(
    state.tcfExamDraft,
    state.tcfProgressData.roadmap?.nclc_score_table || {}
  );
}

function bindTcfProgressEvents() {
  if (!state.tcfProgressData) return;
  const { roadmap, progress, summary } = state.tcfProgressData;
  const todayDate = summary.today_date || new Date().toISOString().slice(0, 10);
  const selectedDate = state.tcfSelectedDate || todayDate;

  // Copy MD summary
  $("#tcf-copy-md")?.addEventListener("click", copyTcfProgressMarkdown);

  // Sub-tabs
  $$("[data-tcf-progsub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sub = btn.dataset.tcfProgsub;
      if (!sub || sub === state.tcfProgressSubTab) return;
      state.tcfProgressSubTab = sub;
      renderTcfSprintPanePreserveScroll();
    });
  });

  // ---- Sub-view 1: Daily Tracker ----
  $("#tcf-daily-date")?.addEventListener("change", (e) => {
    const val = e.target.value;
    if (val) {
      state.tcfSelectedDate = val;
      renderTcfSprintPanePreserveScroll();
    }
  });

  $("#tcf-daily-today")?.addEventListener("click", () => {
    state.tcfSelectedDate = todayDate;
    renderTcfSprintPanePreserveScroll();
  });

  const getCurrentDailyTemplate = () => {
    const templates = roadmap.daily_templates || [];
    const dayLog = (progress.daily_logs || {})[selectedDate] || {};
    const tid = dayLog.template_id || progress.active_template_id || templates[0]?.id || "tpl_phase_a";
    return templates.find((t) => t.id === tid) || templates[0] || { id: tid, blocks: [] };
  };

  const collectDailyPayload = (overrideTemplateId = null) => {
    const tpl = overrideTemplateId
      ? (roadmap.daily_templates || []).find((t) => t.id === overrideTemplateId) || getCurrentDailyTemplate()
      : getCurrentDailyTemplate();
    const checkedBlocks = $$("[data-tcf-block-chk]")
      .filter((el) => el.checked)
      .map((el) => el.dataset.tcfBlockChk);
    const hoursEl = $("#tcf-daily-hours");
    const reflEl = $("#tcf-daily-reflection");
    return {
      action: "save_daily_log",
      date: selectedDate,
      template_id: tpl.id,
      checked_blocks: checkedBlocks,
      hours: hoursEl ? Number(hoursEl.value || 0) : Number(((progress.daily_logs || {})[selectedDate]?.hours) || 0),
      reflection: reflEl ? reflEl.value : ((progress.daily_logs || {})[selectedDate]?.reflection || ""),
    };
  };

  $$("[data-tcf-tpl]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const tid = btn.dataset.tcfTpl;
      if (!tid) return;
      await postTcfProgress({ action: "set_template", template_id: tid }, { silent: true });
      const dayLog = (state.tcfProgressData?.progress?.daily_logs || {})[selectedDate];
      if (dayLog && dayLog.template_id !== tid) {
        await postTcfProgress(
          {
            action: "save_daily_log",
            date: selectedDate,
            template_id: tid,
            checked_blocks: [],
            hours: Number(dayLog.hours || 0),
            reflection: dayLog.reflection || "",
          },
          { toastMsg: "已切换每日时间块模板" }
        );
      } else {
        showToast("已切换每日时间块模板");
      }
    });
  });

  $$("[data-tcf-block-chk]").forEach((chk) => {
    chk.addEventListener("change", () => {
      postTcfProgress(collectDailyPayload(), { silent: true });
    });
  });

  $$("[data-tcf-quick-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      handleTcfQuickAction(btn.dataset.tcfQuickAction);
    });
  });

  $("#tcf-hours-estimate")?.addEventListener("click", () => {
    const tpl = getCurrentDailyTemplate();
    const checkedSet = new Set(
      $$("[data-tcf-block-chk]")
        .filter((el) => el.checked)
        .map((el) => el.dataset.tcfBlockChk)
    );
    const totalMin = (tpl.blocks || []).reduce(
      (acc, blk) => acc + (checkedSet.has(blk.id) ? Number(blk.minutes || 0) : 0),
      0
    );
    const estHours = Math.round((totalMin / 60) * 10) / 10;
    const hoursEl = $("#tcf-daily-hours");
    if (hoursEl) hoursEl.value = String(estHours);
    showToast(`已按勾选时间块估算为 ${estHours} h`);
  });

  $("#tcf-hours-plus")?.addEventListener("click", () => {
    const hoursEl = $("#tcf-daily-hours");
    if (!hoursEl) return;
    const next = Math.min(24, Math.round((Number(hoursEl.value || 0) + 0.5) * 10) / 10);
    hoursEl.value = String(next);
  });

  $("#tcf-daily-save")?.addEventListener("click", () => {
    postTcfProgress(collectDailyPayload(), { toastMsg: `✅ 已保存 ${selectedDate} 打卡记录` });
  });

  // ---- Sub-view 2: 29-Day Sprint Board ----
  $("#tcf-sprint-jump-today")?.addEventListener("click", () => {
    const target = document.getElementById(`tcf-sprint-day-${todayDate}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      showToast(`今日（${todayDate}）不在 29 天冲刺表日期范围内`);
    }
  });

  $$("[data-tcf-sprint-task-date]").forEach((chk) => {
    chk.addEventListener("change", () => {
      const dkey = chk.dataset.tcfSprintTaskDate;
      const allChks = $$(`[data-tcf-sprint-task-date="${dkey}"]`);
      const checkedTasks = allChks
        .filter((el) => el.checked)
        .map((el) => Number(el.dataset.tcfSprintTaskIdx));
      const allDone = allChks.length > 0 && checkedTasks.length === allChks.length;
      const noteEl = document.querySelector(`[data-tcf-sprint-note="${dkey}"]`);
      postTcfProgress(
        {
          action: "save_sprint_day",
          date: dkey,
          checked_tasks: checkedTasks,
          done: allDone,
          note: noteEl ? noteEl.value : ((progress.sprint_days || {})[dkey]?.note || ""),
        },
        { silent: true }
      );
    });
  });

  $$("[data-tcf-sprint-done]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dkey = btn.dataset.tcfSprintDone;
      const cur = (progress.sprint_days || {})[dkey] || {};
      const allChks = $$(`[data-tcf-sprint-task-date="${dkey}"]`);
      const checkedTasks = allChks
        .filter((el) => el.checked)
        .map((el) => Number(el.dataset.tcfSprintTaskIdx));
      const nextDone = !(cur.done || (allChks.length > 0 && checkedTasks.length === allChks.length));
      const noteEl = document.querySelector(`[data-tcf-sprint-note="${dkey}"]`);
      postTcfProgress(
        {
          action: "save_sprint_day",
          date: dkey,
          checked_tasks: nextDone ? allChks.map((el) => Number(el.dataset.tcfSprintTaskIdx)) : checkedTasks,
          done: nextDone,
          note: noteEl ? noteEl.value : cur.note || "",
        },
        { toastMsg: nextDone ? `✅ 已标记 ${dkey} 作战完成` : `已取消 ${dkey} 完成标记` }
      );
    });
  });

  const saveSprintNoteForDate = (dkey, silent = false) => {
    const cur = (progress.sprint_days || {})[dkey] || {};
    const noteEl = document.querySelector(`[data-tcf-sprint-note="${dkey}"]`);
    const nextNote = noteEl ? noteEl.value : "";
    if (silent && nextNote === (cur.note || "")) return;
    postTcfProgress(
      {
        action: "save_sprint_day",
        date: dkey,
        checked_tasks: cur.checked_tasks || [],
        done: !!cur.done,
        note: nextNote,
      },
      { silent, toastMsg: `✅ 已保存 ${dkey} 备注` }
    );
  };

  $$("[data-tcf-sprint-note-save]").forEach((btn) => {
    btn.addEventListener("click", () => saveSprintNoteForDate(btn.dataset.tcfSprintNoteSave, false));
  });

  $$("[data-tcf-sprint-note]").forEach((inp) => {
    inp.addEventListener("blur", () => saveSprintNoteForDate(inp.dataset.tcfSprintNote, true));
  });

  // ---- Sub-view 3: Roadmap, Exams & Milestones ----
  $$("[data-tcf-phase-status]").forEach((sel) => {
    sel.addEventListener("change", () => {
      postTcfProgress(
        {
          action: "set_phase_status",
          phase_id: sel.dataset.tcfPhaseStatus,
          status: sel.value,
        },
        { toastMsg: "已更新阶段状态" }
      );
    });
  });

  $("#tcf-exam-form-toggle")?.addEventListener("click", () => {
    state.tcfExamFormOpen = !state.tcfExamFormOpen;
    renderTcfSprintPanePreserveScroll();
  });

  const syncExamDraftField = (id, key, updatePreview = false) => {
    $(`#${id}`)?.addEventListener("input", (e) => {
      state.tcfExamDraft[key] = e.target.value;
      if (updatePreview) updateTcfExamPreviewDom();
    });
  };
  syncExamDraftField("tcf-ex-date", "date", false);
  syncExamDraftField("tcf-ex-source", "source", false);
  syncExamDraftField("tcf-ex-co", "co", true);
  syncExamDraftField("tcf-ex-eo", "eo", true);
  syncExamDraftField("tcf-ex-ce", "ce", true);
  syncExamDraftField("tcf-ex-ee", "ee", true);
  syncExamDraftField("tcf-ex-note", "note", false);

  $("#tcf-ex-submit")?.addEventListener("click", async () => {
    const d = state.tcfExamDraft;
    if ([d.co, d.eo, d.ce, d.ee].every((v) => String(v ?? "").trim() === "")) {
      showToast("请至少填写一项科目成绩（CO / EO / CE / EE）");
      return;
    }
    const ok = await postTcfProgress(
      {
        action: "add_exam_record",
        date: d.date || todayDate,
        source: (d.source || "TCF 模考").trim(),
        co: d.co,
        eo: d.eo,
        ce: d.ce,
        ee: d.ee,
        note: (d.note || "").trim(),
      },
      { toastMsg: "✅ 已记录模考成绩并更新 NCLC 仪表盘" }
    );
    if (ok) {
      state.tcfExamDraft = { date: todayDate, source: d.source || "Réussir TCF", co: "", eo: "", ce: "", ee: "", note: "" };
      renderTcfSprintPanePreserveScroll();
    }
  });

  $$("[data-tcf-del-exam]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rid = btn.dataset.tcfDelExam;
      if (!rid) return;
      postTcfProgress({ action: "delete_exam_record", record_id: rid }, { toastMsg: "已删除该条模考记录" });
    });
  });

  const saveMilestoneById = (mid, silent = false) => {
    const doneEl = document.querySelector(`[data-tcf-ms-done="${mid}"]`);
    const dateEl = document.querySelector(`[data-tcf-ms-date="${mid}"]`);
    const noteEl = document.querySelector(`[data-tcf-ms-note="${mid}"]`);
    postTcfProgress(
      {
        action: "save_milestone",
        milestone_id: mid,
        done: doneEl ? !!doneEl.checked : false,
        date: dateEl ? dateEl.value : "",
        note: noteEl ? noteEl.value : "",
      },
      { silent, toastMsg: "✅ 已保存移民里程碑" }
    );
  };

  $$("[data-tcf-ms-done]").forEach((chk) => {
    chk.addEventListener("change", () => saveMilestoneById(chk.dataset.tcfMsDone, true));
  });
  $$("[data-tcf-ms-date]").forEach((inp) => {
    inp.addEventListener("change", () => saveMilestoneById(inp.dataset.tcfMsDate, false));
  });
  $$("[data-tcf-ms-note]").forEach((inp) => {
    inp.addEventListener("blur", () => {
      const mid = inp.dataset.tcfMsNote;
      const base = (roadmap.immigration_milestones || []).find((m) => m.id === mid);
      const ov = (progress.milestone_overrides || {})[mid] || {};
      const prev = ov.note !== undefined ? ov.note : (base?.note || "");
      if (inp.value !== prev) saveMilestoneById(mid, true);
    });
  });
  $$("[data-tcf-ms-save]").forEach((btn) => {
    btn.addEventListener("click", () => saveMilestoneById(btn.dataset.tcfMsSave, false));
  });
}

function renderTcfSprintPane() {
  if (!state.tcfMode) return;
  const host = $("#reader-content");
  if (!host) return;
  const azureOn = !!state.tcfSpeechConfig?.configured;

  host.innerHTML = `
    <div class="tcf-shell">
      <div class="tcf-topbar">
        <div class="tcf-topbar-left">
          <button id="tcf-back-lesson" class="tcf-back-btn" type="button">← 返回课文</button>
          <div class="tcf-title-wrap">
            <h2 class="tcf-title">🚀 TCF Canada 听说 NCLC 5 冲刺中心</h2>
            <span class="tcf-subtitle">听觉盲听 SM-2 记忆引擎 · 口语 T1 / T2 / T3 计时实战</span>
          </div>
        </div>
        <button id="tcf-speech-toggle" class="tcf-speech-btn${state.tcfConfigOpen ? " active" : ""}" type="button">
          <span class="tcf-status-dot${azureOn ? " online" : ""}"></span>
          <span>🎙️ 发音纠错设置 · ${azureOn ? "Azure 真音素" : "本地回放模式"}</span>
        </button>
      </div>

      ${renderTcfSpeechConfigDrawerHtml()}

      <div class="tcf-main-tabs" role="tablist">
        <button class="tcf-main-tab${state.tcfTab === "srs" ? " active" : ""}" data-tcf-tab="srs" type="button">🔊 听觉 SRS 闪卡</button>
        <button class="tcf-main-tab${state.tcfTab === "speaking" ? " active" : ""}" data-tcf-tab="speaking" type="button">🗣️ 口语 T1 / T2 / T3 演练</button>
      </div>

      ${state.tcfTab === "srs" ? renderTcfSrsTabHtml() : renderTcfSpeakingTabHtml()}
    </div>
  `;

  bindTcfSprintEvents();
}

function renderTcfSprintPanePreserveScroll() {
  if (state.dailyPlanMode) {
    renderDailyPlanPanePreserveScroll();
    return;
  }
  if (!state.tcfMode) return;
  const pane = $("#reader-pane");
  const top = pane ? pane.scrollTop : 0;
  renderTcfSprintPane();
  if (pane) pane.scrollTop = top;
}

function bindTcfSprintEvents() {
  $("#tcf-back-lesson")?.addEventListener("click", exitTcfSprint);

  $("#tcf-speech-toggle")?.addEventListener("click", () => {
    state.tcfConfigOpen = !state.tcfConfigOpen;
    renderTcfSprintPanePreserveScroll();
  });
  $("#tcf-cfg-close")?.addEventListener("click", () => {
    state.tcfConfigOpen = false;
    renderTcfSprintPanePreserveScroll();
  });
  $("#tcf-cfg-save")?.addEventListener("click", () => saveTcfSpeechConfig({ clearKey: false }));
  $("#tcf-cfg-clear")?.addEventListener("click", () => saveTcfSpeechConfig({ clearKey: true }));

  // Main Tabs
  $$("[data-tcf-tab]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const next = btn.dataset.tcfTab;
      if (!next || next === state.tcfTab) return;
      stopTcfAudio();
      stopTcfTimer();
      stopTcfMediaStream();
      state.tcfTab = next;
      if (next === "speaking" && !state.tcfSpeakingPack) {
        state.tcfTimerSeconds = getDefaultTimerSecondsForSpeakTab();
        await fetchTcfSpeakingPack();
      } else {
        if (next === "speaking") state.tcfTimerSeconds = getDefaultTimerSecondsForSpeakTab();
        renderTcfSprintPane();
        if (next === "srs") autoPlayCurrentSrsCard();
      }
    });
  });

  // SRS Controls & Actions
  $$("[data-tcf-source]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.dataset.tcfSource;
      if (!src || src === state.tcfSrsSource) return;
      state.tcfSrsSource = src;
      state.tcfSrsTheme = "all";
      fetchTcfSrsCards(0, true);
    });
  });

  $$("[data-tcf-front-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.tcfFrontMode;
      if (!mode || mode === state.tcfSrsFrontMode) return;
      state.tcfSrsFrontMode = mode;
      try {
        localStorage.setItem("nf_tcf_srs_front_mode", mode);
      } catch (_) {}
      renderTcfSprintPanePreserveScroll();
    });
  });

  $$("[data-tcf-quick-limit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const n = Number(btn.dataset.tcfQuickLimit || 20);
      updateTcfDailyLimit(n);
    });
  });

  $("#tcf-srs-theme")?.addEventListener("change", (e) => {
    state.tcfSrsTheme = e.target.value || "all";
    fetchTcfSrsCards(0, true);
  });

  $("#tcf-srs-limit")?.addEventListener("change", (e) => {
    updateTcfDailyLimit(Number(e.target.value || 20));
  });

  $("#tcf-srs-extra")?.addEventListener("click", () => {
    fetchTcfSrsCards(1, true);
  });

  $("#tcf-srs-precache")?.addEventListener("click", () => {
    const texts = [];
    for (const c of state.tcfSrsQueue || []) {
      const sent = c.speak_sentence || c.sentence_fr;
      const word = c.speak_word || c.word;
      if (sent) texts.push(sent);
      if (word && word !== sent) texts.push(word);
    }
    runBatchTtsPreCache(texts, () => {
      if (state.tcfMode && state.tcfTab === "srs") renderTcfSprintPanePreserveScroll();
    });
  });

  $("#tcf-srs-play-sent")?.addEventListener("click", () => {
    const card = state.tcfSrsQueue[state.tcfSrsIdx];
    if (!card) return;
    const spoken = card.speak_sentence || card.sentence_fr || card.speak_word || card.word;
    if (spoken) playTcfTts(spoken, "srs-sentence", state.tcfSrsRate);
  });

  $("#tcf-srs-play-word")?.addEventListener("click", () => {
    const card = state.tcfSrsQueue[state.tcfSrsIdx];
    if (!card) return;
    const spoken = card.speak_word || card.word;
    if (spoken) playTcfTts(spoken, "srs-word", state.tcfSrsRate);
  });

  $$("[data-tcf-rate]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tcfSrsRate = Number(btn.dataset.tcfRate || 1);
      if (!tcfAudioEl.paused) tcfAudioEl.playbackRate = state.tcfSrsRate;
      renderTcfSprintPanePreserveScroll();
    });
  });

  $("#tcf-srs-flip")?.addEventListener("click", () => {
    state.tcfSrsFlipped = true;
    renderTcfSprintPanePreserveScroll();
  });

  $$("[data-tcf-rate-score]").forEach((btn) => {
    btn.addEventListener("click", () => {
      submitTcfSrsReview(Number(btn.dataset.tcfRateScore));
    });
  });

  // Generic TTS buttons
  $$("[data-tcf-tts]").forEach((btn) => {
    btn.addEventListener("click", () => {
      playTcfTts(btn.dataset.tcfTts, btn.dataset.tcfPlaykey || "tts", 1.0);
    });
  });

  // Local Recording & Azure Pronunciation Assessment buttons
  $$("[data-tcf-rec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleTcfRecording(btn.dataset.tcfRec, { assessRefText: null });
    });
  });

  $$("[data-tcf-assess-key]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleTcfRecording(btn.dataset.tcfAssessKey, { assessRefText: btn.dataset.tcfAssessText || "" });
    });
  });

  $$("[data-tcf-save-pron]").forEach((btn) => {
    btn.addEventListener("click", () => {
      savePronunciationMistake(btn.dataset.tcfSavePron);
    });
  });

  // Speaking Sub-tabs & Timer
  $$("[data-tcf-speaktab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tcfSpeaktab && btn.dataset.tcfSpeaktab !== state.tcfSpeakTab) {
        switchTcfSpeakSubTab(btn.dataset.tcfSpeaktab);
      }
    });
  });

  $("#tcf-timer-start")?.addEventListener("click", startTcfTimer);
  $("#tcf-timer-pause")?.addEventListener("click", pauseTcfTimer);
  $("#tcf-timer-reset")?.addEventListener("click", () => resetTcfTimer(true));
  $("#tcf-t2-next-phase")?.addEventListener("click", () => {
    stopTcfTimer();
    state.tcfT2Phase = 2;
    state.tcfTimerSeconds = 210;
    showToast("已切入阶段 2 · 3:30 提问录音");
    renderTcfSprintPanePreserveScroll();
  });

  // Tâche 1 events
  $("#tcf-t1-intro-toggle")?.addEventListener("click", () => {
    state.tcfT1IntroOpen = !state.tcfT1IntroOpen;
    renderTcfSprintPanePreserveScroll();
  });
  $("#tcf-t1-show-prompt")?.addEventListener("click", () => {
    state.tcfT1ShowPrompt = !state.tcfT1ShowPrompt;
    renderTcfSprintPanePreserveScroll();
  });
  $("#tcf-t1-model-toggle")?.addEventListener("click", () => {
    state.tcfT1ModelOpen = !state.tcfT1ModelOpen;
    renderTcfSprintPanePreserveScroll();
  });
  const setT1Idx = (nextIdx) => {
    stopTcfAudio();
    stopTcfTimer();
    stopTcfMediaStream();
    state.tcfT1Idx = nextIdx;
    state.tcfT1ShowPrompt = false;
    state.tcfT1ModelOpen = false;
    state.tcfTimerSeconds = 120;
    renderTcfSprintPanePreserveScroll();
  };
  $("#tcf-t1-prev")?.addEventListener("click", () => setT1Idx(Math.max(0, state.tcfT1Idx - 1)));
  $("#tcf-t1-next")?.addEventListener("click", () => {
    const len = state.tcfSpeakingPack?.tache1?.follow_up_questions?.length || 1;
    setT1Idx(Math.min(len - 1, state.tcfT1Idx + 1));
  });
  $("#tcf-t1-rand")?.addEventListener("click", () => {
    const len = state.tcfSpeakingPack?.tache1?.follow_up_questions?.length || 1;
    if (len <= 1) return;
    let r = state.tcfT1Idx;
    while (r === state.tcfT1Idx) r = Math.floor(Math.random() * len);
    setT1Idx(r);
  });

  // Tâche 2 events
  $("#tcf-t2-dim-toggle")?.addEventListener("click", () => {
    state.tcfT2DimOpen = !state.tcfT2DimOpen;
    renderTcfSprintPanePreserveScroll();
  });
  $$("[data-tcf-dimreg]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tcfT2DimReg = btn.dataset.tcfDimreg || "vous";
      renderTcfSprintPanePreserveScroll();
    });
  });
  $("#tcf-t2-model-toggle")?.addEventListener("click", () => {
    state.tcfT2ModelOpen = !state.tcfT2ModelOpen;
    renderTcfSprintPanePreserveScroll();
  });
  const setT2Idx = (nextIdx) => {
    stopTcfAudio();
    stopTcfTimer();
    stopTcfMediaStream();
    state.tcfT2Idx = nextIdx;
    state.tcfT2Phase = 1;
    state.tcfT2ModelOpen = false;
    state.tcfTimerSeconds = 120;
    renderTcfSprintPanePreserveScroll();
  };
  $("#tcf-t2-select")?.addEventListener("change", (e) => setT2Idx(Number(e.target.value || 0)));
  $("#tcf-t2-prev")?.addEventListener("click", () => setT2Idx(Math.max(0, state.tcfT2Idx - 1)));
  $("#tcf-t2-next")?.addEventListener("click", () => {
    const len = state.tcfSpeakingPack?.tache2?.scenarios?.length || 1;
    setT2Idx(Math.min(len - 1, state.tcfT2Idx + 1));
  });
  $("#tcf-t2-rand")?.addEventListener("click", () => {
    const len = state.tcfSpeakingPack?.tache2?.scenarios?.length || 1;
    if (len <= 1) return;
    let r = state.tcfT2Idx;
    while (r === state.tcfT2Idx) r = Math.floor(Math.random() * len);
    setT2Idx(r);
  });

  // Tâche 3 events
  $("#tcf-t3-exam-toggle")?.addEventListener("click", () => {
    state.tcfT3ExamMode = !state.tcfT3ExamMode;
    renderTcfSprintPanePreserveScroll();
  });
  $("#tcf-t3-frame-toggle")?.addEventListener("click", () => {
    state.tcfT3FrameOpen = !state.tcfT3FrameOpen;
    renderTcfSprintPanePreserveScroll();
  });
  $("#tcf-t3-reasons-toggle")?.addEventListener("click", () => {
    state.tcfT3ReasonsOpen = !state.tcfT3ReasonsOpen;
    renderTcfSprintPanePreserveScroll();
  });
  $("#tcf-t3-model-toggle")?.addEventListener("click", () => {
    state.tcfT3ModelOpen = !state.tcfT3ModelOpen;
    renderTcfSprintPanePreserveScroll();
  });
  const setT3Idx = (nextIdx) => {
    stopTcfAudio();
    stopTcfTimer();
    stopTcfMediaStream();
    state.tcfT3Idx = nextIdx;
    state.tcfT3ModelOpen = false;
    state.tcfTimerSeconds = 270;
    renderTcfSprintPanePreserveScroll();
  };
  $("#tcf-t3-select")?.addEventListener("change", (e) => setT3Idx(Number(e.target.value || 0)));
  $("#tcf-t3-prev")?.addEventListener("click", () => setT3Idx(Math.max(0, state.tcfT3Idx - 1)));
  $("#tcf-t3-next")?.addEventListener("click", () => {
    const len = state.tcfSpeakingPack?.tache3?.topics?.length || 1;
    setT3Idx(Math.min(len - 1, state.tcfT3Idx + 1));
  });
  $("#tcf-t3-rand")?.addEventListener("click", () => {
    const len = state.tcfSpeakingPack?.tache3?.topics?.length || 1;
    if (len <= 1) return;
    let r = state.tcfT3Idx;
    while (r === state.tcfT3Idx) r = Math.floor(Math.random() * len);
    setT3Idx(r);
  });

  // Tab C: Progress, Daily Tracker & Roadmap events
  if (state.tcfTab === "progress") {
    bindTcfProgressEvents();
  }
}

/* ==================== Lingvist Vocab Studio (Ebbinghaus + Synonyms + Gender) ==================== */
function lvStripAccents(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function lvNorm(str) {
  return String(str || "")
    .replace(/[’‘]/g, "'")
    .replace(/…/g, "...")
    .replace(/œ/gi, "oe")
    .replace(/\s*\(\s*/g, " (")
    .replace(/\s*\)\s*/g, ")")
    .replace(/\s*[!?]+$/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function lvIsVowelStart(word) {
  if (!word) return false;
  const ch = lvStripAccents(String(word).trim()[0] || "").toLowerCase();
  return ["a", "e", "i", "o", "u", "y", "h"].includes(ch);
}

function lvFrenchPlural(word, irregularPlural = "") {
  if (irregularPlural && String(irregularPlural).trim()) return String(irregularPlural).trim();
  const w = String(word || "").trim();
  if (!w) return "";
  const low = w.toLowerCase();
  if (/[sxz]$/.test(low)) return w;
  if (/(eau|au|eu)$/.test(low) && low !== "bleu" && low !== "pneu") return w + "x";
  if (/al$/.test(low) && !["bal", "festival", "carnaval", "chacal", "régal", "regal"].includes(low)) {
    return w.slice(0, -2) + "aux";
  }
  return w + "s";
}

function buildNounArticleTask(card) {
  if (!card || !["m", "f", "both"].includes(card.gender)) return null;
  const w = card.canonical || card.word || "";
  if (!w) return null;
  const isInv = /\binv\.?/i.test(card.pos || "");
  const elides = !card.aspirated_h && lvIsVowelStart(w);

  // Check if example_fr already has an article right before blank_form
  let mode = "";
  let inSentence = false;
  let matchSpan = null;
  let sentArt = "";
  const targetInSent = card.blank_form || w;
  if (card.example_fr && targetInSent) {
    const esc = targetInSent.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(`(?<!\\w)(le\\s+|la\\s+|l['’]|un\\s+|une\\s+|les\\s+|des\\s+)(${esc})(?!\\w)`, "i");
    const m = card.example_fr.match(rx);
    if (m && typeof m.index === "number") {
      const art = lvNorm(m[1]).trim();
      if (art === "un" || art === "une") mode = "indef_sg";
      else if (art === "le" || art === "la" || art === "l'") mode = "def_sg";
      else if (art === "des") mode = "indef_pl";
      else if (art === "les") mode = "def_pl";
      if (mode) {
        inSentence = true;
        sentArt = art;
        matchSpan = { start: m.index, end: m.index + m[0].length, surfaceNoun: m[2] };
      }
    }
  }

  if (!mode) {
    if (isInv) {
      mode = Math.random() < 0.5 ? "def_sg" : "indef_sg";
    } else if (elides) {
      // Weight indef_sg higher for vowel/h nouns so gender (un/une) is actively drilled
      const r = Math.random();
      mode = r < 0.55 ? "indef_sg" : r < 0.7 ? "def_sg" : r < 0.85 ? "indef_pl" : "def_pl";
    } else {
      const modes = ["indef_sg", "def_sg", "indef_pl", "def_pl"];
      mode = modes[Math.floor(Math.random() * modes.length)];
    }
  }

  const labelMap = {
    indef_sg: "un/une/des · 单数",
    def_sg: "le/la/les · 单数",
    indef_pl: "un/une/des · 复数",
    def_pl: "le/la/les · 复数",
  };

  const nounForms = [
    ...new Set(
      [inSentence && matchSpan ? matchSpan.surfaceNoun : "", w, ...(card.accepted_forms || [])].filter(
        (x) => x && !x.includes("(")
      )
    ),
  ];
  const expectedList = [];
  const pushForm = (art, noun) => {
    const combined = art.endsWith("'") ? `${art}${noun}` : `${art} ${noun}`;
    if (!expectedList.includes(combined)) expectedList.push(combined);
  };

  if (mode === "indef_sg") {
    for (const nf of nounForms) {
      if (card.gender === "m") pushForm("un", nf);
      else if (card.gender === "f") pushForm("une", nf);
      else if (inSentence && (sentArt === "un" || sentArt === "une")) {
        pushForm(sentArt, nf);
      } else {
        pushForm("un", nf);
        pushForm("une", nf);
      }
    }
  } else if (mode === "def_sg") {
    for (const nf of nounForms) {
      const nfElides = !card.aspirated_h && lvIsVowelStart(nf);
      if (nfElides) {
        pushForm("l'", nf);
      } else if (card.gender === "m") {
        pushForm("le", nf);
      } else if (card.gender === "f") {
        pushForm("la", nf);
      } else if (inSentence && (sentArt === "le" || sentArt === "la")) {
        pushForm(sentArt, nf);
      } else {
        pushForm("le", nf);
        pushForm("la", nf);
      }
    }
  } else if (mode === "indef_pl") {
    for (const nf of nounForms) {
      pushForm("des", inSentence && matchSpan ? matchSpan.surfaceNoun : lvFrenchPlural(nf, card.irregular_plural));
    }
  } else if (mode === "def_pl") {
    for (const nf of nounForms) {
      pushForm("les", inSentence && matchSpan ? matchSpan.surfaceNoun : lvFrenchPlural(nf, card.irregular_plural));
    }
  }

  return {
    mode,
    label: labelMap[mode],
    expectedDisplay: expectedList[0] || w,
    expectedList,
    expectedArtType: mode.startsWith("def") ? "def" : "indef",
    expectedNumber: mode.endsWith("pl") ? "pl" : "sg",
    elides,
    inSentence,
    matchSpan,
  };
}

function resetVocabCardState() {
  const card = state.vocabSrsQueue[state.vocabSrsIdx];
  state.vocabCardState = {
    input: "",
    selectedGender: "",
    hintLen: 0,
    status: "editing",
    feedback: null,
    graded: false,
    requeuedOnce: false,
    _revealing: false,
    _submitting: false,
    articleTask: buildNounArticleTask(card),
  };
  if (state.vocabStudioMode) {
    prefetchVocabUpcoming();
  }
}

function startVocabRetype() {
  const card = state.vocabSrsQueue[state.vocabSrsIdx];
  if (!card) return;
  const cs = state.vocabCardState;
  cs.status = "retype";
  cs.input = "";
  cs.hintLen = 0;
  cs.feedback = {
    type: "retype",
    title: "答案已隐去，请重输",
    detail: "",
  };
  renderVocabStudio();
  focusVocabInput();
}

async function fetchVocabSrsSession(rebuildQueue = true, { force = false } = {}) {
  const now = Date.now();
  if (!force && state.vocabSrsData && now - (state._vocabSrsFetchedAt || 0) < 3000) {
    syncVocabRailBadge();
    if (rebuildQueue) buildVocabSrsQueue();
    if (state.vocabStudioMode) renderVocabStudio();
    return;
  }
  if (!force && state._vocabSrsPromise) {
    await state._vocabSrsPromise;
    if (rebuildQueue) buildVocabSrsQueue();
    if (state.vocabStudioMode) renderVocabStudio();
    return;
  }
  state.vocabSrsLoading = true;
  if (state.vocabStudioMode && !state.vocabSrsData) renderVocabStudio();
  const run = (async () => {
    try {
      const res = await fetch("/api/vocab-srs/session");
      const data = await res.json();
      state.vocabSrsData = data;
      state._vocabSrsFetchedAt = Date.now();
      syncVocabRailBadge();
      if (rebuildQueue) buildVocabSrsQueue();
    } catch (err) {
      console.warn("Failed to load vocab SRS session:", err);
      showToast("加载生词记忆数据失败");
    } finally {
      state.vocabSrsLoading = false;
      state._vocabSrsPromise = null;
      if (state.vocabStudioMode) renderVocabStudio();
    }
  })();
  state._vocabSrsPromise = run;
  await run;
}

function buildVocabSrsQueue(focusCardId = null) {
  const cards = state.vocabSrsData?.cards || [];
  const byAddedAsc = (a, b) => (a.added_order || 0) - (b.added_order || 0);
  const byLongestUnseen = (a, b) => {
    const dt = (a.last_review_at || 0) - (b.last_review_at || 0);
    return dt !== 0 ? dt : byAddedAsc(a, b);
  };

  let list = [];
  if (state.vocabSrsScope === "due") {
    list = cards.filter((c) => c.is_due).sort(byLongestUnseen);
  } else if (state.vocabSrsScope === "weak") {
    list = cards
      .filter((c) => c.is_weak || (c.spelling_errors || 0) + (c.gender_errors || 0) > 0)
      .sort((a, b) => {
        const diff = (b.spelling_errors + b.gender_errors) - (a.spelling_errors + a.gender_errors);
        return diff !== 0 ? diff : byAddedAsc(a, b);
      });
  } else if (state.vocabSrsScope === "all") {
    list = [...cards].sort(byAddedAsc);
  } else {
    // "due_and_new": interleave 2 chronological new words + 1 longest-unseen due review
    // so new words progress in strict addition order without getting blocked by a wall of repeats
    const due = cards.filter((c) => c.is_due).sort(byLongestUnseen);
    const fresh = cards.filter((c) => c.is_new).sort(byAddedAsc);
    let fi = 0;
    let di = 0;
    while (fi < fresh.length || di < due.length) {
      for (let k = 0; k < 2 && fi < fresh.length; k++) {
        list.push(fresh[fi++]);
      }
      if (di < due.length) {
        list.push(due[di++]);
      }
    }
  }

  if (focusCardId) {
    const target = cards.find((c) => c.id === focusCardId);
    if (target) {
      list = [target, ...list.filter((c) => c.id !== focusCardId)];
    }
  }

  state.vocabSrsQueue = list.map((c) => ({ ...c, _requeued: false }));
  state.vocabSrsIdx = 0;
  resetVocabCardState();
}

async function openVocabStudio(focusCardId = null) {
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.orgNotesFullMode = false;
  state.vocabStudioMode = true;
  if (focusCardId) state.vocabStudioTab = "practice";
  syncLeftNavRail();

  $("#reader-content").innerHTML = `<div class="loading-state">正在加载生词本 · Lingvist 记忆引擎…</div>`;
  await fetchVocabSrsSession(true);
  if (focusCardId) buildVocabSrsQueue(focusCardId);
  if (state.vocabStudioMode) {
    renderVocabStudio();
    $("#reader-pane").scrollTop = 0;
    focusVocabInput();
  }
}

function exitVocabStudio() {
  state.vocabStudioMode = false;
  syncLeftNavRail();
  renderCurrentLesson();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function focusVocabInput() {
  setTimeout(() => {
    const inp = $("#lv-input");
    if (inp && !inp.disabled) inp.focus();
  }, 30);
}

function getVocabRevealSpeechText(card, targetDisplay = "", articleTask = null) {
  if (!card) return String(targetDisplay || "").trim();
  const ex = String(card.example_fr || "").trim();
  if (ex && !/_{2,}/.test(ex)) {
    if (articleTask?.inSentence && articleTask?.matchSpan && targetDisplay) {
      const { start, end } = articleTask.matchSpan;
      if (Number.isFinite(start) && Number.isFinite(end) && start >= 0 && end <= ex.length) {
        return (ex.slice(0, start) + targetDisplay + ex.slice(end)).trim();
      }
    }
    return ex;
  }
  return (String(targetDisplay || "").trim() || card.speak || card.canonical || card.word || "").trim();
}

function normalizeVocabTtsText(card, rawText) {
  const clean = String(rawText || "").trim();
  if (!clean) return "";
  // French "tous" as determiner/adjective before a noun is pronounced [tu],
  // whereas isolated "tous" makes TTS read the pronoun form [tus].
  if (clean.toLowerCase() === "tous" && /adj|dét|art/i.test(card?.pos || "")) {
    return "tout";
  }
  return clean;
}

function speakVocabCard(card, textOverride = "") {
  if (!card) return;
  const text = (typeof textOverride === "string" && textOverride.trim())
    ? textOverride.trim()
    : (card.speak || card.canonical || card.word);
  if (!text) return;
  const ttsText = normalizeVocabTtsText(card, text);
  if (typeof playTTS === "function") {
    playTTS(ttsText, text);
  }
}

function evaluateVocabAttempt(card, rawInput, articleTask, strictAccents) {
  const normRaw = lvNorm(rawInput);
  if (!normRaw) return { kind: "empty" };

  // Parse leading French article if present
  let userArt = "";
  let userNoun = normRaw;
  const artMatch = normRaw.match(/^(le|la|un|une|les|des)\s+(.+)$/i);
  const elMatch = normRaw.match(/^(l')(.+)$/i);
  if (artMatch) {
    userArt = artMatch[1].toLowerCase();
    userNoun = artMatch[2].trim();
  } else if (elMatch) {
    userArt = "l'";
    userNoun = elMatch[2].trim();
  }

  const userNounNoAcc = lvStripAccents(userNoun);

  const findSynonymMatch = () => {
    if (!Array.isArray(card.synonyms) || !card.synonyms.length) return null;
    return (
      card.synonyms.find((syn) => {
        const ns = lvStripAccents(lvNorm(syn));
        if (!ns) return false;
        if (ns === userNounNoAcc || ns === lvStripAccents(normRaw)) return true;
        if (ns + "e" === userNounNoAcc || ns + "s" === userNounNoAcc || lvStripAccents(lvNorm(lvFrenchPlural(syn))) === userNounNoAcc) return true;
        if (userNounNoAcc + "e" === ns || userNounNoAcc + "s" === ns) return true;
        if (ns.endsWith("in") && userNounNoAcc === ns + "e") return true;
        return false;
      }) || null
    );
  };

  // Case 1: Noun with Article Task (check exact target & noun stem BEFORE synonym!)
  if (articleTask) {
    const expNorm = articleTask.expectedList.map((x) => lvNorm(x));
    const expNoAcc = expNorm.map((x) => lvStripAccents(x));
    const rawNoAcc = lvStripAccents(normRaw);

    if (expNorm.includes(normRaw)) {
      return { kind: "pass", spellMatch: "exact" };
    }
    if (expNoAcc.includes(rawNoAcc)) {
      return strictAccents ? { kind: "wrong", spellMatch: "accent_fail" } : { kind: "pass", spellMatch: "accent_warn" };
    }

    // Check if user typed the right noun stem (singular or plural)
    const sgForms = [card.canonical, ...(card.accepted_forms || []), card.blank_form]
      .filter(Boolean)
      .map((x) => lvStripAccents(lvNorm(x)));
    const plForms = sgForms.map((x) => lvStripAccents(lvNorm(lvFrenchPlural(x, card.irregular_plural))));
    const nounIsSg = sgForms.includes(userNounNoAcc);
    const nounIsPl = plForms.includes(userNounNoAcc);

    if (!userArt && (nounIsSg || nounIsPl)) {
      return { kind: "need_article" };
    }

    if (nounIsSg || nounIsPl) {
      let reason = "冠词或单复数有误";
      const artIsPl = userArt === "les" || userArt === "des";
      const artIsDef = userArt === "le" || userArt === "la" || userArt === "l'" || userArt === "les";
      const artGender = userArt === "le" || userArt === "un" ? "m" : userArt === "la" || userArt === "une" ? "f" : "";

      if (articleTask.expectedNumber === "pl" && (!artIsPl || !nounIsPl)) {
        reason = !artIsPl ? `单复数错（需${articleTask.label}）` : "复数词尾拼写有误";
      } else if (articleTask.expectedNumber === "sg" && (artIsPl || (!nounIsSg && nounIsPl))) {
        reason = `单复数错（需${articleTask.label}）`;
      } else if (
        articleTask.mode === "def_sg" &&
        articleTask.elides &&
        (userArt === "le" || userArt === "la")
      ) {
        reason = "元音/哑音 h 开头需省音 l'";
      } else if (
        (articleTask.expectedArtType === "def" && !artIsDef) ||
        (articleTask.expectedArtType === "indef" && artIsDef)
      ) {
        reason = `冠词类型错（需${articleTask.label}）`;
      } else if (artGender && (card.gender === "m" || card.gender === "f") && artGender !== card.gender) {
        reason = `阴阳性错（应为${card.gender === "m" ? "阳性 m." : "阴性 f."}）`;
      }
      return { kind: "article_wrong", reason };
    }

    const synHit = findSynonymMatch();
    if (synHit) return { kind: "synonym", matchedSynonym: synHit };
    return { kind: "wrong", spellMatch: "wrong" };
  }

  // Case 2: Non-noun word (check exact target BEFORE synonym!)
  const targets = [card.canonical, ...(card.accepted_forms || []), card.blank_form]
    .filter(Boolean)
    .map((x) => lvNorm(x));
  const targetsNoAccent = targets.map((x) => lvStripAccents(x));
  const rawNoAcc = lvStripAccents(normRaw);

  if (targets.includes(normRaw)) return { kind: "pass", spellMatch: "exact" };
  if (targetsNoAccent.includes(rawNoAcc)) {
    return strictAccents ? { kind: "wrong", spellMatch: "accent_fail" } : { kind: "pass", spellMatch: "accent_warn" };
  }
  const synHit = findSynonymMatch();
  if (synHit) return { kind: "synonym", matchedSynonym: synHit };
  return { kind: "wrong", spellMatch: "wrong" };
}

function requeueCurrentVocabCard(offset) {
  const cur = state.vocabSrsQueue[state.vocabSrsIdx];
  // Max 1 intra-session follow-up per card, spaced at least 5 cards away
  if (!cur || cur._requeued) return;
  const clone = { ...cur, _requeued: true };
  const gap = Math.max(5, Number(offset || 5));
  const insertPos = Math.min(state.vocabSrsQueue.length, state.vocabSrsIdx + gap + 1);
  state.vocabSrsQueue.splice(insertPos, 0, clone);
}

async function submitVocabReviewOutcome(card, outcome) {
  try {
    const res = await fetch("/api/vocab-srs/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: card.id, outcome }),
    });
    const data = await res.json();
    if (data && data.ok) {
      if (state.vocabSrsData && data.summary) {
        state.vocabSrsData.summary = data.summary;
        const idx = (state.vocabSrsData.cards || []).findIndex((c) => c.id === card.id);
        if (idx >= 0 && data.card_state) {
          const isMastered = Number(data.card_state.stage || 0) >= 6;
          Object.assign(state.vocabSrsData.cards[idx], data.card_state, {
            is_new: false,
            is_due: false,
            is_mastered: isMastered,
            stage_label: isMastered
              ? "Lv.6 · 已过关"
              : data.card_state.stage > 0
                ? `Lv.${data.card_state.stage} · ${data.next_interval_label}`
                : "Lv.0 · 需强化",
            due_in_text: isMastered ? "已过关" : data.next_interval_label ? `${data.next_interval_label}后` : "已更新",
          });
        }
        if (data.card_state) {
          card.stage = data.card_state.stage;
          card.is_mastered = Number(data.card_state.stage || 0) >= 6;
        }
        syncVocabRailBadge();
      }
      return data;
    }
  } catch (err) {
    console.warn("Vocab review post failed:", err);
  }
  return null;
}

async function handleVocabSubmit() {
  const card = state.vocabSrsQueue[state.vocabSrsIdx];
  if (!card) return;
  const cs = state.vocabCardState;
  if (cs._submitting || cs._revealing) return;

  // If already passed, Enter advances to next card
  if (cs.status === "passed") {
    advanceVocabCard();
    return;
  }

  // If currently viewing the revealed answer after miss/reveal, Enter hides answer & starts retype!
  if (["gender_wrong", "wrong", "revealed"].includes(cs.status)) {
    startVocabRetype();
    return;
  }

  const isRetyping = cs.status === "retype" || cs.graded;
  const articleTask = cs.articleTask;
  const strictAccents = !!state.vocabSrsData?.settings?.strict_accents;
  const ev = evaluateVocabAttempt(card, cs.input, articleTask, strictAccents);

  if (ev.kind === "empty") {
    focusVocabInput();
    return;
  }

  if (ev.kind === "need_article") {
    showToast("请加上冠词（le / la / l' / un / une / les / des）");
    focusVocabInput();
    return;
  }

  if (ev.kind === "synonym") {
    cs.status = isRetyping ? "retype" : "synonym";
    cs.hintLen = Math.max(cs.hintLen, 1);
    cs.feedback = {
      type: "synonym",
      title: `近义词「${cs.input.trim()}」— 请填目标词`,
      detail: "",
    };
    if (!isRetyping) await submitVocabReviewOutcome(card, "synonym");
    renderVocabStudio();
    setTimeout(() => {
      const inp = $("#lv-input");
      if (inp) {
        inp.focus();
        inp.select();
      }
    }, 30);
    return;
  }

  const targetDisplay = articleTask ? articleTask.expectedDisplay : (card.blank_form || card.canonical);

  if (ev.kind === "pass") {
    cs.status = "passed";
    if (isRetyping) {
      cs.feedback = {
        type: "pass",
        title: ev.spellMatch === "accent_warn" ? `✓ 巩固通过（注意重音：${targetDisplay}）` : "✓ 巩固通过",
        detail: "",
      };
    } else {
      const outcome = cs.hintLen > 0 ? "hint_used" : ev.spellMatch === "accent_warn" ? "accent_warn" : "perfect";
      const resp = await submitVocabReviewOutcome(card, outcome);
      cs.graded = true;
      const nextLabel = resp?.next_interval_label || "5 分钟";
      const graduated = Number(resp?.card_state?.stage || 0) >= 6 || nextLabel === "已过关";
      cs.feedback = {
        type: "pass",
        title: graduated
          ? ev.spellMatch === "accent_warn"
            ? `✓ 正确（注意重音：${targetDisplay}） · 已过关 🎉`
            : "✓ 正确 · 已过关 🎉"
          : ev.spellMatch === "accent_warn"
            ? `✓ 正确（注意重音：${targetDisplay}） · ${nextLabel}后复习`
            : `✓ 正确 · ${nextLabel}后复习`,
        detail: "",
      };
      if (cs.hintLen > 0 && !cs.requeuedOnce) {
        requeueCurrentVocabCard(3);
        cs.requeuedOnce = true;
      }
    }
    renderVocabStudio();
    setTimeout(() => $("#lv-next-btn")?.focus(), 30);
    speakVocabCard(card, targetDisplay);
    return;
  }

  if (ev.kind === "article_wrong") {
    if (!cs.graded) {
      await submitVocabReviewOutcome(card, "gender_wrong");
      cs.graded = true;
    }
    if (!cs.requeuedOnce) {
      requeueCurrentVocabCard(3);
      cs.requeuedOnce = true;
    }
    cs.status = "gender_wrong";
    cs.feedback = {
      type: "gender_wrong",
      title: `⚠️ ${ev.reason}`,
      detail: `正确：${targetDisplay}`,
    };
    renderVocabStudio();
    setTimeout(() => $("#lv-start-retype-btn")?.focus(), 30);
    speakVocabCard(card, targetDisplay);
    return;
  }

  // Wrong spelling (or strict accent fail)
  if (!cs.graded) {
    await submitVocabReviewOutcome(card, "wrong");
    cs.graded = true;
  }
  if (!cs.requeuedOnce) {
    requeueCurrentVocabCard(2);
    cs.requeuedOnce = true;
  }
  cs.status = "wrong";
  cs.feedback = {
    type: "wrong",
    title: ev.spellMatch === "accent_fail" ? "✗ 重音有误" : `✗ 正确：${targetDisplay}`,
    detail: "",
  };
  renderVocabStudio();
  setTimeout(() => $("#lv-start-retype-btn")?.focus(), 30);
  speakVocabCard(card, targetDisplay);
}

async function handleVocabReveal() {
  const card = state.vocabSrsQueue[state.vocabSrsIdx];
  if (!card) return;
  const cs = state.vocabCardState;
  if (cs.status === "revealed" || cs._revealing) return;

  const targetDisplay = cs.articleTask ? cs.articleTask.expectedDisplay : (card.blank_form || card.canonical);
  const needGrade = !cs.graded;
  cs._revealing = true;
  cs.graded = true;
  if (!cs.requeuedOnce) {
    requeueCurrentVocabCard(2);
    cs.requeuedOnce = true;
  }
  cs.status = "revealed";
  cs.input = targetDisplay;
  cs.feedback = {
    type: "wrong",
    title: `正确答案：${targetDisplay}`,
    detail: "",
  };
  renderVocabStudio();
  setTimeout(() => $("#lv-start-retype-btn")?.focus(), 30);
  speakVocabCard(card, targetDisplay);

  try {
    if (needGrade) {
      await submitVocabReviewOutcome(card, "wrong");
      if (state.vocabStudioMode && state.vocabSrsQueue[state.vocabSrsIdx]?.id === card.id) {
        renderVocabStudio();
        setTimeout(() => $("#lv-start-retype-btn")?.focus(), 10);
      }
    }
  } finally {
    cs._revealing = false;
  }
}

function hasHiddenHintChars(targetWord, hintLen) {
  const rest = String(targetWord || "").slice(hintLen);
  return rest.split("").some((ch) => ch !== " " && ch !== "'" && ch !== "-");
}

function formatVocabHintMask(targetWord, hintLen) {
  const shown = targetWord.slice(0, hintLen);
  const rest = targetWord
    .slice(hintLen)
    .split("")
    .map((ch) => (ch === " " || ch === "'" || ch === "-" ? ch : "_"))
    .join("");
  return shown + rest;
}

function triggerVocabHint() {
  const card = state.vocabSrsQueue[state.vocabSrsIdx];
  if (!card) return;
  const cs = state.vocabCardState;
  if (cs._revealing || cs._submitting || ["passed", "gender_wrong", "wrong", "revealed"].includes(cs.status)) return;
  const targetWord = cs.articleTask
    ? cs.articleTask.expectedDisplay
    : (card.blank_form || card.canonical || card.word || "");
  if (!targetWord) return;

  let nextLen = cs.hintLen + 1;
  while (
    nextLen < targetWord.length &&
    (targetWord[nextLen - 1] === " " || targetWord[nextLen - 1] === "'" || targetWord[nextLen - 1] === "-")
  ) {
    nextLen += 1;
  }

  // Revealing the entire word via Hint has the exact same consequence as clicking "看答案"
  if (nextLen >= targetWord.length || !hasHiddenHintChars(targetWord, nextLen)) {
    handleVocabReveal();
    return;
  }

  cs.hintLen = nextLen;
  const maskText = formatVocabHintMask(targetWord, nextLen);
  const existingStrip = $(".lv-hint-strip");
  if (existingStrip) {
    existingStrip.textContent = maskText;
  } else {
    const zone = $(".lv-sentence-zone");
    if (zone) {
      const div = document.createElement("div");
      div.className = "lv-hint-strip";
      div.textContent = maskText;
      const ctxRef = zone.querySelector(".lv-context-ref");
      if (ctxRef) zone.insertBefore(div, ctxRef);
      else zone.appendChild(div);
    } else {
      renderVocabStudio();
      focusVocabInput();
    }
  }
}

function advanceVocabCard() {
  if (state.vocabSrsIdx < state.vocabSrsQueue.length - 1) {
    state.vocabSrsIdx += 1;
    resetVocabCardState();
    renderVocabStudio();
    focusVocabInput();
  } else {
    // Session complete
    state.vocabSrsIdx = state.vocabSrsQueue.length;
    resetVocabCardState();
    renderVocabStudio();
  }
}

function renderStageDotsHtml(stage) {
  const s = Math.max(0, Math.min(6, Number(stage || 0)));
  let html = `<span class="lv-stage-dots" title="艾宾浩斯记忆阶段 Lv.${s}/6${s >= 6 ? " · 已过关" : ""}">`;
  for (let i = 1; i <= 6; i++) {
    const cls = i <= s ? (s >= 6 ? "mastered" : "filled") : "";
    html += `<span class="lv-stage-dot ${cls}"></span>`;
  }
  html += `</span>`;
  return html;
}

function renderClozeSentenceHtml(card, cs) {
  const isLocked = ["passed", "gender_wrong", "wrong", "revealed"].includes(cs.status);
  const inputCls =
    cs.status === "passed"
      ? "is-pass"
      : cs.status === "synonym"
        ? "is-synonym"
        : cs.status === "wrong" || cs.status === "revealed" || cs.status === "gender_wrong"
          ? "is-wrong"
          : "";
  const task = cs.articleTask;
  const targetWord = task ? task.expectedDisplay : (card.blank_form || card.canonical || card.word);
  const widthCh = Math.max(12, Math.min(28, targetWord.length + 5));
  const placeholder = task ? "冠词 + 单词" : "输入法语";
  const inputHtml = `<input id="lv-input" class="lv-inline-input ${inputCls}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" style="width:${widthCh}ch" placeholder="${placeholder}" value="${escapeHtml(cs.input)}" ${isLocked ? "readonly" : ""} />`;

  let hintHtml = "";
  if (cs.hintLen > 0 && !isLocked) {
    const shown = targetWord.slice(0, cs.hintLen);
    const rest = targetWord
      .slice(cs.hintLen)
      .split("")
      .map((ch) => (ch === " " || ch === "'" || ch === "-" ? ch : "_"))
      .join("");
    hintHtml = `<div class="lv-hint-strip">${escapeHtml(shown + rest)}</div>`;
  }

  // Unified clean layout: centered input box on top + masked "___" example sentence below
  // Only render example sentence when the blank strictly corresponds to the required answer.
  let contextHtml = "";
  if (task) {
    if (task.inSentence && task.matchSpan && card.example_fr) {
      const masked =
        card.example_fr.slice(0, task.matchSpan.start) +
        "___" +
        card.example_fr.slice(task.matchSpan.end);
      contextHtml = `<div class="lv-context-ref">${escapeHtml(masked)}${card.example_zh ? `<span class="lv-sentence-zh"> · ${escapeHtml(card.example_zh)}</span>` : ""}</div>`;
    }
  } else if (card.example_fr && targetWord) {
    const escapedBlank = targetWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(`(?<!\\w)(${escapedBlank})(?!\\w)`, "i");
    const m = card.example_fr.match(rx);
    if (m && typeof m.index === "number") {
      const masked =
        card.example_fr.slice(0, m.index) +
        "___" +
        card.example_fr.slice(m.index + m[0].length);
      contextHtml = `<div class="lv-context-ref">${escapeHtml(masked)}${card.example_zh ? `<span class="lv-sentence-zh"> · ${escapeHtml(card.example_zh)}</span>` : ""}</div>`;
    }
  }

  return `
    <div class="lv-sentence-zone">
      <div class="lv-cloze-line">${inputHtml}</div>
      ${hintHtml}
      ${contextHtml}
    </div>
  `;
}

function renderVocabPracticeHtml() {
  const data = state.vocabSrsData;
  const summary = data?.summary || { total: 0, due: 0, new: 0, learning: 0, mastered: 0, weak: 0 };
  const queue = state.vocabSrsQueue || [];
  const card = queue[state.vocabSrsIdx];
  const cs = state.vocabCardState;

  const topStripHtml = `
    <div class="lv-scope-bar">
      <div class="lv-scope-pills">
        <button class="lv-scope-pill${state.vocabSrsScope === "due_and_new" ? " active" : ""}" data-lv-scope="due_and_new" type="button">待练 ${summary.due + summary.new}</button>
        <button class="lv-scope-pill${state.vocabSrsScope === "due" ? " active" : ""}" data-lv-scope="due" type="button">到期 ${summary.due}</button>
        <button class="lv-scope-pill${state.vocabSrsScope === "weak" ? " active" : ""}" data-lv-scope="weak" type="button">薄弱 ${summary.weak}</button>
        <button class="lv-scope-pill${state.vocabSrsScope === "all" ? " active" : ""}" data-lv-scope="all" type="button">全部 ${summary.total}</button>
      </div>
      <div class="lv-mini-stats">
        <span>今日 新词 ${summary.today_new ?? 0} · 刷卡 ${summary.today_reviewed ?? 0}</span>
        <span>·</span>
        <span>已掌握 ${summary.mastered}/${summary.total}</span>
        ${queue.length ? `<span>·</span><span>本轮 ${Math.min(state.vocabSrsIdx + 1, queue.length)}/${queue.length}</span>` : ""}
      </div>
    </div>
  `;

  if (!summary.total) {
    return `
      ${topStripHtml}
      <div class="lv-empty-card">
        <h3>暂无生词</h3>
        <button id="lv-go-list" class="lv-btn-sec" type="button">+ 添加生词</button>
      </div>
    `;
  }

  if (!card) {
    return `
      ${topStripHtml}
      <div class="lv-empty-card">
        <h3>🎉 本轮已完成</h3>
        <div class="lv-actions-row">
          <button id="lv-restart-all" class="lv-btn-submit" type="button">全部再过一轮</button>
          <button id="lv-go-list" class="lv-btn-sec" type="button">词表</button>
        </div>
      </div>
    `;
  }

  const task = cs.articleTask;
  const isPassed = cs.status === "passed";
  const isReviewingAnswer = ["gender_wrong", "wrong", "revealed"].includes(cs.status);
  const isResolved = isPassed || isReviewingAnswer;
  const accents = ["é", "è", "ê", "ë", "à", "â", "ç", "œ", "ù", "û", "ü", "ô", "î", "ï"];

  let feedbackHtml = "";
  if (cs.feedback) {
    const fbCls =
      cs.feedback.type === "pass"
        ? "is-pass"
        : cs.feedback.type === "retype"
          ? "is-retype"
          : cs.feedback.type === "synonym"
            ? "is-synonym"
            : cs.feedback.type === "gender_wrong"
              ? "is-gender-err"
              : "is-wrong";
    const showFullReveal = isPassed || isReviewingAnswer;
    const answerChip = task ? task.expectedDisplay : (card.article_display || card.canonical);
    feedbackHtml = `
      <div class="lv-feedback ${fbCls}">
        <div class="lv-fb-title">${escapeHtml(cs.feedback.title)}</div>
        ${cs.feedback.detail ? `<div>${escapeHtml(cs.feedback.detail)}</div>` : ""}
        ${
          showFullReveal
            ? `<div class="lv-fb-meta">
                <span class="lv-fb-answer-chip">${escapeHtml(answerChip)}</span>
                ${card.pos ? `<span class="lv-badge">${escapeHtml(card.pos)}</span>` : ""}
                ${card.ipa ? `<span class="lv-word-ipa">${escapeHtml(card.ipa.startsWith("[") ? card.ipa : `[${card.ipa}]`)}</span>` : ""}
                <button id="lv-fb-speak" class="lv-pill-btn" type="button" title="朗读单词">🔊</button>
              </div>
              ${
                card.synonyms?.length
                  ? `<div class="lv-syn-chips"><span class="lv-subtitle">近义词：</span>${card.synonyms
                      .slice(0, 6)
                      .map((s) => `<span class="lv-syn-chip">${escapeHtml(s)}</span>`)
                      .join("")}</div>`
                  : ""
              }`
            : ""
        }
      </div>
    `;
  }

  return `
    ${topStripHtml}
    <div class="lv-card">
      <div class="lv-card-head">
        <div class="lv-card-badges">
          ${card.lesson ? `<span class="lv-badge">${escapeHtml(card.lesson)}</span>` : ""}
          ${renderStageDotsHtml(card.stage)}
          ${card._requeued ? `<span class="lv-badge requeue">🔁 回炉</span>` : ""}
        </div>
        <button id="lv-card-speak" class="lv-pill-btn" type="button" title="朗读完整例句">🔊</button>
      </div>

      <div class="lv-meaning-box">
        <div class="lv-zh-main">${escapeHtml(card.zh || "")}</div>
        ${
          task
            ? `<span class="lv-grammar-tag">${escapeHtml(task.label)}</span>`
            : card.pos_hint
              ? `<span class="lv-pos-cue">${escapeHtml(card.pos_hint)}</span>`
              : ""
        }
      </div>

      ${renderClozeSentenceHtml(card, cs)}

      ${
        !isResolved
          ? `<div class="lv-accents-bar" aria-label="法语重音快捷输入">
              ${accents.map((ch) => `<button class="lv-accent-btn" data-lv-char="${ch}" type="button">${ch}</button>`).join("")}
            </div>`
          : ""
      }

      ${feedbackHtml}

      <div class="lv-actions-row">
        ${
          isPassed
            ? `<button id="lv-next-btn" class="lv-btn-submit" type="button">下一题 (Enter) →</button>`
            : isReviewingAnswer
              ? `<button id="lv-start-retype-btn" class="lv-btn-submit" type="button">隐去答案并重输 (Enter)</button>`
              : cs.status === "retype"
                ? `<button id="lv-submit-btn" class="lv-btn-submit" type="button">验证 (Enter)</button>
                   <button id="lv-hint-btn" class="lv-btn-sec" type="button">提示 (Tab)</button>
                   <button id="lv-reveal-btn" class="lv-btn-sec" type="button">再看一眼</button>`
                : `<button id="lv-submit-btn" class="lv-btn-submit" type="button">验证 (Enter)</button>
                   <button id="lv-hint-btn" class="lv-btn-sec" type="button">提示 (Tab)</button>
                   <button id="lv-reveal-btn" class="lv-btn-sec" type="button">看答案</button>`
        }
      </div>
    </div>
  `;
}

function getFilteredVocabListCards() {
  const cards = state.vocabSrsData?.cards || [];
  const q = lvStripAccents(lvNorm(state.vocabListSearch));
  const f = state.vocabListFilter;
  return cards
    .filter((c) => {
      if (f === "due" && !c.is_due) return false;
      if (f === "weak" && !(c.is_weak || (c.spelling_errors || 0) + (c.gender_errors || 0) > 0)) return false;
      if (f === "mastered" && !c.is_mastered) return false;
      if (q) {
        const hay = lvStripAccents(lvNorm(`${c.word} ${c.canonical} ${c.zh} ${c.lesson} ${(c.synonyms || []).join(" ")}`));
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) =>
      state.vocabListSort === "added_desc"
        ? (b.added_order || 0) - (a.added_order || 0)
        : (a.added_order || 0) - (b.added_order || 0)
    );
}

function renderVocabListGridInnerHtml(filtered) {
  if (!filtered.length) {
    return `<div class="lv-empty-card"><p class="lv-subtitle">没有符合筛选条件的生词。</p></div>`;
  }
  const lim = Number(state.vocabListRenderLimit || 60);
  const visible = lim > 0 ? filtered.slice(0, lim) : filtered;
  const rowsHtml = visible
    .map((c) => {
      if (state.vocabEditId === c.id) {
        return `
          <form class="lv-mini-form lv-edit-form" data-edit-id="${escapeHtml(c.id)}">
            <label>法语单词<input name="word" value="${escapeHtml(c.word)}" required /></label>
            <label>词性 / 阴阳性<input name="pos" value="${escapeHtml(c.pos || "")}" placeholder="n.m. / n.f. / v." /></label>
            <label class="lv-form-full">中文释义<input name="zh" value="${escapeHtml(c.zh || "")}" /></label>
            <label class="lv-form-full">自定义近义词（逗号分隔）<input name="synonyms" value="${escapeHtml((c.custom_synonyms?.length ? c.custom_synonyms : c.synonyms || []).join(", "))}" /></label>
            <label class="lv-form-full">法语例句<input name="example_fr" value="${escapeHtml(c.example_fr || "")}" /></label>
            <label class="lv-form-full">例句中文<input name="example_zh" value="${escapeHtml(c.example_zh || "")}" /></label>
            <div class="lv-form-foot">
              <button class="lv-pill-btn lv-edit-cancel" type="button">取消</button>
              <button class="lv-pill-btn primary" type="submit">保存修改</button>
            </div>
          </form>
        `;
      }

      const genderTag =
        c.gender === "m"
          ? `<span class="lv-gender-tag m">♂ m.</span>`
          : c.gender === "f"
            ? `<span class="lv-gender-tag f">♀ f.</span>`
            : c.gender === "both"
              ? `<span class="lv-gender-tag both">m./f.</span>`
              : "";

      return `
        <div class="lv-word-row">
          <div class="lv-word-main">
            <div class="lv-word-title-line">
              ${c.added_order ? `<span class="lv-badge">#${c.added_order}</span>` : ""}
              <span class="lv-word-fr">${escapeHtml(c.canonical)}</span>
              ${genderTag}
              ${c.pos ? `<span class="lv-badge">${escapeHtml(c.pos)}</span>` : ""}
              ${c.ipa ? `<span class="lv-word-ipa">${escapeHtml(c.ipa.startsWith("[") ? c.ipa : `[${c.ipa}]`)}</span>` : ""}
              ${c.lesson ? `<span class="lv-badge">${escapeHtml(c.lesson)}</span>` : ""}
            </div>
            <div class="lv-word-zh">${escapeHtml(c.zh || "")}</div>
            ${c.example_fr ? `<div class="lv-word-ex">${escapeHtml(c.example_fr)}${c.example_zh ? ` — ${escapeHtml(c.example_zh)}` : ""}</div>` : ""}
            ${
              c.synonyms?.length
                ? `<div class="lv-syn-chips"><span class="lv-subtitle">近义词：</span>${c.synonyms
                    .slice(0, 6)
                    .map((s) => `<span class="lv-syn-chip">${escapeHtml(s)}</span>`)
                    .join("")}</div>`
                : ""
            }
          </div>
          <div class="lv-word-side">
            <div class="lv-card-badges">
              <span class="lv-badge stage">${escapeHtml(c.stage_label)}</span>
              <span class="lv-badge">${escapeHtml(c.due_in_text)}</span>
            </div>
            ${renderStageDotsHtml(c.stage)}
            ${
              (c.spelling_errors || 0) + (c.gender_errors || 0) > 0
                ? `<span class="lv-subtitle">拼写错 ${c.spelling_errors || 0} · 阴阳性错 ${c.gender_errors || 0}</span>`
                : ""
            }
            <div class="lv-word-actions">
              <button class="lv-pill-btn" data-lv-speak-id="${escapeHtml(c.id)}" type="button" title="发音">🔊</button>
              <button class="lv-pill-btn" data-lv-drill-id="${escapeHtml(c.id)}" type="button" title="立刻单练此词">🎯 单练</button>
              <button class="lv-pill-btn" data-lv-edit-id="${escapeHtml(c.id)}" type="button" title="编辑例句与近义词">✏️</button>
              <button class="lv-pill-btn" data-lv-del-id="${escapeHtml(c.id)}" type="button" title="删除">🗑</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
  const remaining = filtered.length - visible.length;
  const moreHtml =
    remaining > 0
      ? `<div class="lv-list-more-bar">
          <button id="lv-list-load-more" class="lv-pill-btn primary" type="button">显示更多（已显示 ${visible.length} / ${filtered.length} 词 · 再加载 80 词）</button>
          <button id="lv-list-load-all" class="lv-pill-btn" type="button">展开全部 (${filtered.length})</button>
        </div>`
      : "";
  return rowsHtml + moreHtml;
}

function renderVocabListHtml() {
  const cards = state.vocabSrsData?.cards || [];
  const f = state.vocabListFilter;
  const filtered = getFilteredVocabListCards();

  const addFormHtml = state.vocabAddOpen
    ? `<form id="lv-add-form" class="lv-mini-form">
        <label>法语单词 *<input name="word" required placeholder="例如：ami / maison" /></label>
        <label>词性 / 阴阳性
          <select name="pos">
            <option value="n.m.">n.m. (阳性名词)</option>
            <option value="n.f.">n.f. (阴性名词)</option>
            <option value="n.">n. (阴阳性同形名词)</option>
            <option value="v.">v. (动词)</option>
            <option value="adj.">adj. (形容词)</option>
            <option value="adv.">adv. (副词)</option>
            <option value="loc.">loc. (短语/词组)</option>
          </select>
        </label>
        <label class="lv-form-full">中文释义 *<input name="zh" required placeholder="例如：朋友" /></label>
        <label class="lv-form-full">近义词（逗号分隔，用于近义词判定提醒）<input name="synonyms" placeholder="例如：copain, camarade" /></label>
        <label class="lv-form-full">法语例句（可选）<input name="example_fr" placeholder="例如：C'est mon meilleur ami." /></label>
        <label class="lv-form-full">例句中文（可选）<input name="example_zh" placeholder="例如：他是我最好的朋友。" /></label>
        <div class="lv-form-foot">
          <button id="lv-add-cancel" class="lv-pill-btn" type="button">取消</button>
          <button class="lv-pill-btn primary" type="submit">保存并加入艾宾浩斯队列</button>
        </div>
      </form>`
    : "";

  return `
    ${addFormHtml}
    <div class="lv-list-toolbar">
      <input id="lv-list-search" class="lv-search-input" type="search" placeholder="搜索法语词、中文、近义词、课号…" value="${escapeHtml(state.vocabListSearch)}" />
      <div class="lv-scope-pills">
        <button class="lv-scope-pill${f === "all" ? " active" : ""}" data-lv-lfilter="all" type="button">全部 (${cards.length})</button>
        <button class="lv-scope-pill${f === "due" ? " active" : ""}" data-lv-lfilter="due" type="button">已到期</button>
        <button class="lv-scope-pill${f === "weak" ? " active" : ""}" data-lv-lfilter="weak" type="button">薄弱词</button>
        <button class="lv-scope-pill${f === "mastered" ? " active" : ""}" data-lv-lfilter="mastered" type="button">已掌握</button>
        <button id="lv-list-sort" class="lv-pill-btn" type="button" title="切换按添加先后顺序">${state.vocabListSort === "added_desc" ? "最新添加 ↓" : "添加先后 ↑"}</button>
        <a class="lv-pill-btn" href="/api/export-markdown" download="nihao_fayu_notes.md">导出 MD</a>
      </div>
    </div>
    <div id="lv-word-grid" class="lv-word-grid">
      ${renderVocabListGridInnerHtml(filtered)}
    </div>
  `;
}

function renderVocabStudio() {
  if (!state.vocabStudioMode) return;
  const host = $("#reader-content");
  if (!host) return;
  const strictOn = !!state.vocabSrsData?.settings?.strict_accents;

  host.innerHTML = `
    <div class="lv-shell">
      <div class="lv-top-compact">
        <div class="lv-topbar-left">
          <button id="lv-back-lesson" class="tcf-back-btn" type="button">← 课文</button>
          <div class="lv-subtab-group" role="tablist">
            <button class="lv-subtab${state.vocabStudioTab === "practice" ? " active" : ""}" data-lv-tab="practice" type="button">刷词</button>
            <button class="lv-subtab${state.vocabStudioTab === "list" ? " active" : ""}" data-lv-tab="list" type="button">词表 (${state.vocabSrsData?.summary?.total || 0})</button>
          </div>
        </div>
        <div class="lv-topbar-actions">
          <button id="lv-toggle-strict" class="lv-pill-btn${strictOn ? " active" : ""}" type="button" title="切换法语重音符号宽容/严格模式">
            ${strictOn ? "重音严格" : "重音宽容"}
          </button>
          <button id="lv-precache-audio" class="lv-pill-btn" type="button" title="把生词本全部单词音频提前缓存到本地硬盘，刷词全程秒播">
            ${state.ttsPrecacheBusy ? `⏹ ${escapeHtml(state.ttsPrecacheLabel || "缓存中…")}` : "⚡ 预缓存音频"}
          </button>
          <button id="lv-ai-enrich" class="lv-pill-btn" type="button" ${state.vocabAiEnriching ? "disabled" : ""}>
            ${state.vocabAiEnriching ? "补全中…" : "✨ AI 例句"}
          </button>
          <button id="lv-open-add" class="lv-pill-btn primary" type="button">+ 添加</button>
        </div>
      </div>

      ${state.vocabStudioTab === "practice" ? renderVocabPracticeHtml() : renderVocabListHtml()}
    </div>
  `;

  bindVocabStudioEvents();
}

function bindVocabStudioEvents() {
  $("#lv-back-lesson")?.addEventListener("click", exitVocabStudio);

  $$("[data-lv-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vocabStudioTab = btn.dataset.lvTab;
      renderVocabStudio();
      if (state.vocabStudioTab === "practice") focusVocabInput();
    });
  });

  $("#lv-toggle-strict")?.addEventListener("click", async () => {
    const next = !state.vocabSrsData?.settings?.strict_accents;
    try {
      const res = await fetch("/api/vocab-srs/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strict_accents: next }),
      });
      const data = await res.json();
      if (data.ok && state.vocabSrsData) {
        state.vocabSrsData.settings = data.settings;
        showToast(next ? "已切换为重音严格模式" : "已切换为重音宽容提醒模式");
        renderVocabStudio();
      }
    } catch (_) {}
  });

  $("#lv-precache-audio")?.addEventListener("click", () => {
    const texts = [];
    for (const c of state.vocabSrsData?.cards || []) {
      const w = c.speak || c.canonical || c.word;
      if (w) texts.push(w);
    }
    runBatchTtsPreCache(texts, () => {
      if (state.vocabStudioMode) renderVocabStudio();
    });
  });

  $("#lv-ai-enrich")?.addEventListener("click", async () => {
    if (state.vocabAiEnriching) return;
    state.vocabAiEnriching = true;
    renderVocabStudio();
    try {
      const res = await fetch("/api/vocab-srs/enrich-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ max_batch: 15 }),
      });
      const data = await res.json();
      if (data.ok) {
        showToast(data.enriched_count > 0 ? `✨ AI 已补全 ${data.enriched_count} 条例句与近义词！` : (data.message || "全部词卡均已有例句"));
        await fetchVocabSrsSession(true);
      } else {
        showToast(data.error || "AI 补全失败");
      }
    } catch (err) {
      showToast(`AI 补全失败：${err.message || err}`);
    } finally {
      state.vocabAiEnriching = false;
      if (state.vocabStudioMode) renderVocabStudio();
    }
  });

  $("#lv-open-add")?.addEventListener("click", () => {
    state.vocabStudioTab = "list";
    state.vocabAddOpen = !state.vocabAddOpen;
    state.vocabEditId = null;
    renderVocabStudio();
  });

  // Scope switches
  $$("[data-lv-scope]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vocabSrsScope = btn.dataset.lvScope;
      buildVocabSrsQueue();
      renderVocabStudio();
      focusVocabInput();
    });
  });

  $("#lv-restart-all")?.addEventListener("click", () => {
    state.vocabSrsScope = "all";
    buildVocabSrsQueue();
    renderVocabStudio();
    focusVocabInput();
  });
  $("#lv-go-list")?.addEventListener("click", () => {
    state.vocabStudioTab = "list";
    renderVocabStudio();
  });

  // Practice card controls
  const card = state.vocabSrsQueue[state.vocabSrsIdx];
  const revealedTarget = state.vocabCardState.articleTask
    ? state.vocabCardState.articleTask.expectedDisplay
    : (card?.blank_form || card?.canonical || card?.word || "");
  const revealedSpeech = getVocabRevealSpeechText(card, revealedTarget, state.vocabCardState.articleTask);
  $("#lv-card-speak")?.addEventListener("click", () => speakVocabCard(card, revealedSpeech));
  $("#lv-fb-speak")?.addEventListener("click", () => speakVocabCard(card, revealedTarget));

  const inp = $("#lv-input");
  if (inp) {
    inp.addEventListener("input", () => {
      state.vocabCardState.input = inp.value;
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleVocabSubmit();
      } else if (e.key === "Tab") {
        e.preventDefault();
        if (
          !state.vocabCardState._revealing &&
          !state.vocabCardState._submitting &&
          !["passed", "gender_wrong", "wrong", "revealed"].includes(state.vocabCardState.status)
        ) {
          triggerVocabHint();
        }
      }
    });
  }

  $$("[data-lv-gender]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vocabCardState.selectedGender = btn.dataset.lvGender;
      $$("[data-lv-gender]").forEach((b) => b.classList.toggle("selected", b.dataset.lvGender === state.vocabCardState.selectedGender));
      focusVocabInput();
    });
  });

  $$("[data-lv-char]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ch = btn.dataset.lvChar;
      const el = $("#lv-input");
      if (!el || el.readOnly) return;
      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? el.value.length;
      el.value = el.value.slice(0, start) + ch + el.value.slice(end);
      state.vocabCardState.input = el.value;
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  });

  $("#lv-submit-btn")?.addEventListener("click", handleVocabSubmit);
  $("#lv-start-retype-btn")?.addEventListener("click", startVocabRetype);
  $("#lv-next-btn")?.addEventListener("click", advanceVocabCard);
  $("#lv-hint-btn")?.addEventListener("click", triggerVocabHint);
  $("#lv-reveal-btn")?.addEventListener("click", handleVocabReveal);

  // Word List controls (debounced partial DOM update + single delegated listener)
  $("#lv-list-search")?.addEventListener("input", (e) => {
    state.vocabListSearch = e.target.value;
    state.vocabListRenderLimit = 60;
    clearTimeout(state._vocabSearchTimer);
    state._vocabSearchTimer = setTimeout(() => {
      const grid = $("#lv-word-grid");
      if (grid) {
        grid.innerHTML = renderVocabListGridInnerHtml(getFilteredVocabListCards());
      }
    }, 110);
  });

  $$("[data-lv-lfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vocabListFilter = btn.dataset.lvLfilter;
      state.vocabListRenderLimit = 60;
      renderVocabStudio();
    });
  });

  $("#lv-list-sort")?.addEventListener("click", () => {
    state.vocabListSort = state.vocabListSort === "added_desc" ? "added_asc" : "added_desc";
    state.vocabListRenderLimit = 60;
    renderVocabStudio();
  });

  $("#lv-add-cancel")?.addEventListener("click", () => {
    state.vocabAddOpen = false;
    renderVocabStudio();
  });

  $("#lv-add-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const syns = String(fd.get("synonyms") || "")
      .split(/[,，;；/]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      word: String(fd.get("word") || "").trim(),
      pos: String(fd.get("pos") || "").trim(),
      zh: String(fd.get("zh") || "").trim(),
      lesson: state.currentLessonId || "L01",
      example_fr: String(fd.get("example_fr") || "").trim(),
      example_zh: String(fd.get("example_zh") || "").trim(),
      synonyms: syns,
    };
    if (!payload.word) return;
    await addToVocabBook(payload);
    state.vocabAddOpen = false;
    await fetchVocabSrsSession(true, { force: true });
    showToast(`已添加生词「${payload.word}」`);
  });

  const wordGrid = $("#lv-word-grid");
  if (wordGrid) {
    wordGrid.addEventListener("click", async (e) => {
      if (e.target.closest("#lv-list-load-more")) {
        state.vocabListRenderLimit = (Number(state.vocabListRenderLimit) || 60) + 80;
        wordGrid.innerHTML = renderVocabListGridInnerHtml(getFilteredVocabListCards());
        return;
      }
      if (e.target.closest("#lv-list-load-all")) {
        state.vocabListRenderLimit = 0;
        wordGrid.innerHTML = renderVocabListGridInnerHtml(getFilteredVocabListCards());
        return;
      }
      const speakBtn = e.target.closest("[data-lv-speak-id]");
      if (speakBtn) {
        const c = (state.vocabSrsData?.cards || []).find((x) => x.id === speakBtn.dataset.lvSpeakId);
        if (c) speakVocabCard(c, false);
        return;
      }
      const drillBtn = e.target.closest("[data-lv-drill-id]");
      if (drillBtn) {
        state.vocabStudioTab = "practice";
        buildVocabSrsQueue(drillBtn.dataset.lvDrillId);
        renderVocabStudio();
        focusVocabInput();
        return;
      }
      const editBtn = e.target.closest("[data-lv-edit-id]");
      if (editBtn) {
        state.vocabEditId = editBtn.dataset.lvEditId;
        state.vocabAddOpen = false;
        wordGrid.innerHTML = renderVocabListGridInnerHtml(getFilteredVocabListCards());
        return;
      }
      if (e.target.closest(".lv-edit-cancel")) {
        state.vocabEditId = null;
        wordGrid.innerHTML = renderVocabListGridInnerHtml(getFilteredVocabListCards());
        return;
      }
      const delBtn = e.target.closest("[data-lv-del-id]");
      if (delBtn) {
        const vid = delBtn.dataset.lvDelId;
        await fetch(`/api/vocab-book/${encodeURIComponent(vid)}`, { method: "DELETE" });
        await loadVocabBook();
        await fetchVocabSrsSession(true, { force: true });
        showToast("已删除该生词");
      }
    });

    wordGrid.addEventListener("submit", async (e) => {
      const form = e.target.closest(".lv-edit-form");
      if (!form) return;
      e.preventDefault();
      const vid = form.dataset.editId;
      const fd = new FormData(form);
      const payload = {
        word: String(fd.get("word") || "").trim(),
        pos: String(fd.get("pos") || "").trim(),
        zh: String(fd.get("zh") || "").trim(),
        synonyms: String(fd.get("synonyms") || ""),
        example_fr: String(fd.get("example_fr") || "").trim(),
        example_zh: String(fd.get("example_zh") || "").trim(),
      };
      try {
        const res = await fetch(`/api/vocab-book/${encodeURIComponent(vid)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.ok) {
          state.vocabEditId = null;
          await loadVocabBook();
          await fetchVocabSrsSession(true, { force: true });
          showToast("生词卡片已更新");
        }
      } catch (err) {
        showToast(`更新失败：${err.message || err}`);
      }
    });
  }
}

/* ==================== Global Backquote (` / ·) French Accent Cycling ==================== */
const FR_ACCENT_CYCLES = [
  ["a", "à", "â", "æ"],
  ["A", "À", "Â", "Æ"],
  ["e", "é", "è", "ê", "ë"],
  ["E", "É", "È", "Ê", "Ë"],
  ["i", "î", "ï"],
  ["I", "Î", "Ï"],
  ["o", "ô", "œ"],
  ["O", "Ô", "Œ"],
  ["u", "ù", "û", "ü"],
  ["U", "Ù", "Û", "Ü"],
  ["c", "ç"],
  ["C", "Ç"],
  ["y", "ÿ"],
  ["Y", "Ÿ"],
];

const FR_ACCENT_CYCLE_MAP = (() => {
  const m = Object.create(null);
  for (const grp of FR_ACCENT_CYCLES) {
    for (let i = 0; i < grp.length; i++) {
      m[grp[i]] = { next: grp[(i + 1) % grp.length], group: grp };
    }
  }
  return m;
})();

let accentCyclePillTimer = null;

function showAccentCyclePill(activeChar, group, anchorRect) {
  const pill = $("#accent-cycle-pill");
  if (!pill || !Array.isArray(group)) return;
  pill.innerHTML = group
    .map((ch) => `<span class="acp-char${ch === activeChar ? " active" : ""}">${escapeHtml(ch)}</span>`)
    .join("");
  pill.hidden = false;
  const pw = pill.offsetWidth || 130;
  const ph = pill.offsetHeight || 34;
  let left = anchorRect ? anchorRect.left : window.innerWidth / 2 - pw / 2;
  let top = anchorRect ? anchorRect.bottom + 8 : 120;
  if (left + pw > window.innerWidth - 12) left = window.innerWidth - pw - 12;
  if (left < 12) left = 12;
  if (top + ph > window.innerHeight - 64) top = Math.max(54, (anchorRect ? anchorRect.top : 120) - ph - 8);
  pill.style.left = `${Math.round(left)}px`;
  pill.style.top = `${Math.round(top)}px`;
  clearTimeout(accentCyclePillTimer);
  accentCyclePillTimer = setTimeout(() => {
    pill.hidden = true;
  }, 1300);
}

function getNotesProseMirrorView(target) {
  if (!target) return null;
  if (state.notesEditor) {
    if (target.closest?.("#notes-editor-host .toastui-editor-ww-container")) {
      return state.notesEditor.wwEditor?.view || null;
    }
    if (target.closest?.("#notes-editor-host .toastui-editor-md-container")) {
      return state.notesEditor.mdEditor?.view || null;
    }
  }
  if (state.translationEditor) {
    if (target.closest?.("#tr-editor-host .toastui-editor-ww-container")) {
      return state.translationEditor.wwEditor?.view || null;
    }
    if (target.closest?.("#tr-editor-host .toastui-editor-md-container")) {
      return state.translationEditor.mdEditor?.view || null;
    }
  }
  return null;
}

function isTextInputLike(el) {
  if (!el || el.readOnly || el.disabled) return false;
  if (el.tagName === "TEXTAREA") return true;
  if (el.tagName === "INPUT") {
    const t = (el.type || "text").toLowerCase();
    return ["text", "search", "url", "email"].includes(t);
  }
  return false;
}

function initFrenchAccentCycleShortcut() {
  // 1. Primary capture keydown handler (works for EN Backquote ` and Chinese IME Backquote/·)
  document.addEventListener(
    "keydown",
    (e) => {
      const isBackquote = e.code === "Backquote" || e.key === "`" || e.key === "·";
      if (!isBackquote || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;

      const target = document.activeElement || e.target;
      if (!target) return;

      // A. Standard <input> / <textarea>
      if (isTextInputLike(target)) {
        const start = target.selectionStart;
        const end = target.selectionEnd;
        if (start === null || end === null || start !== end || start <= 0) return;
        const prevChar = target.value.charAt(start - 1);
        const entry = FR_ACCENT_CYCLE_MAP[prevChar];
        if (!entry) return;

        e.preventDefault();
        e.stopPropagation();
        target.value = target.value.slice(0, start - 1) + entry.next + target.value.slice(end);
        target.setSelectionRange(start, start);
        target.dispatchEvent(new Event("input", { bubbles: true }));
        const r = target.getBoundingClientRect();
        showAccentCyclePill(entry.next, entry.group, { left: r.left + r.width * 0.25, top: r.top, bottom: r.bottom });
        return;
      }

      // B. Toast UI Notes Editor (WYSIWYG & Markdown ProseMirror views)
      const pmView = getNotesProseMirrorView(target);
      if (pmView) {
        const { from, to } = pmView.state.selection;
        if (from !== to || from <= 1) return;
        const prevChar = pmView.state.doc.textBetween(from - 1, from);
        const entry = FR_ACCENT_CYCLE_MAP[prevChar];
        if (!entry) return;

        e.preventDefault();
        e.stopPropagation();
        pmView.dispatch(pmView.state.tr.insertText(entry.next, from - 1, from));
        let rect = null;
        try {
          rect = pmView.coordsAtPos(from);
        } catch (_) {}
        showAccentCyclePill(entry.next, entry.group, rect);
      }
    },
    true
  );

  // 2. Chinese IME fallback: if IME bypassed keydown and inserted literal "·" after a cyclable letter
  document.addEventListener(
    "input",
    (e) => {
      if (e.isComposing) return;
      const target = e.target;
      if (!target) return;

      if (isTextInputLike(target)) {
        const pos = target.selectionStart;
        if (pos === null || pos < 2 || pos !== target.selectionEnd) return;
        if (target.value.charAt(pos - 1) !== "·") return;
        const prevChar = target.value.charAt(pos - 2);
        const entry = FR_ACCENT_CYCLE_MAP[prevChar];
        if (!entry) return;

        target.value = target.value.slice(0, pos - 2) + entry.next + target.value.slice(pos);
        target.setSelectionRange(pos - 1, pos - 1);
        target.dispatchEvent(new Event("input", { bubbles: true }));
        const r = target.getBoundingClientRect();
        showAccentCyclePill(entry.next, entry.group, { left: r.left + r.width * 0.25, top: r.top, bottom: r.bottom });
        return;
      }

      const pmView = getNotesProseMirrorView(target);
      if (pmView) {
        const { from, to } = pmView.state.selection;
        if (from !== to || from < 2) return;
        const pair = pmView.state.doc.textBetween(from - 2, from);
        if (pair.length !== 2 || pair[1] !== "·") return;
        const entry = FR_ACCENT_CYCLE_MAP[pair[0]];
        if (!entry) return;

        pmView.dispatch(pmView.state.tr.insertText(entry.next, from - 2, from));
        let rect = null;
        try {
          rect = pmView.coordsAtPos(from - 1);
        } catch (_) {}
        showAccentCyclePill(entry.next, entry.group, rect);
      }
    },
    true
  );
}

function initNotesTabIndent() {
  // Capture phase for normal paragraphs / lists / Markdown / .org-edit-area;
  // leave table cells to Toast UI first, then guard in bubble phase so focus NEVER escapes to the textbook pane.
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Tab" || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      if (!target) return;

      // Case B: Organized Notes inline <textarea class="org-edit-area">
      if (target.classList?.contains("org-edit-area")) {
        e.preventDefault();
        const val = target.value;
        const start = target.selectionStart ?? val.length;
        const end = target.selectionEnd ?? start;
        if (!e.shiftKey) {
          target.value = val.slice(0, start) + "  " + val.slice(end);
          target.setSelectionRange(start + 2, start + 2);
        } else {
          const lineStart = val.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
          const linePrefix = val.slice(lineStart, start);
          const m = linePrefix.match(/^( {1,2}|\t)/);
          if (m) {
            const cut = m[0].length;
            target.value = val.slice(0, lineStart) + val.slice(lineStart + cut);
            target.setSelectionRange(Math.max(lineStart, start - cut), Math.max(lineStart, end - cut));
          }
        }
        return;
      }

      // Case A: Toast UI Notes Editor (WYSIWYG & Markdown)
      const pmView = getNotesProseMirrorView(target);
      if (!pmView) return;

      const isMd = Boolean(target.closest?.("#notes-editor-host .toastui-editor-md-container, #tr-editor-host .toastui-editor-md-container"));
      const { from, to, $from } = pmView.state.selection;

      if (isMd) {
        e.preventDefault();
        e.stopPropagation();
        if (!e.shiftKey) {
          pmView.dispatch(pmView.state.tr.insertText("  ", from, to));
        } else if (from === to && from > 1) {
          const look = Math.min(2, from - 1);
          const prev = pmView.state.doc.textBetween(from - look, from);
          const m = prev.match(/( {1,2}|\t)$/);
          if (m) {
            pmView.dispatch(pmView.state.tr.delete(from - m[0].length, from));
          }
        }
        return;
      }

      // WYSIWYG: inspect ancestors
      let inTable = false;
      let inList = false;
      for (let d = $from.depth; d > 0; d--) {
        const name = $from.node(d)?.type?.name || "";
        if (name === "tableCell" || name === "tableHeadCell" || name === "table") inTable = true;
        if (name === "listItem" || name === "bulletList" || name === "orderedList") inList = true;
      }

      // Let Toast UI handle native table-cell Tab navigation (bubble-phase guard below prevents escaping to textbook)
      if (inTable) return;

      e.preventDefault();
      e.stopPropagation();

      if (inList && state.notesEditor) {
        try {
          state.notesEditor.exec(e.shiftKey ? "outdent" : "indent");
          return;
        } catch (_) {}
      }

      if (!e.shiftKey) {
        pmView.dispatch(pmView.state.tr.insertText("\u00A0\u00A0\u00A0\u00A0", from, to));
      } else if (from === to && from > 1) {
        const blockStart = $from.start();
        const avail = Math.min(4, from - blockStart);
        if (avail > 0) {
          const prev = pmView.state.doc.textBetween(from - avail, from);
          const m = prev.match(/([\u00A0 \t]{1,4})$/);
          if (m) {
            pmView.dispatch(pmView.state.tr.delete(from - m[0].length, from));
          }
        }
      }
    },
    true
  );

  // Bubble-phase safety net: if cursor is on the last cell of a table and Toast UI did not consume Tab,
  // still preventDefault() so focus NEVER jumps out of #notes-editor-host into the textbook pane!
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.defaultPrevented) return;
    if (e.target?.closest?.("#notes-editor-host .ProseMirror, #tr-editor-host .ProseMirror")) {
      e.preventDefault();
    }
  });
}

/* ==================== Organized Summary Notes (整理版笔记) ==================== */
const ORG_INLINE_LESSON_RX = /\s*\{((?:L0-\d+|L\d{2}|SF\d+)(?:\s*,\s*(?:L0-\d+|L\d{2}|SF\d+))*)\}/g;

function extractInlineLessonIds(text) {
  const found = [];
  const seen = new Set();
  const str = String(text || "");
  ORG_INLINE_LESSON_RX.lastIndex = 0;
  let m;
  while ((m = ORG_INLINE_LESSON_RX.exec(str)) !== null) {
    for (const part of m[1].split(",")) {
      const lid = part.trim();
      if (lid && !seen.has(lid)) {
        seen.add(lid);
        found.push(lid);
      }
    }
  }
  return found;
}

function stripInlineLessonTags(text) {
  return String(text || "").replace(ORG_INLINE_LESSON_RX, "").trim();
}

function sortOrgLessonIds(ids) {
  const uniq = Array.from(new Set((ids || []).filter(Boolean)));
  const tocOrder = new Map();
  (state.flatLessons || []).forEach((it, idx) => tocOrder.set(it.id, idx));
  const fallbackRank = (lid) => {
    const m0 = lid.match(/^L0-(\d+)$/i);
    if (m0) return Number(m0[1]);
    const ml = lid.match(/^L(\d+)$/i);
    if (ml) return 100 + Number(ml[1]) * 10;
    const ms = lid.match(/^SF(\d+)$/i);
    if (ms) return 100 + Number(ms[1]) * 40 + 5;
    return 9999;
  };
  return uniq.sort((a, b) => {
    const ia = tocOrder.has(a) ? tocOrder.get(a) : 10000 + fallbackRank(a);
    const ib = tocOrder.has(b) ? tocOrder.get(b) : 10000 + fallbackRank(b);
    return ia - ib || a.localeCompare(b);
  });
}

function getOrgSectionBlocks(sec) {
  if (!sec) return [];
  if (Array.isArray(sec.blocks) && sec.blocks.length) {
    return sec.blocks;
  }
  const md = String(sec.markdown || "").replace(/\r\n/g, "\n").trim();
  if (!md) return [];
  const parts = md.split(/(?=^###\s+)/m).filter((p) => p.trim());
  return parts.map((chunk, idx) => {
    const lines = chunk.split("\n");
    const hm = lines[0].match(/^###\s+(.+)$/);
    const title = hm ? hm[1].trim() : `${idx + 1}. ${sec.tag || sec.title || "要点"}`;
    const body = hm ? lines.slice(1).join("\n").trim() : chunk.trim();
    return {
      id: `${sec.id || "sec"}-blk-${idx + 1}`,
      title,
      kind: "unit",
      lessons: Array.isArray(sec.lessons) ? sec.lessons : [],
      markdown: body,
    };
  });
}

function getOrgSectionMarkdown(sec) {
  if (!sec) return "";
  if (Array.isArray(sec.blocks) && sec.blocks.length) {
    return sec.blocks
      .map((b) => `### ${String(b.title || "").trim()}\n${String(b.markdown || "").trim()}`)
      .join("\n\n");
  }
  return String(sec.markdown || "");
}

function serializeSectionBlocksForEdit(sec) {
  const blocks = getOrgSectionBlocks(sec);
  if (!blocks.length) return String(sec?.markdown || "");
  return blocks
    .map((b) => {
      const kind = b.kind === "rollup" ? "rollup" : "unit";
      const lstr = Array.isArray(b.lessons) && b.lessons.length ? b.lessons.join(",") : "";
      const meta = lstr ? ` {${kind}: ${lstr}}` : ` {${kind}}`;
      return `### ${String(b.title || "").trim()}${meta}\n${String(b.markdown || "").trim()}`;
    })
    .join("\n\n");
}

function parseEditedSectionMarkdownToBlocks(sec, rawMd) {
  const prevBlocks = getOrgSectionBlocks(sec);
  const text = String(rawMd || "").replace(/\r\n/g, "\n").trim();
  const chunks = text.split(/(?=^###\s+)/m).filter((c) => c.trim());
  const nextBlocks = chunks.map((chunk, idx) => {
    const lines = chunk.split("\n");
    const hm = lines[0].match(/^###\s+(.+)$/);
    let rawTitle = hm ? hm[1].trim() : `${idx + 1}. 要点`;
    const body = hm ? lines.slice(1).join("\n").trim() : chunk.trim();
    let kind = prevBlocks[idx]?.kind || "unit";
    let headerLessons = [];
    const metaMatch = rawTitle.match(/\s*\{(unit|rollup)(?:\s*:\s*([^}]*))?\}\s*$/i);
    if (metaMatch) {
      kind = metaMatch[1].toLowerCase() === "rollup" ? "rollup" : "unit";
      if (metaMatch[2]) {
        headerLessons = metaMatch[2]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      rawTitle = rawTitle.slice(0, metaMatch.index).trim();
    }
    const inlineLessons = extractInlineLessonIds(body);
    const mergedLessons =
      kind === "rollup" && inlineLessons.length
        ? sortOrgLessonIds(inlineLessons)
        : sortOrgLessonIds(headerLessons.length ? headerLessons : inlineLessons.length ? inlineLessons : prevBlocks[idx]?.lessons || sec.lessons || []);
    return {
      id: prevBlocks[idx]?.id || `${sec.id || "sec"}-blk-${idx + 1}`,
      title: rawTitle,
      kind,
      lessons: mergedLessons,
      markdown: body,
    };
  });
  const secLessons = sortOrgLessonIds(nextBlocks.flatMap((b) => b.lessons || []));
  const synthesizedMd = nextBlocks
    .map((b) => `### ${b.title}\n${b.markdown}`)
    .join("\n\n");
  return {
    ...sec,
    lessons: secLessons.length ? secLessons : sec.lessons || [],
    blocks: nextBlocks,
    markdown: synthesizedMd,
  };
}

function filterRollupMarkdownForLesson(md, lessonId) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const isTableSep = (line) => /^\s*\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?\s*$/.test(line);
  const splitRow = (line) =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
  const joinRow = (cells) => `| ${cells.join(" | ")} |`;

  const groups = [{ heading: null, inheritedLessons: [], chunks: [] }];
  let curGroup = groups[0];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // #### subheading
    const h4m = line.match(/^####\s+(.+)$/);
    if (h4m) {
      const hLessons = extractInlineLessonIds(h4m[1]);
      curGroup = { heading: line.trim(), inheritedLessons: hLessons, chunks: [] };
      groups.push(curGroup);
      i += 1;
      continue;
    }

    // Table
    if (line.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const headers = splitRow(line);
      const sepCells = splitRow(lines[i + 1]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      const headerTaggedCols = headers
        .map((h, ci) => ({ ci, tags: ci === 0 ? [] : extractInlineLessonIds(h) }))
        .filter((x) => x.tags.length > 0);
      const anyRowHasTags = rows.some((r) => extractInlineLessonIds(r.join(" ")).length > 0);

      if (headerTaggedCols.length >= 2 && !anyRowHasTags) {
        // Column-tagged table (e.g., irregular verb tables, pronoun table)
        const keepCols = [0];
        for (let ci = 1; ci < headers.length; ci++) {
          const cTags = extractInlineLessonIds(headers[ci]);
          if (cTags.includes(lessonId)) keepCols.push(ci);
        }
        if (keepCols.length > 1) {
          const outTbl = [
            joinRow(keepCols.map((ci) => headers[ci] || "")),
            joinRow(keepCols.map((ci) => sepCells[ci] || ":---")),
            ...rows.map((r) => joinRow(keepCols.map((ci) => r[ci] || ""))),
          ].join("\n");
          curGroup.chunks.push(outTbl);
        }
      } else {
        // Row-tagged table
        const matchedRows = rows.filter((r) => {
          const rTags = extractInlineLessonIds(r.join(" "));
          if (rTags.length) return rTags.includes(lessonId);
          return curGroup.inheritedLessons.includes(lessonId);
        });
        if (matchedRows.length) {
          const outTbl = [
            joinRow(headers),
            joinRow(headers.map((_, ci) => sepCells[ci] || ":---")),
            ...matchedRows.map((r) => joinRow(headers.map((_, ci) => r[ci] || ""))),
          ].join("\n");
          curGroup.chunks.push(outTbl);
        }
      }
      continue;
    }

    // Blockquote / Callout
    if (/^\s*>\s?/.test(line)) {
      const bqLines = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        bqLines.push(lines[i]);
        i += 1;
      }
      const bqText = bqLines.join("\n");
      const bqTags = extractInlineLessonIds(bqText);
      const hit = bqTags.length ? bqTags.includes(lessonId) : curGroup.inheritedLessons.includes(lessonId);
      if (hit) curGroup.chunks.push(bqText);
      continue;
    }

    // Unordered list (supports nested sub-bullets with indent >= 2)
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const indent = lines[i].match(/^(\s*)/)[1].length;
        items.push({ indent, raw: lines[i] });
        i += 1;
      }
      const grouped = [];
      for (const it of items) {
        if (it.indent >= 2 && grouped.length > 0) {
          grouped[grouped.length - 1].children.push(it);
        } else {
          grouped.push({ parent: it, children: [] });
        }
      }
      const keptLines = [];
      for (const g of grouped) {
        const pTags = extractInlineLessonIds(g.parent.raw);
        const childTagsList = g.children.map((c) => extractInlineLessonIds(c.raw));
        const anyChildTagged = childTagsList.some((t) => t.length > 0);
        if (pTags.includes(lessonId)) {
          keptLines.push(g.parent.raw);
          for (let ci = 0; ci < g.children.length; ci++) {
            const ct = childTagsList[ci];
            if (!ct.length || ct.includes(lessonId)) keptLines.push(g.children[ci].raw);
          }
        } else if (anyChildTagged) {
          const matchedChildren = g.children.filter((_, ci) => childTagsList[ci].includes(lessonId));
          if (matchedChildren.length) {
            keptLines.push(g.parent.raw);
            matchedChildren.forEach((c) => keptLines.push(c.raw));
          }
        } else if (!pTags.length && curGroup.inheritedLessons.includes(lessonId)) {
          keptLines.push(g.parent.raw);
          g.children.forEach((c) => keptLines.push(c.raw));
        }
      }
      if (keptLines.length) curGroup.chunks.push(keptLines.join("\n"));
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const oLines = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        oLines.push(lines[i]);
        i += 1;
      }
      const kept = oLines.filter((ol) => {
        const tags = extractInlineLessonIds(ol);
        return tags.length ? tags.includes(lessonId) : curGroup.inheritedLessons.includes(lessonId);
      });
      if (kept.length) curGroup.chunks.push(kept.join("\n"));
      continue;
    }

    // Paragraph
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{3,4}\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1]))
    ) {
      pLines.push(lines[i].trim());
      i += 1;
    }
    const pText = pLines.join(" ");
    const pTags = extractInlineLessonIds(pText);
    const hit = pTags.length ? pTags.includes(lessonId) : curGroup.inheritedLessons.includes(lessonId);
    if (hit) curGroup.chunks.push(pText);
  }

  const outParts = [];
  for (const g of groups) {
    if (!g.chunks.length) continue;
    if (g.heading) outParts.push(g.heading);
    outParts.push(g.chunks.join("\n\n"));
  }
  return outParts.join("\n\n").trim();
}

function buildLessonOrganizedViewModel(data, lessonId) {
  const sections = Array.isArray(data?.sections) ? data.sections : [];
  const unitItems = [];
  const rollupItems = [];
  const relatedRollups = [];

  for (const sec of sections) {
    const blocks = getOrgSectionBlocks(sec);
    for (const block of blocks) {
      const bl = Array.isArray(block.lessons) ? block.lessons : [];
      if (!bl.includes(lessonId)) continue;
      if (block.kind === "rollup") {
        const filteredMd = filterRollupMarkdownForLesson(block.markdown || "", lessonId);
        if (filteredMd) {
          rollupItems.push({ sec, block, filteredMd });
        }
        relatedRollups.push({ sec, block });
      } else {
        unitItems.push({ sec, block });
      }
    }
  }
  return { lessonId, unitItems, rollupItems, relatedRollups };
}

function getOrgCanonicalLessons(data) {
  const sections = Array.isArray(data?.sections) ? data.sections : [];
  const idSet = new Set();
  for (const sec of sections) {
    (sec.lessons || []).forEach((l) => idSet.add(l));
    getOrgSectionBlocks(sec).forEach((b) => (b.lessons || []).forEach((l) => idSet.add(l)));
  }
  const sortedIds = sortOrgLessonIds(Array.from(idSet));
  const lessonMetaMap = new Map();
  (state.flatLessons || []).forEach((it) => lessonMetaMap.set(it.id, it));

  return sortedIds.map((lid) => {
    const vm = buildLessonOrganizedViewModel(data, lid);
    const meta = lessonMetaMap.get(lid);
    return {
      id: lid,
      code: meta?.code || lid,
      title_zh: meta?.title_zh || "",
      unitCount: vm.unitItems.length,
      rollupCount: vm.rollupItems.length,
      totalCount: vm.unitItems.length + vm.rollupItems.length,
    };
  });
}

function renderOrgInlineMd(rawText, query, opts = {}) {
  const codePlaceholders = [];
  const lessonPlaceholders = [];
  let s = escapeHtml(String(rawText || ""));
  // Protect inline code spans first so * / ~ / {} inside code are not parsed
  s = s.replace(/`([^`]+)`/g, (_, inner) => {
    const idx = codePlaceholders.length;
    codePlaceholders.push(`<code>${inner}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });
  // Handle inline {L15} / {L07,SF2} lesson tags outside backticks
  s = s.replace(ORG_INLINE_LESSON_RX, (_, listStr) => {
    if (opts.hideLessonTags) return "";
    const lids = listStr
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    if (!lids.length) return "";
    const idx = lessonPlaceholders.length;
    const btns = lids
      .map(
        (lid) =>
          `<button class="org-inline-lesson" data-org-view-lesson="${escapeHtml(lid)}" type="button" title="按课次查看 ${escapeHtml(lid)} 整理笔记">${escapeHtml(lid)}</button>`
      )
      .join("");
    lessonPlaceholders.push(`<span class="org-inline-lessons">${btns}</span>`);
    return `\u0000LTAG${idx}\u0000`;
  });
  s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
  // Restore strictly allowlisted underline, text-color spans & line breaks (NO background colors)
  s = s.replace(/&lt;u&gt;([\s\S]*?)&lt;\/u&gt;/g, '<u class="org-u">$1</u>');
  s = s.replace(
    /&lt;span class=&quot;org-c-(red|amber|blue|green)&quot;&gt;([\s\S]*?)&lt;\/span&gt;/g,
    '<span class="org-c-$1">$2</span>'
  );
  s = s.replace(/&lt;br\s*\/?&gt;/gi, "<br>");
  s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codePlaceholders[Number(i)] || "");

  if (query && query.trim()) {
    const qEsc = escapeHtml(query.trim()).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (qEsc) {
      const rx = new RegExp(`(${qEsc})`, "gi");
      s = s.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, text) =>
        tag ? tag : text.replace(rx, '<mark class="org-mark">$1</mark>')
      );
    }
  }
  s = s.replace(/\u0000LTAG(\d+)\u0000/g, (_, i) => lessonPlaceholders[Number(i)] || "");
  return s;
}

function renderOrganizedMarkdown(md, query = "", opts = {}) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;

  const isTableSep = (line) => /^\s*\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?\s*$/.test(line);
  const splitRow = (line) =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Headings
    const hm = line.match(/^(#{3,4})\s+(.+)$/);
    if (hm) {
      const tag = hm[1].length === 3 ? "h3" : "h4";
      out.push(`<${tag}>${renderOrgInlineMd(hm[2].trim(), query, opts)}</${tag}>`);
      i += 1;
      continue;
    }

    // Tables
    if (line.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const headers = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderOrgInlineMd(h, query, opts)}</th>`).join("")}</tr></thead>`;
      // Automatically merge consecutive identical cells (or "^") in column 0 vertically
      const col0Span = new Array(rows.length).fill(1);
      const col0Skip = new Array(rows.length).fill(false);
      if (rows.length >= 2 && headers.length >= 2) {
        let rIdx = 0;
        while (rIdx < rows.length) {
          const base = stripInlineLessonTags(rows[rIdx][0] || "");
          let j = rIdx + 1;
          if (base && base !== "^") {
            while (j < rows.length) {
              const nxt = stripInlineLessonTags(rows[j][0] || "");
              if (nxt === base || nxt === "^") {
                col0Span[rIdx] += 1;
                col0Skip[j] = true;
                j += 1;
              } else {
                break;
              }
            }
          }
          rIdx = j;
        }
      }
      const tbody = `<tbody>${rows
        .map((r, ri) => {
          const tds = headers
            .map((_, ci) => {
              if (ci === 0) {
                if (col0Skip[ri]) return "";
                if (col0Span[ri] > 1) {
                  return `<td class="org-td-merged" rowspan="${col0Span[ri]}">${renderOrgInlineMd(r[0] || "", query, opts)}</td>`;
                }
              }
              return `<td>${renderOrgInlineMd(r[ci] || "", query, opts)}</td>`;
            })
            .join("");
          return `<tr>${tds}</tr>`;
        })
        .join("")}</tbody>`;
      out.push(
        `<div class="org-table-block"><div class="org-table-hint">↔ 左右滑动查看完整表格</div><div class="org-table-wrap"><table class="org-table">${thead}${tbody}</table></div></div>`
      );
      continue;
    }

    // Blockquotes / Callouts
    if (/^\s*>\s?/.test(line)) {
      const bqLines = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        bqLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i += 1;
      }
      const inner = bqLines
        .map((l) => (l.trim() ? `<p>${renderOrgInlineMd(l.replace(/^[-*]\s+/, "• "), query, opts)}</p>` : ""))
        .join("");
      out.push(`<div class="org-callout">${inner}</div>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const indent = lines[i].match(/^(\s*)/)[1].length;
        const content = lines[i].replace(/^\s*[-*]\s+/, "");
        items.push({ indent, content });
        i += 1;
      }
      let ulHtml = "<ul>";
      for (let k = 0; k < items.length; k++) {
        const it = items[k];
        if (it.indent >= 2 && k > 0) {
          ulHtml += `<li style="margin-left:14px;list-style-type:circle">${renderOrgInlineMd(it.content, query, opts)}</li>`;
        } else {
          ulHtml += `<li>${renderOrgInlineMd(it.content, query, opts)}</li>`;
        }
      }
      ulHtml += "</ul>";
      out.push(ulHtml);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i += 1;
      }
      out.push(`<ol>${items.map((c) => `<li>${renderOrgInlineMd(c, query, opts)}</li>`).join("")}</ol>`);
      continue;
    }

    // Paragraph
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{3,4})\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1]))
    ) {
      pLines.push(lines[i].trim());
      i += 1;
    }
    out.push(`<p>${renderOrgInlineMd(pLines.join(" "), query, opts)}</p>`);
  }

  return out.join("\n");
}

function ensureOrgOpenMap(sections) {
  for (const s of sections) {
    if (typeof state.orgNotesOpenMap[s.id] !== "boolean") {
      state.orgNotesOpenMap[s.id] = state.orgNotesAllOpen;
    }
  }
}

function markScrollableOrgTables(container) {
  if (!container) return;
  requestAnimationFrame(() => {
    container.querySelectorAll(".org-table-block").forEach((blk) => {
      const wrap = blk.querySelector(".org-table-wrap");
      if (!wrap) return;
      blk.classList.toggle("is-scrollable", wrap.scrollWidth > wrap.clientWidth + 4);
    });
  });
}

function pulseOrgBlockIfNeeded(container) {
  const bid = state.orgHighlightBlockId;
  if (!bid || !container) return;
  const target = container.querySelector(`[data-org-block-id="${CSS.escape(bid)}"]`);
  if (!target) return;
  state.orgHighlightBlockId = null;
  requestAnimationFrame(() => {
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.remove("org-block-pulse");
    void target.offsetWidth;
    target.classList.add("org-block-pulse");
    setTimeout(() => target.classList.remove("org-block-pulse"), 1900);
  });
}

function buildOrganizedSectionCardHtml(sec, query, isOpen, idPrefix = "org-sec-") {
  const isEditing = state.orgNotesEditingId === sec.id;
  const openNow = isEditing || isOpen;
  const lessonsHtml = (sec.lessons || [])
    .map(
      (lid) =>
        `<button class="org-lesson-pill" data-org-lesson="${escapeHtml(lid)}" type="button" title="打开 ${escapeHtml(lid)} 课文">${escapeHtml(lid)}</button>`
    )
    .join("");
  const blocks = getOrgSectionBlocks(sec);
  const blocksHtml = blocks.length
    ? blocks
        .map(
          (blk) =>
            `<div class="org-block-anchor" id="${escapeHtml(idPrefix + "blk-" + blk.id)}" data-org-block-id="${escapeHtml(blk.id)}">
              <h3>${renderOrgInlineMd(blk.title || "", query, { hideLessonTags: false })}</h3>
              ${renderOrganizedMarkdown(blk.markdown || "", query, { hideLessonTags: false })}
            </div>`
        )
        .join("")
    : renderOrganizedMarkdown(sec.markdown || "", query, { hideLessonTags: false });

  const contentHtml = isEditing
    ? `<div class="org-edit-wrap">
        <textarea class="org-edit-area" data-org-textarea="${escapeHtml(sec.id)}" spellcheck="false">${escapeHtml(serializeSectionBlocksForEdit(sec))}</textarea>
        <div class="org-edit-actions">
          <button class="mini-btn" data-org-cancel="${escapeHtml(sec.id)}" type="button">取消</button>
          <button class="mini-btn primary" data-org-save="${escapeHtml(sec.id)}" type="button">保存修改</button>
        </div>
      </div>`
    : `<div class="org-md">${blocksHtml}</div>`;

  return `
    <section id="${escapeHtml(idPrefix + sec.id)}" class="org-sec-card ${openNow ? "is-open" : ""}" data-org-sec="${escapeHtml(sec.id)}">
      <div class="org-sec-head-wrap">
        <div class="org-sec-head-top">
          <button class="org-sec-toggle" data-org-toggle="${escapeHtml(sec.id)}" aria-expanded="${openNow ? "true" : "false"}" type="button">
            <span class="org-sec-caret" aria-hidden="true">▶</span>
            <span class="org-sec-title-text">${escapeHtml(sec.title || "")}</span>
          </button>
          <button class="org-sec-edit-btn" data-org-edit="${escapeHtml(sec.id)}" type="button" title="编辑本专题 Markdown">${isEditing ? "编辑中" : "✎ 编辑"}</button>
        </div>
        ${lessonsHtml ? `<div class="org-sec-lessons">${lessonsHtml}</div>` : ""}
      </div>
      <div class="org-sec-content" ${openNow ? "" : "hidden"}>${contentHtml}</div>
    </section>
  `;
}

function buildLessonBlockCardHtml(item, isRollup, query, idPrefix = "org-l-") {
  const { sec, block } = item;
  const cardKey = `lesson:${state.orgNotesLesson}:${block.id}`;
  const isOpen = typeof state.orgNotesOpenMap[cardKey] === "boolean" ? state.orgNotesOpenMap[cardKey] : true;
  const md = isRollup ? item.filteredMd : block.markdown || "";
  const jumpLabel = isRollup ? "↗ 完整总表" : "↗ 所在专题";
  return `
    <section id="${escapeHtml(idPrefix + block.id)}" class="org-sec-card ${isOpen ? "is-open" : ""}" data-org-sec="${escapeHtml(cardKey)}">
      <div class="org-sec-head-wrap">
        <div class="org-sec-head-top">
          <button class="org-sec-toggle" data-org-toggle="${escapeHtml(cardKey)}" aria-expanded="${isOpen ? "true" : "false"}" type="button">
            <span class="org-sec-caret" aria-hidden="true">▶</span>
            <span class="org-topic-badge">${escapeHtml(sec.tag || sec.title)}</span>
            ${isRollup ? `<span class="org-rollup-badge">精筛</span>` : ""}
            <span class="org-sec-title-text">${renderOrgInlineMd(block.title || "", query, { hideLessonTags: true })}</span>
          </button>
          <button class="org-jump-btn" data-org-jump-block="${escapeHtml(sec.id + "::" + block.id)}" type="button" title="切换到专题视图并定位到此模块">${jumpLabel}</button>
        </div>
      </div>
      <div class="org-sec-content" ${isOpen ? "" : "hidden"}>
        <div class="org-md">${renderOrganizedMarkdown(md, query, { hideLessonTags: true })}</div>
      </div>
    </section>
  `;
}

function buildLessonViewHtml(data, lessonId, query, idPrefix = "org-l-") {
  const vm = buildLessonOrganizedViewModel(data, lessonId);
  const allLessons = getOrgCanonicalLessons(data);
  const meta = (state.flatLessons || []).find((x) => x.id === lessonId);
  const displayTitle = meta ? `${meta.code || lessonId}${meta.title_zh ? " · " + meta.title_zh : ""}` : lessonId;
  const totalCount = vm.unitItems.length + vm.rollupItems.length;

  const bannerHtml = `
    <div class="org-lesson-banner">
      <div class="org-lesson-banner-info">
        <div class="org-lesson-banner-title">${escapeHtml(displayTitle)}</div>
        <div class="org-lesson-banner-meta">${
          totalCount
            ? `本课核心 ${vm.unitItems.length} 块 · 总表精筛 ${vm.rollupItems.length} 组`
            : "本课暂未归档到整理版笔记"
        }</div>
      </div>
      <button class="mini-btn" data-org-lesson="${escapeHtml(lessonId)}" type="button" title="在主区打开 ${escapeHtml(lessonId)} 课文">📖 打开课文</button>
    </div>
  `;

  if (!totalCount) {
    const recent = allLessons.slice(-4).reverse();
    const quickBtns = recent
      .map(
        (l) =>
          `<button class="mini-btn" data-org-lesson-chip="${escapeHtml(l.id)}" type="button">${escapeHtml(l.id)}</button>`
      )
      .join("");
    return `
      ${bannerHtml}
      <div class="org-empty">
        <div><strong>${escapeHtml(lessonId)}</strong> 暂未整理，学完后可一键归档入库。</div>
        <div class="org-empty-actions">
          ${quickBtns}
          <button class="mini-btn primary" data-org-mode="topic" type="button">切换到按专题</button>
        </div>
      </div>
    `;
  }

  const q = (query || "").trim().toLowerCase();
  const matchItem = (it, isRollup) => {
    if (!q) return true;
    const body = isRollup ? it.filteredMd : it.block.markdown || "";
    const hay = `${it.sec.tag || ""} ${it.sec.title || ""} ${it.block.title || ""} ${body}`.toLowerCase();
    return hay.includes(q);
  };

  const shownUnits = vm.unitItems.filter((it) => matchItem(it, false));
  const shownRollups = vm.rollupItems.filter((it) => matchItem(it, true));

  if (q && !shownUnits.length && !shownRollups.length) {
    return `
      ${bannerHtml}
      <div class="org-empty">
        <div>在 <strong>${escapeHtml(lessonId)}</strong> 中未找到「${escapeHtml(query)}」</div>
        <div class="org-empty-actions">
          <button class="mini-btn primary" data-org-search-all-topics="1" type="button">在全部专题中搜索「${escapeHtml(query)}」</button>
        </div>
      </div>
    `;
  }

  const parts = [bannerHtml];
  if (shownUnits.length) {
    parts.push(`<div class="org-group-label">📌 本课核心模块（${shownUnits.length}）</div>`);
    parts.push(shownUnits.map((it) => buildLessonBlockCardHtml(it, false, query, idPrefix)).join(""));
  }
  if (shownRollups.length) {
    parts.push(`<div class="org-group-label">📋 本课短语与总表节选（${shownRollups.length}）</div>`);
    parts.push(shownRollups.map((it) => buildLessonBlockCardHtml(it, true, query, idPrefix)).join(""));
  }
  if (vm.relatedRollups.length && !q) {
    const chips = vm.relatedRollups
      .map(
        ({ sec, block }) =>
          `<button class="org-related-chip" data-org-jump-block="${escapeHtml(sec.id + "::" + block.id)}" type="button">
            <span class="org-topic-badge">${escapeHtml(sec.tag || "")}</span>
            <span>${escapeHtml(stripInlineLessonTags(block.title || ""))}</span>
          </button>`
      )
      .join("");
    parts.push(`
      <div class="org-related-rollups">
        <div class="org-related-title">🔗 延伸查看完整跨课总表</div>
        <div class="org-related-chips">${chips}</div>
      </div>
    `);
  }
  return parts.join("");
}

function switchOrgMode(nextMode, { lessonId = null, keepFollow = false } = {}) {
  const mode = nextMode === "lesson" ? "lesson" : "topic";
  state.orgNotesMode = mode;
  if (lessonId) {
    state.orgNotesLesson = lessonId;
    if (!keepFollow) state.orgNotesFollowLesson = false;
  } else if (mode === "lesson") {
    const lessons = getOrgCanonicalLessons(state.organizedNotes);
    const cur = state.orgNotesFollowLesson ? state.currentLessonId : state.orgNotesLesson || state.currentLessonId;
    if (cur && (state.orgNotesFollowLesson || lessons.some((l) => l.id === cur))) {
      state.orgNotesLesson = cur;
    } else if (lessons.length) {
      state.orgNotesLesson = lessons[lessons.length - 1].id;
    }
  }
  renderOrganizedNotes();
  if (state.orgNotesFullMode) renderOrgNotesFullPane();
  persistViewState();
}

function jumpToOrgBlock(secId, blockId) {
  state.orgNotesMode = "topic";
  state.orgNotesFilter = "all";
  state.orgNotesOpenMap[secId] = true;
  state.orgHighlightBlockId = blockId;
  renderOrganizedNotes();
  if (state.orgNotesFullMode) renderOrgNotesFullPane();
  persistViewState();
}

async function loadOrganizedNotes(force = false) {
  if (state.organizedNotes && !force) {
    renderOrganizedNotes();
    if (state.orgNotesFullMode) renderOrgNotesFullPane();
    return;
  }
  const bodyEl = $("#org-notes-body");
  if (bodyEl && !state.organizedNotes) {
    bodyEl.innerHTML = `<div class="org-empty">正在加载整理版笔记…</div>`;
  }
  try {
    const res = await fetch("/api/organized-notes");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.organizedNotes = await res.json();
    ensureOrgOpenMap(state.organizedNotes.sections || []);
  } catch (err) {
    console.error("Failed to load organized notes:", err);
    if (bodyEl) bodyEl.innerHTML = `<div class="org-empty">加载失败，请刷新重试。</div>`;
    return;
  }
  renderOrganizedNotes();
  if (state.orgNotesFullMode) renderOrgNotesFullPane();
}

async function saveOrganizedSection(secId, newMarkdown) {
  if (!state.organizedNotes || !Array.isArray(state.organizedNotes.sections)) return;
  const updatedSections = state.organizedNotes.sections.map((s) =>
    s.id === secId ? parseEditedSectionMarkdownToBlocks(s, newMarkdown) : s
  );
  try {
    const res = await fetch("/api/organized-notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: state.organizedNotes.title,
        scope: state.organizedNotes.scope,
        scope_short: state.organizedNotes.scope_short,
        sections: updatedSections,
      }),
    });
    const data = await res.json();
    if (data.ok && data.data) {
      state.organizedNotes = data.data;
      state.orgNotesEditingId = null;
      renderOrganizedNotes();
      if (state.orgNotesFullMode) renderOrgNotesFullPane();
      showToast("整理版笔记已保存 ✓");
    } else {
      showToast("保存失败");
    }
  } catch (err) {
    console.error("Failed to save organized notes:", err);
    showToast("保存失败");
  }
}

function syncOrgSearchMarks(containerEl, navEl, countEl, prevBtn, nextBtn, query, scrollToActive = false) {
  if (!containerEl) return;
  const marks = Array.from(containerEl.querySelectorAll("mark.org-mark"));
  marks.forEach((m) => m.classList.remove("active"));
  if (!query) {
    if (navEl) navEl.hidden = true;
    return;
  }
  if (navEl) navEl.hidden = false;
  if (!marks.length) {
    if (countEl) countEl.textContent = "0 处";
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    return;
  }
  const n = marks.length;
  const cur = Number.isFinite(state.orgSearchIdx) ? state.orgSearchIdx : 0;
  state.orgSearchIdx = ((cur % n) + n) % n;
  const activeMark = marks[state.orgSearchIdx];
  activeMark.classList.add("active");
  if (countEl) countEl.textContent = `${state.orgSearchIdx + 1}/${n}`;
  if (prevBtn) prevBtn.disabled = n <= 1;
  if (nextBtn) nextBtn.disabled = n <= 1;
  if (scrollToActive) {
    activeMark.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

function stepOrgSearchMark(scope, delta) {
  const q = (state.orgNotesSearch || "").trim();
  if (!q) return;
  const cur = Number.isFinite(state.orgSearchIdx) ? state.orgSearchIdx : 0;
  state.orgSearchIdx = cur + delta;
  if (scope === "full") {
    syncOrgSearchMarks(
      $("#org-full-main"),
      $("#org-full-search-nav"),
      $("#org-full-search-count"),
      $("#btn-org-full-prev"),
      $("#btn-org-full-next"),
      q,
      true
    );
  } else {
    syncOrgSearchMarks(
      $("#org-notes-body"),
      $("#org-search-nav"),
      $("#org-search-count"),
      $("#btn-org-search-prev"),
      $("#btn-org-search-next"),
      q,
      true
    );
  }
}

function renderOrganizedNotes({ scrollToMark = false } = {}) {
  const data = state.organizedNotes;
  const metaEl = $("#org-notes-meta");
  const chipsEl = $("#org-notes-chips");
  const bodyEl = $("#org-notes-body");
  const toggleBtn = $("#btn-org-toggle-all");
  const navEl = $("#org-search-nav");
  const countEl = $("#org-search-count");
  const prevBtn = $("#btn-org-search-prev");
  const nextBtn = $("#btn-org-search-next");
  if (!data || !bodyEl) return;

  const sections = Array.isArray(data.sections) ? data.sections : [];
  ensureOrgOpenMap(sections);

  // Sync mode bar buttons & follow toggle
  const isLessonMode = state.orgNotesMode === "lesson";
  $("#btn-org-mode-topic")?.classList.toggle("active", !isLessonMode);
  $("#btn-org-mode-lesson")?.classList.toggle("active", isLessonMode);
  const followBtn = $("#btn-org-follow-lesson");
  if (followBtn) {
    followBtn.classList.toggle("active", Boolean(state.orgNotesFollowLesson));
    followBtn.setAttribute("aria-pressed", String(Boolean(state.orgNotesFollowLesson)));
  }

  const q = (state.orgNotesSearch || "").trim().toLowerCase();

  if (isLessonMode) {
    const lessons = getOrgCanonicalLessons(data);
    if (!state.orgNotesLesson) {
      state.orgNotesLesson = state.currentLessonId || lessons[lessons.length - 1]?.id || "L01";
    }
    const activeLid = state.orgNotesLesson;
    const vm = buildLessonOrganizedViewModel(data, activeLid);

    if (metaEl) {
      metaEl.textContent = `${activeLid} · ${vm.unitItems.length} 核心 + ${vm.rollupItems.length} 精筛`;
    }
    if (chipsEl) {
      chipsEl.innerHTML = lessons
        .map(
          (l) =>
            `<button class="org-chip ${activeLid === l.id ? "active" : ""}" data-org-lesson-chip="${escapeHtml(l.id)}" type="button" title="${escapeHtml(l.code + (l.title_zh ? " · " + l.title_zh : ""))}">${escapeHtml(l.id)}</button>`
        )
        .join("");
      const activeChip = chipsEl.querySelector(".org-chip.active");
      if (activeChip) {
        requestAnimationFrame(() => activeChip.scrollIntoView({ inline: "nearest", block: "nearest" }));
      }
    }

    const cardKeys = [...vm.unitItems, ...vm.rollupItems].map((it) => `lesson:${activeLid}:${it.block.id}`);
    const anyOpen = cardKeys.some((k) => state.orgNotesOpenMap[k] !== false);
    state.orgNotesAllOpen = anyOpen;
    if (toggleBtn) toggleBtn.textContent = anyOpen ? "收起" : "展开";

    bodyEl.innerHTML = buildLessonViewHtml(data, activeLid, state.orgNotesSearch, "org-l-");
    syncOrgSearchMarks(bodyEl, navEl, countEl, prevBtn, nextBtn, q, scrollToMark);
    markScrollableOrgTables(bodyEl);
    return;
  }

  // Topic Mode (default)
  if (metaEl) {
    const scopeShort =
      data.scope_short ||
      (String(data.scope || "").match(/L\d+[–-]L?\d+/i)?.[0]) ||
      "L01–L20";
    metaEl.textContent = `${scopeShort} · ${sections.length} 专题`;
  }
  const anyOpen = sections.some((s) => state.orgNotesOpenMap[s.id]);
  state.orgNotesAllOpen = anyOpen;
  if (toggleBtn) {
    toggleBtn.textContent = anyOpen ? "收起" : "展开";
  }

  if (chipsEl) {
    const chipBtns = [
      `<button class="org-chip ${state.orgNotesFilter === "all" ? "active" : ""}" data-org-filter="all" type="button">全部 (${sections.length})</button>`,
      ...sections.map(
        (s) =>
          `<button class="org-chip ${state.orgNotesFilter === s.id ? "active" : ""}" data-org-filter="${escapeHtml(s.id)}" type="button">${escapeHtml(s.tag || s.title)}</button>`
      ),
    ];
    chipsEl.innerHTML = chipBtns.join("");
  }

  const visible = sections.filter((s) => {
    if (state.orgNotesFilter !== "all" && s.id !== state.orgNotesFilter) return false;
    if (!q) return true;
    const hay = `${s.title || ""} ${s.tag || ""} ${(s.lessons || []).join(" ")} ${getOrgSectionMarkdown(s)}`.toLowerCase();
    return hay.includes(q);
  });

  if (!visible.length) {
    bodyEl.innerHTML = `<div class="org-empty">未找到匹配「${escapeHtml(state.orgNotesSearch)}」的笔记内容</div>`;
    syncOrgSearchMarks(bodyEl, navEl, countEl, prevBtn, nextBtn, q, false);
    return;
  }

  bodyEl.innerHTML = visible
    .map((sec) => {
      const isOpen = Boolean(q) || state.orgNotesFilter !== "all" || Boolean(state.orgNotesOpenMap[sec.id]);
      return buildOrganizedSectionCardHtml(sec, state.orgNotesSearch, isOpen, "org-sec-");
    })
    .join("");

  syncOrgSearchMarks(bodyEl, navEl, countEl, prevBtn, nextBtn, q, scrollToMark);
  markScrollableOrgTables(bodyEl);
  pulseOrgBlockIfNeeded(bodyEl);
}

async function openOrgNotesFullMode() {
  stopQuizAudio();
  stopTcfResources();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  cleanupTranslationStudio();
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  state.orgNotesFullMode = true;

  const ws = $("#workspace");
  if (ws) ws.classList.add("sidebar-collapsed");
  syncLeftNavRail();

  if (!state.organizedNotes) {
    $("#reader-content").innerHTML = `<div class="loading-state">正在加载整理版笔记…</div>`;
    await loadOrganizedNotes();
  }
  if (state.orgNotesFullMode) {
    renderOrgNotesFullPane();
    $("#reader-pane").scrollTop = 0;
  }
  persistViewState();
}

function exitOrgNotesFullMode() {
  state.orgNotesFullMode = false;
  syncLeftNavRail();
  renderCurrentLesson();
  $("#reader-pane").scrollTop = 0;
  persistViewState();
}

function renderOrgNotesFullPane({ scrollToMark = false } = {}) {
  if (!state.orgNotesFullMode) return;
  const host = $("#reader-content");
  const data = state.organizedNotes;
  if (!host || !data) return;

  const sections = Array.isArray(data.sections) ? data.sections : [];
  ensureOrgOpenMap(sections);
  const isLessonMode = state.orgNotesMode === "lesson";
  const q = (state.orgNotesSearch || "").trim().toLowerCase();

  let tocTitle = "专题目录";
  let tocHtml = "";
  let cardsHtml = "";

  if (isLessonMode) {
    const lessons = getOrgCanonicalLessons(data);
    if (!state.orgNotesLesson) {
      state.orgNotesLesson = state.currentLessonId || lessons[lessons.length - 1]?.id || "L01";
    }
    const activeLid = state.orgNotesLesson;
    tocTitle = `课次目录 (${lessons.length})`;
    tocHtml = lessons
      .map(
        (l) =>
          `<button class="org-full-toc-btn ${activeLid === l.id ? "active" : ""}" data-org-full-lesson="${escapeHtml(l.id)}" type="button">
            <span>${escapeHtml(l.id)}${l.title_zh ? " · " + escapeHtml(l.title_zh) : ""}</span>
            <span class="org-full-toc-count">${l.totalCount}</span>
          </button>`
      )
      .join("");
    cardsHtml = buildLessonViewHtml(data, activeLid, state.orgNotesSearch, "org-full-l-");
  } else {
    const visible = sections.filter((s) => {
      if (!q) return true;
      const hay = `${s.title || ""} ${s.tag || ""} ${(s.lessons || []).join(" ")} ${getOrgSectionMarkdown(s)}`.toLowerCase();
      return hay.includes(q);
    });
    tocHtml = sections
      .map(
        (s) =>
          `<button class="org-full-toc-btn ${state.orgNotesFilter === s.id ? "active" : ""}" data-org-toc="${escapeHtml(s.id)}" type="button"><span>${escapeHtml(s.title)}</span></button>`
      )
      .join("");
    cardsHtml = visible.length
      ? visible
          .map((sec) => buildOrganizedSectionCardHtml(sec, state.orgNotesSearch, true, "org-full-sec-"))
          .join("")
      : `<div class="org-empty">未找到匹配「${escapeHtml(state.orgNotesSearch)}」的笔记内容</div>`;
  }

  host.innerHTML = `
    <div class="org-full-shell">
      <div class="org-full-topbar">
        <div class="org-full-title-wrap">
          <h1>${escapeHtml(data.title || "整理版笔记")}</h1>
          <p>${escapeHtml(data.scope || "汇总整理")} · 共 ${sections.length} 大专题 · 更新于 ${escapeHtml(data.updated_at || "")}</p>
        </div>
        <div class="org-full-controls">
          <div class="org-mode-seg" role="group" aria-label="全屏笔记视图模式">
            <button class="org-mode-btn ${!isLessonMode ? "active" : ""}" data-org-full-mode="topic" type="button">按专题</button>
            <button class="org-mode-btn ${isLessonMode ? "active" : ""}" data-org-full-mode="lesson" type="button">按课次</button>
          </div>
          <button id="btn-org-full-follow" class="org-follow-btn ${state.orgNotesFollowLesson ? "active" : ""}" type="button" title="切换课文时自动同步本课整理笔记" aria-pressed="${state.orgNotesFollowLesson ? "true" : "false"}">⚡ 跟随当前课文</button>
          <input id="org-full-search" class="org-full-search" type="search" placeholder="${isLessonMode ? "搜索本课整理笔记…" : "全书整理笔记搜索…"}" value="${escapeHtml(state.orgNotesSearch || "")}" autocomplete="off" spellcheck="false" />
          <div id="org-full-search-nav" class="org-search-nav" hidden>
            <span id="org-full-search-count" class="org-search-count"></span>
            <button id="btn-org-full-prev" class="org-nav-btn" type="button" title="上一个匹配 (Shift+Enter)" aria-label="上一个匹配">▲</button>
            <button id="btn-org-full-next" class="org-nav-btn" type="button" title="下一个匹配 (Enter)" aria-label="下一个匹配">▼</button>
          </div>
          <a class="mini-btn" href="/api/organized-notes/export-md" download="nihao_fayu_organized_notes.md">导出 MD</a>
          <button id="btn-org-exit-full" class="mini-btn primary" type="button">← 返回课本</button>
        </div>
      </div>
      <div class="org-full-grid">
        <nav class="org-full-toc" aria-label="整理版笔记目录">
          <div class="org-full-toc-title">${escapeHtml(tocTitle)}</div>
          <div class="org-full-toc-list">${tocHtml}</div>
        </nav>
        <div id="org-full-main" class="org-full-main">
          ${cardsHtml}
        </div>
      </div>
    </div>
  `;

  const tocListEl = host.querySelector(".org-full-toc-list");
  const activeTocBtn = tocListEl?.querySelector(".org-full-toc-btn.active");
  if (tocListEl && activeTocBtn) {
    const targetTop = activeTocBtn.offsetTop - tocListEl.offsetTop;
    const targetBottom = targetTop + activeTocBtn.offsetHeight;
    if (targetTop < tocListEl.scrollTop || targetBottom > tocListEl.scrollTop + tocListEl.clientHeight) {
      tocListEl.scrollTop = Math.max(0, targetTop - Math.round((tocListEl.clientHeight - activeTocBtn.offsetHeight) / 2));
    }
  }

  const mainEl = $("#org-full-main");
  syncOrgSearchMarks(
    mainEl,
    $("#org-full-search-nav"),
    $("#org-full-search-count"),
    $("#btn-org-full-prev"),
    $("#btn-org-full-next"),
    q,
    scrollToMark
  );
  markScrollableOrgTables(mainEl);
  if (!isLessonMode) pulseOrgBlockIfNeeded(mainEl);

  host.querySelectorAll("[data-org-full-mode]").forEach((btn) => {
    btn.addEventListener("click", () => switchOrgMode(btn.dataset.orgFullMode));
  });

  $("#btn-org-full-follow")?.addEventListener("click", () => {
    state.orgNotesFollowLesson = !state.orgNotesFollowLesson;
    if (state.orgNotesFollowLesson) {
      switchOrgMode("lesson", { lessonId: state.currentLessonId || "L01", keepFollow: true });
    } else {
      renderOrganizedNotes();
      renderOrgNotesFullPane();
      persistViewState();
    }
  });

  $("#btn-org-exit-full")?.addEventListener("click", () => {
    exitOrgNotesFullMode();
    switchSidebarTab("organized-notes");
  });

  $("#btn-org-full-prev")?.addEventListener("click", () => stepOrgSearchMark("full", -1));
  $("#btn-org-full-next")?.addEventListener("click", () => stepOrgSearchMark("full", 1));

  $("#org-full-search")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      stepOrgSearchMark("full", e.shiftKey ? -1 : 1);
    }
  });

  $("#org-full-search")?.addEventListener("input", (e) => {
    const val = e.target.value || "";
    const pos = e.target.selectionStart ?? val.length;
    state.orgNotesSearch = val;
    state.orgSearchIdx = 0;
    const sbSearch = $("#org-notes-search");
    if (sbSearch) sbSearch.value = val;
    renderOrganizedNotes();
    renderOrgNotesFullPane({ scrollToMark: Boolean(val.trim()) });
    const fresh = $("#org-full-search");
    if (fresh) {
      fresh.focus();
      fresh.setSelectionRange(pos, pos);
    }
  });

  host.querySelector(".org-full-toc")?.addEventListener("click", (e) => {
    const lessonTocBtn = e.target.closest("[data-org-full-lesson]");
    if (lessonTocBtn) {
      const lid = lessonTocBtn.dataset.orgFullLesson;
      if (lid) {
        switchOrgMode("lesson", { lessonId: lid, keepFollow: false });
        $("#reader-pane").scrollTop = 0;
      }
      return;
    }
    const btn = e.target.closest("[data-org-toc]");
    if (!btn) return;
    const sid = btn.dataset.orgToc;
    const target = $(`#org-full-sec-${CSS.escape(sid)}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  mainEl?.addEventListener("click", (e) => handleOrgNotesCardClick(e, mainEl));
}

let orgLessonConfirmTipBound = false;

function hideOrgLessonConfirmTip() {
  const tip = $("#org-lesson-confirm-tip");
  if (tip) tip.hidden = true;
}

function showOrgLessonConfirmTip(anchorBtn, lid, primaryAction = "notes") {
  if (!anchorBtn || !lid) return;
  let tip = $("#org-lesson-confirm-tip");
  if (!tip) {
    tip = document.createElement("div");
    tip.id = "org-lesson-confirm-tip";
    tip.className = "org-lesson-confirm-tip";
    tip.setAttribute("role", "dialog");
    tip.setAttribute("aria-label", "确认跳转课次");
    tip.hidden = true;
    document.body.appendChild(tip);
  }
  if (!orgLessonConfirmTipBound) {
    orgLessonConfirmTipBound = true;
    document.addEventListener("mousedown", (ev) => {
      const curTip = $("#org-lesson-confirm-tip");
      if (!curTip || curTip.hidden) return;
      if (curTip.contains(ev.target) || ev.target.closest?.(".org-inline-lesson, .org-lesson-pill")) return;
      hideOrgLessonConfirmTip();
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") hideOrgLessonConfirmTip();
    });
    $("#org-notes-body")?.addEventListener("scroll", hideOrgLessonConfirmTip, { passive: true });
    $("#reader-pane")?.addEventListener("scroll", hideOrgLessonConfirmTip, { passive: true });
    tip.addEventListener("click", (ev) => {
      const notesAct = ev.target.closest("[data-lct-notes]");
      if (notesAct) {
        const targetLid = notesAct.dataset.lctNotes;
        hideOrgLessonConfirmTip();
        if (targetLid) switchOrgMode("lesson", { lessonId: targetLid, keepFollow: false });
        return;
      }
      const bookAct = ev.target.closest("[data-lct-book]");
      if (bookAct) {
        const targetLid = bookAct.dataset.lctBook;
        hideOrgLessonConfirmTip();
        if (targetLid) {
          exitAllStudiosToTextbook();
          loadLesson(targetLid);
          showToast(`已跳转至 ${targetLid}`);
        }
        return;
      }
      if (ev.target.closest("[data-lct-close]")) {
        hideOrgLessonConfirmTip();
      }
    });
  }

  const meta = (state.flatLessons || []).find((x) => x.id === lid);
  const titleText = meta ? `${meta.code || lid}${meta.title_zh ? " · " + meta.title_zh : ""}` : lid;
  const notesPrimary = primaryAction !== "textbook";
  tip.innerHTML = `
    <div class="org-lct-head">
      <span class="org-lct-title">${escapeHtml(titleText)}</span>
      <button class="org-lct-close" data-lct-close="1" type="button" aria-label="关闭">✕</button>
    </div>
    <div class="org-lct-actions">
      <button class="org-lct-btn${notesPrimary ? " primary" : ""}" data-lct-notes="${escapeHtml(lid)}" type="button">📋 看 ${escapeHtml(lid)} 整理笔记</button>
      <button class="org-lct-btn${!notesPrimary ? " primary" : ""}" data-lct-book="${escapeHtml(lid)}" type="button">📖 打开 ${escapeHtml(lid)} 课文</button>
    </div>
  `;

  tip.hidden = false;
  const rect = anchorBtn.getBoundingClientRect();
  const tw = tip.offsetWidth || 240;
  const th = tip.offsetHeight || 72;
  const left = Math.max(12, Math.min(window.innerWidth - tw - 12, rect.left + rect.width / 2 - tw / 2));
  let top = rect.top - th - 8;
  if (top < 58) {
    top = Math.min(window.innerHeight - th - 76, rect.bottom + 8);
  }
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
}

function handleOrgNotesCardClick(e, scopeEl) {
  const viewLessonBtn = e.target.closest("[data-org-view-lesson]");
  if (viewLessonBtn) {
    e.preventDefault();
    e.stopPropagation();
    if (window.getSelection()?.toString().trim()) return;
    const lid = viewLessonBtn.dataset.orgViewLesson;
    if (lid) {
      showOrgLessonConfirmTip(viewLessonBtn, lid, "notes");
    }
    return;
  }

  const jumpBtn = e.target.closest("[data-org-jump-block]");
  if (jumpBtn) {
    e.preventDefault();
    e.stopPropagation();
    const raw = jumpBtn.dataset.orgJumpBlock || "";
    const [secId, blockId] = raw.split("::");
    if (secId && blockId) {
      jumpToOrgBlock(secId, blockId);
    }
    return;
  }

  const searchAllBtn = e.target.closest("[data-org-search-all-topics]");
  if (searchAllBtn) {
    e.preventDefault();
    state.orgNotesMode = "topic";
    state.orgNotesFilter = "all";
    renderOrganizedNotes({ scrollToMark: true });
    if (state.orgNotesFullMode) renderOrgNotesFullPane({ scrollToMark: true });
    persistViewState();
    return;
  }

  const quickLessonChip = e.target.closest("[data-org-lesson-chip]");
  if (quickLessonChip) {
    e.preventDefault();
    const lid = quickLessonChip.dataset.orgLessonChip;
    if (lid) switchOrgMode("lesson", { lessonId: lid, keepFollow: false });
    return;
  }

  const modeBtn = e.target.closest("[data-org-mode]");
  if (modeBtn) {
    e.preventDefault();
    switchOrgMode(modeBtn.dataset.orgMode);
    return;
  }

  const toggleBtn = e.target.closest("[data-org-toggle]");
  if (toggleBtn) {
    const sid = toggleBtn.dataset.orgToggle;
    const card = toggleBtn.closest(".org-sec-card");
    const isNowOpen = !card?.classList.contains("is-open");
    state.orgNotesOpenMap[sid] = isNowOpen;
    if (card) {
      card.classList.toggle("is-open", isNowOpen);
      toggleBtn.setAttribute("aria-expanded", isNowOpen ? "true" : "false");
      const content = card.querySelector(".org-sec-content");
      if (content) content.hidden = !isNowOpen;
      if (isNowOpen) markScrollableOrgTables(card);
    }
    if (state.orgNotesMode === "topic") {
      const sections = state.organizedNotes?.sections || [];
      const anyOpen = sections.some((s) => state.orgNotesOpenMap[s.id]);
      state.orgNotesAllOpen = anyOpen;
      const toggleAllBtn = $("#btn-org-toggle-all");
      if (toggleAllBtn) toggleAllBtn.textContent = anyOpen ? "收起" : "展开";
    }
    return;
  }

  const lessonBtn = e.target.closest("[data-org-lesson]");
  if (lessonBtn) {
    e.preventDefault();
    const lid = lessonBtn.dataset.orgLesson;
    if (lid) {
      if (lessonBtn.classList.contains("org-lesson-pill")) {
        if (window.getSelection()?.toString().trim()) return;
        showOrgLessonConfirmTip(lessonBtn, lid, "textbook");
        return;
      }
      exitAllStudiosToTextbook();
      loadLesson(lid);
      showToast(`已跳转至 ${lid}`);
    }
    return;
  }

  const editBtn = e.target.closest("[data-org-edit]");
  if (editBtn) {
    e.preventDefault();
    const sid = editBtn.dataset.orgEdit;
    state.orgNotesEditingId = state.orgNotesEditingId === sid ? null : sid;
    if (state.orgNotesEditingId) state.orgNotesOpenMap[sid] = true;
    renderOrganizedNotes();
    if (state.orgNotesFullMode) renderOrgNotesFullPane();
    return;
  }

  const cancelBtn = e.target.closest("[data-org-cancel]");
  if (cancelBtn) {
    state.orgNotesEditingId = null;
    renderOrganizedNotes();
    if (state.orgNotesFullMode) renderOrgNotesFullPane();
    return;
  }

  const saveBtn = e.target.closest("[data-org-save]");
  if (saveBtn) {
    const sid = saveBtn.dataset.orgSave;
    const ta = scopeEl?.querySelector(`[data-org-textarea="${sid}"]`) || $(`[data-org-textarea="${sid}"]`);
    if (ta) saveOrganizedSection(sid, ta.value);
    return;
  }
}

function bindOrganizedNotesEvents() {
  $("#btn-org-mode-topic")?.addEventListener("click", () => switchOrgMode("topic"));
  $("#btn-org-mode-lesson")?.addEventListener("click", () => switchOrgMode("lesson"));
  $("#btn-org-follow-lesson")?.addEventListener("click", () => {
    state.orgNotesFollowLesson = !state.orgNotesFollowLesson;
    if (state.orgNotesFollowLesson) {
      switchOrgMode("lesson", { lessonId: state.currentLessonId || "L01", keepFollow: true });
    } else {
      renderOrganizedNotes();
      if (state.orgNotesFullMode) renderOrgNotesFullPane();
      persistViewState();
    }
  });

  $("#org-notes-search")?.addEventListener("input", (e) => {
    state.orgNotesSearch = e.target.value || "";
    state.orgSearchIdx = 0;
    renderOrganizedNotes({ scrollToMark: Boolean(state.orgNotesSearch.trim()) });
    if (state.orgNotesFullMode) renderOrgNotesFullPane();
  });

  $("#org-notes-search")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      stepOrgSearchMark("sidebar", e.shiftKey ? -1 : 1);
    }
  });

  $("#btn-org-search-prev")?.addEventListener("click", () => stepOrgSearchMark("sidebar", -1));
  $("#btn-org-search-next")?.addEventListener("click", () => stepOrgSearchMark("sidebar", 1));

  $("#btn-org-toggle-all")?.addEventListener("click", () => {
    if (state.orgNotesMode === "lesson") {
      const vm = buildLessonOrganizedViewModel(state.organizedNotes, state.orgNotesLesson);
      const keys = [...vm.unitItems, ...vm.rollupItems].map((it) => `lesson:${state.orgNotesLesson}:${it.block.id}`);
      const nextOpen = !keys.some((k) => state.orgNotesOpenMap[k] !== false);
      state.orgNotesAllOpen = nextOpen;
      keys.forEach((k) => {
        state.orgNotesOpenMap[k] = nextOpen;
      });
      renderOrganizedNotes();
      return;
    }
    const sections = state.organizedNotes?.sections || [];
    const nextOpen = !sections.some((s) => state.orgNotesOpenMap[s.id]);
    state.orgNotesAllOpen = nextOpen;
    for (const s of sections) state.orgNotesOpenMap[s.id] = nextOpen;
    renderOrganizedNotes();
  });

  $("#btn-org-fullscreen")?.addEventListener("click", () => {
    openOrgNotesFullMode();
  });

  $("#org-notes-chips")?.addEventListener("click", (e) => {
    const lessonChip = e.target.closest("[data-org-lesson-chip]");
    if (lessonChip) {
      const lid = lessonChip.dataset.orgLessonChip;
      if (lid) {
        switchOrgMode("lesson", { lessonId: lid, keepFollow: false });
        const bodyEl = $("#org-notes-body");
        if (bodyEl) bodyEl.scrollTop = 0;
      }
      return;
    }
    const btn = e.target.closest("[data-org-filter]");
    if (!btn) return;
    state.orgNotesFilter = btn.dataset.orgFilter || "all";
    renderOrganizedNotes();
    persistViewState();
    const bodyEl = $("#org-notes-body");
    if (bodyEl) bodyEl.scrollTop = 0;
  });

  $("#org-notes-body")?.addEventListener("click", (e) => handleOrgNotesCardClick(e, $("#org-notes-body")));
}

/* ==================== Module: Translation Practice Studio (中译法实战) ==================== */
const GEMINI_CHROME_SKILL_PROMPT = `# 法语中译法逐句私教批改（TCF Canada NCLC 5 冲刺版）

## 触发时机
当用户发送「中译法实战」作答包、法语翻译练习、或要求对中文→法语译文进行逐句批改时，自动严格按照以下规范执行。

## 批改铁律
1. **必须逐句批改，并保留原中文题目**：按题号（1, 2, 3...）逐句对应，不得合并跳过；**每题标题必须原样带上原中文题干（如 \`### 第 1 题：我和朋友去市场了。\`）**，方便用户贴回本地笔记本后直接一一对应，不用上下翻找。
2. **严格使用可视化纠错标记（方便用户一键粘贴回本地笔记本自动渲染红划+绿底+蓝底）**：
   - 学生原句中**写对的部分保持普通原文，不要加任何高亮或标记**！
   - 学生原句中**错误或多余的部分**，严格用 Markdown 删除线划掉：\`~~错误部分~~\`
   - **仅针对你修改/替换/补上的正确内容**，紧跟在错处后面用双等号标出：\`==批改修正部分==\`（绿色高亮只给批改出来的部分，原句本来写对的词绝对不要包 \`==\`！）
   - 示例：
     - 学生原句：\`Je vais allé à le marché avec mon ami.\`
     - 批改对比行：\`Je ~~vais~~ ==suis== allé ~~à le~~ ==au== marché avec mon ami.\`
   - 如果整句完全正确，直接原样保留原句并标注 \`✅ 完全正确！\`（不要把整句包进 \`==\`）。
3. **只讲一句话核心规则**：在每句批改对比行下面，用 1–2 句最直白的中文点破错因（如：动词变位、人称配合、阴阳性、冠词缩合、介词搭配、否定/疑问语序），绝不长篇大论讲学术语法。
4. **地道口语版用双 @ 标出（自动渲染蓝色背景）**：每题给出 1 句符合学生当前进度（A1–B1，贴近 TCF Canada 日常口语）的自然参考句，严格用 \`@@地道口语版句子@@\` 包裹（**严禁炫技使用超纲复杂从句或 C1 书面语**）。
5. **当场补刀快反练习**：针对本轮暴露的高频动词/代词/疑问词/介词错误，在最后集中给 **3 句同结构、换人称/换词的简短中文快反题**（不给答案，让学生立刻口头再译一遍）。

## 输出模板（请严格遵守，不要多余寒暄）

### 第 1 题：（此处原样抄写第 1 题的中文原题）
- **批改对比**：（原句写对部分保持纯文本，错处用 \`~~错处~~\`，仅修改/补上的部分用 \`==修正==\`）
- **错因规则**：（一句话点破最关键的 1–2 个语法点）
- **地道口语版**：@@（贴合当前水平的自然法语句子）@@

（依次列出第 2, 3, ... 题，每题标题均带上原中文题干）

---
### ⚡ 同结构快反补刀（3 句，5 秒内张嘴口译）
1. （中文短句 1）
2. （中文短句 2）
3. （中文短句 3）

### 🎯 本轮薄弱点小结（可直接复制到出题框「额外侧重」里下轮专攻）
- （列出 2–4 个具体薄弱点标签，例如：\`aller/être 混淆\`、\`缩合冠词 au/du\`、\`vous 变位\`、\`疑问词 où/quand 语序\`）`;

const TR_LEVEL_OPTIONS = [
  { id: "l1_drill", label: "L1 骨架快反", sub: "10 句高频短句 · 练3秒条件反射" },
  { id: "l2_sentence", label: "L2 复合单句", sub: "8 句日常完整句 · 多考点组装" },
  { id: "l3_paragraph", label: "L3 微场景段落", sub: "2 段×3-4句 · 贴合TCF口语T1/T2" },
];

const TR_FOCUS_OPTIONS = [
  { id: "mixed", label: "综合骨架" },
  { id: "verbs", label: "高频动词变位" },
  { id: "pronouns_prep", label: "代词与介词" },
  { id: "questions_neg", label: "疑问词与否定" },
];

const TR_PHRASE_LEVEL_OPTIONS = [
  { id: "phrase_flex", label: "活学微变形 (15条)", sub: "60% 笔记原搭配 + 40% 换宾语/人称微变形" },
  { id: "phrase_exact", label: "原搭配快反 (15条)", sub: "严格从笔记短语池抽取原汁原味搭配" },
  { id: "phrase_sprint", label: "精炼冲刺 (10条)", sub: "10 条高频易错短语快速刷完" },
];

const TR_PHRASE_FOCUS_OPTIONS = [
  { id: "mixed", label: "综合混练" },
  { id: "core_verbs", label: "faire·avoir·jouer" },
  { id: "verb_colloc", label: "高频动词搭配" },
  { id: "prep_state", label: "介词与状态" },
  { id: "noun_social", label: "日常名词词组" },
];

function stopTranslationTimer() {
  if (state.translationTimerHandle) {
    clearInterval(state.translationTimerHandle);
    state.translationTimerHandle = null;
  }
}

function destroyTranslationEditor() {
  clearTimeout(state.translationSaveTimer);
  state.translationSaveTimer = null;
  if (state.translationEditor) {
    try {
      state.translationEditor.destroy();
    } catch (_) {}
    state.translationEditor = null;
  }
}

function cleanupTranslationStudio() {
  if (state.formatPainter.targetKey === "translation") cancelFormatPainter(false);
  state.translationMode = false;
  state.dictationMode = false;
  cleanupPhrasebookStudio();
  stopTranslationTimer();
  destroyTranslationEditor();
}

function getTranslationSetKind(s) {
  return s?.practice_kind === "phrase" ? "phrase" : "sentence";
}

function getTrackTranslationSets(track = state.translationTrack) {
  const k = track === "phrase" ? "phrase" : "sentence";
  return (state.translationSets || []).filter((s) => getTranslationSetKind(s) === k);
}

function getTrackTranslationSettings(track = state.translationTrack) {
  return track === "phrase" ? state.translationPhraseSettings : state.translationSettings;
}

function getActiveTranslationSet(track = state.translationTrack) {
  const list = getTrackTranslationSets(track);
  if (!list.length) return null;
  const k = track === "phrase" ? "phrase" : "sentence";
  const wantedId = (k === state.translationTrack ? state.activeTranslationSetId : null) || state.activeTranslationSetByTrack?.[k];
  return list.find((s) => s.id === wantedId) || list[0];
}

function getTranslationSetProgress(tset) {
  const items = Array.isArray(tset?.items) ? tset.items : [];
  const total = items.length;
  if (!total) {
    return { isQuestionSet: false, total: 0, answered: 0, remaining: 0, done: false };
  }
  const md = String(tset?.workspace_md || "");
  const bodyBeforeReview = md.split(/##\s*📝\s*Gemini\s*批改与复盘区/i)[0] || "";
  const parts = bodyBeforeReview.split(/\*{0,2}我的译文[：:]\*{0,2}/);
  let answered = 0;
  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i].split(/\n\s*(?:---+|\#{1,4}\s)/)[0] || "";
    const cleaned = seg.replace(/[`*_~>\s]/g, "").trim();
    if (cleaned.length >= 2) answered += 1;
  }
  answered = Math.min(total, answered);
  const remaining = Math.max(0, total - answered);
  return { isQuestionSet: true, total, answered, remaining, done: remaining === 0 };
}

function hasUnfinishedTranslationSet(track = state.translationTrack) {
  return getTrackTranslationSets(track).some((s) => {
    const p = getTranslationSetProgress(s);
    return p.isQuestionSet && !p.done;
  });
}

function partitionTranslationSets(track = state.translationTrack) {
  const todoSets = [];
  const doneSets = [];
  for (const s of getTrackTranslationSets(track)) {
    const p = getTranslationSetProgress(s);
    if (p.isQuestionSet && p.done) {
      doneSets.push({ set: s, prog: p });
    } else {
      todoSets.push({ set: s, prog: p });
    }
  }
  return { todoSets, doneSets };
}

function renderTranslationHistoryBarHtml() {
  const track = state.translationTrack === "phrase" ? "phrase" : "sentence";
  const trackSets = getTrackTranslationSets(track);
  const active = getActiveTranslationSet(track);
  const genBtnName = track === "phrase" ? "⚡ CLI 生成短语题集" : "⚡ CLI 生成原创题集";
  if (!trackSets.length) {
    return `<span class="tr-hist-empty">暂无${track === "phrase" ? "短语" : "句子"}练习集，点击上方「${genBtnName}」或「+ 空白练习」开始</span>`;
  }
  const { todoSets, doneSets } = partitionTranslationSets(track);
  const tab = state.translationHistoryTab === "done" ? "done" : "todo";
  const currentList = tab === "done" ? doneSets : todoSets;

  const tabsHtml = `
    <div class="tr-hist-tabs" role="tablist" aria-label="练习集状态分组">
      <button class="tr-hist-tab${tab === "todo" ? " active" : ""}" data-tr-hist-tab="todo" type="button" role="tab" aria-selected="${tab === "todo" ? "true" : "false"}">
        <span>待做</span><span class="tr-hist-tab-cnt">${todoSets.length}</span>
      </button>
      <button class="tr-hist-tab done-tab${tab === "done" ? " active" : ""}" data-tr-hist-tab="done" type="button" role="tab" aria-selected="${tab === "done" ? "true" : "false"}">
        <span>已完成</span><span class="tr-hist-tab-cnt">${doneSets.length}</span>
      </button>
    </div>
  `;

  const chipsHtml = currentList.length
    ? currentList
        .map(({ set: s, prog }) => {
          const isAct = active && s.id === active.id;
          const badgeHtml = prog.isQuestionSet
            ? `<span class="tr-hist-badge ${prog.done ? "done" : "todo"}">${prog.done ? "✓ 已完成" : `待做 ${prog.remaining}/${prog.total}`}</span>`
            : `<span class="tr-hist-badge todo">空白</span>`;
          return `<div class="tr-hist-chip${isAct ? " active" : ""}" data-tr-select="${escapeHtml(s.id)}">
            <span class="tr-hist-title">${escapeHtml(s.title || "未命名练习")}</span>
            ${badgeHtml}
            <span class="tr-hist-meta">${escapeHtml((s.created_at || "").slice(5, 16))}</span>
            <button class="tr-hist-del" data-tr-del="${escapeHtml(s.id)}" title="删除此练习集" type="button">✕</button>
          </div>`;
        })
        .join("")
    : `<span class="tr-hist-empty">${
        tab === "todo"
          ? `当前没有待做${track === "phrase" ? "短语" : ""}题集 🎉，可点「${genBtnName}」或切到「已完成」复盘`
          : "暂无已完成的题集，做完当前套题后会自动归类到这里"
      }</span>`;

  return `${tabsHtml}<div class="tr-hist-chips-scroll">${chipsHtml}</div>`;
}

function refreshTranslationHistoryBarInPlace() {
  const bar = $("#tr-history-bar");
  if (bar) bar.innerHTML = renderTranslationHistoryBarHtml();
  const bgBadge = $("#tr-bg-status");
  if (bgBadge) {
    bgBadge.hidden = !state.translationBgGenerating;
  }
  const errBanner = $("#tr-err-banner");
  if (errBanner) {
    const msgEl = $("#tr-err-banner-msg");
    const msg = state.translationLastError || "";
    if (msgEl) msgEl.textContent = msg;
    errBanner.hidden = !msg;
  }
}

function maybeAutoGenerateNextTranslationSet(reason, switchToNew = true, track = state.translationTrack) {
  const k = track === "phrase" ? "phrase" : "sentence";
  if (state.translationLoading || state.translationBgGenerating) return;
  if (hasUnfinishedTranslationSet(k)) return;
  if (reason === "enter") {
    if (state.translationAutoGenTriedByTrack[k]) return;
    state.translationAutoGenTriedByTrack[k] = true;
  } else if (reason === "completed") {
    const active = getActiveTranslationSet(k);
    if (!active) return;
    if (state.translationAutoGenTriggeredSets.has(active.id)) return;
    state.translationAutoGenTriggeredSets.add(active.id);
  }
  generateNewTranslationSet({ autoTriggered: true, switchToNew, track: k });
}

function isColoredHighlightBg(styleStr) {
  const s = String(styleStr || "").toLowerCase();
  if (!/background(?:-color)?\s*:/.test(s)) return false;
  if (/background(?:-color)?\s*:\s*(?:transparent|none|inherit|initial|unset)\b/.test(s)) return false;
  const rgbaMatch = s.match(/background(?:-color)?\s*:[^;]*rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)/);
  if (rgbaMatch) {
    const r = Number(rgbaMatch[1]);
    const g = Number(rgbaMatch[2]);
    const b = Number(rgbaMatch[3]);
    const a = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1;
    if (a <= 0.05) return false;
    return Math.max(r, g, b) - Math.min(r, g, b) >= 24;
  }
  const hexMatch = s.match(/background(?:-color)?\s*:[^;]*#([0-9a-f]{3}|[0-9a-f]{6})\b/);
  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return Math.max(r, g, b) - Math.min(r, g, b) >= 24;
  }
  return /background(?:-color)?\s*:[^;]*(?:green|blue|cyan|teal|yellow|amber|lime|emerald|sky|indigo)/i.test(s);
}

function clipboardHtmlHasRichDiff(htmlStr) {
  const h = String(htmlStr || "");
  if (!h) return false;
  if (/<(?:del|s|strike|mark)\b|line-through/i.test(h)) return true;
  if (/background(?:-color)?\s*:/i.test(h)) {
    const styleMatches = h.match(/<span\b[^>]*style=["']([^"']+)["']/gi) || [];
    for (const m of styleMatches) {
      if (isColoredHighlightBg(m)) return true;
    }
  }
  return false;
}

function normalizeGeminiFeedbackMarkdown(rawText) {
  let s = String(rawText || "").replace(/\r\n/g, "\n");
  // Convert ~~...~~ and !!...!! to <del>...</del> so mistakes ALWAYS render as red background + red strikethrough in Toast UI
  s = s.replace(/~~[ \t]*([^~\n]+?)[ \t]*~~/g, "<del>$1</del>");
  s = s.replace(/(?<!!)!![ \t]*([^!\n]+?)[ \t]*!!(?!!)/g, "<del>$1</del>");
  // Auto-convert inline backtick correction immediately following </del> (e.g. <del>allait</del> `est allé (PC)`) into green background span
  s = s.replace(/(<\/del>[ \t]*)`([^`\n]+)`/g, '$1<span style="background-color: rgba(34, 197, 94, 0.28)">$2</span>');
  // Convert <mark>...</mark> to green background span (for corrected parts)
  s = s.replace(/<mark\b[^>]*>([\s\S]*?)<\/mark>/gi, '<span style="background-color: rgba(34, 197, 94, 0.28)">$1</span>');
  // Convert ==...== (avoiding === markdown setext headings/rules) to green background span
  s = s.replace(/(?<!=)==([^=\n][^=\n]*?)==(?!=)/g, '<span style="background-color: rgba(34, 197, 94, 0.28)">$1</span>');
  // Convert @@...@@ to blue background span (for 地道口语版)
  s = s.replace(/(?<!@)@@([^@\n][^@\n]*?)@@(?!@)/g, '<span style="background-color: rgba(56, 189, 248, 0.22)">$1</span>');
  // Auto-wrap any 地道口语版 line content (bold OR plain) in blue background span if not already wrapped
  s = s.replace(/^(\s*(?:[-*]\s*)?(?:\*\*)?地道口语版(?:\*\*)?[：:]\s*)(?!<span\b[^>]*56,\s*189,\s*248)(.+)$/gm, (_, prefix, body) => {
    const trimmed = body
      .replace(/<\/?span\b[^>]*>/gi, "")
      .trim()
      .replace(/^@@/, "")
      .replace(/@@$/, "")
      .trim();
    if (!trimmed) return prefix;
    return `${prefix}<span style="background-color: rgba(56, 189, 248, 0.22)">${trimmed}</span>`;
  });
  return s;
}

function htmlClipboardToNormalizedMarkdown(htmlStr) {
  if (!htmlStr) return "";
  try {
    const doc = new DOMParser().parseFromString(htmlStr, "text/html");
    function walk(node) {
      if (!node) return "";
      if (node.nodeType === 3) {
        return node.nodeValue || "";
      }
      if (node.nodeType !== 1) return "";
      const tag = node.tagName.toLowerCase();
      if (tag === "script" || tag === "style" || tag === "meta" || tag === "link") return "";
      if (tag === "br") return "\n";
      const inner = Array.from(node.childNodes).map(walk).join("");
      const style = (node.getAttribute("style") || "").toLowerCase();

      if (tag === "del" || tag === "s" || tag === "strike" || /text-decoration[^;]*line-through/.test(style)) {
        const m = inner.match(/^(\s*)([\s\S]*?)(\s*)$/);
        if (!m || !m[2]) return inner;
        return `${m[1]}<del>${m[2]}</del>${m[3]}`;
      }
      if (/background(?:-color)?\s*:[^;]*(?:56,\s*189,\s*248|14,\s*165,\s*233|#7dd3fc|#38bdf8)/i.test(style)) {
        const t = inner.trim();
        return t ? `<span style="background-color: rgba(56, 189, 248, 0.22)">${t}</span>` : inner;
      }
      if (tag === "mark" || (tag === "span" && isColoredHighlightBg(style)) || (tag === "code" && node.parentElement?.tagName?.toLowerCase() !== "pre")) {
        const t = inner.trim();
        return t ? `<span style="background-color: rgba(34, 197, 94, 0.28)">${t}</span>` : inner;
      }
      if (tag === "strong" || tag === "b") {
        const t = inner.trim();
        return t ? `**${t}**` : inner;
      }
      if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
        const t = inner.trim();
        return t ? `\n\n### ${t}\n\n` : "";
      }
      if (tag === "li") {
        const t = inner.trim();
        return t ? `\n- ${t}` : "";
      }
      if (tag === "ul" || tag === "ol") {
        return `\n${inner}\n`;
      }
      if (tag === "p" || tag === "div" || tag === "section" || tag === "article" || tag === "blockquote") {
        const t = inner.trim();
        return t ? `\n\n${t}\n\n` : "";
      }
      if (tag === "hr") return "\n\n---\n\n";
      return inner;
    }
    const md = walk(doc.body)
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return normalizeGeminiFeedbackMarkdown(md);
  } catch (_) {
    return "";
  }
}

function disableTranslationSpellcheck() {
  const host = $("#tr-editor-host");
  if (!host) return;
  host.querySelectorAll('[contenteditable="true"], textarea, input').forEach((el) => {
    el.setAttribute("spellcheck", "false");
    el.setAttribute("autocorrect", "off");
    el.setAttribute("autocapitalize", "off");
  });
}

async function fetchTranslationSets() {
  const res = await fetch("/api/translation/sets");
  const data = await res.json();
  state.translationSets = Array.isArray(data.sets) ? data.sets : [];
  state.translationProfile = data.profile_summary || null;
  state.translationAiConfig = data.ai_config || null;
  const track = state.translationTrack === "phrase" ? "phrase" : "sentence";
  const trackSets = getTrackTranslationSets(track);
  if (trackSets.length) {
    const { todoSets, doneSets } = partitionTranslationSets(track);
    if (!trackSets.some((s) => s.id === state.activeTranslationSetId)) {
      if (todoSets.length) {
        state.activeTranslationSetId = todoSets[0].set.id;
        state.translationHistoryTab = "todo";
      } else if (doneSets.length) {
        state.activeTranslationSetId = doneSets[0].set.id;
        state.translationHistoryTab = "done";
      } else {
        state.activeTranslationSetId = trackSets[0].id;
      }
    } else if (todoSets.length === 0 && doneSets.length > 0 && state.translationHistoryTab === "todo") {
      state.translationHistoryTab = "done";
    }
    state.activeTranslationSetByTrack[track] = state.activeTranslationSetId;
  } else {
    state.activeTranslationSetId = null;
  }
  return data;
}

async function saveActiveTranslationWorkspace(immediate = false) {
  const active = getActiveTranslationSet();
  if (!active || !state.translationEditor) return;
  const md = state.translationEditor.getMarkdown();
  active.workspace_md = md;
  const statusEl = $("#tr-save-status");
  if (statusEl) statusEl.textContent = "保存中…";
  try {
    const res = await fetch("/api/translation/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: active.id, workspace_md: md, set_snapshot: active }),
    });
    const data = await res.json();
    if (data.ok) {
      active.updated_at = data.updated_at || active.updated_at;
      if (statusEl) statusEl.textContent = `已自动保存 · ${active.updated_at}`;
      refreshTranslationHistoryBarInPlace();
      const prog = getTranslationSetProgress(active);
      const actTrack = getTranslationSetKind(active);
      if (prog.isQuestionSet && prog.done && !hasUnfinishedTranslationSet(actTrack)) {
        maybeAutoGenerateNextTranslationSet("completed", false, actTrack);
      }
    } else if (statusEl) {
      statusEl.textContent = "保存失败";
    }
  } catch (_) {
    if (statusEl) statusEl.textContent = "保存失败";
  }
}

function scheduleTranslationSave() {
  const statusEl = $("#tr-save-status");
  if (statusEl) statusEl.textContent = "编辑中…";
  clearTimeout(state.translationSaveTimer);
  state.translationSaveTimer = setTimeout(() => {
    saveActiveTranslationWorkspace();
  }, 600);
}

function buildGeminiReviewPackage() {
  const active = getActiveTranslationSet();
  const maxLid = active?.max_lesson_id || state.translationProfile?.max_lesson_id || "L16";
  const md = state.translationEditor ? state.translationEditor.getMarkdown() : (active?.workspace_md || "");
  // Strip any existing Gemini feedback section below "## 📝 Gemini 批改与复盘区" so we don't re-send old feedback
  const cleanedMd = md.split(/##\s*📝\s*Gemini\s*批改与复盘区/i)[0].trim();

  const isPhrase = getTranslationSetKind(active) === "phrase";
  const headerLines = [
    isPhrase ? `【中译法短语实战 · 请求逐条批改】` : `【中译法实战 · 请求逐句批改】`,
    `- 学生当前进度：《你好！法语 1》L01–${maxLid}（目标：TCF Canada 听说 NCLC 5 → 四项 NCLC 7）`,
    isPhrase
      ? `- 请严格逐条批改法语短语与固定搭配（重点检查动词搭配、介词、冠词阴阳性与缩合）：每题标题务必原样保留原中文题干（### 第 1 题：原中文题干）方便对应；写对部分保持纯文本不加高亮；错处用 \`~~错处~~\` 划掉；仅修改/补上的部分用 \`==修正==\` 标出；地道口语替换用 \`@@短语@@\` 标出。`
      : `- 请严格逐句批改：每题标题务必原样保留原中文题干（### 第 1 题：原中文题干）方便对应；写对部分保持纯文本不加高亮；错处用 \`~~错处~~\` 划掉；仅修改/补上的部分用 \`==修正==\` 标出；地道口语版用 \`@@句子@@\` 标出。`,
    ``,
  ];
  const items = Array.isArray(active?.items) ? active.items : [];
  const targetsLines = [];
  items.forEach((it, idx) => {
    const pts = (it.target_points || []).filter(Boolean);
    if (pts.length) {
      targetsLines.push(`- 第 ${it.num || idx + 1} 题考点：${pts.join(" · ")}`);
    }
  });
  const targetsBlock = targetsLines.length
    ? `\n\n【本题集考察语法点（供逐句批改核对）】\n${targetsLines.join("\n")}`
    : "";
  return headerLines.join("\n") + cleanedMd + targetsBlock;
}

function applyGeminiFeedbackIntoEditor(rawFeedback, opts = {}) {
  if (!state.translationEditor) return;
  const normalized = (opts.alreadyNormalized ? String(rawFeedback || "") : normalizeGeminiFeedbackMarkdown(rawFeedback)).trim();
  if (!normalized) {
    showToast("剪贴板内容为空");
    return;
  }
  const curMd = state.translationEditor.getMarkdown();
  const markerRe = /##\s*📝\s*Gemini\s*批改与复盘区[\s\S]*$/i;
  const feedbackBlock = `## 📝 Gemini 批改与复盘区\n\n${normalized}\n`;
  let nextMd;
  if (markerRe.test(curMd)) {
    nextMd = curMd.replace(markerRe, feedbackBlock);
  } else {
    nextMd = `${curMd.trimEnd()}\n\n---\n\n${feedbackBlock}`;
  }
  state.translationEditor.setMarkdown(nextMd, false);
  disableTranslationSpellcheck();
  scheduleTranslationSave();
  showToast("✨ 已粘贴批改（红字划错 + 绿底高亮已生效）");
  requestAnimationFrame(() => {
    const ww = document.querySelector("#tr-editor-host .toastui-editor-ww-container");
    if (ww) ww.scrollTop = ww.scrollHeight;
  });
}

function showTranslationSkillModal() {
  let modal = $("#tr-skill-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "tr-skill-modal";
    modal.className = "tr-modal-backdrop";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="tr-modal-card" role="dialog" aria-label="Gemini in Chrome Skill 提示词">
      <div class="tr-modal-head">
        <div>
          <h3>📋 Gemini in Chrome 批改 Skill 提示词</h3>
          <p class="tr-modal-sub">在 Chrome 的 Gemini → Skills → <strong>+ Create a skill</strong> 中粘贴下方内容保存即可；之后点击「📤 复制给 Gemini 批改」再粘贴过去，批改结果拷回本页自动渲染 <strong>红划错处 + 绿底高亮</strong>。</p>
        </div>
        <button id="tr-skill-close" class="mini-btn" type="button" aria-label="关闭">✕</button>
      </div>
      <textarea id="tr-skill-textarea" class="tr-skill-textarea" readonly spellcheck="false"></textarea>
      <div class="tr-modal-foot">
        <button id="tr-skill-copy" class="tr-btn-primary" type="button">📋 一键复制 Skill 提示词</button>
        <button id="tr-skill-done" class="tr-btn-sec" type="button">关闭</button>
      </div>
    </div>
  `;
  const ta = modal.querySelector("#tr-skill-textarea");
  if (ta) ta.value = GEMINI_CHROME_SKILL_PROMPT;
  modal.hidden = false;

  const close = () => { modal.hidden = true; };
  modal.querySelector("#tr-skill-close")?.addEventListener("click", close);
  modal.querySelector("#tr-skill-done")?.addEventListener("click", close);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
  modal.querySelector("#tr-skill-copy")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(GEMINI_CHROME_SKILL_PROMPT);
      showToast("已复制 Gemini Skill 提示词，去 Chrome Gemini 创建 Skill 吧！");
    } catch (_) {
      ta?.select();
      document.execCommand("copy");
      showToast("已复制 Gemini Skill 提示词");
    }
  });
}

function applyGeminiFeedbackIntoNotesEditor(rawFeedback, opts = {}) {
  if (!state.notesEditor) initNotesEditor();
  if (!state.notesEditor) return;
  const normalized = (opts.alreadyNormalized ? String(rawFeedback || "") : normalizeGeminiFeedbackMarkdown(rawFeedback)).trim();
  if (!normalized) {
    showToast("剪贴板内容为空");
    return;
  }
  const curMd = state.notesEditor.getMarkdown().trimEnd();
  const nextMd = curMd ? `${curMd}\n\n---\n\n${normalized}\n` : `${normalized}\n`;
  state.notesEditor.setMarkdown(nextMd, false);
  saveLessonNotes();
  requestAnimationFrame(() => {
    applyNotesTableSizes();
    scheduleFoldRefresh();
    const ww = document.querySelector("#notes-editor-host .toastui-editor-ww-container");
    if (ww) ww.scrollTop = ww.scrollHeight;
  });
  showToast("✨ 已粘贴批改到笔记（红底划错 + 绿底改正已生效）");
}

async function pasteGeminiFeedbackFromClipboard(onApply) {
  const applyFn = typeof onApply === "function" ? onApply : applyGeminiFeedbackIntoEditor;
  try {
    if (navigator.clipboard && navigator.clipboard.read) {
      const items = await navigator.clipboard.read();
      let html = "";
      let plain = "";
      for (const item of items) {
        if (item.types.includes("text/html") && !html) {
          html = await (await item.getType("text/html")).text();
        }
        if (item.types.includes("text/plain") && !plain) {
          plain = await (await item.getType("text/plain")).text();
        }
      }
      if (clipboardHtmlHasRichDiff(html)) {
        const converted = htmlClipboardToNormalizedMarkdown(html);
        if (converted) {
          applyFn(converted, { alreadyNormalized: true });
          return;
        }
      }
      if (plain && plain.trim()) {
        applyFn(plain);
        return;
      }
    }
  } catch (_) {}
  try {
    if (navigator.clipboard && navigator.clipboard.readText) {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        applyFn(text);
        return;
      }
    }
  } catch (_) {}
  showTranslationPasteModal(applyFn);
}

function showTranslationPasteModal(onApply) {
  const applyFn = typeof onApply === "function" ? onApply : applyGeminiFeedbackIntoEditor;
  let modal = $("#tr-paste-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "tr-paste-modal";
    modal.className = "tr-modal-backdrop";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="tr-modal-card" role="dialog" aria-label="粘贴 Gemini 批改结果">
      <div class="tr-modal-head">
        <div>
          <h3>✨ 粘贴 Gemini 批改结果</h3>
          <p class="tr-modal-sub">将 Gemini 回复粘贴到下方，点击导入即可自动把 <code>~~错处~~</code> 渲染为红底删除线、<code>==正确==</code> 渲染为绿底高亮、<code>@@地道版@@</code> 渲染为蓝底高亮。</p>
        </div>
        <button id="tr-paste-close" class="mini-btn" type="button" aria-label="关闭">✕</button>
      </div>
      <textarea id="tr-paste-textarea" class="tr-skill-textarea" placeholder="在此 Ctrl+V 粘贴 Gemini 的批改 Markdown…" spellcheck="false"></textarea>
      <div class="tr-modal-foot">
        <button id="tr-paste-apply" class="tr-btn-primary" type="button">✨ 导入并渲染红底+绿底</button>
        <button id="tr-paste-cancel" class="tr-btn-sec" type="button">取消</button>
      </div>
    </div>
  `;
  modal.hidden = false;
  const ta = modal.querySelector("#tr-paste-textarea");
  setTimeout(() => ta?.focus(), 30);
  const close = () => { modal.hidden = true; };
  modal.querySelector("#tr-paste-close")?.addEventListener("click", close);
  modal.querySelector("#tr-paste-cancel")?.addEventListener("click", close);
  modal.onclick = (e) => {
    if (e.target === modal) close();
  };
  modal.querySelector("#tr-paste-apply")?.addEventListener("click", () => {
    const val = ta?.value || "";
    if (!val.trim()) {
      showToast("请先粘贴批改内容");
      return;
    }
    close();
    applyFn(val);
  });
}

function mountTranslationEditor(activeSet) {
  destroyTranslationEditor();
  const host = $("#tr-editor-host");
  if (!host || !window.toastui || !window.toastui.Editor || !activeSet) return;
  const dark = isDarkHex(currentTheme.bg);
  const editorPlugins = [];
  const patchedTablePlugin = createPatchedTableMergedCellPlugin();
  if (patchedTablePlugin) {
    editorPlugins.push(patchedTablePlugin);
  }
  const initialMd = normalizeGeminiFeedbackMarkdown(activeSet.workspace_md || "");
  state.translationEditor = new window.toastui.Editor({
    el: host,
    height: "540px",
    initialEditType: "wysiwyg",
    previewStyle: "tab",
    language: "zh-CN",
    usageStatistics: false,
    initialValue: initialMd,
    placeholder: "在这里逐句写下你的法语译文（支持正常复制粘贴；写入 Gemini 批改请点上方「✨ 粘贴批改」）",
    theme: dark ? "dark" : "default",
    plugins: editorPlugins,
    customHTMLRenderer: {
      htmlInline: {
        span(node, { entering }) {
          return entering
            ? { type: "openTag", tagName: "span", attributes: node.attrs || {} }
            : { type: "closeTag", tagName: "span" };
        },
        u(node, { entering }) {
          return entering
            ? { type: "openTag", tagName: "u", attributes: node.attrs || {} }
            : { type: "closeTag", tagName: "u" };
        },
        mark(node, { entering }) {
          return entering
            ? { type: "openTag", tagName: "mark", attributes: node.attrs || {} }
            : { type: "closeTag", tagName: "mark" };
        },
        del(node, { entering }) {
          return entering
            ? { type: "openTag", tagName: "del", attributes: node.attrs || {} }
            : { type: "closeTag", tagName: "del" };
        },
      },
    },
    toolbarItems: [
      ["heading", "bold", "italic", "strike"],
      ["ul", "ol", "task"],
      ["table", "quote", "hr", "code"],
    ],
    events: {
      load: () => disableTranslationSpellcheck(),
      changeMode: () => setTimeout(disableTranslationSpellcheck, 30),
      focus: () => disableTranslationSpellcheck(),
      change: () => scheduleTranslationSave(),
    },
  });
  disableTranslationSpellcheck();
}

async function generateNewTranslationSet(opts = {}) {
  const {
    autoTriggered = false,
    switchToNew = true,
    track = state.translationTrack,
    singleLessonId = "",
  } = opts;
  const targetTrack = track === "phrase" ? "phrase" : "sentence";
  const trackLabel = targetTrack === "phrase" ? "短语" : "句子";
  const singleLid = /^L\d{2}$/.test(String(singleLessonId || "").trim())
    ? String(singleLessonId).trim()
    : "";
  if (state.translationLoading || state.translationBgGenerating) return;
  state.translationLastError = "";
  const cfgSettings = getTrackTranslationSettings(targetTrack);
  if (switchToNew) {
    state.translationLoading = true;
    renderTranslationStudioPane();
    if (singleLid) {
      showToast(`⚡ 正在为你生成 ${singleLid} 单课${trackLabel}题…`);
    } else if (autoTriggered) {
      showToast(`未检测到待做${trackLabel}题集，正在通过 CLI 自动生成下一套…`);
    }
  } else {
    state.translationBgGenerating = true;
    refreshTranslationHistoryBarInPlace();
    showToast(`🎉 本套已全做完，正在后台自动为你生成下一套${trackLabel}题…`);
  }
  try {
    const reqBody = {
      practice_kind: targetTrack,
      level_mode: cfgSettings.level_mode,
      focus: cfgSettings.focus,
      max_lesson_id: singleLid || cfgSettings.grammar_max || cfgSettings.phrase_max || cfgSettings.max_lesson_id || "",
      grammar_min: singleLid || cfgSettings.grammar_min || "",
      grammar_max: singleLid || cfgSettings.grammar_max || "",
      phrase_min: singleLid || cfgSettings.phrase_min || "",
      phrase_max: singleLid || cfgSettings.phrase_max || "",
      custom_note: cfgSettings.custom_note,
    };
    const res = await fetch("/api/translation/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reqBody),
    });
    const data = await res.json();
    if (!data.ok || !data.set) {
      throw new Error(data.error || "生成失败，请检查 CLI 配置");
    }
    state.translationSets = data.sets || [data.set, ...state.translationSets];
    state.activeTranslationSetByTrack[targetTrack] = data.set.id;
    if (switchToNew && state.translationTrack === targetTrack) {
      state.activeTranslationSetId = data.set.id;
      state.translationHistoryTab = "todo";
      state.translationShowRefs = false;
      state.translationHintsAllOpen = false;
      showToast(`✨ 已生成${singleLid ? ` ${singleLid} ` : ""}${trackLabel}题集：${data.set.title}`);
    } else {
      showToast(`✨ 下一套${trackLabel}题已就绪：${data.set.title}（点顶部新标签开练）`);
    }
  } catch (err) {
    const errMsg = `${autoTriggered ? "自动" : ""}生成失败：${err.message || err}`;
    state.translationLastError = errMsg;
    showToast(errMsg);
  } finally {
    state.translationLoading = false;
    state.translationBgGenerating = false;
    if (state.translationMode) {
      if (switchToNew) renderTranslationStudioPane();
      else refreshTranslationHistoryBarInPlace();
    }
  }
}

async function createBlankTranslationSet() {
  const targetTrack = state.translationTrack === "phrase" ? "phrase" : "sentence";
  try {
    const res = await fetch("/api/translation/create-blank", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ practice_kind: targetTrack }),
    });
    const data = await res.json();
    if (data.ok && data.set) {
      state.translationSets = data.sets || [data.set, ...state.translationSets];
      state.activeTranslationSetId = data.set.id;
      state.activeTranslationSetByTrack[targetTrack] = data.set.id;
      state.translationHistoryTab = "todo";
      state.translationShowRefs = false;
      renderTranslationStudioPane();
      showToast(targetTrack === "phrase" ? "已新建空白短语练习本" : "已新建空白练习本");
    }
  } catch (err) {
    showToast(`新建失败：${err.message || err}`);
  }
}

async function deleteTranslationSet(tid) {
  if (!tid) return;
  try {
    const res = await fetch(`/api/translation/sets/${encodeURIComponent(tid)}`, { method: "DELETE" });
    const data = await res.json();
    if (data.ok) {
      state.translationSets = data.sets || [];
      const track = state.translationTrack === "phrase" ? "phrase" : "sentence";
      const trackSets = getTrackTranslationSets(track);
      if (state.activeTranslationSetId === tid) {
        state.activeTranslationSetId = trackSets[0]?.id || null;
        state.activeTranslationSetByTrack[track] = state.activeTranslationSetId;
      }
      renderTranslationStudioPane();
      showToast("已删除该练习集");
    }
  } catch (_) {
    showToast("删除失败");
  }
}

function switchTranslationTrack(nextTrack) {
  const k = nextTrack === "phrase" ? "phrase" : "sentence";
  if (state.translationTrack === k) return;
  saveActiveTranslationWorkspace(true);
  state.translationTrack = k;
  state.translationShowRefs = false;
  state.translationHintsAllOpen = false;
  const { todoSets, doneSets } = partitionTranslationSets(k);
  const remembered = state.activeTranslationSetByTrack[k];
  const trackSets = getTrackTranslationSets(k);
  if (remembered && trackSets.some((s) => s.id === remembered)) {
    state.activeTranslationSetId = remembered;
    const p = getTranslationSetProgress(trackSets.find((s) => s.id === remembered));
    state.translationHistoryTab = p.isQuestionSet && p.done ? "done" : "todo";
  } else if (todoSets.length) {
    state.activeTranslationSetId = todoSets[0].set.id;
    state.translationHistoryTab = "todo";
  } else if (doneSets.length) {
    state.activeTranslationSetId = doneSets[0].set.id;
    state.translationHistoryTab = "done";
  } else {
    state.activeTranslationSetId = null;
    state.translationHistoryTab = "todo";
  }
  state.activeTranslationSetByTrack[k] = state.activeTranslationSetId;
  renderTranslationStudioPane();
  persistViewState();
  if (!hasUnfinishedTranslationSet(k)) {
    const active = getActiveTranslationSet(k);
    const shouldSwitch = !active || getTranslationSetProgress(active).done;
    maybeAutoGenerateNextTranslationSet("enter", shouldSwitch, k);
  }
}

function renderTranslationStudioPane() {
  const root = $("#reader-content");
  if (!root) return;
  destroyTranslationEditor();
  const track = state.translationTrack === "phrase" ? "phrase" : "sentence";
  const isPhrase = track === "phrase";
  const cfgSettings = getTrackTranslationSettings(track);
  const levelOpts = isPhrase ? TR_PHRASE_LEVEL_OPTIONS : TR_LEVEL_OPTIONS;
  const focusOpts = isPhrase ? TR_PHRASE_FOCUS_OPTIONS : TR_FOCUS_OPTIONS;
  const sentTodoCnt = partitionTranslationSets("sentence").todoSets.filter((x) => x.prog.isQuestionSet).length;
  const phraseTodoCnt = partitionTranslationSets("phrase").todoSets.filter((x) => x.prog.isQuestionSet).length;

  const prof = state.translationProfile || {};
  const aiCfg = state.translationAiConfig || {};
  const provMeta = AI_PROVIDER_META[aiCfg.provider] || AI_PROVIDER_META.agy_cli;
  const active = getActiveTranslationSet(track);
  const maxLid = prof.max_lesson_id || "L16";

  const buildMinOpts = (selected) => {
    const arr = [`<option value="">L01</option>`];
    for (let i = 1; i <= 36; i++) {
      const lid = `L${String(i).padStart(2, "0")}`;
      const sel = selected === lid ? " selected" : "";
      arr.push(`<option value="${lid}"${sel}>${lid}</option>`);
    }
    return arr.join("");
  };
  const buildMaxOpts = (selected) => {
    const arr = [`<option value="">自动 (${escapeHtml(maxLid)})</option>`];
    for (let i = 1; i <= 36; i++) {
      const lid = `L${String(i).padStart(2, "0")}`;
      const sel = selected === lid ? " selected" : "";
      arr.push(`<option value="${lid}"${sel}>${lid}</option>`);
    }
    return arr.join("");
  };
  const hasCustomRange = Boolean(
    cfgSettings.grammar_min || cfgSettings.grammar_max || cfgSettings.phrase_min || cfgSettings.phrase_max
  );

  // Build lesson title map for compact single-lesson selector
  const lessonTitleMap = {};
  if (state.toc && Array.isArray(state.toc.units)) {
    for (const u of state.toc.units) {
      for (const it of u.items || []) {
        if (/^L\d{2}$/.test(it.id || "")) {
          lessonTitleMap[it.id] = it.title_zh || it.title_fr || "";
        }
      }
    }
  }
  const quickLessonId = /^L\d{2}$/.test(state.translationQuickLesson || "")
    ? state.translationQuickLesson
    : /^L\d{2}$/.test(state.currentLessonId || "")
      ? state.currentLessonId
      : /^L\d{2}$/.test(maxLid)
        ? maxLid
        : "L25";
  const quickLessonOpts = [];
  for (let i = 1; i <= 36; i++) {
    const lid = `L${String(i).padStart(2, "0")}`;
    const zh = lessonTitleMap[lid] ? ` · ${lessonTitleMap[lid]}` : "";
    const sel = quickLessonId === lid ? " selected" : "";
    quickLessonOpts.push(`<option value="${lid}"${sel}>${escapeHtml(lid + zh)}</option>`);
  }

  const activeLevelObj = levelOpts.find((o) => o.id === cfgSettings.level_mode) || levelOpts[0];
  const activeFocusObj = focusOpts.find((o) => o.id === cfgSettings.focus) || focusOpts[0];
  const gMinDisp = cfgSettings.grammar_min || "L01";
  const gMaxDisp = cfgSettings.grammar_max || maxLid;
  const pMinDisp = cfgSettings.phrase_min || "L01";
  const pMaxDisp = cfgSettings.phrase_max || maxLid;
  let rangeSummary = "全范围";
  if (hasCustomRange) {
    if (gMinDisp === pMinDisp && gMaxDisp === pMaxDisp) {
      rangeSummary = gMinDisp === gMaxDisp ? `仅${gMinDisp}` : `${gMinDisp}–${gMaxDisp}`;
    } else {
      const gTxt = gMinDisp === gMaxDisp ? gMinDisp : `${gMinDisp}–${gMaxDisp}`;
      const pTxt = pMinDisp === pMaxDisp ? pMinDisp : `${pMinDisp}–${pMaxDisp}`;
      rangeSummary = `语${gTxt}/词${pTxt}`;
    }
  }
  const cfgSummaryText = [
    activeLevelObj ? activeLevelObj.label : "",
    activeFocusObj ? activeFocusObj.label : "",
    rangeSummary,
  ]
    .filter(Boolean)
    .join(" · ");
  const hasCustomCfg = hasCustomRange || Boolean((cfgSettings.custom_note || "").trim());

  const historyHtml = renderTranslationHistoryBarHtml();

  const timerText =
    state.translationTimerSec > 0
      ? `${state.translationTimerLeft > 0 ? state.translationTimerLeft : state.translationTimerSec}s`
      : "关闭";

  const refItems = Array.isArray(active?.items) ? active.items : [];
  const hintItems = refItems.filter((it) => Array.isArray(it.target_points) && it.target_points.length > 0);
  const hintsStripHtml = hintItems.length
    ? `<div class="tr-hints-strip" id="tr-hints-strip">
        <div class="tr-hints-bar">
          <span class="tr-hints-label">💡 考点提示（已隐藏，点击题号查看）</span>
          <div class="tr-hints-chips" id="tr-hints-chips">
            ${hintItems
              .map((it, idx) => {
                const num = it.num || idx + 1;
                const key = `${active.id}:${num}`;
                const isOpen = state.translationHintsAllOpen || Boolean(state.translationRevealedHints[key]);
                return `<button class="tr-hint-chip${isOpen ? " open" : ""}" data-tr-hint-num="${num}" type="button">#${num}</button>`;
              })
              .join("")}
          </div>
          <button id="tr-hints-toggle-all" class="tr-mini-btn" type="button">${state.translationHintsAllOpen ? "全部收起" : "全部展开"}</button>
        </div>
        <div class="tr-hints-body" id="tr-hints-body" hidden></div>
      </div>`
    : "";
  const refsHtml = refItems.length
    ? `<div class="tr-ref-drawer">
        <button id="tr-toggle-refs" class="tr-ref-toggle" type="button">
          <span>${state.translationShowRefs ? "▾ 收起参考译文与原声跟读" : `▸ 展开参考译文与原声跟读（共 ${refItems.length} 题 · 默认防剧透）`}</span>
        </button>
        ${
          state.translationShowRefs
            ? `<div class="tr-ref-list">
                ${refItems
                  .map(
                    (it, idx) => `<div class="tr-ref-item">
                      <div class="tr-ref-zh"><strong>${it.num || idx + 1}.</strong> ${escapeHtml(it.zh || "")}</div>
                      <div class="tr-ref-fr-row">
                        <span class="tr-ref-fr">${escapeHtml(it.ref_fr || "")}</span>
                        ${
                          it.ref_fr
                            ? `<button class="tr-tts-btn" data-tr-speak="${escapeHtml(it.ref_fr)}" type="button">🔊 听原声</button>`
                            : ""
                        }
                      </div>
                    </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>`
    : "";

  root.innerHTML = `
    <section class="tr-shell">
      <div class="tr-header">
        <div class="tr-title-row">
          <h2>✍️ 中译法实战</h2>
          <div class="tr-track-tabs" role="tablist" aria-label="中译法练习模式">
            <button class="tr-track-tab${!isPhrase ? " active" : ""}" data-tr-track="sentence" type="button" role="tab" aria-selected="${!isPhrase ? "true" : "false"}">
              <span>📝 句子实战</span>${sentTodoCnt > 0 ? `<span class="tr-track-cnt">${sentTodoCnt}</span>` : ""}
            </button>
            <button class="tr-track-tab${isPhrase ? " active" : ""}" data-tr-track="phrase" type="button" role="tab" aria-selected="${isPhrase ? "true" : "false"}">
              <span>⚡ 短语实战</span>${phraseTodoCnt > 0 ? `<span class="tr-track-cnt">${phraseTodoCnt}</span>` : ""}
            </button>
          </div>
          <span id="tr-bg-status" class="tr-pill bg-gen"${state.translationBgGenerating ? "" : " hidden"}>⏳ 正在后台自动生成下一套…</span>
        </div>
      </div>

      <div class="tr-gen-card">
        <div class="tr-quick-gen-bar">
          <div class="tr-quick-lesson-group">
            <span class="tr-gen-label">单课快出</span>
            <select id="tr-quick-lesson" class="tr-select tr-select-sm tr-quick-select" aria-label="选择单课快速出题">${quickLessonOpts.join("")}</select>
            <button id="tr-btn-quick-lesson" class="tr-btn-quick" type="button"${state.translationLoading ? " disabled" : ""} title="锁定所选单课的语法与词组，一键生成${isPhrase ? "短语" : "句子"}题">
              ${state.translationLoading ? "⏳ 出题中…" : "⚡ 单课生成"}
            </button>
          </div>
          <span class="tr-bar-sep" aria-hidden="true"></span>
          <button id="tr-btn-generate" class="tr-btn-primary" type="button"${state.translationLoading ? " disabled" : ""} title="按当前详细配置生成题集">
            ${state.translationLoading ? "⏳ 出题中…" : isPhrase ? "⚡ 生成短语题" : "⚡ 生成句子题"}
          </button>
          <button id="tr-btn-toggle-cfg" class="tr-cfg-toggle${state.translationConfigOpen ? " open" : ""}${hasCustomCfg ? " has-custom" : ""}" type="button" aria-expanded="${state.translationConfigOpen ? "true" : "false"}" aria-controls="tr-gen-drawer">
            <span class="tr-cfg-toggle-ico">⚙ 配置</span>
            <span class="tr-cfg-summary">${escapeHtml(cfgSummaryText)}</span>
            <span class="tr-cfg-caret">${state.translationConfigOpen ? "▴" : "▾"}</span>
          </button>
        </div>

        <div id="tr-gen-drawer" class="tr-gen-drawer"${state.translationConfigOpen ? "" : " hidden"}>
          <div class="tr-gen-row">
            <div class="tr-gen-group">
              <span class="tr-gen-label">${isPhrase ? "出题模式" : "难度梯度"}</span>
              <div class="tr-pill-group">
                ${levelOpts.map(
                  (o) => `<button class="tr-opt-btn${cfgSettings.level_mode === o.id ? " active" : ""}" data-tr-level="${o.id}" title="${escapeHtml(o.sub)}" type="button">${escapeHtml(o.label)}</button>`
                ).join("")}
              </div>
            </div>
            <div class="tr-gen-group">
              <span class="tr-gen-label">${isPhrase ? "短语分类" : "语法骨架"}</span>
              <div class="tr-pill-group">
                ${focusOpts.map(
                  (o) => `<button class="tr-opt-btn${cfgSettings.focus === o.id ? " active" : ""}" data-tr-focus="${o.id}" type="button">${escapeHtml(o.label)}</button>`
                ).join("")}
              </div>
            </div>
          </div>

          <div class="tr-gen-row tr-range-row">
            <div class="tr-range-group">
              <span class="tr-gen-label">语法范围</span>
              <select id="tr-gram-min" class="tr-select tr-select-sm" aria-label="语法起始课次">${buildMinOpts(cfgSettings.grammar_min)}</select>
              <span class="tr-range-sep">–</span>
              <select id="tr-gram-max" class="tr-select tr-select-sm" aria-label="语法截止课次">${buildMaxOpts(cfgSettings.grammar_max)}</select>
            </div>
            <div class="tr-range-group">
              <span class="tr-gen-label">词组短语范围</span>
              <select id="tr-phrase-min" class="tr-select tr-select-sm" aria-label="词组短语起始课次">${buildMinOpts(cfgSettings.phrase_min)}</select>
              <span class="tr-range-sep">–</span>
              <select id="tr-phrase-max" class="tr-select tr-select-sm" aria-label="词组短语截止课次">${buildMaxOpts(cfgSettings.phrase_max)}</select>
            </div>
            ${hasCustomRange ? `<button id="tr-range-reset" class="tr-mini-btn" type="button" title="重置为全部已学范围">↺ 全范围</button>` : ""}
          </div>

          <div class="tr-gen-row tr-gen-row-bottom">
            <input id="tr-custom-note" class="tr-input" type="text" placeholder="${isPhrase ? "额外侧重（如：faire 搭配、à 表状态、L22–L23 短语）" : "额外侧重（可粘贴 Gemini 薄弱点，如：nous 变位）"}" value="${escapeHtml(cfgSettings.custom_note || "")}" spellcheck="false" />
          </div>

          <div class="tr-cfg-utils">
            <button id="tr-btn-blank" class="tr-mini-btn" type="button">+ 空白练习</button>
            <button id="tr-open-skill" class="tr-mini-btn" type="button">📋 Gemini Skill 提示词</button>
            <button id="tr-open-ai-cfg" class="tr-mini-btn" type="button">⚙ CLI：${escapeHtml(provMeta.label)}</button>
          </div>
        </div>

        <div id="tr-err-banner" class="tr-err-banner"${state.translationLastError ? "" : " hidden"} role="alert">
          <span id="tr-err-banner-msg" class="tr-err-banner-msg">${escapeHtml(state.translationLastError || "")}</span>
          <button id="tr-err-banner-close" class="tr-err-banner-close" type="button" title="关闭提示">✕</button>
        </div>
      </div>

      <div class="tr-history-bar" id="tr-history-bar">
        ${historyHtml}
      </div>

      ${
        active
          ? `<div class="tr-workspace-card">
              <div class="tr-quickbar">
                <div class="tr-quick-left">
                  ${["é", "è", "ê", "à", "ç", "ù", "û", "ô", "î", "œ"]
                    .map((ch) => `<button class="tr-accent-btn" data-tr-char="${ch}" type="button" title="插入 ${ch}">${ch}</button>`)
                    .join("")}
                  <button id="tr-btn-underline" class="fr-tpl-btn note-fmt-btn" type="button" title="下划线 (Ctrl+U)"><span class="nf-u-letter">U</span></button>
                  <button id="tr-btn-strike" class="fr-tpl-btn note-fmt-btn tr-strike-btn" type="button" title="红色横线划掉错处"><s>划错</s></button>
                  <button id="tr-btn-green" class="fr-tpl-btn note-fmt-btn tr-green-btn" type="button" title="绿色背景强调正确部分">🟩 绿底</button>
                  <button id="tr-btn-fmt-painter" class="fr-tpl-btn note-fmt-btn" type="button" title="格式刷：单击刷一次，双击连续刷（Esc 取消）">🖌 格式刷</button>
                </div>
                <div class="tr-quick-right">
                  <div class="tr-timer-box" title="先在倒计时内张嘴口译一遍，再落笔">
                    <span class="tr-timer-label">⏱ 口译</span>
                    <select id="tr-timer-select" class="tr-timer-select" aria-label="口译倒计时">
                      <option value="0"${state.translationTimerSec === 0 ? " selected" : ""}>关闭</option>
                      <option value="10"${state.translationTimerSec === 10 ? " selected" : ""}>10s</option>
                      <option value="15"${state.translationTimerSec === 15 ? " selected" : ""}>15s</option>
                      <option value="30"${state.translationTimerSec === 30 ? " selected" : ""}>30s</option>
                    </select>
                    ${
                      state.translationTimerSec > 0
                        ? `<button id="tr-timer-go" class="tr-mini-btn" type="button">${state.translationTimerHandle ? `⏸ ${timerText}` : `▶ ${timerText}`}</button>`
                        : ""
                    }
                  </div>
                  <button id="tr-btn-copy-gemini" class="tr-btn-accent" type="button" title="一键复制作答包，去网页版 Gemini 粘贴即可逐句批改">📤 复制给 Gemini 批改</button>
                  <button id="tr-btn-paste-gemini" class="tr-btn-green-act" type="button" title="粘贴 Gemini 批改结果并自动渲染红划+绿底">✨ 粘贴批改</button>
                  <span id="tr-save-status" class="tr-save-status">已同步 · ${escapeHtml(active.updated_at || "")}</span>
                </div>
              </div>
              ${hintsStripHtml}
              <div id="tr-editor-host" class="tr-editor-host notes-editor-host"></div>
              ${refsHtml}
            </div>`
          : `<div class="tr-empty-box">
              <h3>准备好开始练“中文 → 法语”主动组装了吗？</h3>
              <p>点击上方 <strong>⚡ CLI 生成原创题集</strong>，系统会自动读取你的 <strong>L01–${escapeHtml(maxLid)} 进度、个人笔记、生词本薄弱词与错题本</strong>，生成 100% 非教材原创题；写完后一键复制给 Chrome 版 Gemini 逐句批改，再贴回来自动渲染 <del class="tr-demo-del">红线划错</del> 与 <span class="tr-demo-ok">绿底正确高亮</span>。</p>
              <div class="tr-empty-acts">
                <button id="tr-empty-gen" class="tr-btn-primary" type="button">⚡ 立即生成第一套原创题</button>
                <button id="tr-empty-blank" class="tr-btn-sec" type="button">+ 先建空白练习本</button>
                <button id="tr-empty-skill" class="tr-btn-sec" type="button">📋 查看 Gemini Skill 提示词</button>
              </div>
            </div>`
      }
    </section>
  `;

  // Bind events
  $("#tr-open-skill")?.addEventListener("click", () => showTranslationSkillModal());
  $("#tr-empty-skill")?.addEventListener("click", () => showTranslationSkillModal());
  $("#tr-open-ai-cfg")?.addEventListener("click", async () => {
    await openAiReadingStudio();
    state.aiConfigOpen = true;
    renderAiReadingPane();
  });
  $("#tr-quick-lesson")?.addEventListener("change", (e) => {
    state.translationQuickLesson = e.target.value || "";
  });
  $("#tr-btn-quick-lesson")?.addEventListener("click", () => {
    const lid = $("#tr-quick-lesson")?.value || quickLessonId;
    state.translationQuickLesson = lid;
    generateNewTranslationSet({ singleLessonId: lid });
  });
  $("#tr-btn-toggle-cfg")?.addEventListener("click", () => {
    state.translationConfigOpen = !state.translationConfigOpen;
    renderTranslationStudioPane();
  });

  root.querySelectorAll("[data-tr-track]").forEach((btn) => {
    btn.addEventListener("click", () => switchTranslationTrack(btn.dataset.trTrack));
  });
  root.querySelectorAll("[data-tr-level]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cfgSettings.level_mode = btn.dataset.trLevel;
      renderTranslationStudioPane();
    });
  });
  root.querySelectorAll("[data-tr-focus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      cfgSettings.focus = btn.dataset.trFocus;
      renderTranslationStudioPane();
    });
  });
  const parseLidNum = (lid) => {
    const m = String(lid || "").match(/^L(\d{2})$/);
    return m ? parseInt(m[1], 10) : 0;
  };
  const bindRangePair = (minId, maxId, minKey, maxKey) => {
    $(minId)?.addEventListener("change", (e) => {
      const val = e.target.value || "";
      cfgSettings[minKey] = val;
      const nMin = parseLidNum(val);
      const nMax = parseLidNum(cfgSettings[maxKey]);
      if (nMin > 0 && nMax > 0 && nMin > nMax) {
        cfgSettings[maxKey] = val;
      }
      renderTranslationStudioPane();
    });
    $(maxId)?.addEventListener("change", (e) => {
      const val = e.target.value || "";
      cfgSettings[maxKey] = val;
      const nMin = parseLidNum(cfgSettings[minKey]);
      const nMax = parseLidNum(val);
      if (nMin > 0 && nMax > 0 && nMax < nMin) {
        cfgSettings[minKey] = val;
      }
      renderTranslationStudioPane();
    });
  };
  bindRangePair("#tr-gram-min", "#tr-gram-max", "grammar_min", "grammar_max");
  bindRangePair("#tr-phrase-min", "#tr-phrase-max", "phrase_min", "phrase_max");
  $("#tr-range-reset")?.addEventListener("click", () => {
    cfgSettings.grammar_min = "";
    cfgSettings.grammar_max = "";
    cfgSettings.phrase_min = "";
    cfgSettings.phrase_max = "";
    renderTranslationStudioPane();
  });
  $("#tr-custom-note")?.addEventListener("input", (e) => {
    cfgSettings.custom_note = e.target.value || "";
  });
  $("#tr-btn-generate")?.addEventListener("click", () => generateNewTranslationSet());
  $("#tr-empty-gen")?.addEventListener("click", () => generateNewTranslationSet());
  $("#tr-btn-blank")?.addEventListener("click", () => createBlankTranslationSet());
  $("#tr-empty-blank")?.addEventListener("click", () => createBlankTranslationSet());
  $("#tr-err-banner-close")?.addEventListener("click", () => {
    state.translationLastError = "";
    const el = $("#tr-err-banner");
    if (el) el.hidden = true;
  });

  $("#tr-history-bar")?.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("[data-tr-hist-tab]");
    if (tabBtn) {
      const nextTab = tabBtn.dataset.trHistTab === "done" ? "done" : "todo";
      if (state.translationHistoryTab !== nextTab) {
        state.translationHistoryTab = nextTab;
        refreshTranslationHistoryBarInPlace();
      }
      return;
    }
    const delBtn = e.target.closest("[data-tr-del]");
    if (delBtn) {
      e.stopPropagation();
      deleteTranslationSet(delBtn.dataset.trDel);
      return;
    }
    const chip = e.target.closest("[data-tr-select]");
    if (chip && chip.dataset.trSelect !== state.activeTranslationSetId) {
      saveActiveTranslationWorkspace(true);
      state.activeTranslationSetId = chip.dataset.trSelect;
      state.activeTranslationSetByTrack[track] = state.activeTranslationSetId;
      state.translationShowRefs = false;
      renderTranslationStudioPane();
    }
  });

  if (active) {
    mountTranslationEditor(active);

    // Interactive hidden grammar-hints strip (updates in place without touching #tr-editor-host)
    function syncTranslationHintsBody() {
      const bodyEl = $("#tr-hints-body");
      const chipsWrap = $("#tr-hints-chips");
      const allBtn = $("#tr-hints-toggle-all");
      if (!bodyEl || !chipsWrap) return;
      const openItems = hintItems.filter((it, idx) => {
        const num = it.num || idx + 1;
        return state.translationHintsAllOpen || Boolean(state.translationRevealedHints[`${active.id}:${num}`]);
      });
      chipsWrap.querySelectorAll("[data-tr-hint-num]").forEach((btn) => {
        const num = btn.dataset.trHintNum;
        const isOpen = state.translationHintsAllOpen || Boolean(state.translationRevealedHints[`${active.id}:${num}`]);
        btn.classList.toggle("open", isOpen);
      });
      if (allBtn) {
        const everyOpen = hintItems.length > 0 && openItems.length === hintItems.length;
        state.translationHintsAllOpen = everyOpen;
        allBtn.textContent = everyOpen ? "全部收起" : "全部展开";
      }
      if (!openItems.length) {
        bodyEl.hidden = true;
        bodyEl.innerHTML = "";
        return;
      }
      bodyEl.hidden = false;
      bodyEl.innerHTML = openItems
        .map((it, idx) => {
          const num = it.num || idx + 1;
          const tags = (it.target_points || [])
            .map((p) => `<span class="tr-hint-tag">${escapeHtml(p)}</span>`)
            .join("");
          return `<div class="tr-hint-row"><span class="tr-hint-num">第 ${num} 题</span><div class="tr-hint-tags">${tags}</div></div>`;
        })
        .join("");
    }
    syncTranslationHintsBody();

    $("#tr-hints-chips")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tr-hint-num]");
      if (!btn) return;
      const num = btn.dataset.trHintNum;
      const key = `${active.id}:${num}`;
      if (state.translationHintsAllOpen) {
        // Seed all except clicked so clicking one collapses just that one
        hintItems.forEach((it, idx) => {
          const n = String(it.num || idx + 1);
          state.translationRevealedHints[`${active.id}:${n}`] = n !== String(num);
        });
        state.translationHintsAllOpen = false;
      } else {
        state.translationRevealedHints[key] = !state.translationRevealedHints[key];
      }
      syncTranslationHintsBody();
    });

    $("#tr-hints-toggle-all")?.addEventListener("click", () => {
      const next = !state.translationHintsAllOpen;
      state.translationHintsAllOpen = next;
      hintItems.forEach((it, idx) => {
        const n = String(it.num || idx + 1);
        state.translationRevealedHints[`${active.id}:${n}`] = next;
      });
      syncTranslationHintsBody();
    });

    root.querySelectorAll("[data-tr-char]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        if (!state.translationEditor) return;
        state.translationEditor.focus();
        state.translationEditor.insertText(btn.dataset.trChar);
      });
    });

    ["#tr-btn-underline", "#tr-btn-strike", "#tr-btn-green", "#tr-btn-fmt-painter"].forEach((sel) => {
      $(sel)?.addEventListener("mousedown", (e) => e.preventDefault());
    });
    $("#tr-btn-fmt-painter")?.addEventListener("click", (e) => handleFormatPainterButtonClick("translation", state.translationEditor, e));
    $("#tr-btn-underline")?.addEventListener("click", () => toggleNoteUnderline(state.translationEditor));
    $("#tr-btn-strike")?.addEventListener("click", () => {
      if (!state.translationEditor) return;
      state.translationEditor.exec("strike");
    });
    $("#tr-btn-green")?.addEventListener("click", () => {
      const ed = state.translationEditor;
      if (ed && ed.isWysiwygMode()) {
        const view = ed.wwEditor?.view;
        const strikeMark = view?.state?.schema?.marks?.strike;
        if (view && strikeMark) {
          const { from, to } = view.state.selection;
          if (from < to) {
            view.dispatch(view.state.tr.removeMark(from, to, strikeMark));
          }
        }
      }
      applyNoteInlineColor("background-color", "rgba(34, 197, 94, 0.28)", state.translationEditor);
    });

    $("#tr-timer-select")?.addEventListener("change", (e) => {
      stopTranslationTimer();
      state.translationTimerSec = Number(e.target.value || 0);
      state.translationTimerLeft = state.translationTimerSec;
      saveActiveTranslationWorkspace(true);
      renderTranslationStudioPane();
    });
    $("#tr-timer-go")?.addEventListener("click", () => {
      if (state.translationTimerHandle) {
        stopTranslationTimer();
        const b = $("#tr-timer-go");
        if (b) b.textContent = `▶ ${state.translationTimerLeft || state.translationTimerSec}s`;
        return;
      }
      if (!state.translationTimerLeft || state.translationTimerLeft <= 0) {
        state.translationTimerLeft = state.translationTimerSec;
      }
      const tickBtn = $("#tr-timer-go");
      if (tickBtn) tickBtn.textContent = `⏸ ${state.translationTimerLeft}s`;
      state.translationTimerHandle = setInterval(() => {
        state.translationTimerLeft -= 1;
        const b = $("#tr-timer-go");
        if (state.translationTimerLeft <= 0) {
          stopTranslationTimer();
          state.translationTimerLeft = state.translationTimerSec;
          if (b) b.textContent = `▶ ${state.translationTimerSec}s`;
          showToast("⏰ 口译时间到！把你刚才说的写下来吧");
        } else if (b) {
          b.textContent = `⏸ ${state.translationTimerLeft}s`;
        }
      }, 1000);
    });

    $("#tr-btn-copy-gemini")?.addEventListener("click", async () => {
      const pkg = buildGeminiReviewPackage();
      try {
        await navigator.clipboard.writeText(pkg);
        showToast("📤 已复制作答包！去网页版 Gemini 按 Ctrl+V 即可逐句批改");
      } catch (_) {
        const tmp = document.createElement("textarea");
        tmp.value = pkg;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        tmp.remove();
        showToast("📤 已复制作答包！");
      }
    });

    $("#tr-btn-paste-gemini")?.addEventListener("click", () => {
      pasteGeminiFeedbackFromClipboard(applyGeminiFeedbackIntoEditor);
    });

    $("#tr-toggle-refs")?.addEventListener("click", () => {
      saveActiveTranslationWorkspace(true);
      state.translationShowRefs = !state.translationShowRefs;
      renderTranslationStudioPane();
    });

    root.querySelectorAll("[data-tr-speak]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fr = btn.dataset.trSpeak || "";
        if (fr) playTTS(fr, fr.slice(0, 36));
      });
    });
  }
}

async function openTranslationStudio() {
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  state.dictationMode = false;
  cleanupPhrasebookStudio();
  state.translationMode = true;
  syncLeftNavRail();

  $("#reader-content").innerHTML = `<div class="loading-state">正在加载中译法组句实战…</div>`;
  try {
    await fetchTranslationSets();
  } catch (err) {
    console.warn("Failed to load translation sets:", err);
  }
  if (state.translationMode) {
    const track = state.translationTrack === "phrase" ? "phrase" : "sentence";
    // Prefer focusing an unfinished question set in current track on entry if one exists
    const firstTodo = getTrackTranslationSets(track).find((s) => {
      const p = getTranslationSetProgress(s);
      return p.isQuestionSet && !p.done;
    });
    if (firstTodo) {
      state.activeTranslationSetId = firstTodo.id;
      state.activeTranslationSetByTrack[track] = firstTodo.id;
    }
    renderTranslationStudioPane();
    $("#reader-pane").scrollTop = 0;
    persistViewState();
    // Auto-generate next set if there are no unfinished question sets remaining in current track
    if (!hasUnfinishedTranslationSet(track)) {
      const active = getActiveTranslationSet(track);
      const shouldSwitch = !active || getTranslationSetProgress(active).done;
      maybeAutoGenerateNextTranslationSet("enter", shouldSwitch, track);
    }
  }
}

/* ==================== View State Persistence (URL Hash + localStorage) ==================== */
const VIEW_STATE_STORAGE_KEY = "nf_view_state_v1";
let viewStateRestored = false;
let isApplyingHashState = false;

function collectCurrentViewState() {
  const ws = $("#workspace");
  const sbOpen = ws ? !ws.classList.contains("sidebar-collapsed") : true;
  let view = "textbook";
  if (state.vocabStudioMode) view = "vocab";
  else if (state.orgNotesFullMode) view = "org_full";
  else if (state.dailyPlanMode) view = "daily_plan";
  else if (state.tcfMode) view = "tcf";
  else if (state.aiReadingMode) view = "ai_reading";
  else if (state.translationMode) view = "translation";
  else if (state.dictationMode) view = "dictation";
  else if (state.phrasebookMode) view = "phrasebook";
  else if (state.drillsHubMode) view = "drills";

  return {
    lesson: state.currentLessonId || "L01",
    page: Math.max(0, Number(state.currentPageIdx || 0)),
    view,
    panel: state.activeSidebarPanel || "toc",
    sb: sbOpen,
    scan: Boolean(state.scanOpen),
    blind: Boolean(state.blindMode),
    vtab: state.vocabStudioTab || "practice",
    ttab: state.tcfTab || "srs",
    trtab: state.translationTrack || "sentence",
    dtab: state.dictationTab || "verbs",
    dl: state.dictationPhraseLesson || "",
    pbl: state.phrasebookLesson || "",
    pbv: state.phrasebookView || "list",
    org: state.orgNotesFilter || "all",
    orgm: state.orgNotesMode || "topic",
    orgl: state.orgNotesLesson || "L01",
    orgf: Boolean(state.orgNotesFollowLesson),
  };
}

function buildViewHash(st) {
  const p = new URLSearchParams();
  if (st.lesson) p.set("lesson", st.lesson);
  if (st.page > 0) p.set("page", String(st.page));
  if (st.view && st.view !== "textbook") p.set("view", st.view);
  if (st.panel && st.panel !== "toc") p.set("panel", st.panel);
  if (!st.sb) p.set("sb", "0");
  if (st.scan) p.set("scan", "1");
  if (st.blind) p.set("blind", "1");
  if (st.view === "vocab" && st.vtab && st.vtab !== "practice") p.set("vtab", st.vtab);
  if (st.view === "tcf" && st.ttab && st.ttab !== "srs") p.set("ttab", st.ttab);
  if (st.view === "translation" && st.trtab && st.trtab !== "sentence") p.set("trtab", st.trtab);
  if (st.view === "dictation" && st.dtab && st.dtab !== "verbs") p.set("dtab", st.dtab);
  if (st.view === "dictation" && st.dtab === "phrases" && st.dl) p.set("dl", st.dl);
  if (st.view === "phrasebook") {
    if (st.pbl) p.set("pbl", st.pbl);
    if (st.pbv && st.pbv !== "list") p.set("pbv", st.pbv);
  }
  if (st.panel === "organized-notes" || st.view === "org_full") {
    if (st.org && st.org !== "all") p.set("org", st.org);
    if (st.orgm && st.orgm !== "topic") p.set("orgm", st.orgm);
    if (st.orgm === "lesson" && st.orgl) p.set("orgl", st.orgl);
    if (st.orgf) p.set("orgf", "1");
  }
  const str = p.toString();
  return str ? `#${str}` : "";
}

function persistViewState() {
  if (!viewStateRestored || isApplyingHashState) return;
  const st = collectCurrentViewState();
  try {
    localStorage.setItem(VIEW_STATE_STORAGE_KEY, JSON.stringify(st));
  } catch (_) {}
  try {
    const nextHash = buildViewHash(st);
    if (window.location.hash !== nextHash) {
      history.replaceState(null, "", nextHash || window.location.pathname + window.location.search);
    }
  } catch (_) {}
}

function parseViewStateFromHash() {
  const raw = (window.location.hash || "").replace(/^#/, "").trim();
  if (!raw) return null;
  const p = new URLSearchParams(raw);
  const knownKeys = ["lesson", "page", "view", "panel", "sb", "scan", "blind", "vtab", "ttab", "trtab", "dtab", "dl", "pbl", "pbv", "org", "orgm", "orgl", "orgf"];
  if (!knownKeys.some((k) => p.has(k))) return null;
  return {
    lesson: p.get("lesson") || "",
    page: Math.max(0, parseInt(p.get("page") || "0", 10) || 0),
    view: p.get("view") || "textbook",
    panel: p.get("panel") || "toc",
    sb: p.get("sb") !== "0",
    scan: p.get("scan") === "1",
    blind: p.get("blind") === "1",
    vtab: p.get("vtab") || "practice",
    ttab: p.get("ttab") || "srs",
    trtab: p.get("trtab") === "phrase" ? "phrase" : "sentence",
    dtab: ["pronouns", "phrases"].includes(p.get("dtab")) ? p.get("dtab") : "verbs",
    dl: p.get("dl") || "",
    pbl: p.get("pbl") || "",
    pbv: p.get("pbv") === "card" ? "card" : "list",
    org: p.get("org") || "all",
    orgm: p.get("orgm") === "lesson" ? "lesson" : "topic",
    orgl: p.get("orgl") || "",
    orgf: p.get("orgf") === "1",
  };
}

function readSavedViewState() {
  const fromHash = parseViewStateFromHash();
  if (fromHash) return fromHash;
  try {
    const raw = localStorage.getItem(VIEW_STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch (_) {}
  return null;
}

async function applyRestoredViewState(saved) {
  isApplyingHashState = true;
  try {
    const defaultLesson = state.toc?.default_lesson_id || "L01";
    const validLesson =
      saved?.lesson && state.flatLessons.some((x) => x.id === saved.lesson) ? saved.lesson : defaultLesson;
    const pageIdx = Math.max(0, parseInt(saved?.page ?? 0, 10) || 0);

    await loadLesson(validLesson, pageIdx);

    if (saved) {
      // Restore blind mode
      const wantBlind = Boolean(saved.blind);
      if (wantBlind !== state.blindMode) {
        state.blindMode = wantBlind;
        document.body.classList.toggle("blind-mode", state.blindMode);
        $("#btn-blind")?.classList.toggle("active", state.blindMode);
        $("#btn-blind")?.setAttribute("aria-pressed", String(state.blindMode));
      }

      // Restore organized notes filter, mode, lesson & follow state before opening panel
      if (typeof saved.org === "string" && saved.org) {
        state.orgNotesFilter = saved.org;
      }
      state.orgNotesMode = saved.orgm === "lesson" ? "lesson" : "topic";
      state.orgNotesFollowLesson = Boolean(saved.orgf);
      if (state.orgNotesFollowLesson) {
        state.orgNotesLesson = validLesson;
      } else if (typeof saved.orgl === "string" && saved.orgl) {
        state.orgNotesLesson = saved.orgl;
      } else {
        state.orgNotesLesson = validLesson;
      }

      // Restore sidebar panel & open/collapsed state (TOC is now a topbar dropdown)
      const allowedPanels = ["mistakes", "notes", "organized-notes"];
      const hasValidDrawer = allowedPanels.includes(saved.panel);
      const targetPanel = hasValidDrawer ? saved.panel : "notes";
      const ws = $("#workspace");
      if (!hasValidDrawer || saved.sb === false) {
        state.activeSidebarPanel = targetPanel;
        const titles = { mistakes: "错题本", notes: "本课笔记", "organized-notes": "整理版笔记" };
        const titleEl = $("#sidebar-drawer-title");
        if (titleEl) titleEl.textContent = titles[targetPanel] || "侧边栏";
        $$(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${targetPanel}`));
        ws?.classList.add("sidebar-collapsed");
      } else {
        switchSidebarTab(targetPanel);
      }

      // Restore standalone full-screen view if any
      const targetView = saved.view || "textbook";
      if (targetView === "vocab") {
        if (saved.vtab === "list" || saved.vtab === "practice") state.vocabStudioTab = saved.vtab;
        await openVocabStudio();
      } else if (targetView === "org_full") {
        await openOrgNotesFullMode();
      } else if (targetView === "daily_plan") {
        await openDailyPlan();
      } else if (targetView === "tcf") {
        if (saved.ttab === "srs" || saved.ttab === "eo") state.tcfTab = saved.ttab;
        await openTcfSprint();
      } else if (targetView === "ai_reading") {
        await openAiReadingStudio();
      } else if (targetView === "translation") {
        state.translationTrack = saved.trtab === "phrase" ? "phrase" : "sentence";
        await openTranslationStudio();
      } else if (targetView === "dictation") {
        if (["pronouns", "verbs", "phrases"].includes(saved.dtab)) state.dictationTab = saved.dtab;
        if (saved.dl && /^L\d{2}$/.test(saved.dl)) state.dictationPhraseLesson = saved.dl;
        await openDictationStudio();
      } else if (targetView === "phrasebook") {
        if (saved.pbl && /^L\d{2}$/.test(saved.pbl)) state.phrasebookLesson = saved.pbl;
        state.phrasebookView = saved.pbv === "card" ? "card" : "list";
        await openPhrasebookStudio();
      } else if (targetView === "drills") {
        openDrillsHub();
      } else if (saved.scan) {
        setScanOpen(true, state.currentPageIdx);
      }
    }
  } finally {
    isApplyingHashState = false;
  }
}

/* ==================== Module: Verb Conjugation & Pronoun Dictation Studio (变位与代词默写) ==================== */
const DICTATION_PERSONS = [
  { key: "1s", label: "je", elidedLabel: "j'", zh: "我", pronLabel: "1. 我 (je)" },
  { key: "2s", label: "tu", elidedLabel: "tu", zh: "你", pronLabel: "2. 你 (tu)" },
  { key: "3s", label: "il / elle / on", elidedLabel: "il / elle / on", zh: "他/她", pronLabel: "3. 他 / 她 (il / elle)" },
  { key: "1p", label: "nous", elidedLabel: "nous", zh: "我们", pronLabel: "4. 我们 (nous)" },
  { key: "2p", label: "vous", elidedLabel: "vous", zh: "您/你们", pronLabel: "5. 您 / 你们 (vous)" },
  { key: "3p", label: "ils / elles", elidedLabel: "ils / elles", zh: "他们/她们", pronLabel: "6. 他们 / 她们 (ils / elles)" },
];

const DICTATION_VERBS_CORE = [
  { id: "etre", inf: "être", zh: "是 / 在", elide1s: false, forms: ["suis", "es", "est", "sommes", "êtes", "sont"] },
  { id: "aller", inf: "aller", zh: "去 / 将要", elide1s: false, forms: ["vais", "vas", "va", "allons", "allez", "vont"] },
  { id: "avoir", inf: "avoir", zh: "有 / 助动词", elide1s: true, forms: ["ai", "as", "a", "avons", "avez", "ont"] },
  { id: "faire", inf: "faire", zh: "做 / 天气", elide1s: false, forms: ["fais", "fais", "fait", "faisons", "faites", "font"] },
  { id: "prendre", inf: "prendre", zh: "乘 / 拿 / 吃喝", elide1s: false, forms: ["prends", "prends", "prend", "prenons", "prenez", "prennent"] },
  { id: "partir", inf: "partir", zh: "离开 / 出发", elide1s: false, forms: ["pars", "pars", "part", "partons", "partez", "partent"] },
];

const DICTATION_VERBS_EXTRA = [
  { id: "voir", inf: "voir", zh: "看见", elide1s: false, forms: ["vois", "vois", "voit", "voyons", "voyez", "voient"] },
  { id: "lire", inf: "lire", zh: "阅读", elide1s: false, forms: ["lis", "lis", "lit", "lisons", "lisez", "lisent"] },
  { id: "ecrire", inf: "écrire", zh: "写", elide1s: true, forms: ["écris", "écris", "écrit", "écrivons", "écrivez", "écrivent"] },
  { id: "venir", inf: "venir", zh: "来", elide1s: false, forms: ["viens", "viens", "vient", "venons", "venez", "viennent"] },
  { id: "boire", inf: "boire", zh: "喝", elide1s: false, forms: ["bois", "bois", "boit", "buvons", "buvez", "boivent"] },
  { id: "pouvoir", inf: "pouvoir", zh: "能够", elide1s: false, forms: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"] },
];

const DICTATION_PRONOUN_GROUPS = [
  {
    id: "sujet",
    title: "主语人称代词（Sujets）",
    rule: "作句子主语，放在变位动词前；第 3 人称区分阳/阴性",
    example_fr: "Je suis à Vancouver, nous habitons ici et ils travaillent à Paris.",
    example_zh: "我在温哥华，我们住这儿，他们在巴黎工作。",
    slots: [
      { key: "1s", display: "je", accepted: ["je", "j'"], placeholder: "如 je" },
      { key: "2s", display: "tu", accepted: ["tu"], placeholder: "如 tu" },
      { key: "3s", display: "il / elle", dual: ["il", "elle"], optionalExtras: ["on"], placeholder: "阳 / 阴（如 xx / yy）" },
      { key: "1p", display: "nous", accepted: ["nous"], placeholder: "如 nous" },
      { key: "2p", display: "vous", accepted: ["vous"], placeholder: "如 vous" },
      { key: "3p", display: "ils / elles", dual: ["ils", "elles"], placeholder: "阳 / 阴（如 xx / yy）" },
    ],
  },
  {
    id: "tonique",
    title: "重读人称代词（Toniques）",
    rule: "用于介词后（avec / chez / pour）、句首强调、C'est 后或无动词简答",
    example_fr: "Moi, je viens avec toi, et on va chez lui ou chez eux.",
    example_zh: "我跟你一起去，我们去他家或他们家。",
    slots: [
      { key: "1s", display: "moi", accepted: ["moi"], placeholder: "重读形式" },
      { key: "2s", display: "toi", accepted: ["toi"], placeholder: "重读形式" },
      { key: "3s", display: "lui / elle", dual: ["lui", "elle"], placeholder: "阳 / 阴（如 xx / yy）" },
      { key: "1p", display: "nous", accepted: ["nous"], placeholder: "重读形式" },
      { key: "2p", display: "vous", accepted: ["vous"], placeholder: "重读形式" },
      { key: "3p", display: "eux / elles", dual: ["eux", "elles"], placeholder: "阳 / 阴（如 xx / yy）" },
    ],
  },
  {
    id: "reflechi",
    title: "自反代词（Réfléchis）",
    rule: "用于代词式动词（如 se lever / se laver），元音或哑音 h 前省音为 m' / t' / s'",
    example_fr: "Je me lève tôt, tu te laves, elle se repose et nous nous promenons.",
    example_zh: "我早起，你洗漱，她休息，我们散步。",
    slots: [
      { key: "1s", display: "me (m')", accepted: ["me", "m'", "me/m'", "me (m')"], placeholder: "自反代词" },
      { key: "2s", display: "te (t')", accepted: ["te", "t'", "te/t'", "te (t')"], placeholder: "自反代词" },
      { key: "3s", display: "se (s')", accepted: ["se", "s'", "se/s'", "se (s')"], placeholder: "男女通用" },
      { key: "1p", display: "nous", accepted: ["nous"], placeholder: "自反代词" },
      { key: "2p", display: "vous", accepted: ["vous"], placeholder: "自反代词" },
      { key: "3p", display: "se (s')", accepted: ["se", "s'", "se/s'", "se (s')"], placeholder: "男女通用" },
    ],
  },
  {
    id: "cod",
    title: "直接宾语代词（COD）",
    rule: "直接替代动词后的宾语（不带介词），放在变位动词前面",
    example_fr: "Tu connais Paul et Marie ? — Oui, je le connais, je la vois souvent et je les aime bien.",
    example_zh: "你认识保罗和玛丽吗？——认识，我认识他，常常见到她，也很喜欢他们。",
    slots: [
      { key: "1s", display: "me (m')", accepted: ["me", "m'", "me/m'", "me (m')"], placeholder: "直接宾语" },
      { key: "2s", display: "te (t')", accepted: ["te", "t'", "te/t'", "te (t')"], placeholder: "直接宾语" },
      { key: "3s", display: "le / la", dual: ["le", "la"], optionalExtras: ["l'"], placeholder: "阳 / 阴（如 xx / yy）" },
      { key: "1p", display: "nous", accepted: ["nous"], placeholder: "直接宾语" },
      { key: "2p", display: "vous", accepted: ["vous"], placeholder: "直接宾语" },
      { key: "3p", display: "les", accepted: ["les"], placeholder: "复数男女通用" },
    ],
  },
  {
    id: "coi",
    title: "间接宾语代词（COI · 代 à + 人）",
    rule: "替代「à + 人」（如 parler à / offrir à / rendre visite à），第 3 人称男女通用！",
    example_fr: "Je lui parle souvent, tu lui offres un cadeau et je leur rends visite chaque samedi.",
    example_zh: "我常跟他/她说话，你送他/她礼物，我每周六看望他们/她们。",
    slots: [
      { key: "1s", display: "me (m')", accepted: ["me", "m'", "me/m'", "me (m')"], placeholder: "间接宾语" },
      { key: "2s", display: "te (t')", accepted: ["te", "t'", "te/t'", "te (t')"], placeholder: "间接宾语" },
      { key: "3s", display: "lui", accepted: ["lui"], placeholder: "单数男女通用" },
      { key: "1p", display: "nous", accepted: ["nous"], placeholder: "间接宾语" },
      { key: "2p", display: "vous", accepted: ["vous"], placeholder: "间接宾语" },
      { key: "3p", display: "leur", accepted: ["leur"], placeholder: "复数男女通用" },
    ],
  },
];

const DT_BACKTICK_CYCLE = {
  e: ["é", "è", "ê", "ë", "e"],
  a: ["à", "â", "a"],
  c: ["ç", "c"],
  u: ["ù", "û", "ü", "u"],
  o: ["ô", "œ", "o"],
  i: ["î", "ï", "i"],
};
const DT_BACKTICK_LOOKUP = {};
Object.values(DT_BACKTICK_CYCLE).forEach((arr) => {
  arr.forEach((ch, idx) => {
    DT_BACKTICK_LOOKUP[ch] = arr[(idx + 1) % arr.length];
    DT_BACKTICK_LOOKUP[ch.toUpperCase()] = arr[(idx + 1) % arr.length].toUpperCase();
  });
});

function dtStripAccents(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function dtNormText(str) {
  return String(str || "")
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function getActiveDictationVerbs() {
  const base = state.dictationIncludeExtraVerbs
    ? [...DICTATION_VERBS_CORE, ...DICTATION_VERBS_EXTRA]
    : [...DICTATION_VERBS_CORE];
  if (!state.dictationOnlyWrongCards) return base;
  const stats = state.dictationHistory?.cell_stats || {};
  const wrongIds = new Set(
    Object.values(stats)
      .filter((s) => s.module === "verbs" && (s.wrong_count || 0) > 0)
      .map((s) => s.card_id)
  );
  const filtered = base.filter((v) => wrongIds.has(v.id));
  return filtered.length ? filtered : base;
}

function getActiveDictationPronouns() {
  const base = [...DICTATION_PRONOUN_GROUPS];
  if (!state.dictationOnlyWrongCards) return base;
  const stats = state.dictationHistory?.cell_stats || {};
  const wrongIds = new Set(
    Object.values(stats)
      .filter((s) => s.module === "pronouns" && (s.wrong_count || 0) > 0)
      .map((s) => s.card_id)
  );
  const filtered = base.filter((g) => wrongIds.has(g.id));
  return filtered.length ? filtered : base;
}

function gradeVerbCell(rawInput, expected, personKey) {
  let s = dtNormText(rawInput);
  if (!s) return { ok: false, reason: "未填写" };
  const subjStripMap = {
    "1s": /^(?:je\s+|j'\s*)/,
    "2s": /^tu\s+/,
    "3s": /^(?:il\/elle\/on|il\/elle|il|elle|on)\s+/,
    "1p": /^nous\s+/,
    "2p": /^vous\s+/,
    "3p": /^(?:ils\/elles|ils|elles)\s+/,
  };
  const rx = subjStripMap[personKey];
  if (rx) s = s.replace(rx, "").trim();
  const exp = dtNormText(expected);
  if (s === exp) return { ok: true, reason: "" };
  if (dtStripAccents(s) === dtStripAccents(exp)) {
    return { ok: false, reason: "重音符号有误" };
  }
  return { ok: false, reason: "拼写/变位有误" };
}

function gradePronounCell(rawInput, slot) {
  const s = dtNormText(rawInput);
  if (!s) return { ok: false, reason: "未填写" };
  if (Array.isArray(slot.dual) && slot.dual.length === 2) {
    const tokens = s
      .split(/[\s/,，、;；()（）]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const allowed = new Set([...slot.dual, ...(slot.optionalExtras || [])]);
    const hasFirst = tokens.includes(slot.dual[0]);
    const hasSecond = tokens.includes(slot.dual[1]);
    const allValid = tokens.length > 0 && tokens.every((t) => allowed.has(t));
    if (hasFirst && hasSecond && allValid) {
      return { ok: true, reason: "" };
    }
    if ((hasFirst || hasSecond) && allValid) {
      const missing = hasFirst ? slot.dual[1] : slot.dual[0];
      return { ok: false, reason: `还需补全「${missing}」` };
    }
    return { ok: false, reason: "代词有误" };
  }
  const accepted = (slot.accepted || []).map((x) => dtNormText(x));
  if (accepted.includes(s)) return { ok: true, reason: "" };
  const compact = s.replace(/\s+/g, "");
  if (accepted.some((a) => a.replace(/\s+/g, "") === compact)) return { ok: true, reason: "" };
  if (accepted.some((a) => dtStripAccents(a) === dtStripAccents(s))) {
    return { ok: false, reason: "重音/符号有误" };
  }
  return { ok: false, reason: "代词有误" };
}

async function fetchDictationHistory() {
  try {
    const res = await fetch("/api/dictation/history");
    const data = await res.json();
    if (data && data.ok) {
      state.dictationHistory = {
        attempts: Array.isArray(data.attempts) ? data.attempts : [],
        cell_stats: data.cell_stats && typeof data.cell_stats === "object" ? data.cell_stats : {},
      };
    }
  } catch (err) {
    console.warn("Failed to load dictation history:", err);
  }
}

async function fetchDictationPhrases() {
  try {
    const res = await fetch("/api/dictation/phrases");
    const data = await res.json();
    if (data && data.ok && Array.isArray(data.lessons)) {
      state.dictationPhrasesLessons = data.lessons;
      const validIds = new Set(data.lessons.map((l) => l.id));
      if (!state.dictationPhraseLesson || !validIds.has(state.dictationPhraseLesson)) {
        if (state.currentLessonId && validIds.has(state.currentLessonId)) {
          state.dictationPhraseLesson = state.currentLessonId;
        } else if (data.lessons.length) {
          state.dictationPhraseLesson = data.lessons[data.lessons.length - 1].id;
        }
      }
    }
  } catch (err) {
    console.warn("Failed to load dictation phrases:", err);
  }
}

function getActiveDictationPhraseLessonObj() {
  const lessons = state.dictationPhrasesLessons || [];
  if (!lessons.length) return null;
  return lessons.find((l) => l.id === state.dictationPhraseLesson) || lessons[lessons.length - 1];
}

function getActiveDictationPhrases() {
  const lessonObj = getActiveDictationPhraseLessonObj();
  if (!lessonObj || !Array.isArray(lessonObj.phrases)) return [];
  const lid = lessonObj.id;
  const base = [...lessonObj.phrases];
  if (state.dictationOnlyWrongCards) {
    const stats = state.dictationHistory?.cell_stats || {};
    const filtered = base.filter((p) => (stats[`phrases:${lid}:${p.id}`]?.wrong_count || 0) > 0);
    if (filtered.length) return filtered;
  }
  const lim = Number(state.dictationPhraseLimit || 0);
  if (lim > 0 && base.length > lim) {
    let seed = (state.dictationPhraseSeed + 1) * 2654435761 + lid.charCodeAt(1) * 31 + lid.charCodeAt(2);
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const arr = [...base];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, lim);
  }
  return base;
}

function formatPhraseHintMask(fr) {
  return String(fr || "")
    .split(/(\s+)/)
    .map((tok) => {
      if (!tok || /^\s+$/.test(tok)) return tok;
      if (tok.length <= 2) return tok;
      const m = tok.match(/^([A-Za-zÀ-ÖØ-öø-ÿŒœ]['’])([A-Za-zÀ-ÖØ-öø-ÿŒœ])(.*)$/);
      if (m) {
        return m[1] + m[2] + m[3].replace(/[A-Za-zÀ-ÖØ-öø-ÿŒœ]/g, "_");
      }
      return tok[0] + tok.slice(1).replace(/[A-Za-zÀ-ÖØ-öø-ÿŒœ]/g, "_");
    })
    .join("");
}

function dtNormPhrase(str) {
  return dtNormText(str)
    .replace(/œ/g, "oe")
    .replace(/\bquelque\s+chose\b/g, "qch")
    .replace(/\bqqch\.?\b/g, "qch")
    .replace(/\bqch\./g, "qch")
    .replace(/\bquelqu'un\b/g, "qn")
    .replace(/\bqqn\.?\b/g, "qn")
    .replace(/\bqn\./g, "qn")
    .replace(/[.!?…]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function gradePhraseCell(rawInput, phraseItem) {
  const s = dtNormPhrase(rawInput);
  if (!s) return { ok: false, reason: "未填写" };
  const candidates = [phraseItem.fr, ...(phraseItem.accepted || [])]
    .filter(Boolean)
    .map((x) => dtNormPhrase(x));
  if (candidates.includes(s)) return { ok: true, reason: "" };
  const sNoAcc = dtStripAccents(s);
  if (candidates.some((c) => dtStripAccents(c) === sNoAcc)) {
    return { ok: false, reason: "重音符号有误" };
  }
  return { ok: false, reason: "拼写/搭配有误" };
}

async function submitDictationGrading(moduleName) {
  const inputsMap = state.dictationInputs[moduleName] || {};
  const resultsByCell = {};
  const mistakes = [];
  let score = 0;
  let total = 0;

  let submittedLessonId = "";
  if (moduleName === "verbs") {
    const verbs = getActiveDictationVerbs();
    for (const v of verbs) {
      DICTATION_PERSONS.forEach((p, idx) => {
        total += 1;
        const cellKey = `verbs:${v.id}:${p.key}`;
        const typed = String(inputsMap[cellKey] || "").trim();
        const expected = v.forms[idx];
        const ev = gradeVerbCell(typed, expected, p.key);
        const subj = p.key === "1s" && v.elide1s ? "j'" : p.label.split("/")[0].trim() + " ";
        const speakText = p.key === "1s" && v.elide1s ? `j'${expected}` : `${subj}${expected}`;
        resultsByCell[cellKey] = { ok: ev.ok, reason: ev.reason, expected, typed, speakText };
        if (ev.ok) {
          score += 1;
        } else {
          mistakes.push({
            cell_key: cellKey,
            card_id: v.id,
            card_label: v.inf,
            person_label: p.key === "1s" && v.elide1s ? "j'" : p.label,
            typed,
            expected,
            reason: ev.reason,
          });
        }
      });
    }
  } else if (moduleName === "pronouns") {
    const groups = getActiveDictationPronouns();
    for (const g of groups) {
      g.slots.forEach((slot, idx) => {
        total += 1;
        const p = DICTATION_PERSONS[idx];
        const cellKey = `pronouns:${g.id}:${slot.key}`;
        const typed = String(inputsMap[cellKey] || "").trim();
        const ev = gradePronounCell(typed, slot);
        resultsByCell[cellKey] = {
          ok: ev.ok,
          reason: ev.reason,
          expected: slot.display,
          typed,
          speakText: slot.dual ? slot.dual.join(", ") : slot.display.replace(/\s*\([^)]*\)/g, ""),
        };
        if (ev.ok) {
          score += 1;
        } else {
          mistakes.push({
            cell_key: cellKey,
            card_id: g.id,
            card_label: g.title.split("（")[0],
            person_label: p.pronLabel,
            typed,
            expected: slot.display,
            reason: ev.reason,
          });
        }
      });
    }
  } else if (moduleName === "phrases") {
    const lessonObj = getActiveDictationPhraseLessonObj();
    const lid = lessonObj?.id || "";
    submittedLessonId = lid;
    const phrases = getActiveDictationPhrases();
    for (const item of phrases) {
      total += 1;
      const cellKey = `phrases:${lid}:${item.id}`;
      const typed = String(inputsMap[cellKey] || "").trim();
      const ev = gradePhraseCell(typed, item);
      const speakText = item.fr.replace(/\bqq?ch\.?\b/gi, "quelque chose").replace(/\bqq?n\.?\b/gi, "quelqu'un");
      resultsByCell[cellKey] = {
        ok: ev.ok,
        reason: ev.reason,
        expected: item.fr,
        typed,
        speakText,
      };
      if (ev.ok) {
        score += 1;
      } else {
        mistakes.push({
          cell_key: cellKey,
          card_id: lid,
          card_label: lid,
          person_label: item.zh,
          typed,
          expected: item.fr,
          reason: ev.reason,
        });
      }
    }
  }

  if (total === 0) {
    showToast("当前没有可批改的条目");
    return;
  }

  let savedAttempt = null;
  try {
    const res = await fetch("/api/dictation/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ module: moduleName, lesson_id: submittedLessonId, score, total, mistakes }),
    });
    const data = await res.json();
    if (data && data.ok) {
      savedAttempt = data.attempt;
      state.dictationHistory = {
        attempts: data.attempts || [],
        cell_stats: data.cell_stats || {},
      };
      if (savedAttempt?.id) {
        state.dictationExpandedAttempts[savedAttempt.id] = true;
      }
    }
  } catch (err) {
    console.warn("Failed to submit dictation result:", err);
  }

  state.dictationLastResult[moduleName] = {
    roundNo: savedAttempt?.round_no || 1,
    score,
    total,
    accuracy: total ? Math.round((score * 100) / total) : 0,
    mistakesCount: mistakes.length,
    resultsByCell,
  };
  renderDictationStudioPane();
  showToast(
    mistakes.length === 0
      ? `🎉 全对！${score}/${total}（100%）`
      : `已完成批改：${score}/${total} 正确，已记录 ${mistakes.length} 处错题`
  );
}

async function deleteDictationAttempt(aid) {
  if (!aid) return;
  try {
    const res = await fetch(`/api/dictation/history/${encodeURIComponent(aid)}`, { method: "DELETE" });
    const data = await res.json();
    if (data && data.ok) {
      state.dictationHistory = {
        attempts: data.attempts || [],
        cell_stats: data.cell_stats || {},
      };
      renderDictationStudioPane();
      showToast("已删除该次默写记录");
    }
  } catch (_) {
    showToast("删除失败");
  }
}

async function openDictationStudio() {
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  cleanupTranslationStudio();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  cleanupPhrasebookStudio();
  state.orgNotesFullMode = false;
  state.dictationMode = true;
  syncLeftNavRail();

  $("#reader-content").innerHTML = `<div class="loading-state">正在加载默写工作台…</div>`;
  await Promise.all([fetchDictationHistory(), fetchDictationPhrases()]);
  if (state.dictationMode) {
    renderDictationStudioPane();
    $("#reader-pane").scrollTop = 0;
    persistViewState();
  }
}

function renderDictationStudioPane() {
  if (!state.dictationMode) return;
  const root = $("#reader-content");
  if (!root) return;

  const tab = ["pronouns", "phrases"].includes(state.dictationTab) ? state.dictationTab : "verbs";
  const tabTitleMap = { verbs: "动词变位", pronouns: "代词默写", phrases: "每课短语默写" };
  const tabLabel = tabTitleMap[tab] || "动词变位";
  const stats = state.dictationHistory?.cell_stats || {};
  const allAttempts = state.dictationHistory?.attempts || [];
  const modAttempts = allAttempts.filter((a) => a.module === tab);
  const modWeakCells = Object.values(stats)
    .filter((cs) => cs.module === tab && (cs.wrong_count || 0) > 0)
    .sort((a, b) => (b.wrong_count || 0) - (a.wrong_count || 0) || (b.last_wrong_round || 0) - (a.last_wrong_round || 0));

  const inputsMap = state.dictationInputs[tab] || {};
  const lastRes = state.dictationLastResult[tab];

  const accentBarHtml = ["é", "è", "ê", "à", "ç", "ù", "û", "ô", "î", "œ"]
    .map((ch) => `<button class="tr-accent-btn dt-accent-btn" data-dt-char="${ch}" type="button" title="插入 ${ch}">${ch}</button>`)
    .join("");

  const resultBannerHtml = lastRes
    ? `<div class="dt-result-banner ${lastRes.mistakesCount === 0 ? "perfect" : "has-err"}">
        <div class="dt-res-main">
          <strong>${tabLabel} · 第 ${lastRes.roundNo} 次批改结果：</strong>
          <span class="dt-res-score">${lastRes.score} / ${lastRes.total}（${lastRes.accuracy}%）</span>
          ${
            lastRes.mistakesCount === 0
              ? `<span class="dt-res-tag ok">🎉 全部正确！</span>`
              : `<span class="dt-res-tag err">错 ${lastRes.mistakesCount} 处（已自动记入下方错题红榜）</span>`
          }
        </div>
        <button id="dt-retry-wrong-now" class="mini-btn" type="button">🔄 清空本模块重默</button>
      </div>`
    : "";

  const phraseLessons = state.dictationPhrasesLessons || [];
  const activePhraseLesson = getActiveDictationPhraseLessonObj();
  let phraseBarHtml = "";
  if (tab === "phrases") {
    const curIdx = activePhraseLesson ? phraseLessons.findIndex((l) => l.id === activePhraseLesson.id) : -1;
    const totalInLesson = activePhraseLesson?.count || 0;
    const lim = Number(state.dictationPhraseLimit || 0);
    const isLimited = lim > 0 && totalInLesson > lim && !state.dictationOnlyWrongCards;
    phraseBarHtml = `
      <div class="dt-phrase-bar">
        <div class="dt-phrase-bar-left">
          <span class="tr-gen-label">选择课次</span>
          <button id="dt-phrase-prev" class="mini-btn" type="button"${curIdx <= 0 ? " disabled" : ""}>‹ 上一课</button>
          <select id="dt-phrase-lesson" class="tr-select tr-select-sm dt-phrase-select" aria-label="选择短语默写课次">
            ${phraseLessons
              .map((l) => {
                const sel = activePhraseLesson && l.id === activePhraseLesson.id ? " selected" : "";
                const zh = l.title_zh ? ` · ${l.title_zh}` : "";
                return `<option value="${escapeHtml(l.id)}"${sel}>${escapeHtml(l.id + zh)}（${l.count} 条）</option>`;
              })
              .join("")}
          </select>
          <button id="dt-phrase-next" class="mini-btn" type="button"${curIdx < 0 || curIdx >= phraseLessons.length - 1 ? " disabled" : ""}>下一课 ›</button>
        </div>
        <div class="dt-phrase-bar-right">
          ${
            totalInLesson > 15
              ? `<button id="dt-phrase-limit-toggle" class="dt-filter-btn${lim === 0 ? " active" : ""}" type="button" title="切换精练 15 条或默写本课全部短语">${lim === 0 ? `本课全部 (${totalInLesson})` : `精练 15 / ${totalInLesson} 条`}</button>`
              : `<span class="dt-phrase-cnt-tag">共 ${totalInLesson} 条</span>`
          }
          ${isLimited ? `<button id="dt-phrase-shuffle" class="mini-btn" type="button" title="重新随机抽取 15 条">🔀 换一批</button>` : ""}
        </div>
      </div>`;
  }

  let cardsHtml = "";
  if (tab === "verbs") {
    const verbs = getActiveDictationVerbs();
    cardsHtml = verbs
      .map((v) => {
        const cardWrongTotal = DICTATION_PERSONS.reduce((acc, p) => {
          const cs = stats[`verbs:${v.id}:${p.key}`];
          return acc + (cs?.wrong_count || 0);
        }, 0);
        const rowsHtml = DICTATION_PERSONS.map((p) => {
          const cellKey = `verbs:${v.id}:${p.key}`;
          const val = inputsMap[cellKey] || "";
          const cellRes = lastRes?.resultsByCell?.[cellKey];
          const cs = stats[cellKey];
          const personDisp = p.key === "1s" && v.elide1s ? "j'" : p.label;
          const warnTip = cs?.wrong_count
            ? `曾在第 ${(cs.wrong_rounds || []).map((r) => r.round_no).slice(0, 5).join("、")} 次出错${cs.last_typed ? `（上次写成：${cs.last_typed}）` : ""}`
            : "";
          const cls = cellRes ? (cellRes.ok ? " is-ok" : " is-wrong") : "";
          const fbHtml = cellRes
            ? cellRes.ok
              ? `<div class="dt-cell-fb ok"><span>✓</span><button class="dt-mini-speak" data-dt-speak="${escapeHtml(cellRes.speakText)}" type="button" title="听发音">🔊</button></div>`
              : `<div class="dt-cell-fb err"><span>✗ ${escapeHtml(cellRes.reason)} → <strong>${escapeHtml(cellRes.expected)}</strong></span><button class="dt-mini-speak" data-dt-speak="${escapeHtml(cellRes.speakText)}" type="button" title="听发音">🔊</button></div>`
            : "";
          return `
            <div class="dt-row">
              <label class="dt-person-label" for="dt-inp-${escapeHtml(cellKey)}">${escapeHtml(personDisp)}</label>
              <div class="dt-input-wrap">
                <input id="dt-inp-${escapeHtml(cellKey)}" class="dt-input${cls}" data-dt-key="${escapeHtml(cellKey)}" type="text" value="${escapeHtml(val)}" placeholder="填写变位…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
                ${cs?.wrong_count && !cellRes ? `<span class="dt-cell-warn" title="${escapeHtml(warnTip)}">曾错 ${cs.wrong_count} 次</span>` : ""}
              </div>
              ${fbHtml}
            </div>`;
        }).join("");
        return `
          <div class="dt-card">
            <div class="dt-card-head">
              <div class="dt-card-title-wrap">
                <span class="dt-verb-inf">${escapeHtml(v.inf)}</span>
                <span class="dt-verb-zh">${escapeHtml(v.zh)}</span>
              </div>
              <div class="dt-card-head-right">
                ${cardWrongTotal > 0 ? `<span class="dt-card-err-pill">历史错 ${cardWrongTotal} 次</span>` : ""}
                <button class="dt-mini-speak" data-dt-speak="${escapeHtml(v.inf)}" type="button" title="听原形发音">🔊</button>
              </div>
            </div>
            <div class="dt-rows">${rowsHtml}</div>
          </div>`;
      })
      .join("");
  } else if (tab === "pronouns") {
    const groups = getActiveDictationPronouns();
    cardsHtml = groups
      .map((g) => {
        const cardWrongTotal = g.slots.reduce((acc, sl) => {
          const cs = stats[`pronouns:${g.id}:${sl.key}`];
          return acc + (cs?.wrong_count || 0);
        }, 0);
        const rowsHtml = g.slots
          .map((sl, idx) => {
            const p = DICTATION_PERSONS[idx];
            const cellKey = `pronouns:${g.id}:${sl.key}`;
            const val = inputsMap[cellKey] || "";
            const cellRes = lastRes?.resultsByCell?.[cellKey];
            const cs = stats[cellKey];
            const warnTip = cs?.wrong_count
              ? `曾在第 ${(cs.wrong_rounds || []).map((r) => r.round_no).slice(0, 5).join("、")} 次出错${cs.last_typed ? `（上次写成：${cs.last_typed}）` : ""}`
              : "";
            const cls = cellRes ? (cellRes.ok ? " is-ok" : " is-wrong") : "";
            const fbHtml = cellRes
              ? cellRes.ok
                ? `<div class="dt-cell-fb ok"><span>✓ ${escapeHtml(cellRes.expected)}</span><button class="dt-mini-speak" data-dt-speak="${escapeHtml(cellRes.speakText)}" type="button" title="听发音">🔊</button></div>`
                : `<div class="dt-cell-fb err"><span>✗ ${escapeHtml(cellRes.reason)} → <strong>${escapeHtml(cellRes.expected)}</strong></span><button class="dt-mini-speak" data-dt-speak="${escapeHtml(cellRes.speakText)}" type="button" title="听发音">🔊</button></div>`
              : "";
            return `
              <div class="dt-row dt-row-pron">
                <label class="dt-person-label dt-pron-label" for="dt-inp-${escapeHtml(cellKey)}">${escapeHtml(p.pronLabel)}</label>
                <div class="dt-input-wrap">
                  <input id="dt-inp-${escapeHtml(cellKey)}" class="dt-input${cls}" data-dt-key="${escapeHtml(cellKey)}" type="text" value="${escapeHtml(val)}" placeholder="${escapeHtml(sl.placeholder || "填写代词…")}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
                  ${cs?.wrong_count && !cellRes ? `<span class="dt-cell-warn" title="${escapeHtml(warnTip)}">曾错 ${cs.wrong_count} 次</span>` : ""}
                </div>
                ${fbHtml}
              </div>`;
          })
          .join("");
        return `
          <div class="dt-card dt-card-pron">
            <div class="dt-card-head">
              <div class="dt-card-title-wrap">
                <span class="dt-verb-inf">${escapeHtml(g.title)}</span>
              </div>
              <div class="dt-card-head-right">
                ${cardWrongTotal > 0 ? `<span class="dt-card-err-pill">历史错 ${cardWrongTotal} 次</span>` : ""}
              </div>
            </div>
            <div class="dt-pron-rule">${escapeHtml(g.rule)}</div>
            <div class="dt-example-box">
              <div class="dt-ex-fr-row">
                <span class="dt-ex-fr">${escapeHtml(g.example_fr)}</span>
                <button class="dt-mini-speak" data-dt-speak="${escapeHtml(g.example_fr)}" type="button" title="听例句发音">🔊</button>
              </div>
              <div class="dt-ex-zh">${escapeHtml(g.example_zh)}</div>
            </div>
            <div class="dt-rows">${rowsHtml}</div>
          </div>`;
      })
      .join("");
  } else {
    const lid = activePhraseLesson?.id || "";
    const phrases = getActiveDictationPhrases();
    if (!phrases.length) {
      cardsHtml = `<div class="dt-panel dt-panel-empty">当前课次暂无可默写短语，请在上方切换其他课次，或在课文笔记中补充常用短语。</div>`;
    } else {
      cardsHtml = phrases
        .map((item, idx) => {
          const cellKey = `phrases:${lid}:${item.id}`;
          const val = inputsMap[cellKey] || "";
          const cellRes = lastRes?.resultsByCell?.[cellKey];
          const cs = stats[cellKey];
          const hintOpen = Boolean(state.dictationPhraseHints[cellKey]);
          const warnTip = cs?.wrong_count
            ? `曾在第 ${(cs.wrong_rounds || []).map((r) => r.round_no).slice(0, 5).join("、")} 次出错${cs.last_typed ? `（上次写成：${cs.last_typed}）` : ""}`
            : "";
          const cls = cellRes ? (cellRes.ok ? " is-ok" : " is-wrong") : "";
          const fbHtml = cellRes
            ? cellRes.ok
              ? `<div class="dt-cell-fb ok"><span>✓ ${escapeHtml(cellRes.expected)}</span><button class="dt-mini-speak" data-dt-speak="${escapeHtml(cellRes.speakText)}" type="button" title="听发音">🔊</button></div>`
              : `<div class="dt-cell-fb err"><span>✗ ${escapeHtml(cellRes.reason)} → <strong>${escapeHtml(cellRes.expected)}</strong></span><button class="dt-mini-speak" data-dt-speak="${escapeHtml(cellRes.speakText)}" type="button" title="听发音">🔊</button></div>`
            : "";
          return `
            <div class="dt-phrase-card">
              <div class="dt-phrase-top">
                <span class="dt-phrase-idx">${String(idx + 1).padStart(2, "0")}</span>
                <label class="dt-phrase-zh" for="dt-inp-${escapeHtml(cellKey)}">${escapeHtml(item.zh)}</label>
                <div class="dt-phrase-acts">
                  ${cs?.wrong_count && !cellRes ? `<span class="dt-cell-warn dt-phrase-warn" title="${escapeHtml(warnTip)}">曾错 ${cs.wrong_count} 次</span>` : ""}
                  <button class="dt-phrase-hint-btn${hintOpen ? " open" : ""}" data-dt-hint="${escapeHtml(cellKey)}" type="button" title="显示/隐藏首字母提示">💡</button>
                </div>
              </div>
              ${hintOpen && !cellRes ? `<div class="dt-phrase-mask">${escapeHtml(formatPhraseHintMask(item.fr))}</div>` : ""}
              <div class="dt-input-wrap">
                <input id="dt-inp-${escapeHtml(cellKey)}" class="dt-input${cls}" data-dt-key="${escapeHtml(cellKey)}" type="text" value="${escapeHtml(val)}" placeholder="默写法语短语…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
              </div>
              ${fbHtml}
            </div>`;
        })
        .join("");
    }
  }

  const weakPanelHtml = modWeakCells.length
    ? `<div class="dt-panel">
        <div class="dt-panel-head">
          <h3>🔥 高频错位红榜（${tabLabel} · 共 ${modWeakCells.length} 处）</h3>
          <span class="muted-hint">记住自己在第几次栽过的跟头，下次慢半秒写准</span>
        </div>
        <div class="dt-weak-grid">
          ${modWeakCells
            .slice(0, 18)
            .map((cs) => {
              const roundsStr = (cs.wrong_rounds || [])
                .map((r) => `第${r.round_no}次`)
                .slice(0, 6)
                .join("、");
              return `<div class="dt-weak-item">
                <div class="dt-weak-top">
                  <span class="dt-weak-title">${escapeHtml(cs.card_label)} · ${escapeHtml(cs.person_label)}</span>
                  <span class="dt-weak-cnt">错 ${cs.wrong_count} 次</span>
                </div>
                <div class="dt-weak-detail">
                  <span>正解：<strong>${escapeHtml(cs.expected)}</strong></span>
                  ${cs.last_typed ? `<span class="dt-weak-typed">上次写：<s>${escapeHtml(cs.last_typed)}</s></span>` : `<span class="dt-weak-typed">上次：未填</span>`}
                </div>
                <div class="dt-weak-rounds">出错轮次：${escapeHtml(roundsStr || `第${cs.last_wrong_round || 1}次`)}</div>
              </div>`;
            })
            .join("")}
        </div>
      </div>`
    : `<div class="dt-panel dt-panel-empty">暂无历史错位记录——完成首次批改后，错过的变位会自动沉淀在这里帮你加深印象。</div>`;

  const historyPanelHtml = modAttempts.length
    ? `<div class="dt-panel">
        <div class="dt-panel-head">
          <h3>📜 历次默写记录（${tabLabel} · 共 ${modAttempts.length} 次）</h3>
        </div>
        <div class="dt-hist-list">
          ${modAttempts
            .slice(0, 20)
            .map((a) => {
              const isOpen = Boolean(state.dictationExpandedAttempts[a.id]);
              const mList = Array.isArray(a.mistakes) ? a.mistakes : [];
              const detailHtml = mList.length
                ? `<div class="dt-hist-mistakes">
                    ${mList
                      .map(
                        (m) => `<div class="dt-hist-m-row">
                          <span class="dt-hist-m-loc">${escapeHtml(m.card_label)} · ${escapeHtml(m.person_label)}</span>
                          <span class="dt-hist-m-diff">${m.typed ? `<s>${escapeHtml(m.typed)}</s>` : `<span class="muted-hint">未填</span>`} → <strong>${escapeHtml(m.expected)}</strong></span>
                          <span class="dt-hist-m-reason">${escapeHtml(m.reason || "")}</span>
                        </div>`
                      )
                      .join("")}
                  </div>`
                : `<div class="dt-hist-perfect">🎉 本次全部正确，无错题！</div>`;
              return `<div class="dt-hist-card ${isOpen ? "is-open" : ""}">
                <div class="dt-hist-head">
                  <button class="dt-hist-toggle" data-dt-toggle-attempt="${escapeHtml(a.id)}" type="button">
                    <span class="dt-hist-caret">▶</span>
                    <strong>第 ${a.round_no} 次</strong>
                    ${a.lesson_id ? `<span class="dt-hist-lesson-pill">${escapeHtml(a.lesson_id)}</span>` : ""}
                    <span class="dt-hist-score ${mList.length === 0 ? "ok" : "err"}">${a.score}/${a.total}（${a.accuracy}%）</span>
                    <span class="dt-hist-cnt">${mList.length ? `错 ${mList.length} 处` : "全对"}</span>
                    <span class="dt-hist-time">${escapeHtml(a.timestamp || "")}</span>
                  </button>
                  <button class="tr-hist-del" data-dt-del-attempt="${escapeHtml(a.id)}" type="button" title="删除本次记录">✕</button>
                </div>
                <div class="dt-hist-body" ${isOpen ? "" : "hidden"}>${detailHtml}</div>
              </div>`;
            })
            .join("")}
        </div>
      </div>`
    : "";

  const verbsAttemptsCnt = allAttempts.filter((a) => a.module === "verbs").length;
  const pronounsAttemptsCnt = allAttempts.filter((a) => a.module === "pronouns").length;
  const phrasesAttemptsCnt = allAttempts.filter((a) => a.module === "phrases").length;

  root.innerHTML = `
    <section class="dt-shell">
      <div class="dt-header">
        <div class="dt-header-left">
          <h2>📝 默写</h2>
          <p class="dt-sub">动词变位 · 代词 · 每课短语三大独立模块各自批改，自动追踪历史错点 · 支持 <code>\`</code> 键快速切换重音（如 <code>e</code>+<code>\`</code>→<code>é/è/ê</code>）</p>
        </div>
        <div class="dt-header-right">
          <button id="dt-exit-btn" class="tr-btn-sec" type="button">← 返回课文</button>
        </div>
      </div>

      <div class="dt-tabs" role="tablist" aria-label="默写模块切换">
        <button class="dt-tab-btn${tab === "verbs" ? " active" : ""}" data-dt-tab="verbs" type="button" role="tab" aria-selected="${tab === "verbs" ? "true" : "false"}">
          <span>1. 动词变位默写</span>
          <span class="dt-tab-badge">6 核心动词${verbsAttemptsCnt ? ` · 已练 ${verbsAttemptsCnt} 次` : ""}</span>
        </button>
        <button class="dt-tab-btn${tab === "pronouns" ? " active" : ""}" data-dt-tab="pronouns" type="button" role="tab" aria-selected="${tab === "pronouns" ? "true" : "false"}">
          <span>2. 代词默写（例句 + 6 人称）</span>
          <span class="dt-tab-badge">5 大类${pronounsAttemptsCnt ? ` · 已练 ${pronounsAttemptsCnt} 次` : ""}</span>
        </button>
        <button class="dt-tab-btn${tab === "phrases" ? " active" : ""}" data-dt-tab="phrases" type="button" role="tab" aria-selected="${tab === "phrases" ? "true" : "false"}">
          <span>3. 每课短语默写</span>
          <span class="dt-tab-badge">${phraseLessons.length} 课${phrasesAttemptsCnt ? ` · 已练 ${phrasesAttemptsCnt} 次` : ""}</span>
        </button>
      </div>

      ${phraseBarHtml}

      <div class="dt-toolbar">
        <div class="dt-tool-left">
          ${accentBarHtml}
          ${
            tab === "verbs"
              ? `<label class="dt-check-pill"><input id="dt-extra-verbs" type="checkbox"${state.dictationIncludeExtraVerbs ? " checked" : ""} /> 含 L14–L21 进阶 6 动词</label>`
              : ""
          }
          <button id="dt-only-wrong" class="dt-filter-btn${state.dictationOnlyWrongCards ? " active" : ""}" type="button" title="只显示历史上错过至少一次的卡片">⚡ 只重默错过的</button>
        </div>
        <div class="dt-tool-right">
          <button id="dt-clear-btn" class="tr-btn-sec" type="button">🔄 清空重写</button>
          <button id="dt-grade-btn" class="tr-btn-primary dt-grade-btn" type="button">✅ ${tab === "verbs" ? "批改动词默写" : tab === "pronouns" ? "批改代词默写" : "批改短语默写"}</button>
        </div>
      </div>

      ${resultBannerHtml}

      <div class="${tab === "phrases" ? "dt-phrase-grid" : `dt-grid ${tab === "pronouns" ? "dt-grid-pron" : ""}`}">
        ${cardsHtml}
      </div>

      ${weakPanelHtml}
      ${historyPanelHtml}
    </section>
  `;

  // Bind events
  $("#dt-exit-btn")?.addEventListener("click", () => exitAllStudiosToTextbook());

  root.querySelectorAll("[data-dt-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = ["pronouns", "phrases"].includes(btn.dataset.dtTab) ? btn.dataset.dtTab : "verbs";
      if (state.dictationTab !== next) {
        state.dictationTab = next;
        state.dictationOnlyWrongCards = false;
        renderDictationStudioPane();
        persistViewState();
      }
    });
  });

  const switchPhraseLesson = (lid) => {
    if (!lid || lid === state.dictationPhraseLesson) return;
    state.dictationPhraseLesson = lid;
    state.dictationLastResult.phrases = null;
    state.dictationPhraseHints = {};
    state.dictationOnlyWrongCards = false;
    renderDictationStudioPane();
    persistViewState();
  };
  $("#dt-phrase-lesson")?.addEventListener("change", (e) => switchPhraseLesson(e.target.value));
  $("#dt-phrase-prev")?.addEventListener("click", () => {
    const idx = phraseLessons.findIndex((l) => l.id === activePhraseLesson?.id);
    if (idx > 0) switchPhraseLesson(phraseLessons[idx - 1].id);
  });
  $("#dt-phrase-next")?.addEventListener("click", () => {
    const idx = phraseLessons.findIndex((l) => l.id === activePhraseLesson?.id);
    if (idx >= 0 && idx < phraseLessons.length - 1) switchPhraseLesson(phraseLessons[idx + 1].id);
  });
  $("#dt-phrase-limit-toggle")?.addEventListener("click", () => {
    state.dictationPhraseLimit = state.dictationPhraseLimit === 0 ? 15 : 0;
    state.dictationLastResult.phrases = null;
    renderDictationStudioPane();
  });
  $("#dt-phrase-shuffle")?.addEventListener("click", () => {
    state.dictationPhraseSeed += 1;
    state.dictationLastResult.phrases = null;
    state.dictationPhraseHints = {};
    renderDictationStudioPane();
  });
  root.querySelectorAll("[data-dt-hint]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ck = btn.dataset.dtHint;
      if (!ck) return;
      state.dictationPhraseHints[ck] = !state.dictationPhraseHints[ck];
      renderDictationStudioPane();
    });
  });

  $("#dt-extra-verbs")?.addEventListener("change", (e) => {
    state.dictationIncludeExtraVerbs = Boolean(e.target.checked);
    state.dictationLastResult.verbs = null;
    renderDictationStudioPane();
  });

  $("#dt-only-wrong")?.addEventListener("click", () => {
    if (!modWeakCells.length && !state.dictationOnlyWrongCards) {
      showToast("当前模块还没有历史错题，先完整默写并批改一次吧！");
      return;
    }
    state.dictationOnlyWrongCards = !state.dictationOnlyWrongCards;
    renderDictationStudioPane();
  });

  const resetCurrentModule = () => {
    state.dictationInputs[tab] = {};
    state.dictationLastResult[tab] = null;
    renderDictationStudioPane();
    setTimeout(() => root.querySelector(".dt-input")?.focus(), 20);
  };
  $("#dt-clear-btn")?.addEventListener("click", resetCurrentModule);
  $("#dt-retry-wrong-now")?.addEventListener("click", resetCurrentModule);
  $("#dt-grade-btn")?.addEventListener("click", () => submitDictationGrading(tab));

  root.querySelectorAll("[data-dt-char]").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    btn.addEventListener("click", () => {
      const ch = btn.dataset.dtChar || "";
      const targetInp =
        (state.dictationLastFocusKey && root.querySelector(`[data-dt-key="${CSS.escape(state.dictationLastFocusKey)}"]`)) ||
        root.querySelector(".dt-input");
      if (!targetInp || !ch) return;
      const start = targetInp.selectionStart ?? targetInp.value.length;
      const end = targetInp.selectionEnd ?? targetInp.value.length;
      targetInp.value = targetInp.value.slice(0, start) + ch + targetInp.value.slice(end);
      targetInp.selectionStart = targetInp.selectionEnd = start + ch.length;
      targetInp.focus();
      const k = targetInp.dataset.dtKey;
      if (k) state.dictationInputs[tab][k] = targetInp.value;
    });
  });

  const allInputs = Array.from(root.querySelectorAll(".dt-input"));
  allInputs.forEach((inp, idx) => {
    const k = inp.dataset.dtKey;
    inp.addEventListener("focus", () => {
      state.dictationLastFocusKey = k;
    });
    inp.addEventListener("input", () => {
      if (k) state.dictationInputs[tab][k] = inp.value;
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "`" || e.key === "·") {
        const pos = inp.selectionStart ?? 0;
        const end = inp.selectionEnd ?? 0;
        if (pos === end && pos > 0) {
          const prev = inp.value[pos - 1];
          const nextCh = DT_BACKTICK_LOOKUP[prev];
          if (nextCh) {
            e.preventDefault();
            inp.value = inp.value.slice(0, pos - 1) + nextCh + inp.value.slice(pos);
            inp.selectionStart = inp.selectionEnd = pos;
            if (k) state.dictationInputs[tab][k] = inp.value;
          }
        }
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (idx + 1 < allInputs.length) {
          allInputs[idx + 1].focus();
        } else {
          submitDictationGrading(tab);
        }
      }
    });
  });

  root.querySelector(".dt-shell")?.addEventListener("click", (e) => {
    const speakBtn = e.target.closest("[data-dt-speak]");
    if (speakBtn) {
      e.preventDefault();
      const txt = speakBtn.dataset.dtSpeak || "";
      if (txt) playTTS(txt, txt.slice(0, 36));
      return;
    }
    const tog = e.target.closest("[data-dt-toggle-attempt]");
    if (tog) {
      const aid = tog.dataset.dtToggleAttempt;
      if (aid) {
        state.dictationExpandedAttempts[aid] = !state.dictationExpandedAttempts[aid];
        renderDictationStudioPane();
      }
      return;
    }
    const del = e.target.closest("[data-dt-del-attempt]");
    if (del) {
      e.stopPropagation();
      deleteDictationAttempt(del.dataset.dtDelAttempt);
    }
  });
}

/* ==================== Module: Phrasebook Studio (短语本) ==================== */
const PB_PREP_RX = /(^|[\s(«"'])((?:d|l)['’]|(?:à|au|aux|de|du|des|en|par|sur|sous|dans|chez|pour|avec|sans|contre|vers|entre|le|la|les|un|une)(?=$|[\s.,!?;:)»"']))/gi;

function stopPhrasebookAutoPlay() {
  state.phrasebookAutoPlay = false;
  state.phrasebookAutoPlaySeq += 1;
  state.phrasebookAutoPlayIdx = -1;
  if (state.phrasebookAutoPlayTimer) {
    clearTimeout(state.phrasebookAutoPlayTimer);
    state.phrasebookAutoPlayTimer = null;
  }
}

function cleanupPhrasebookStudio() {
  stopPhrasebookAutoPlay();
  state.phrasebookMode = false;
}

function pbSpeakText(fr) {
  return String(fr || "")
    .replace(/\bqq?ch\.?\b/gi, "quelque chose")
    .replace(/\bqq?n\.?\b/gi, "quelqu'un")
    .trim();
}

function formatPhraseHighlightHtml(fr) {
  const safe = escapeHtml(fr || "");
  return safe.replace(PB_PREP_RX, (_, pre, tok) => `${pre}<span class="pb-prep">${tok}</span>`);
}

function formatPhraseMaskPrepHtml(fr) {
  const safe = escapeHtml(fr || "");
  let hit = false;
  const masked = safe.replace(PB_PREP_RX, (_, pre) => {
    hit = true;
    return `${pre}<span class="pb-blank">___</span>`;
  });
  if (hit) return masked;
  return `<span class="pb-mask-fallback">${escapeHtml(formatPhraseHintMask(fr))}</span>`;
}

async function fetchPhrasebookData() {
  try {
    const res = await fetch("/api/phrasebook");
    const data = await res.json();
    if (data && data.ok) {
      state.phrasebookLessons = Array.isArray(data.lessons) ? data.lessons : [];
      state.dictationPhrasesLessons = state.phrasebookLessons;
      state.phrasebookMastery = data.mastery && typeof data.mastery === "object" ? data.mastery : {};
      const validIds = new Set(state.phrasebookLessons.map((l) => l.id));
      if (!state.phrasebookLesson || !validIds.has(state.phrasebookLesson)) {
        if (state.currentLessonId && validIds.has(state.currentLessonId)) {
          state.phrasebookLesson = state.currentLessonId;
        } else if (state.phrasebookLessons.length) {
          state.phrasebookLesson = state.phrasebookLessons[state.phrasebookLessons.length - 1].id;
        }
      }
    }
  } catch (err) {
    console.warn("Failed to load phrasebook:", err);
  }
}

function getPhrasebookLessonObj() {
  const lessons = state.phrasebookLessons || [];
  if (!lessons.length) return null;
  return lessons.find((l) => l.id === state.phrasebookLesson) || lessons[lessons.length - 1];
}

function getPhrasebookWrongCount(lessonId, pid) {
  return Number(state.dictationHistory?.cell_stats?.[`phrases:${lessonId}:${pid}`]?.wrong_count || 0);
}

function getPhrasebookFilteredList() {
  const lessonObj = getPhrasebookLessonObj();
  if (!lessonObj || !Array.isArray(lessonObj.phrases)) return [];
  const lid = lessonObj.id;
  const f = state.phrasebookFilter || "all";
  return lessonObj.phrases.filter((p) => {
    const st = state.phrasebookMastery[p.id] || "new";
    if (f === "unmastered") return st !== "known";
    if (f === "wrong") return getPhrasebookWrongCount(lid, p.id) > 0;
    return true;
  });
}

function rebuildPhrasebookCardQueue() {
  state.phrasebookCardQueue = [...getPhrasebookFilteredList()];
  state.phrasebookCardIdx = 0;
  state.phrasebookCardFlipped = false;
}

async function setPhrasebookMastery(pid, nextStatus) {
  if (!pid) return;
  if (nextStatus === "new") delete state.phrasebookMastery[pid];
  else state.phrasebookMastery[pid] = nextStatus;
  try {
    const res = await fetch("/api/phrasebook/mastery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: pid, status: nextStatus }),
    });
    const data = await res.json();
    if (data && data.ok && data.mastery) {
      state.phrasebookMastery = data.mastery;
    }
  } catch (err) {
    console.warn("Failed to save phrase mastery:", err);
  }
}

async function addCustomPhrase(lesson, fr, zh) {
  try {
    const res = await fetch("/api/phrasebook/custom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lesson, fr, zh }),
    });
    const data = await res.json();
    if (data && data.ok) {
      if (Array.isArray(data.lessons)) {
        state.phrasebookLessons = data.lessons;
        state.dictationPhrasesLessons = data.lessons;
      }
      showToast(`✨ 已加入短语本（${data.item?.lesson || lesson}）`);
      if (state.phrasebookMode) {
        state.phrasebookAddOpen = false;
        rebuildPhrasebookCardQueue();
        renderPhrasebookStudioPane();
      }
      return true;
    }
    showToast(data?.error || "添加短语失败");
  } catch (err) {
    showToast("添加短语失败");
  }
  return false;
}

async function deleteCustomPhrase(cid) {
  if (!cid) return;
  try {
    const res = await fetch(`/api/phrasebook/custom/${encodeURIComponent(cid)}`, { method: "DELETE" });
    const data = await res.json();
    if (data && data.ok && Array.isArray(data.lessons)) {
      state.phrasebookLessons = data.lessons;
      state.dictationPhrasesLessons = data.lessons;
      rebuildPhrasebookCardQueue();
      if (state.phrasebookMode) renderPhrasebookStudioPane();
      showToast("已删除该自定义短语");
    }
  } catch (_) {
    showToast("删除失败");
  }
}

async function startPhrasebookAutoPlay() {
  const list = state.phrasebookView === "card" ? state.phrasebookCardQueue : getPhrasebookFilteredList();
  if (!list.length) {
    showToast("当前列表没有可连播的短语");
    return;
  }
  stopPhrasebookAutoPlay();
  state.phrasebookAutoPlay = true;
  const mySeq = ++state.phrasebookAutoPlaySeq;
  const startIdx = state.phrasebookView === "card" ? Math.max(0, state.phrasebookCardIdx) : 0;

  const sleep = (ms) =>
    new Promise((resolve) => {
      state.phrasebookAutoPlayTimer = setTimeout(resolve, ms);
    });

  const speakAndWait = (text) =>
    new Promise((resolve) => {
      const audioEl = $("#audio-player");
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        audioEl?.removeEventListener("ended", done);
        audioEl?.removeEventListener("error", done);
        resolve();
      };
      audioEl?.addEventListener("ended", done, { once: true });
      audioEl?.addEventListener("error", done, { once: true });
      playTTS(text, text.slice(0, 36));
      state.phrasebookAutoPlayTimer = setTimeout(done, 4500);
    });

  for (let i = startIdx; i < list.length; i++) {
    if (!state.phrasebookMode || !state.phrasebookAutoPlay || state.phrasebookAutoPlaySeq !== mySeq) return;
    state.phrasebookAutoPlayIdx = i;
    const item = list[i];
    if (state.phrasebookView === "card") {
      state.phrasebookCardIdx = i;
      state.phrasebookCardFlipped = false;
      renderPhrasebookStudioPane();
      await sleep(1600);
      if (!state.phrasebookMode || state.phrasebookAutoPlaySeq !== mySeq) return;
      state.phrasebookCardFlipped = true;
      renderPhrasebookStudioPane();
    } else {
      renderPhrasebookStudioPane();
      const rowEl = document.querySelector(`[data-pb-row-idx="${i}"]`);
      if (rowEl) rowEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      await sleep(1400);
      if (!state.phrasebookMode || state.phrasebookAutoPlaySeq !== mySeq) return;
    }
    await speakAndWait(pbSpeakText(item.fr));
    if (!state.phrasebookMode || state.phrasebookAutoPlaySeq !== mySeq) return;
    await sleep(900);
  }

  if (state.phrasebookAutoPlaySeq === mySeq) {
    stopPhrasebookAutoPlay();
    if (state.phrasebookMode) renderPhrasebookStudioPane();
    showToast("本课短语连播完成");
  }
}

async function openPhrasebookStudio() {
  hideWordTooltip();
  stopQuizAudio();
  stopTcfResources();
  cleanupTranslationStudio();
  state.quizMode = false;
  state.quizSession = null;
  state.drillsHubMode = false;
  state.aiReadingMode = false;
  state.tcfMode = false;
  state.dailyPlanMode = false;
  state.vocabStudioMode = false;
  state.orgNotesFullMode = false;
  state.dictationMode = false;
  state.phrasebookMode = true;
  syncLeftNavRail();

  $("#reader-content").innerHTML = `<div class="loading-state">正在加载短语本…</div>`;
  await Promise.all([fetchPhrasebookData(), fetchDictationHistory()]);
  if (state.phrasebookMode) {
    rebuildPhrasebookCardQueue();
    renderPhrasebookStudioPane();
    $("#reader-pane").scrollTop = 0;
    persistViewState();
  }
}

function renderPhrasebookStudioPane() {
  if (!state.phrasebookMode) return;
  const root = $("#reader-content");
  if (!root) return;

  const lessons = state.phrasebookLessons || [];
  const activeLesson = getPhrasebookLessonObj();
  const lid = activeLesson?.id || "";
  const curIdx = activeLesson ? lessons.findIndex((l) => l.id === lid) : -1;
  const allInLesson = activeLesson?.phrases || [];
  const knownCnt = allInLesson.filter((p) => state.phrasebookMastery[p.id] === "known").length;
  const wrongInLessonCnt = allInLesson.filter((p) => getPhrasebookWrongCount(lid, p.id) > 0).length;
  const list = getPhrasebookFilteredList();
  const view = state.phrasebookView === "card" ? "card" : "list";
  const mask = state.phrasebookMask || "show";
  const filter = state.phrasebookFilter || "all";

  const addFormHtml = state.phrasebookAddOpen
    ? `<form id="pb-add-form" class="pb-add-form">
        <input id="pb-add-fr" name="fr" class="pb-input" type="text" required placeholder="法语短语，如：payer en espèces" autocomplete="off" spellcheck="false" />
        <input id="pb-add-zh" name="zh" class="pb-input" type="text" required placeholder="中文释义，如：现金支付" autocomplete="off" />
        <button class="pb-btn-primary" type="submit">保存</button>
        <button id="pb-add-cancel" class="pb-btn-ghost" type="button">取消</button>
      </form>`
    : "";

  let bodyHtml = "";
  if (view === "list") {
    if (!list.length) {
      bodyHtml = `<div class="pb-empty">当前筛选条件下暂无短语。</div>`;
    } else {
      const rowsHtml = list
        .map((item, idx) => {
          const st = state.phrasebookMastery[item.id] || "new";
          const stLabel = st === "known" ? "已熟" : st === "fuzzy" ? "模糊" : "未背";
          const stIcon = st === "known" ? "●" : st === "fuzzy" ? "◐" : "○";
          const wrongCnt = getPhrasebookWrongCount(lid, item.id);
          const isRev = Boolean(state.phrasebookRevealed[item.id]);
          const isPlaying = state.phrasebookAutoPlay && state.phrasebookAutoPlayIdx === idx;
          let frHtml = "";
          if (mask === "show" || isRev) {
            frHtml = formatPhraseHighlightHtml(item.fr);
          } else if (mask === "hide_fr") {
            frHtml = `<span class="pb-mask-pill">点击查看法语</span>`;
          } else {
            frHtml = formatPhraseMaskPrepHtml(item.fr);
          }
          return `
            <div class="pb-row${isPlaying ? " is-playing" : ""}${st === "known" ? " is-known" : ""}" data-pb-row-idx="${idx}" data-pb-id="${escapeHtml(item.id)}">
              <div class="pb-zh">
                <span>${escapeHtml(item.zh)}</span>
                ${wrongCnt > 0 ? `<span class="pb-wrong-dot" title="默写曾错 ${wrongCnt} 次">默错 ${wrongCnt}</span>` : ""}
              </div>
              <div class="pb-fr${mask !== "show" && !isRev ? " is-masked" : ""}" data-pb-reveal="${escapeHtml(item.id)}" data-pb-speak-val="${escapeHtml(pbSpeakText(item.fr))}">${frHtml}</div>
              <div class="pb-row-acts">
                <button class="pb-ico-btn" data-pb-speak="${escapeHtml(pbSpeakText(item.fr))}" type="button" title="朗读">🔊</button>
                <button class="pb-state-btn st-${st}" data-pb-state="${escapeHtml(item.id)}" type="button" title="点击切换熟度（未背 / 模糊 / 已熟）">${stIcon} ${stLabel}</button>
                ${item.source === "custom" && item.custom_id ? `<button class="pb-ico-btn pb-del-btn" data-pb-del="${escapeHtml(item.custom_id)}" type="button" title="删除自定义短语">✕</button>` : ""}
              </div>
            </div>`;
        })
        .join("");
      bodyHtml = `<div class="pb-list" id="pb-list">${rowsHtml}</div>`;
    }
  } else {
    const queue = state.phrasebookCardQueue || [];
    const card = queue[state.phrasebookCardIdx];
    if (!queue.length) {
      bodyHtml = `<div class="pb-empty">当前筛选条件下暂无可翻卡短语。</div>`;
    } else if (!card) {
      bodyHtml = `
        <div class="pb-card-stage">
          <div class="pb-flashcard pb-flashcard-done">
            <div class="pb-card-done-title">🎉 本课短语已过完一轮</div>
            <div class="pb-card-done-sub">${escapeHtml(lid)} · 已熟 ${knownCnt} / ${allInLesson.length}</div>
            <div class="pb-card-acts">
              <button id="pb-card-restart" class="pb-btn-ghost" type="button">🔄 再刷一轮</button>
              <button id="pb-card-to-dict" class="pb-btn-primary" type="button">✍️ 趁热去默写</button>
            </div>
          </div>
        </div>`;
    } else {
      const wrongCnt = getPhrasebookWrongCount(lid, card.id);
      bodyHtml = `
        <div class="pb-card-stage">
          <div class="pb-flashcard${state.phrasebookCardFlipped ? " is-flipped" : ""}" id="pb-flashcard">
            <div class="pb-card-top">
              <span class="pb-card-prog">${state.phrasebookCardIdx + 1} / ${queue.length}</span>
              ${wrongCnt > 0 ? `<span class="pb-wrong-dot">默错 ${wrongCnt}</span>` : ""}
              <button class="pb-ico-btn" data-pb-speak="${escapeHtml(pbSpeakText(card.fr))}" type="button" title="朗读 (R)">🔊</button>
            </div>
            <div class="pb-card-zh">${escapeHtml(card.zh)}</div>
            ${
              state.phrasebookCardFlipped
                ? `<div class="pb-card-fr">${formatPhraseHighlightHtml(card.fr)}</div>`
                : `<div class="pb-card-hint">点击卡片或按 Space 查看法语</div>`
            }
            <div class="pb-card-acts">
              ${
                state.phrasebookCardFlipped
                  ? `<button id="pb-card-again" class="pb-btn-ghost" type="button">1 再背一遍</button>
                     <button id="pb-card-known" class="pb-btn-primary" type="button">2 记住了</button>`
                  : `<button id="pb-card-flip" class="pb-btn-primary" type="button">查看答案 (Space)</button>`
              }
            </div>
          </div>
        </div>`;
    }
  }

  root.innerHTML = `
    <section class="pb-shell">
      <div class="pb-head">
        <div class="pb-head-left">
          <h2>💬 短语本</h2>
          <div class="pb-seg" role="tablist" aria-label="短语本视图">
            <button class="pb-seg-btn${view === "list" ? " active" : ""}" data-pb-view="list" type="button">列表</button>
            <button class="pb-seg-btn${view === "card" ? " active" : ""}" data-pb-view="card" type="button">翻卡</button>
          </div>
          <span class="pb-progress-text">已熟 ${knownCnt}/${allInLesson.length}</span>
        </div>
        <div class="pb-head-right">
          <button id="pb-autoplay-btn" class="pb-btn-ghost${state.phrasebookAutoPlay ? " active" : ""}" type="button" title="按顺序自动停顿并朗读本课短语">${state.phrasebookAutoPlay ? "⏹ 停止连播" : "▶ 连播"}</button>
          <button id="pb-toggle-add" class="pb-btn-ghost" type="button">+ 添加</button>
          <button id="pb-go-dictation" class="pb-btn-primary" type="button" title="直接跳转到本课的短语默写">✍️ 去默写</button>
        </div>
      </div>

      <div class="pb-bar">
        <div class="pb-bar-left">
          <button id="pb-lesson-prev" class="pb-ico-btn" type="button"${curIdx <= 0 ? " disabled" : ""} title="上一课">‹</button>
          <select id="pb-lesson-select" class="tr-select tr-select-sm pb-lesson-select" aria-label="选择短语本课次">
            ${lessons
              .map((l) => {
                const sel = l.id === lid ? " selected" : "";
                const zh = l.title_zh ? ` · ${l.title_zh}` : "";
                return `<option value="${escapeHtml(l.id)}"${sel}>${escapeHtml(l.id + zh)} (${l.count})</option>`;
              })
              .join("")}
          </select>
          <button id="pb-lesson-next" class="pb-ico-btn" type="button"${curIdx < 0 || curIdx >= lessons.length - 1 ? " disabled" : ""} title="下一课">›</button>
        </div>
        <div class="pb-bar-right">
          ${
            view === "list"
              ? `<div class="pb-seg" aria-label="遮罩模式">
                  <button class="pb-seg-btn${mask === "show" ? " active" : ""}" data-pb-mask="show" type="button">全显</button>
                  <button class="pb-seg-btn${mask === "hide_fr" ? " active" : ""}" data-pb-mask="hide_fr" type="button">遮法语</button>
                  <button class="pb-seg-btn${mask === "hide_prep" ? " active" : ""}" data-pb-mask="hide_prep" type="button">遮介词</button>
                </div>`
              : ""
          }
          <div class="pb-seg" aria-label="筛选">
            <button class="pb-seg-btn${filter === "all" ? " active" : ""}" data-pb-filter="all" type="button">全部</button>
            <button class="pb-seg-btn${filter === "unmastered" ? " active" : ""}" data-pb-filter="unmastered" type="button">未熟</button>
            <button class="pb-seg-btn${filter === "wrong" ? " active" : ""}" data-pb-filter="wrong" type="button">默错${wrongInLessonCnt ? ` ${wrongInLessonCnt}` : ""}</button>
          </div>
        </div>
      </div>

      ${addFormHtml}
      ${bodyHtml}
    </section>
  `;

  // Bind events
  const switchLesson = (nextLid) => {
    if (!nextLid || nextLid === state.phrasebookLesson) return;
    stopPhrasebookAutoPlay();
    state.phrasebookLesson = nextLid;
    state.phrasebookRevealed = {};
    rebuildPhrasebookCardQueue();
    renderPhrasebookStudioPane();
    persistViewState();
  };
  $("#pb-lesson-select")?.addEventListener("change", (e) => switchLesson(e.target.value));
  $("#pb-lesson-prev")?.addEventListener("click", () => {
    if (curIdx > 0) switchLesson(lessons[curIdx - 1].id);
  });
  $("#pb-lesson-next")?.addEventListener("click", () => {
    if (curIdx >= 0 && curIdx < lessons.length - 1) switchLesson(lessons[curIdx + 1].id);
  });

  root.querySelectorAll("[data-pb-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.pbView === "card" ? "card" : "list";
      if (state.phrasebookView !== next) {
        stopPhrasebookAutoPlay();
        state.phrasebookView = next;
        if (next === "card") rebuildPhrasebookCardQueue();
        renderPhrasebookStudioPane();
        persistViewState();
      }
    });
  });

  root.querySelectorAll("[data-pb-mask]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.phrasebookMask = btn.dataset.pbMask || "show";
      state.phrasebookRevealed = {};
      renderPhrasebookStudioPane();
    });
  });

  root.querySelectorAll("[data-pb-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopPhrasebookAutoPlay();
      state.phrasebookFilter = btn.dataset.pbFilter || "all";
      state.phrasebookRevealed = {};
      rebuildPhrasebookCardQueue();
      renderPhrasebookStudioPane();
    });
  });

  $("#pb-autoplay-btn")?.addEventListener("click", () => {
    if (state.phrasebookAutoPlay) {
      stopPhrasebookAutoPlay();
      renderPhrasebookStudioPane();
    } else {
      startPhrasebookAutoPlay();
    }
  });

  $("#pb-toggle-add")?.addEventListener("click", () => {
    state.phrasebookAddOpen = !state.phrasebookAddOpen;
    renderPhrasebookStudioPane();
    if (state.phrasebookAddOpen) setTimeout(() => $("#pb-add-fr")?.focus(), 20);
  });
  $("#pb-add-cancel")?.addEventListener("click", () => {
    state.phrasebookAddOpen = false;
    renderPhrasebookStudioPane();
  });
  $("#pb-add-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fr = $("#pb-add-fr")?.value || "";
    const zh = $("#pb-add-zh")?.value || "";
    await addCustomPhrase(lid || "L01", fr, zh);
  });

  const goDict = () => {
    stopPhrasebookAutoPlay();
    state.dictationTab = "phrases";
    if (lid) state.dictationPhraseLesson = lid;
    openDictationStudio();
  };
  $("#pb-go-dictation")?.addEventListener("click", goDict);
  $("#pb-card-to-dict")?.addEventListener("click", goDict);

  // List delegated actions
  $("#pb-list")?.addEventListener("click", async (e) => {
    const speakBtn = e.target.closest("[data-pb-speak]");
    if (speakBtn) {
      e.stopPropagation();
      const t = speakBtn.dataset.pbSpeak || "";
      if (t) playTTS(t, t.slice(0, 36));
      return;
    }
    const delBtn = e.target.closest("[data-pb-del]");
    if (delBtn) {
      e.stopPropagation();
      await deleteCustomPhrase(delBtn.dataset.pbDel);
      return;
    }
    const stBtn = e.target.closest("[data-pb-state]");
    if (stBtn) {
      e.stopPropagation();
      const pid = stBtn.dataset.pbState;
      const cur = state.phrasebookMastery[pid] || "new";
      const next = cur === "new" ? "fuzzy" : cur === "fuzzy" ? "known" : "new";
      await setPhrasebookMastery(pid, next);
      renderPhrasebookStudioPane();
      return;
    }
    const revEl = e.target.closest("[data-pb-reveal]");
    if (revEl && state.phrasebookMask !== "show") {
      const pid = revEl.dataset.pbReveal;
      const nowOpen = !state.phrasebookRevealed[pid];
      state.phrasebookRevealed[pid] = nowOpen;
      renderPhrasebookStudioPane();
      if (nowOpen && revEl.dataset.pbSpeakVal) {
        playTTS(revEl.dataset.pbSpeakVal, revEl.dataset.pbSpeakVal.slice(0, 36));
      }
    }
  });

  // Flashcard actions
  const flipCard = () => {
    const cur = state.phrasebookCardQueue[state.phrasebookCardIdx];
    if (!cur || state.phrasebookCardFlipped) return;
    state.phrasebookCardFlipped = true;
    renderPhrasebookStudioPane();
    const sp = pbSpeakText(cur.fr);
    if (sp) playTTS(sp, sp.slice(0, 36));
  };
  const markCard = async (isKnown) => {
    const cur = state.phrasebookCardQueue[state.phrasebookCardIdx];
    if (!cur) return;
    if (isKnown) {
      await setPhrasebookMastery(cur.id, "known");
    } else {
      await setPhrasebookMastery(cur.id, "fuzzy");
      const insertAt = Math.min(state.phrasebookCardQueue.length, state.phrasebookCardIdx + 4);
      state.phrasebookCardQueue.splice(insertAt, 0, cur);
    }
    state.phrasebookCardIdx += 1;
    state.phrasebookCardFlipped = false;
    renderPhrasebookStudioPane();
  };

  $("#pb-card-flip")?.addEventListener("click", (e) => {
    e.stopPropagation();
    flipCard();
  });
  $("#pb-flashcard")?.addEventListener("click", (e) => {
    const speakBtn = e.target.closest("[data-pb-speak]");
    if (speakBtn) {
      e.stopPropagation();
      const t = speakBtn.dataset.pbSpeak || "";
      if (t) playTTS(t, t.slice(0, 36));
      return;
    }
    if (e.target.closest("button")) return;
    if (!state.phrasebookCardFlipped) flipCard();
  });
  $("#pb-card-again")?.addEventListener("click", (e) => {
    e.stopPropagation();
    markCard(false);
  });
  $("#pb-card-known")?.addEventListener("click", (e) => {
    e.stopPropagation();
    markCard(true);
  });
  $("#pb-card-restart")?.addEventListener("click", () => {
    rebuildPhrasebookCardQueue();
    renderPhrasebookStudioPane();
  });
}

document.addEventListener("keydown", (e) => {
  if (!state.phrasebookMode || state.phrasebookView !== "card") return;
  const tag = (document.activeElement?.tagName || "").toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable) return;
  const cur = state.phrasebookCardQueue[state.phrasebookCardIdx];
  if (!cur) return;
  if (e.code === "Space") {
    e.preventDefault();
    if (!state.phrasebookCardFlipped) {
      $("#pb-card-flip")?.click();
    } else {
      const sp = pbSpeakText(cur.fr);
      if (sp) playTTS(sp, sp.slice(0, 36));
    }
  } else if (e.key === "1" && state.phrasebookCardFlipped) {
    e.preventDefault();
    $("#pb-card-again")?.click();
  } else if (e.key === "2" && state.phrasebookCardFlipped) {
    e.preventDefault();
    $("#pb-card-known")?.click();
  } else if ((e.key === "r" || e.key === "R") && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    const sp = pbSpeakText(cur.fr);
    if (sp) playTTS(sp, sp.slice(0, 36));
  }
});

/* ==================== Bootstrap ==================== */
async function loadGlobalWordAudio() {
  try {
    const res = await fetch("/api/global-word-audio");
    state.globalWordAudio = await res.json();
  } catch (_) {
    state.globalWordAudio = {};
  }
}

async function loadBookIpa() {
  try {
    const res = await fetch("/api/book-ipa");
    state.bookIpaMap = await res.json();
  } catch (_) {
    state.bookIpaMap = {};
  }
}

async function loadTrackTranscripts() {
  try {
    const res = await fetch("/api/transcripts");
    const data = await res.json();
    state.trackTranscripts = (data && data.transcripts) || {};
  } catch (_) {
    state.trackTranscripts = {};
  }
}

function hideTranscriptPopover() {
  const tsp = $("#transcript-popover");
  if (tsp) tsp.hidden = true;
  if (state.activeTranscriptAnchor) {
    state.activeTranscriptAnchor.classList.remove("active");
  }
  $$(".track-script-btn.active").forEach((el) => el.classList.remove("active"));
  state.activeTranscriptFile = null;
  state.activeTranscriptAnchor = null;
}

function positionTranscriptPopover(anchorEl) {
  const tsp = $("#transcript-popover");
  if (!tsp) return;
  tsp.hidden = false;
  const minX = 12;
  const maxX = window.innerWidth - 12;
  const minY = 56;
  const maxY = window.innerHeight - 76;
  const gap = 8;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pw = tsp.offsetWidth || 460;
  const ph = tsp.offsetHeight || 280;
  const rect = anchorEl?.getBoundingClientRect?.() || {
    left: window.innerWidth / 2 - 40,
    right: window.innerWidth / 2 + 40,
    top: 120,
    bottom: 146,
    width: 80,
  };
  const left = clamp(rect.left + rect.width / 2 - pw / 2, minX, Math.max(minX, maxX - pw));
  let top = rect.bottom + gap;
  if (top + ph > maxY && rect.top - gap - ph >= minY) {
    top = rect.top - gap - ph;
  } else if (top + ph > maxY) {
    top = clamp(maxY - ph, minY, maxY);
  }
  tsp.style.left = `${Math.round(left)}px`;
  tsp.style.top = `${Math.round(top)}px`;
}

function openTranscriptPopover(file, anchorEl) {
  const tsp = $("#transcript-popover");
  if (!tsp || !file) return;
  if (!tsp.hidden && state.activeTranscriptFile === file && state.activeTranscriptAnchor === anchorEl) {
    hideTranscriptPopover();
    return;
  }
  const entry = state.trackTranscripts?.[file];
  if (!entry) {
    showToast("该音轨暂无附录听力文本");
    return;
  }
  hideTranscriptPopover();
  state.activeTranscriptFile = file;
  state.activeTranscriptAnchor = anchorEl || null;
  if (anchorEl) anchorEl.classList.add("active");

  const numStr = entry.track_num < 10 ? `0${entry.track_num}` : String(entry.track_num);
  const badgeEl = $("#tsp-badge");
  const titleEl = $("#tsp-title");
  const playBtn = $("#tsp-play");
  const jumpBtn = $("#tsp-jump-ax2");
  const bodyEl = $("#tsp-body");

  if (badgeEl) badgeEl.textContent = `🎧 ${numStr}`;
  const pageHint = Array.isArray(entry.ax2_pages) && entry.ax2_pages.length ? ` · 附录 P.${entry.ax2_pages[0]}` : "";
  const subHint = entry.subtitle ? ` (${entry.subtitle})` : "";
  if (titleEl) titleEl.textContent = `${entry.title || file}${subHint}${pageHint}`;
  if (playBtn) {
    playBtn.dataset.file = file;
    playBtn.dataset.label = `${file.replace(".mp3", "")} · ${entry.title || "听力原声"}`;
  }
  if (jumpBtn) {
    jumpBtn.dataset.ax2Page = Array.isArray(entry.ax2_pages) && entry.ax2_pages.length ? String(entry.ax2_pages[0]) : "";
  }
  if (bodyEl) {
    const lines = Array.isArray(entry.lines) ? entry.lines : [];
    bodyEl.innerHTML = lines.length
      ? lines
          .map((ln) => {
            const text = typeof ln === "string" ? ln : String(ln?.text || "");
            const isSub = typeof ln === "object" && Boolean(ln?.is_subhead);
            if (!text.trim()) return "";
            if (isSub) {
              return `<div class="tsp-subhead">${escapeHtml(text)}</div>`;
            }
            const speak = text.replace(/^[\s–—\-•·]+/, "").replace(/^\d+\s+(?=[A-ZÀ-ÖØ-Þa-zà-öø-ÿ])/, "").trim();
            return `<div class="tsp-line">
              <button class="btn-sent-play tsp-line-play" data-speak="${escapeHtml(speak || text)}" title="朗读此句" type="button">▶</button>
              <div class="tsp-line-text">${tokenizeFrenchHtml(text)}</div>
            </div>`;
          })
          .join("")
      : `<div class="tsp-empty">暂无听力文本内容</div>`;
    bodyEl.scrollTop = 0;
  }

  positionTranscriptPopover(anchorEl);
}

function bindTranscriptPopoverEvents() {
  const tsp = $("#transcript-popover");
  if (!tsp || tsp.dataset.bound) return;
  tsp.dataset.bound = "1";
  const head = tsp.querySelector(".tsp-head");
  if (head) {
    let dragging = false;
    let dx = 0;
    let dy = 0;
    head.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || e.target.closest("button")) return;
      const rect = tsp.getBoundingClientRect();
      dragging = true;
      dx = e.clientX - rect.left;
      dy = e.clientY - rect.top;
      e.preventDefault();
    });
    document.addEventListener("mousemove", (e) => {
      if (!dragging || tsp.hidden) return;
      const pw = tsp.offsetWidth || 460;
      const ph = tsp.offsetHeight || 200;
      const left = Math.max(8, Math.min(window.innerWidth - pw - 8, e.clientX - dx));
      const top = Math.max(52, Math.min(window.innerHeight - Math.min(ph, 120) - 68, e.clientY - dy));
      tsp.style.left = `${Math.round(left)}px`;
      tsp.style.top = `${Math.round(top)}px`;
    });
    document.addEventListener("mouseup", () => {
      dragging = false;
    });
  }
  $("#tsp-close")?.addEventListener("click", () => hideTranscriptPopover());
  $("#tsp-play")?.addEventListener("click", (e) => {
    const btn = e.currentTarget;
    if (btn?.dataset?.file) {
      playTrack(btn.dataset.file, btn.dataset.label || btn.dataset.file, { start: 0, end: null, loop: false });
    }
  });
  $("#tsp-jump-ax2")?.addEventListener("click", async (e) => {
    const targetBookPage = Number(e.currentTarget?.dataset?.ax2Page || 0);
    hideTranscriptPopover();
    await loadLesson("AX2");
    if (targetBookPage && Array.isArray(state.lesson?.pages)) {
      const idx = state.lesson.pages.findIndex((p) => Number(p.book_page) === targetBookPage);
      if (idx >= 0) goToLessonPage(idx);
    }
  });
  tsp.addEventListener("click", (e) => {
    const sentPlay = e.target.closest(".btn-sent-play");
    if (sentPlay && sentPlay.dataset.speak) {
      playTTS(sentPlay.dataset.speak, sentPlay.dataset.speak.slice(0, 48));
      return;
    }
    const wordEl = e.target.closest(".fr-word");
    if (wordEl) {
      if (window.getSelection().toString().trim().length > 0) return;
      speakWord(wordEl.dataset.word, wordEl);
    }
  });
}

async function init() {
  applyTheme(currentTheme, false);
  initSidebarResizer();
  bindEvents();
  bindTranscriptPopoverEvents();

  // Critical path only: load TOC and immediately restore active view for instant first paint
  await loadToc();
  const saved = readSavedViewState();

  // Fire secondary datasets in background without blocking initial render
  Promise.all([
    loadVocabBook(),
    fetchVocabSrsSession(false),
    loadMistakes(),
    loadQuizResults(),
    loadDrills(),
    loadGlobalWordAudio(),
    loadBookIpa(),
    loadTrackTranscripts(),
  ]).catch(() => {});

  await applyRestoredViewState(saved);
  viewStateRestored = true;
  syncLeftNavRail();

  window.addEventListener("hashchange", () => {
    if (isApplyingHashState) return;
    const h = parseViewStateFromHash();
    if (h) applyRestoredViewState(h).then(() => syncLeftNavRail());
  });
}

init();
