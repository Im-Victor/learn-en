# 程序员英语学习助手 (English for Developers)

一个专为程序员打造的“块状学习法 (Chunk-based Learning)”英语练习工具。通过打字练习 (Typing Practice) 建立肌肉记忆，并支持从日常对话日志或 IELTS/GRE 等复杂课程中自动同步词块。

## 🌟 核心理念 (Core Philosophy)

- **不背语法**：直接通过肌肉记忆内化高频地道短语。
- **关联场景**：所有词块均关联真实的开发场景或学习背景。
- **持续反馈**：实时统计 WPM (速度) 和准确率，量化进步。

---

## 🚀 核心功能 (Features)

### 1. 沉浸式打字练习 (Typing Session)
- 响应式打字界面，支持 WPM 和准确率实时反馈。
- 自动保存练习日志 (Practice Logs) 到本地 SQLite 数据库。
- 智能显示上下文 (Context) 和地道翻译提示。

### 2. 强大的管理后台 (Admin Console)
- **仪表盘 (Dashboard)**：查看学习进度统计和最近活动。
- **文件上传 (Upload)**：支持直接上传 Markdown 课程文件并自动解析。
- **词块管理 (Chunks)**：支持分页、全局搜索及所有字段的行内编辑 (Inline Edit)。
- **层级分类 (Hierarchical Categories)**：可视化树形结构 (Tree View)，支持多对多 (Many-to-Many) 关系。

### 3. 自动化解析与同步 (Auto-Sync)
- **层级解析**：根据 Markdown 标题级别 (`#`, `##`, `###`) 自动建立分类树。
- **内联标签**：支持 `Tags: cat1, cat2` 语法进行多重归类。
- **智能推断**：根据分类名称自动推断 Lucide 图标 (Icons)。

---

## 🛠️ 技术栈 (Tech Stack)

- **框架**: [Next.js 15 (App Router)](https://nextjs.org/)
- **数据库**: [Prisma](https://www.prisma.io/) + [SQLite](https://www.sqlite.org/)
- **样式**: [Tailwind CSS](https://tailwindcss.com/)
- **动画**: [Framer Motion](https://www.framer.com/motion/)
- **图标**: [Lucide React](https://lucide.dev/)

---

## 📦 快速开始 (Getting Started)

### 1. 安装依赖
```bash
npm install
```

### 2. 初始化数据库
```bash
npx prisma migrate dev --name init
```

### 3. 同步词库数据
将您的课程文件放入 `docs/import/` 目录，然后运行：
```bash
npm run seed
```

### 4. 启动开发服务器
```bash
npm run dev
```
访问 `http://localhost:3000` 开始练习，或访问 `/admin` 进入管理后台。

---

## 📂 项目结构 (Project Structure)

```text
├── app/                # UI 路由与 API
│   ├── admin/          # 管理后台页面 (Dashboard, Chunks, Categories)
│   └── api/            # 数据接口 (Logs, Chunks, Upload)
├── components/         # React 组件 (TypingSession, CategoryTree)
├── docs/               # 文档与导入源
│   ├── curriculum/     # 核心学习计划
│   ├── import/         # 待导入的 Markdown 日志/课程
│   └── progress/       # 个人学习日志 (JOURNAL.md)
├── lib/                # 核心逻辑 (Parser, Sync, Prisma Client)
└── prisma/             # 数据库模型与迁移脚本
```

---

## 📝 课程导入规范 (Markdown Format)

要导入新课程，请使用以下格式：

```markdown
# 根分类名称 (如 IELTS)

## 子分类名称 (如 Speaking)

| 场景/上下文 (Context) | 地道表达 (Phrase) | 翻译 (Translation) |
| :--- | :--- | :--- |
| 会话缓冲 | "That's an interesting question." | 这是一个有趣的问题。 (Tags: Speaking, HighFreq) |
```

---

## 🤝 贡献与反馈

如果您发现 Bug 或有功能建议，请使用 `/bug` 命令。

**Keep coding, keep learning!**
