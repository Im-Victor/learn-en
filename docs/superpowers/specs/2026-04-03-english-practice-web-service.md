# 程序员英语交互练习服务 (Interactive English Practice Service) - 设计文档

## 1. 目标 (Objectives)
- **核心功能**：通过 Web 界面提供基于打字的英语练习，内容源自每日的对话日志。
- **用户体验**：极简、低压力、专注记忆。
- **技术栈**：Next.js 16.x, React 19, Tailwind CSS, TypeScript, Turbopack.

## 2. 架构方案 (Architecture)

### 2.1 目录结构 (Directory Structure)
为了实现“边学边做”的迭代模式，项目文件将直接平铺在根目录：
- `app/`: Next.js 路由与页面。
- `components/`: 可复用的 UI 组件（如 TypingCard, StatsDisplay）。
- `lib/`: 工具类（Markdown 解析、LocalStorage 封装）。
- `learn/`: **数据源** (PLAN.md, JOURNAL.md)。
- `public/`: 静态资源。

### 2.2 数据流 (Data Flow)
1.  **同步阶段**：后端脚本定时或在启动时读取 `docs/progress/JOURNAL.md`，将新词块同步至 SQLite 数据库。
2.  **服务阶段**：Next.js API 路由从 SQLite 中读取词块并返回给前端。
3.  **记录阶段**：每次练习结束后，前端通过 API 将打字速度、准确率和时间戳持久化到 SQLite。

### 2.3 数据库层 (Database Layer)
- **引擎**：SQLite (本地文件存储)。
- **ORM**：Prisma (提供类型安全和便捷的迁移)。
- **模型 (Schema)**：
  - `Chunk`：存储词块内容、翻译、场景、错误分析。
  - `PracticeSession`：存储每次练习的总体统计（WPM、准确率）。
  - `PracticeLog`：记录每个词块的具体练习表现（便于后续计算记忆曲线）。

## 3. 核心功能设计 (Core Features)

### 3.1 循环记忆卡片 (Spaced Repetition Cards)
- **界面布局**：
  - **外层容器**：最大宽度限制为屏幕的 **75%** (`max-w-[75%]`)。
  - **PracticeCard**：内部占据 **100%** 宽度，提供宽阔视野。
  - **组件分组**：将“翻译提示”与“打字区域”组合在 `PracticeGroup` 中，两者间距保持在 **5px**。
  - **对齐方式**：文字采用 **左对齐** (`justify-start`)，行高设置为 **1.2**，确保多行时光标不偏移。
- **校验与反馈**：
  - **HiddenInput**：使用隐藏输入框确保 100% 的输入响应与自动跳转。
  - **不区分大小写**：自动将输入映射为目标字符的大小写。
  - **Enter 键功能**：在练习中按 Enter 跳过当前词块；在完成页面按 Enter 重新开始练习。

### 3.2 练习统计与分析 (Stats & Analysis)
- **看板**：实时计算 WPM (速度) 和准确率。
- **AnalysisPanel**：当词块包含 `- **错误分析**：` 逻辑时，在界面上显示淡橙色的语法分析面板。

## 4. 实施阶段 (Implementation Status)
- **Phase 1 (Completed)**: 初始化 Next.js 16 项目环境。
- **Phase 2 (Completed)**: 实现 Markdown 解析器，对接 `docs/progress/JOURNAL.md`。
- **Phase 3 (Completed)**: 开发打字交互主界面，实现自动跳转与光标校准。
- **Phase 4 (In Progress)**: 持续迭代 UI 细节与交互连贯性。

## 5. 自我评估 (Self-Review)
- **Placeholder Scan**: 无。
- **Consistency**: 方案符合 Next.js 16 最新标准及 React 19 特性。
- **Scope**: 任务边界清晰，支持“边做边迭代”。
