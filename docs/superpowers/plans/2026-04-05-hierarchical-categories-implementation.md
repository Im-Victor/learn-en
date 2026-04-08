# 层级分类与多对多关系实施计划 (Hierarchical Categories Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 升级系统架构以支持无限层级分类、词块的多对多关联，以及智能图标推断。

**Architecture:** 引入 `Category` 独立模型并建立自关联实现树形结构，通过关联表连接 `Chunk` 模型。

**Tech Stack:** Prisma, Next.js, Tailwind CSS, Lucide React.

---

### Task 1: 数据库模型迁移 (Database Migration)

**Files:**
- Modify: `prisma/schema.prisma`

- [ ] **Step 1: 更新 Schema 定义**
修改 `Chunk` 模型并添加 `Category` 模型：
```prisma
model Category {
  id          String     @id @default(uuid())
  name        String     @unique
  description String?
  icon        String?    @default("Tag")
  order       Int        @default(0)
  parentId    String?
  parent      Category?  @relation("SubCategories", fields: [parentId], references: [id])
  children    Category[] @relation("SubCategories")
  chunks      Chunk[]    @relation("CategoryToChunk")
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

model Chunk {
  // ... 保留现有字段
  categories  Category[] @relation("CategoryToChunk")
  // 暂时保留旧的 category 字段以便迁移数据
}
```

- [ ] **Step 2: 执行数据库迁移**
运行 `npx prisma migrate dev --name add_hierarchical_categories`。

- [ ] **Step 3: 编写数据迁移脚本**
创建一个临时脚本将旧 `Chunk.category` 字符串数据迁移到新的 `Category` 表中。

- [ ] **Step 4: Commit**
`git add prisma/ && git commit -m "feat: migrate database to support hierarchical categories"`

### Task 2: 增强解析器支持递归与标签 (Parser Enhancement)

**Files:**
- Modify: `lib/parser.ts`
- Modify: `lib/sync.ts`

- [ ] **Step 1: 实现标题栈逻辑**
更新解析器，记录当前的标题路径（如 `[IELTS, Speaking, Part1]`），并自动建立父子分类。

- [ ] **Step 2: 实现内联标签解析**
支持解析表格行中的 `Tags: cat1, cat2` 语法。

- [ ] **Step 3: 集成智能推断引擎**
编写工具函数，根据分类名称匹配 Lucide 图标。

- [ ] **Step 4: Commit**
`git add lib/ && git commit -m "feat: enhance parser with recursive headers and smart inference"`

### Task 3: API 路由与同步逻辑重构 (API Refactoring)

**Files:**
- Modify: `app/api/admin/chunks/route.ts`
- Modify: `app/api/admin/upload/route.ts`

- [ ] **Step 1: 更新上传同步 API**
适配多对多关系，确保同步时正确处理 `connect` 或 `create` 分类。

- [ ] **Step 2: 更新词块管理 API**
支持在 `PATCH` 请求中更新分类关联数组。

- [ ] **Step 3: Commit**
`git commit -m "feat: refactor APIs for many-to-many category relations"`

### Task 4: 实现交互式树形编辑器 (Tree Editor UI)

**Files:**
- Create: `components/CategoryTree.tsx`
- Modify: `app/admin/categories/page.tsx`

- [ ] **Step 1: 构建递归树组件**
实现一个支持展开、折叠和点击选中的树形视图。

- [ ] **Step 2: 实现分类编辑面板**
支持修改选中分类的图标、描述和父级。

- [ ] **Step 3: 集成到分类管理页**
替换现有的简单卡片视图。

- [ ] **Step 4: Commit**
`git add components/ app/admin/ && git commit -m "feat: implement interactive category tree editor"`
