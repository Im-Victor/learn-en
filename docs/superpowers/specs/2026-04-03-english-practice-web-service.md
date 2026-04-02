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
1.  **解析阶段**：后端 Server Component 读取 `learn/JOURNAL.md`，提取 `## 🟢 金句区` 下的所有条目。
2.  **练习阶段**：前端展示卡片，监听键盘事件，计算正确率和速度。
3.  **持久化阶段**：练习进度和错误日志存储在浏览器的 `localStorage` 中（未来可扩展为本地 SQLite）。

## 3. 核心功能设计 (Core Features)

### 3.1 循环记忆卡片 (Spaced Repetition Cards)
- **界面**：屏幕中央显示中文释义，用户在下方输入英文。
- **校验**：实时对比输入字符，错误时高亮显示。
- **反馈**：输入完成后，自动朗读（Web Speech API 预留）并进入下一个词块。

### 3.2 练习统计 (Stats & Analysis)
- **看板**：记录每日练习时长、掌握词块数量、打字速度趋势图。
- **进阶**：根据掌握程度，自动从“短语”进阶到“长句”。

## 4. 实施阶段 (Implementation Phases)
- **Phase 1**: 初始化 Next.js 16 项目环境。
- **Phase 2**: 实现 Markdown 解析器，连接 `learn/JOURNAL.md`。
- **Phase 3**: 开发核心打字交互界面（Typing Interface）。
- **Phase 4**: 添加本地统计与历史记录。

## 5. 自我评估 (Self-Review)
- **Placeholder Scan**: 无。
- **Consistency**: 方案符合 Next.js 16 最新标准及 React 19 特性。
- **Scope**: 任务边界清晰，支持“边做边迭代”。
