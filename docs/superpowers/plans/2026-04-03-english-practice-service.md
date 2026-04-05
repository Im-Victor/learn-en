# 程序员英语交互练习服务 (Next.js 16) 执行方案

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 基于 Next.js 16 和 React 19 构建一个本地交互式英语练习服务，直接解析 `learn/JOURNAL.md` 内容并提供打字记忆功能。

**Architecture:** 
- **框架**: Next.js 16.x (App Router) + React 19。
- **样式**: Tailwind CSS。
- **数据源**: 直接读取项目根目录下的 `learn/JOURNAL.md`。
- **存储**: 初步使用 `localStorage` 记录进度，未来可扩展。

**Tech Stack:** Next.js 16, React 19, Tailwind CSS, TypeScript, Lucide React (Icons).

---

### Task 1: 初始化 Next.js 16 项目环境

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `tailwind.config.ts`
- Modify: `.gitignore`

- [ ] **Step 1: 创建 `package.json` 并配置依赖**

```json
{
  "name": "learn-eng-web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "16.2.0",
    "react": "19.0.0",
    "react-dom": "19.0.0",
    "lucide-react": "^0.460.0",
    "framer-motion": "^11.11.11",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.4"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "postcss": "^8",
    "tailwindcss": "^3.4.1",
    "eslint": "^9",
    "eslint-config-next": "16.2.0"
  }
}
```

- [ ] **Step 2: 安装依赖**

Run: `npm install`
Expected: `node_modules` 文件夹创建成功。

- [ ] **Step 3: 初始化 Next.js 配置与 Tailwind**

创建 `next.config.ts`:
```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
```

创建 `tailwind.config.ts`:
```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
export default config;
```

- [ ] **Step 4: 提交初始化结果**

```bash
git add package.json package-lock.json next.config.ts tailwind.config.ts tsconfig.json postcss.config.mjs
git commit -m "feat: initialize next.js 16 project in root directory"
```

---

### Task 2: 实现数据解析逻辑 (Markdown Parser)

**Files:**
- Create: `lib/parser.ts`
- Test: `lib/parser.test.ts` (可选，或直接在页面测试)

- [ ] **Step 1: 编写解析 `learn/JOURNAL.md` 的逻辑**

```typescript
import fs from 'fs';
import path from 'path';

export interface Chunk {
  phrase: string;
  translation: string;
  context?: string;
}

export function getLatestChunks(): Chunk[] {
  const filePath = path.join(process.cwd(), 'learn', 'JOURNAL.md');
  const content = fs.readFileSync(filePath, 'utf-8');
  
  const chunks: Chunk[] = [];
  const lines = content.split('\n');
  let inGoldSection = false;

  for (const line of lines) {
    if (line.includes('## 🟢 金句区')) {
      inGoldSection = true;
      continue;
    }
    if (inGoldSection && line.startsWith('---')) {
      inGoldSection = false;
      break;
    }

    if (inGoldSection && line.startsWith('- **')) {
      // 提取格式: - **词块 1**："Phrase" (场景：Context)
      const match = line.match(/- \*\*.*?\*\*："(.*?)" \((.*?)：(.*?)\)/);
      if (match) {
        chunks.push({
          phrase: match[1],
          translation: '', // 暂时留空，解析需要进一步细化
          context: match[3]
        });
      }
    }
  }
  return chunks;
}
```

- [ ] **Step 2: 提交解析逻辑**

```bash
git add lib/parser.ts
git commit -m "feat: add markdown parser to extract chunks from journal"
```

---

### Task 3: 开发打字交互主界面 (Typing Interface)

**Files:**
- Create: `app/page.tsx`, `app/layout.tsx`, `components/TypingSession.tsx`

- [ ] **Step 1: 创建基础布局 `app/layout.tsx`**

```tsx
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body className="bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: 实现核心交互组件 `components/TypingSession.tsx`**

实现一个响应键盘输入的打字卡片。包含：
- 当前词块展示
- 输入校验逻辑
- 进度条更新

- [ ] **Step 3: 在 `app/page.tsx` 中聚合数据与组件**

```tsx
import { getLatestChunks } from '@/lib/parser';
import TypingSession from '@/components/TypingSession';

export default async function Home() {
  const chunks = getLatestChunks();
  
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <TypingSession initialChunks={chunks} />
    </main>
  );
}
```

- [ ] **Step 4: 启动开发服务器并验证**

Run: `npm run dev`
Expected: 访问 `localhost:3000` 可以看到交互界面并进行打字练习。

- [ ] **Step 5: 提交 Web 服务首个版本**

```bash
git add app/ components/ globals.css
git commit -m "feat: implement first interactive typing interface"
```
