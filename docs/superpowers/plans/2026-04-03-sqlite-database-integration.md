# SQLite 数据库集成执行方案

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将本地 SQLite 数据库（通过 Prisma ORM）集成到 Next.js 服务中，实现练习数据持久化。

**Architecture:** 
- **数据库**: SQLite (本地文件 `prisma/dev.db`)。
- **ORM**: Prisma。
- **数据流**: Markdown -> Prisma Seed (Sync) -> SQLite -> API Routes -> Frontend.

**Tech Stack:** Next.js 16, Prisma, SQLite, Zod (Validation).

---

### Task 1: 初始化 Prisma 与数据库建模

**Files:**
- Create: `prisma/schema.prisma`
- Modify: `package.json`, `.env`

- [ ] **Step 1: 安装 Prisma 依赖**

Run: `npm install prisma @prisma/client --save-dev`

- [ ] **Step 2: 初始化 Prisma 配置**

Run: `npx prisma init --datasource-provider sqlite`

- [ ] **Step 3: 定义数据库模型**

在 `prisma/schema.prisma` 中定义 `Chunk` 和 `PracticeLog`：

```prisma
model Chunk {
  id          String   @id @default(uuid())
  phrase      String   @unique
  translation String
  context     String?
  analysis    String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  logs        PracticeLog[]
}

model PracticeLog {
  id        String   @id @default(uuid())
  chunkId   String
  chunk     Chunk    @relation(fields: [chunkId], references: [id])
  wpm       Int
  accuracy  Int
  timestamp DateTime @default(now())
}
```

- [ ] **Step 4: 执行首次迁移**

Run: `npx prisma migrate dev --name init`

- [ ] **Step 5: 提交更改**

```bash
git add prisma/ package.json package-lock.json .env
git commit -m "feat: initialize prisma with sqlite schema"
```

---

### Task 2: 实现数据同步逻辑 (Markdown to SQLite)

**Files:**
- Create: `lib/db-sync.ts`, `prisma/seed.ts`

- [ ] **Step 1: 编写同步脚本**

逻辑：解析 `docs/progress/JOURNAL.md`，使用 Prisma 的 `upsert` 操作更新 `Chunk` 表。

- [ ] **Step 2: 配置 `package.json` 中的 seed 命令**

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

- [ ] **Step 3: 运行同步**

Run: `npx prisma db seed`
Expected: 数据库中填充了来自 JOURNAL.md 的 5 条记录。

---

### Task 3: 构建 API 路由与前端对接

**Files:**
- Create: `app/api/chunks/route.ts`, `app/api/logs/route.ts`
- Modify: `app/page.tsx`, `components/TypingSession.tsx`

- [ ] **Step 1: 创建获取词块的 API (`GET /api/chunks`)**

- [ ] **Step 2: 创建保存记录的 API (`POST /api/logs`)**

- [ ] **Step 3: 重构 `TypingSession` 以使用后端存储**

将 `currentChunkIndex` 完成后的逻辑改为调用 `POST /api/logs`。

- [ ] **Step 4: 提交功能实装**

```bash
git add app/api/ lib/ components/
git commit -m "feat: connect frontend to sqlite database via prisma"
```
