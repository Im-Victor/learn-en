---
name: sync-english-chunks
description: 分析 docs/import/ 下的对话日志或课程文件，提取英语词块并按照无限层级分类同步到数据库。支持 IELTS/GRE 等复杂课程体系。
---

# 程序员英语同步技能 v2.0 (Sync English Chunks)

此技能负责将对话日志及外部课程（如 IELTS, 900 English）自动化导入系统，并利用最新的层级架构进行组织。

## 核心能力 (Core Capabilities)

### 1. 层级分类识别 (Hierarchical Parsing)
- **标题栈跟踪**：识别 `# H1` 到 `###### H6` 的标题级别。
- **自动父子关联**：根据标题嵌套顺序自动建立 `Category` 表中的 `parentId` 关联。
- **默认归类**：未指定标题的内容归入 `General` 或根据上下文推断。

### 2. 多对多标签解析 (Many-to-Many Tagging)
- **内联提取**：在 Markdown 表格行中识别 `Tags: cat1, cat2` 语法。
- **多重归属**：一个词块可以同时关联到其所在的“标题路径分类”和“内联标签分类”。

### 3. 智能视觉推断 (Smart Icon Inference)
- **关键词匹配**：根据分类名称自动推断 Lucide 图标。
  - `Speaking` -> `Mic`
  - `IELTS` -> `GraduationCap`
  - `Bug/纠错` -> `AlertCircle`
  - `Gold/金句` -> `Zap`
- **自动更新**：同步时自动更新 `Category` 表中的图标映射。

## 执行流程 (Workflow)

### 1. 输入捕获 (Input)
- 扫描 `docs/import/` 目录下的新 `.md` 文件。
- 或者接收来自 `/admin/upload` 接口的上传流。

### 2. 结构化解析 (Structured Parse)
- 调用 `lib/parser.ts` 进行递归解析。
- 提取 `phrase`, `translation`, `context`, `analysis` 及其完整的 `categories` 路径数组。

### 3. 数据库同步 (Persistence)
- 调用 `lib/sync.ts` 中的 `syncMarkdownToDb` 函数。
- **幂等处理**：使用 `upsert` 确保词块不重复，且分类关系保持最新。
- **关系设置**：使用 Prisma 的 `set` 或 `connectOrCreate` 维护多对多关联。

### 4. 存档与记录 (Archive)
- 更新 `docs/progress/JOURNAL.md` 记录本次同步摘要。
- 更新 `docs/import/INDEX.md` 标记文件已处理。

## 成功指标 (Success Criteria)
- 词块在 `/admin/chunks` 中显示正确的分页与分类标签。
- 课程大纲在 `/admin/categories` 中以树形结构完美呈现。
- 智能图标与分类名称匹配度高。

## 提示词示例 (Triggers)
- "Sync the IELTS Speaking course I just uploaded."
- "Organize my today's dialogue logs into the hierarchical tree."
- "Extract new chunks and assign smart icons."
