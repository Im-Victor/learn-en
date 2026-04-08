# 程序员英语学习计划：层级分类与多对多关系设计 (Hierarchical Categories & Many-to-Many Design)

## 1. 目标 (Goals)
支持复杂课程体系（如 IELTS, GRE）的导入与管理，实现分类的无限层级嵌套和词块的多重归属。

## 2. 核心功能 (Core Features)

### 2.1 递归层级结构 (Hierarchical Structure)
- **模型设计 (Modeling)**：`Category` 表增加 `parentId` 字段进行 **自关联 (Self-relation)**。
- **解析机制 (Parsing)**：Markdown 的 `# H1`, `## H2`, `### H3` 标题将自动解析为父子层级。

### 2.2 多对多关联 (Many-to-Many Relationship)
- **逻辑 (Logic)**：一个 `Chunk` 可以关联到多个 `Category`。
- **扩展语法 (Syntax)**：支持在 Markdown 表格行中使用 `Tags: cat1, cat2` 语法进行内联标注。

### 2.3 智能推断引擎 (Smart Inference Engine)
- **自动图标 (Auto-icons)**：根据分类名称中的关键词（如 "Speaking", "Listening"）自动匹配 Lucide 图标。
- **自动描述 (Auto-description)**：根据层级路径和内容自动生成分类摘要。

### 2.4 管理后台增强 (Admin Console Enhancements)
- **树形编辑器 (Tree Editor)**：在 `/admin/categories` 实现交互式的树形结构管理。
- **批量操作 (Bulk Ops)**：支持跨分类批量移动或标注词块。

## 3. 数据模型迁移 (Data Model Migration)

### 3.1 Category 模型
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
}
```

### 3.2 Chunk 模型更新
```prisma
model Chunk {
  // ... existing fields
  categories  Category[] @relation("CategoryToChunk")
}
```

---
**设计日期**：2026-04-05
**状态**：已批准 (Approved)
