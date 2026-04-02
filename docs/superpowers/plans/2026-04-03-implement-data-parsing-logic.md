# Implement Data Parsing Logic Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a robust markdown parser to extract English chunks from `learn/JOURNAL.md` for the practice UI.

**Architecture:** A stateless utility function `getLatestChunks` that reads and parses a local Markdown file using regex and string splitting.

**Tech Stack:** TypeScript, Node.js `fs` and `path` modules.

---

### Task 1: Create the parser utility

**Files:**
- Create: `lib/parser.ts`
- Test: `lib/__tests__/parser.test.ts` (We will create a temporary test to verify)

- [ ] **Step 1: Create the directory structure**

Run: `mkdir -p lib/__tests__`

- [ ] **Step 2: Create a sample JOURNAL.md for testing**

We want to test various formats including translations.

```markdown
# Test Journal
## 🟢 金句区
- **词块 1**："Let's get started." (场景：开始新任务)
- **词块 2**："I'll look into it." / "我会跟进这件事。" (场景：处理 Bug)
- **词块 3**："LGTM" (场景：代码评审 / 看起来不错)
- **词块 4**："Pull request" (翻译：拉取请求 场景：协作)
```

Run: `mkdir -p learn && cat <<EOF > learn/TEST_JOURNAL.md
# Test Journal
## 🟢 金句区
- **词块 1**："Let's get started." (场景：开始新任务)
- **词块 2**："I'll look into it." / "我会跟进这件事。" (场景：处理 Bug)
- **词块 3**："LGTM" (场景：代码评审 / 看起来不错)
- **词块 4**："Pull request" (翻译：拉取请求 场景：协作)
EOF`

- [ ] **Step 3: Write the failing test (or a verification script)**

Since there's no test runner set up yet (I should check `package.json`), I'll write a simple TS script to run with `tsx` if available, or just a node script.

Check `package.json` first.
Run: `cat package.json`

- [ ] **Step 4: Implement `lib/parser.ts`**

We will implement a more robust version that handles:
1. Basic format: `- **词块 1**："Phrase" (场景：Context)`
2. Phrase with translation: `- **词块 1**："Phrase" / "Translation" (场景：Context)`
3. Context with translation: `- **词块 1**："Phrase" (场景：Context / Translation)`
4. Explicit translation label: `- **词块 1**："Phrase" (翻译：Translation 场景：Context)`

```typescript
import fs from 'fs';
import path from 'path';

export interface Chunk {
  phrase: string;
  translation: string;
  context?: string;
}

export function getLatestChunks(filename: string = 'JOURNAL.md'): Chunk[] {
  const filePath = path.join(process.cwd(), 'learn', filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`File not found: ${filePath}`);
    return [];
  }
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const chunks: Chunk[] = [];
  const lines = content.split('\n');
  let inGoldSection = false;

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine.includes('## 🟢 金句区')) {
      inGoldSection = true;
      continue;
    }
    
    // End section at next header or separator
    if (inGoldSection && (trimmedLine.startsWith('##') || trimmedLine.startsWith('---'))) {
      if (!trimmedLine.includes('🟢 金句区')) {
        inGoldSection = false;
      }
    }

    if (inGoldSection && trimmedLine.startsWith('- **')) {
      // Regex to capture: "Phrase" (Scene: Context)
      // Handles both full-width ： and standard :
      // Handles both full-width （） and standard ()
      const match = trimmedLine.match(/- \*\*.*?\*\*[：:](.*?)[(（](.*?)[)）]/);
      
      if (match) {
        let rawPhrase = match[1].trim();
        let rawContext = match[2].trim();
        
        // Clean up quotes from phrase
        rawPhrase = rawPhrase.replace(/^["“'‘]|["”'’]$/g, '').trim();
        
        let phrase = rawPhrase;
        let translation = '';
        let context = '';

        // Handle "Phrase" / "Translation"
        if (rawPhrase.includes(' / ')) {
            const parts = rawPhrase.split(' / ');
            phrase = parts[0].replace(/^["“'‘]|["”'’]$/g, '').trim();
            translation = parts[1].replace(/^["“'‘]|["”'’]$/g, '').trim();
        } else if (rawPhrase.includes(' /')) {
             const parts = rawPhrase.split(' /');
             phrase = parts[0].trim();
             translation = parts[1].trim();
        }

        // Handle context and translation in parentheses
        // Format: (场景：Context / Translation) or (翻译：Translation 场景：Context)
        if (rawContext.includes('翻译：') || rawContext.includes('translation:')) {
            const transMatch = rawContext.match(/(?:翻译|translation)[：:](.*?)(?:\s|$)/);
            if (transMatch && !translation) {
                translation = transMatch[1].trim();
            }
            const sceneMatch = rawContext.match(/(?:场景|context)[：:](.*)/);
            if (sceneMatch) {
                context = sceneMatch[1].trim();
            } else {
                context = rawContext.replace(/(?:翻译|translation)[：:].*?(?:\s|$)/, '').trim();
            }
        } else if (rawContext.includes(' / ')) {
            const parts = rawContext.split(' / ');
            // If it's "Scene: Context / Translation"
            if (parts[0].includes('场景：') || parts[0].includes('context:')) {
                context = parts[0].replace(/^(?:场景|context)[：:]/, '').trim();
                if (!translation) translation = parts[1].trim();
            } else {
                context = rawContext;
            }
        } else {
            context = rawContext.replace(/^(?:场景|context)[：:]/, '').trim();
        }

        chunks.push({
          phrase,
          translation,
          context
        });
      }
    }
  }

  return chunks;
}
```

- [ ] **Step 5: Verify the parser with the test file**

Create a `verify_parser.ts`:
```typescript
import { getLatestChunks } from './lib/parser';

const chunks = getLatestChunks('TEST_JOURNAL.md');
console.log(JSON.stringify(chunks, null, 2));

// Basic assertions
if (chunks.length === 4) {
    console.log('SUCCESS: Extracted 4 chunks');
} else {
    console.error(`FAILURE: Extracted ${chunks.length} chunks, expected 4`);
    process.exit(1);
}
```

Run: `npx tsx verify_parser.ts`

- [ ] **Step 6: Remove temporary test files**

Run: `rm learn/TEST_JOURNAL.md verify_parser.ts`

- [ ] **Step 7: Commit**

```bash
git add lib/parser.ts
git commit -m "feat: add robust markdown parser for chunks"
```
