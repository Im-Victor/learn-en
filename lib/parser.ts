import fs from 'fs';
import path from 'path';

export interface Chunk {
  phrase: string;
  translation: string;
  context?: string;
  analysis?: string;
  categories: string[];
}

/**
 * Cleans a phrase by removing wrapping quotes, backticks, and whitespace.
 */
function cleanPhrase(text: string): string {
  if (!text) return "";
  // Strip backticks, single quotes, double quotes, and curly quotes from beginning and end
  return text.trim().replace(/^[`"“'‘]+|[`"”'’]+$/g, '').trim();
}

/**
 * Parses a markdown file to extract English chunks.
 * Supports JOURNAL.md format and dialogue table format.
 */
export function getLatestChunks(filename: string = 'JOURNAL.md'): Chunk[] {
  const pathsToTry = [
    path.join(process.cwd(), 'docs', 'progress', filename),
    path.join(process.cwd(), 'docs', 'import', filename),
    path.join(process.cwd(), filename)
  ];
  
  let filePath = '';
  for (const p of pathsToTry) {
    if (fs.existsSync(p)) {
      filePath = p;
      break;
    }
  }

  if (!filePath) {
    console.warn(`File not found: ${filename}`);
    return [];
  }
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const chunks: Chunk[] = [];
  const lines = content.split('\n');
  let inGoldSection = false;
  let inBugSection = false;
  let lastBugChunksCount = 0;
  const headerStack: string[] = [];

  for (const line of lines) {
    const trimmedLine = line.trim();
    
    if (trimmedLine === '---') {
      inGoldSection = false;
      inBugSection = false;
      continue;
    }

    if (trimmedLine.startsWith('#')) {
      const headerMatch = trimmedLine.match(/^(#+)\s+(.*)$/);
      if (headerMatch) {
        const level = headerMatch[1].length;
        const title = headerMatch[2].trim();
        
        while (headerStack.length >= level) {
          headerStack.pop();
        }
        headerStack.push(title);
        
        if (title.includes('🟢 金句区')) {
          inGoldSection = true;
          inBugSection = false;
        } else if (title.includes('🔴 纠错区')) {
          inGoldSection = false;
          inBugSection = true;
        } else {
          if (level <= 2) {
            inGoldSection = false;
            inBugSection = false;
          }
        }
        continue;
      }
    }

    // Parse Markdown Table Rows
    if (trimmedLine.startsWith('|') && trimmedLine.includes('|')) {
      const parts = trimmedLine.split('|').map(p => p.trim());
      if (parts.length >= 4) {
        const col1 = parts[1]; // Context
        const col2 = parts[2]; // Phrase
        const col3 = parts[3]; // Translation/Notes

        const isHeader = (col1.toLowerCase().includes('expression') || col1.toLowerCase().includes('phrase') || col1.includes('表达') || col1.includes('场景')) && 
                         (col2.toLowerCase().includes('translation') || col2.toLowerCase().includes('phrase') || col2.includes('翻译') || col2.includes('建议'));

        const isSeparator = col1.includes('---');

        if (!isHeader && !isSeparator && col2) {
          const chunkCategories = [...headerStack];

          if (/^\d+(, \d+)*$/.test(col2)) continue; 

          // Inline Tags
          const tagRegex = /Tags:\s*([^)]+)/i;
          const tagMatch = col3.match(tagRegex);
          let finalTranslation = col3;

          if (tagMatch) {
            const tags = tagMatch[1].split(',').map(t => t.trim());
            chunkCategories.push(...tags);
            finalTranslation = col3.replace(tagRegex, '').trim();
          }

          chunks.push({
            phrase: cleanPhrase(col2),
            translation: finalTranslation || '地道表达',
            context: cleanPhrase(col1),
            categories: chunkCategories
          });
          continue;
        }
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
              phrase: cleanPhrase(match[1]),
              translation: match[2].trim(),
              context: '纠错',
              categories: [...headerStack]
            });
          } else {
            chunks.push({
              phrase: cleanPhrase(opt),
              translation: '地道表达',
              context: '纠错',
              categories: [...headerStack]
            });
          }
        }
        lastBugChunksCount = chunks.length - startIdx;
      } else if (trimmedLine.startsWith('- **错误分析**：') && lastBugChunksCount > 0) {
        const analysis = trimmedLine.replace('- **错误分析**：', '').trim();
        for (let i = 0; i < lastBugChunksCount; i++) {
          chunks[chunks.length - 1 - i].analysis = analysis;
        }
      }
    }

    // Parse Gold Chunks section
    if (inGoldSection && trimmedLine.startsWith('- **')) {
      const match = trimmedLine.match(/- \*\*.*?\*\*[：:]\s*["“'‘](.*?)["”'’]\s*[(（](.*?)[)）]/);
      if (match) {
        const phrase = match[1].trim();
        const rawContext = match[2].trim();
        let translation = '';
        let context = '';
        if (rawContext.includes('翻译：') || rawContext.includes('translation:')) {
            const transMatch = rawContext.match(/(?:翻译|translation)[：:](.*?)(?:\s|$)/);
            if (transMatch) translation = transMatch[1].trim();
            const sceneMatch = rawContext.match(/(?:场景|context)[：:](.*)/);
            if (sceneMatch) context = sceneMatch[1].trim();
            else context = rawContext.replace(/(?:翻译|translation)[：:].*?(?:\s|$)/, '').trim();
        } else if (rawContext.includes('场景：') || rawContext.includes('context:')) {
            context = rawContext.replace(/^(?:场景|context)[：:]/, '').trim();
            if (!translation) translation = context;
        } else {
            context = rawContext;
            if (!translation) translation = context;
        }
        chunks.push({
          phrase: cleanPhrase(phrase),
          translation: translation || '地道表达',
          context: cleanPhrase(context),
          categories: [...headerStack]
        });
      }
    }
  }
  return chunks;
}
