# 程序员英语学习计划：管理后台与动态分类设计 (Admin Console & Dynamic Categories Design)

## 1. 目标 (Goals)
实现一个基于 Web 的管理后台，支持 Markdown 文件上传、自动分类识别以及词块的动态管理。

## 2. 核心功能 (Core Features)

### 2.1 动态分类 (Dynamic Categories)
- **解析机制 (Parsing Mechanism)**：系统将 Markdown 文件中的一级标题（例如 `# Phase 1: Greetings`）识别为 **分类名称 (Category name)**。
- **关联逻辑 (Association)**：该标题下的所有表格行词块都将自动归属于该分类。

### 2.2 管理后台路由 (Admin Console Routes)
采用分级仪表盘架构：
- `/admin`：概览 (Overview) 与统计。
- `/admin/upload`：Markdown 文件上传（支持拖拽）。
- `/admin/chunks`：词块管理表格，支持搜索、过滤和行内编辑。
- `/admin/categories`：分类列表管理。

### 2.3 文件处理流 (File Handling Workflow)
1. **上传 (Upload)**：文件保存至 `docs/import/YYYY-MM-DD-filename.md`。
2. **解析 (Parse)**：自动提取标题和词块。
3. **入库 (Persistence)**：使用 Prisma 将数据保存至 SQLite 数据库。

## 3. 技术栈 (Tech Stack)
- **框架 (Framework)**：Next.js (App Router)。
- **样式 (Styling)**：Tailwind CSS + Lucide React (Icons)。
- **数据库 (Database)**：Prisma (ORM) + SQLite。
- **状态管理 (State)**：React Server Actions。

## 4. 数据模型更新 (Data Model Updates)
`Chunk` 模型保持不变，但将更频繁地使用 `category` 字段来存储动态生成的分类名称。

---
**设计日期**：2026-04-05
**状态**：已批准 (Approved)
