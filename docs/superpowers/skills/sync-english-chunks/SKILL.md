---
name: sync-english-chunks
description: 分析 docs/import/ 目录下的最新对话日志，提取英语建议并同步到 SQLite 数据库。当用户说“总结今日对话”、“更新词库”或“导出英语建议”时，必须使用此技能。
---

# 程序员英语同步技能 (Sync English Chunks)

此技能负责自动化处理对话日志，确保用户的每一个地道表达改进都被持久化并可用于打字练习。

## 执行流程 (Workflow)

### 1. 扫描与索引比对 (Indexing)
- 读取 `docs/import/INDEX.md`（如果不存在则创建）。
- 列出 `docs/import/` 目录下所有的 `*-dialogue.md` 文件。
- 识别尚未记录在 `INDEX.md` 中的新文件。

### 2. 深度分析与提取 (Extraction)
对每一个新文件：
- **提取纠错**：识别“您的表达”与“建议表达”的对比。
- **提取金句**：识别“🟢 金句区”内容。
- **补充元数据**：
  - 自动为纠错项生成具体中文翻译。
  - 自动为纠错项生成语法层面的“错误分析”。
- **格式化**：将提取内容转化为符合 `JOURNAL.md` 标准的 Markdown 格式。

### 3. 持久化日志 (Persistence)
- 读取 `docs/progress/JOURNAL.md`。
- 将旧的“最新更新”移动到“历史记录存档”部分。
- 将本次提取的内容插入到 `## 📅 最新更新 (当前日期)` 章节。

### 4. 数据库同步 (DB Sync)
- 执行 shell 命令：`pnpm prisma db seed`。
- 确保所有的新词块、翻译、场景和分析都已进入 `prisma/dev.db`。

### 5. 更新索引 (Finalize)
- 将已处理的文件名追加到 `docs/import/INDEX.md`。
- 记录处理时间。

## 成功指标 (Success Criteria)
- `JOURNAL.md` 内容得到准确更新。
- `pnpm prisma db seed` 运行无误。
- 用户能够在 Web 界面看到新同步的练习题。

## 提示词示例 (Triggers)
- "Summarize our English conversation from today."
- "Sync the latest dialogue logs to my word library."
- "Export English suggestions to the import folder."
