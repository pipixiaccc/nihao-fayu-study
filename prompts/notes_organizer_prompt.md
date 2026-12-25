# AI 整理版笔记编排与严格审核提示词（Organized Notes Workflow）

> **使用方式**：本仓库已内置 **Leçon 1–27** 的精校整理版笔记模板（`web_app/data/organized_notes_default.json`，首次启动会自动初始化为 `web_app/user_data/organized_notes.json`）。当你学到 L28 及之后并记了自己的「本课笔记」（保存在 `web_app/user_data/notes.json`）时，可以把本提示词交给你的 AI Coding Agent（如 Antigravity / Claude Code / Cursor），让它把你的原始笔记增量融合进 `web_app/user_data/organized_notes.json`。

---

## 任务目标
阅读 `web_app/user_data/notes.json` 中的最新课程笔记与现有的 `web_app/user_data/organized_notes.json`，将新学课程的语法、变位、介词、代词、时态、常用短语与高频句型**无遗漏、零重复地融合**进 `web_app/user_data/organized_notes.json`，并同时完成排版优化与严格审核（9.5/10 及以上才算合格）。

## 数据结构规范（`organized_notes.json`）
```json
{
  "title": "Leçon 1–XX 汇总整理版笔记",
  "scope": "Unité 1–X · L0-4, L01–LXX & SF2",
  "updated_at": "YYYY-MM-DD",
  "sections": [
    {
      "id": "pronunciation | articles | tenses | verbs | pronouns | questions | prepositions | phrases | sentences | connectors | scenarios",
      "title": "专题标题",
      "blocks": [
        {
          "id": "唯一英文短 ID",
          "title": "模块编号与标题（如 1. 已学时态与语式速查总表）",
          "lessons": ["L01", "L15"],
          "markdown": "标准 Markdown 内容"
        }
      ]
    }
  ]
}
```

## 排版与内容铁律
1. **零遗漏 + 去重融合**：原始笔记中每一条有效知识点、动词变位、固定搭配、辨析与例句都必须保留；与前面课次重复的内容应合并到同一处并用 `{L03,L20}` 标注多课来源，不要另起重复段落。
2. **并列条目严禁堆成一大段**：
   - 短语、例句、并列用法一律用无序列表（`- `）或 Markdown 表格展示。
   - 多人称例句在同一单元格内可用 `<br>` 换行（渲染器已支持 `<br>`）。
3. **重点强调规范（只用下划线与纯字色，严禁背景色）**：
   - 渲染器白名单支持以下行内标记：
     - 下划线：`<u>重点公式或词尾</u>`
     - 纯字色（无背景色）：`<span class="org-c-red">易错红线</span>`、`<span class="org-c-amber">注意事项</span>`、`<span class="org-c-blue">语法结构</span>`、`<span class="org-c-green">地道表达</span>`
   - 严禁在 `organized_notes.json` 中使用 `<mark>` 或 `background-color`。
4. **课次索引标签 `{Lxx}`**：
   - 每个 block 的 `lessons` 数组填全涉及课次；
   - 表格行或列表条目末尾用 `{L28}` 或 `{L15,L28}` 标注来源课次，网页端「按课次」视图会自动根据该标签精准筛选本课内容并生成可点击跳转胶囊。
5. **常用短语独立成类**：高频动宾搭配、介词短语、日常表达归入 `phrases` 专题，按主题分表/分列表整理。

## 独立审核标准（满分 10 分，≥ 9.5 分通过）
请在生成后单独执行一轮严格审查（建议由独立子代理完成），逐项打分：
- **完整性（3 分）**：对照 `notes.json` 逐课核查，确认无漏掉的语法点、变位、短语或辨析。
- **法语准确性（3 分）**：核对所有法语拼写、重音符号、冠词阴阳性、变位与中文释义，0 语法错误。
- **归类与去重（2 分）**：专题归属合理，时态/代词/介词/短语边界清晰，无跨块重复冗余。
- **排版与标签合规（2 分）**：合法 JSON、无未闭合 HTML 标签、无背景色泄露、所有 `{Lxx}` 课次标签准确。
