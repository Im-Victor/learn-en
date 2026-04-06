# 管理后台与动态分类实施计划 (Admin Console & Dynamic Categories Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个支持 Markdown 上传和自动场景分类的管理后台系统。

**Architecture:** 采用 Next.js App Router 架构，利用 Server Actions 处理数据持久化，通过解析 Markdown 一级标题实现动态分类逻辑。

**Tech Stack:** Next.js, Prisma, Tailwind CSS, Lucide React, SQLite.

---

### Task 1: 基础管理布局 (Base Admin Layout)

**Files:**
- Create: `app/admin/layout.tsx`
- Create: `app/admin/page.tsx`

- [ ] **Step 1: 创建侧边栏布局 (Sidebar layout)**
实现一个包含导航链接（Dashboard, Upload, Chunks, Categories）的响应式侧边栏。

- [ ] **Step 2: 创建概览页 (Dashboard overview)**
显示基本的统计数据占位符。

- [ ] **Step 3: 验证路由 (Verify routes)**
手动访问 `/admin` 确认页面渲染正常。

- [ ] **Step 4: Commit**
```bash
git add app/admin/
git commit -m "feat: initialize admin console layout and navigation"
```

### Task 2: 增强解析器支持动态分类 (Enhance Parser for Dynamic Categories)

**Files:**
- Modify: `lib/parser.ts`

- [ ] **Step 1: 修改解析逻辑 (Modify parsing logic)**
在遍历 Markdown 行时，识别 `#` 开头的行。
```typescript
// 示例逻辑
if (line.startsWith('# ')) {
  currentCategory = line.replace('# ', '').trim();
}
```

- [ ] **Step 2: 编写测试脚本 (Write test script)**
创建一个临时的 `test-parser.ts` 来验证不同标题下的词块是否正确归类。

- [ ] **Step 3: Commit**
```bash
git add lib/parser.ts
git commit -m "feat: update parser to support h1-based dynamic categorization"
```

### Task 3: 实现文件上传功能 (Implement File Upload)

**Files:**
- Create: `app/admin/upload/page.tsx`
- Create: `app/api/admin/upload/route.ts`

- [ ] **Step 1: 创建上传页面 (Create upload page)**
使用 Tailwind 实现一个简洁的拖拽上传区域。

- [ ] **Step 2: 编写 API 处理程序 (Write API handler)**
处理 `POST` 请求，将文件保存到 `docs/import/`，并触发数据库同步。

- [ ] **Step 3: 验证上传 (Verify upload)**
上传一个测试文件，检查文件是否成功保存且数据库已更新。

- [ ] **Step 4: Commit**
```bash
git add app/admin/upload/ app/api/admin/upload/
git commit -m "feat: implement markdown file upload and auto-sync"
```

### Task 4: 实现词块列表与编辑功能 (Chunks List & Editing)

**Files:**
- Create: `app/admin/chunks/page.tsx`
- Create: `components/AdminChunkTable.tsx`

- [ ] **Step 1: 构建数据表格 (Build data table)**
展示所有词块，包含 Phrase, Translation, Category 字段。

- [ ] **Step 2: 添加过滤功能 (Add filtering)**
在表头增加按 Category 筛选的下拉菜单。

- [ ] **Step 3: 实现行内编辑 (Implement inline editing)**
允许直接修改 Category 和 Translation 字段，并实时更新数据库。

- [ ] **Step 4: Commit**
```bash
git add app/admin/chunks/ components/AdminChunkTable.tsx
git commit -m "feat: add chunks management table with inline editing"
```
