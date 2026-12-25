# 🇫🇷 《你好！法语 1》交互式法语自学工作台（Ni Hao Fayu 1 Study App）

一个轻量级、本地运行的法语 A1–A2 全流程自学 Web 应用（Python 标准库后端 + 纯原生 HTML/CSS/JS 前端，无需数据库、无需 Node 构建）。

> **开箱即用**：克隆本项目并安装 3 个 Python 依赖后，无需额外文件即可通过 **Microsoft Edge Neural 法语语音**完整体验课文点读、生词本 SRS、短语本、变位默写、中译法实战、本课笔记、L01–L27 整理版笔记与 TCF 冲刺训练。如需「原书高清扫页对照」与「教材原版 MP3 音频」，按下方**物料清单**放入你自己的本地副本即可自动解锁。

---

## ✨ 核心功能

- **📖 交互式课文学习**：覆盖《你好！法语 1》全部单元（Unité 0–9 / L01–L36 + Savoir-faire + Évaluations + 附录），支持逐句点击朗读、选中任意单词/短语即时查音标+释义+加入生词本/短语本、盲听模式、音频倍速/A-B 复读、附录听力文本浮窗，以及右侧「原书对照」分屏。
- **🧠 生词本 SRS 拼写训练**：间隔重复算法（0–6 级过关），内置全量词级例句库（名词自动校验阴阳性与定/不定冠词+单复数配合，非名词匹配准确填空位），支持音标、同义词、重音快捷键盘与弱项专项复习。
- **📌 短语本（默写前置背诵）**：按课次收录 L01–L27 精校短语（650+ 条），支持「全显 / 遮法语 / 遮介词」三档遮罩、三态熟练度（未背 / 模糊 / 已熟）、卡片翻面模式、连播磨耳朵、一键跳转该课短语默写。
- **✍️ 默写训练室**：三大独立模块——① 高频核心动词变位默写（`être / aller / avoir / faire / prendre / partir` 等）、② 各类代词 6 人称默写、③ 每课短语默写（支持错题追踪与历史记录）。
- **🎯 中译法实战（句子 + 短语）**：支持按课次范围/单课快捷生成非教材原创翻译题（通过 OpenAI 兼容 API 或本地 CLI），并打通 **Chrome Gemini 一键批改**——点击 `📋 粘贴批改` 自动渲染红底划错、绿底改正、蓝底地道口语版。
- **📝 富文本本课笔记**：基于 Toast UI Editor，支持法语重音快捷条、可调列宽与合并/拆分单元格的表格、下划线、字色/背景/色框、格式刷、折叠块，以及与中译法统一的 **`📋 粘贴批改`** 按钮（普通 `Ctrl+V` 不受干扰）。
- **📚 整理版笔记（内置 L01–L27 精校手册）**：按「专题」或「课次」双视图浏览（语音、冠词、时态与语式总览、动词变位、代词、疑问否定、介词、高频短语、核心句型等），支持课次标签 `{Lxx}` 联动跳转与全文搜索。
- **🚀 TCF Canada NCLC 5 冲刺中心**：内置高频基础卡与口语三任务模拟训练区。

---

## 🚀 快速开始（30 秒启动）

### 1. 环境要求
- **Python 3.10+**
- 联网环境（用于 Microsoft Edge Neural TTS 法语朗读与在线翻译，首次播放后自动缓存到本地 `web_app/cache/`）

### 2. 安装依赖
```bash
git clone https://github.com/pipixiaccc/nihao-fayu-study.git
cd nihao-fayu-study
pip install -r requirements.txt
```

### 3. 启动服务
- **Windows**：直接双击根目录的 **`启动学习网页.bat`**（会自动打开浏览器并启动服务）
- **macOS / Linux / 命令行**：
  ```bash
  python web_app/server.py
  ```
启动后在浏览器访问：**`http://127.0.0.1:8765`**

---

## 📦 完整使用需要准备哪些物料？（可选扩展入口）

本仓库**不包含**受版权保护的教材原版 PDF 与官方 MP3 音频，也**不包含**作者的任何个人学习记录。你可以按需准备以下物料，放到指定入口位置即可自动识别：

| 物料 | 是否必需 | 放置位置 / 入口方式 | 解锁功能 |
| :--- | :--- | :--- | :--- |
| **无额外物料** | 开箱即用 | 直接运行 `python web_app/server.py` | 全部结构化课文、生词本、短语本、默写、中译法、笔记、L01–L27 整理版笔记 + **Edge Neural 法语朗读** |
| **《你好！法语 1 学生用书》PDF** | 可选 | 将 PDF 文件直接放入项目根目录（默认文件名 `你好！法语  1  学生用书.pdf`，或任意单个 `.pdf` 文件）；也可通过环境变量 `NIHAO_PDF_PATH` 指定完整路径 | 解锁课文右侧 **「原书对照」** 高清原书页面实时渲染 |
| **教材配套听力 MP3 文件夹** | 可选 | 将官方 MP3（如 `001.mp3`, `002.mp3` ...）放入项目根目录的 `你好法语_A1听力/`（或 `audio/`）；也可通过环境变量 `NIHAO_AUDIO_DIR` 指定路径 | 解锁课文 **原版教材录音** 与单词级原声切片播放（未提供时自动回退到 Edge 法语朗读） |
| **AI 出题 API Key / 本地 CLI** | 可选 | 打开网页 → 进入「中译法」→ 点击 AI 配置，填入任意 OpenAI 兼容接口（Base URL + API Key + Model）或选择本地 CLI；配置仅保存在本地 `web_app/user_data/ai_config.json` | 解锁中译法句子/短语智能出题、AI 阅读短文生成等 |

> **提示**：放置好 PDF 或 MP3 文件夹后，重启一次 `python web_app/server.py` 即可看到终端打印 `[OK] 原书对照 PDF` / `[OK] 原版听力音频`。

---

## 🤖 配套 AI 提示词与 Skill 文件（`prompts/`）

为了让你能用浏览器版 Gemini / ChatGPT / AI Coding Agent 发挥这套工具的最大威力，项目内置了 3 份即拿即用的提示词文件：

1. **[`prompts/gemini_french_grader_skill.md`](prompts/gemini_french_grader_skill.md)** —— **法语全题型通用批改 Skill**
   - 适用于：时态填空（PC/IMP 等）、中译法句子/短语、造句、短文写作。
   - 用法：配置到浏览器 Gemini Skill / Gem 中，把你的作答发给它，复制批改结果后，在网页的 **「本课笔记」** 或 **「中译法」** 点击 **`📋 粘贴批改`**，自动渲染红底划错 + 绿底改正 + 蓝底地道版。
2. **[`prompts/ocr_notes_skill.md`](prompts/ocr_notes_skill.md)** —— **课程截图转 Markdown 笔记（OCR Skill）**
   - 适用于：把网课 PPT、动词变位表、语法汇总截图精准转为干净的 Markdown（正确处理合并单元格与硬换行），直接贴进「本课笔记」。
3. **[`prompts/notes_organizer_prompt.md`](prompts/notes_organizer_prompt.md)** —— **AI 整理版笔记编排与严格审核提示词**
   - 适用于：当你继续学到 L28–L36 并记了自己的笔记后，交给 AI Agent 将 `web_app/user_data/notes.json` 增量融合到 `web_app/user_data/organized_notes.json`（含数据结构规范、下划线/纯字色标注规范与 9.5/10 审校标准）。

---

## 📂 目录结构

```text
nihao-fayu-study/
├── README.md                                  # 本说明文档
├── requirements.txt                           # Python 依赖（edge-tts, Pillow, PyMuPDF）
├── 启动学习网页.bat                           # Windows 一键启动脚本
├── prompts/                                   # 配套 AI 提示词 / Gemini Skill 文件
│   ├── gemini_french_grader_skill.md          #   通用法语批改 Skill（配合「粘贴批改」）
│   ├── ocr_notes_skill.md                     #   课程截图转 Markdown 笔记 Skill
│   └── notes_organizer_prompt.md              #   整理版笔记增量编排与审校提示词
└── web_app/
    ├── server.py                              # 本地 HTTP 服务与全量 API
    ├── vocab_normalizer.py                    # 法语名词/动词/变位标准化工具
    ├── static/                                # 前端静态资源（HTML / CSS / JS / 插图）
    ├── data/                                  # 公共教学数据（课本结构化 JSON、题库、精校短语/例句库、L01-L27 默认整理版笔记）
    ├── scripts/                               # 数据构建与对齐辅助脚本
    ├── user_data/                             # [已忽略] 你的本地个人学习记录（首次启动自动创建）
    └── cache/                                 # [已忽略] 本地音频/页面缓存（运行时自动生成）
```

---

## 🔒 隐私与版权声明

- **个人数据完全本地化**：你的所有生词本、复习进度、错题本、本课笔记、默写记录、AI API Key 等全部保存在本地 `web_app/user_data/` 目录中，且已被 `.gitignore` 严格排除，不会上传到任何外部服务器。
- **版权说明**：本仓库仅提供开源学习工具代码、学习笔记整理模板与辅助训练数据，**不包含**外语教学与研究出版社《你好！法语 1》原书 PDF 扫描件及配套原版音频。请支持正版教材，本工具仅供个人学习交流使用。
