# 程序员英语学习计划：执行方案

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立一个基于真实对话复盘的程序员英语学习闭环系统，自动提取错误并沉淀高频金句。

**Architecture:** 
1.  **输入层**：解析每日的 `YYYY-MM-DD-dialogue.md` 对话记录。
2.  **处理层**：AI 分析提取“中式英语”错误和地道开发金句。
3.  **持久层**：将分析结果同步更新至 `learn/JOURNAL.md`（动态）和 `learn/PLAN.md`（阶段性）。

**Tech Stack:** Markdown, Git.

---

### Task 1: 初始化学习记录文件 (Initialize Learning Files)

**Files:**
- Create: `learn/JOURNAL.md`
- Modify: `learn/PLAN.md`

- [ ] **Step 1: 创建 `learn/JOURNAL.md` 模板**

```markdown
# 程序员英语·每日学习日志 (JOURNAL)

> 动态记录每日对话中的错误纠正与地道表达，建议每天开始 30 分钟练习前查阅。

---

## 📅 最新更新 (2026-04-03)

### 🔴 纠错区 (Bug Fixes)
*专注于消除冠词缺失、冗余动词和中式表达。*

- **错误例句**：(待填充)
- **修正表达**：(待填充)
- **错误分析**：(待填充)

### 🟢 金句区 (Daily Chunks)
*从真实对话中提取的高频地道词块，建议反复朗读。*

- **词块 1**：(待填充)
- **场景**：(待填充)

---
## 📜 历史记录存档
(按日期倒序排列)
```

- [ ] **Step 2: 运行命令确认文件创建成功**

Run: `ls -l learn/JOURNAL.md`
Expected: 文件大小不为 0。

- [ ] **Step 3: 更新 `learn/PLAN.md` 加入追踪维度**

在 `learn/PLAN.md` 的末尾添加：

```markdown
## 进度追踪 (Progress Tracking)
- [ ] Week 1: Daily dialogue logs analyzed (0/7)
- [ ] Week 2: Daily dialogue logs analyzed (0/7)
- [ ] Week 3: Daily dialogue logs analyzed (0/7)
- [ ] Week 4: Daily dialogue logs analyzed (0/7)
- [ ] Week 5: Daily dialogue logs analyzed (0/7)

## 常用评估指标 (KPIs)
- **中式英语减少率**：(原始表达 vs 建议表达的重合比例)
- **脱口而出度**：(词块内化程度)
```

- [ ] **Step 4: 提交初始化更改**

```bash
git add learn/JOURNAL.md learn/PLAN.md
git commit -m "docs: initialize english learning journal and update plan tracking"
```

---

### Task 2: 首次对话内容分析与沉淀 (First Log Analysis)

**Files:**
- Modify: `learn/JOURNAL.md`
- Source: `2026-04-02-dialogue.md`

- [ ] **Step 1: 将 `2026-04-02-dialogue.md` 的分析结果填入 `learn/JOURNAL.md`**

将“🔴 纠错区”填入：
- **错误例句**："Delete do them, please"
- **修正表达**："Delete them, please." / "Go ahead and delete them, thanks."
- **错误分析**："do" 在此场景下是多余的，且缺乏冠词。

将“🟢 金句区”填入：
- **词块 1**："Let's get started." (场景：开始新任务)
- **词块 2**："I'll look into it." (场景：处理 Bug)
- **词块 3**："LGTM" (场景：代码评审)

- [ ] **Step 2: 运行命令确认更新**

Run: `cat learn/JOURNAL.md`
Expected: 包含 2026-04-02 的纠错和金句内容。

- [ ] **Step 3: 提交分析结果**

```bash
git add learn/JOURNAL.md
git commit -m "docs: add first english learning entry from 2026-04-02 dialogue"
```
