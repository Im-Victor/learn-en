import fs from 'fs';
import path from 'path';

export interface Chunk {
  phrase: string;
  translation: string;
  context?: string;
  analysis?: string;
}

/**
 * Parses the JOURNAL.md file to extract English chunks from the "🟢 金句区" and "🔴 纠错区" sections.
 */
export function getLatestChunks(filename: string = 'JOURNAL.md'): Chunk[] {
  const filePath = path.join(process.cwd(), 'docs', 'progress', filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`File not found: ${filePath}`);
    return [];
  }
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const chunks: Chunk[] = [];
  const lines = content.split('\n');
  let inGoldSection = false;
  let inBugSection = false;
  let lastBugChunksCount = 0;

  for (const line of lines) {
    const trimmedLine = line.trim();
    
    if (trimmedLine.includes('## 🟢 金句区')) {
      inGoldSection = true;
      inBugSection = false;
      continue;
    }
    
    if (trimmedLine.includes('## 🔴 纠错区')) {
      inGoldSection = false;
      inBugSection = true;
      continue;
    }

    if ((inGoldSection || inBugSection) && (trimmedLine.startsWith('##') || trimmedLine.startsWith('---'))) {
      if (!trimmedLine.includes('🟢 金句区') && !trimmedLine.includes('🔴 纠错区')) {
        inGoldSection = false;
        inBugSection = false;
      }
    }

    // Parse Bug Fixes section
    if (inBugSection) {
      if (trimmedLine.startsWith('- **修正表达**：')) {
        const startIdx = chunks.length;
        let rawPhrase = trimmedLine.replace('- **修正表达**：', '').trim();
        const options = rawPhrase.split(' / ');
        for (const opt of options) {
          const match = opt.match(/["“'‘](.*?)["”'’]\s*[(（](.*?)[)）]/);
          if (match) {
            chunks.push({
              phrase: match[1].trim(),
              translation: match[2].trim(),
              context: '纠错'
            });
          } else {
            const phrase = opt.replace(/^["“'‘]|["”'’]$/g, '').trim();
            chunks.push({
              phrase,
              translation: '地道表达',
              context: '纠错'
            });
          }
        }
        lastBugChunksCount = chunks.length - startIdx;
      } else if (trimmedLine.startsWith('- **错误分析**：') && lastBugChunksCount > 0) {
        const analysis = trimmedLine.replace('- **错误分析**：', '').trim();
        // Apply analysis to all options from the current bug block
        for (let i = 0; i < lastBugChunksCount; i++) {
          chunks[chunks.length - 1 - i].analysis = analysis;
        }
      }
    }

    // Parse Gold Chunks section
    if (inGoldSection && trimmedLine.startsWith('- **')) {
      // Regex to capture the phrase in quotes and context in parentheses
      // Format: - **词块 1**："Phrase" (场景：Context)
      const match = trimmedLine.match(/- \*\*.*?\*\*[：:]\s*["“'‘](.*?)["”'’]\s*[(（](.*?)[)）]/);
      
      if (match) {
        const phrase = match[1].trim();
        const rawContext = match[2].trim();
        
        let translation = '';
        let context = '';

        // Handle context and translation inside parentheses
        if (rawContext.includes('翻译：') || rawContext.includes('translation:')) {
            const transMatch = rawContext.match(/(?:翻译|translation)[：:](.*?)(?:\s|$)/);
            if (transMatch) {
                translation = transMatch[1].trim();
            }
            const sceneMatch = rawContext.match(/(?:场景|context)[：:](.*)/);
            if (sceneMatch) {
                context = sceneMatch[1].trim();
            } else {
                context = rawContext.replace(/(?:翻译|translation)[：:].*?(?:\s|$)/, '').trim();
            }
        } else if (rawContext.includes('场景：') || rawContext.includes('context:')) {
            context = rawContext.replace(/^(?:场景|context)[：:]/, '').trim();
            if (!translation) translation = context; // Fallback: use context as translation if missing
        } else {
            context = rawContext;
            if (!translation) translation = context;
        }

        chunks.push({
          phrase,
          translation: translation || '地道表达',
          context
        });
      }
    }
  }

  return chunks;
}
