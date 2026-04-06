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
 * Parses a markdown file to extract English chunks.
 * Supports JOURNAL.md format and dialogue table format.
 */
export function getLatestChunks(filename: string = 'JOURNAL.md'): Chunk[] {
  // Check multiple possible locations for the file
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
    
    // Handle horizontal rules to terminate sections and prevent cross-date parsing
    if (trimmedLine === '---') {
      inGoldSection = false;
      inBugSection = false;
      continue;
    }

    // Dynamic Categorization: Recognize headers
    if (trimmedLine.startsWith('#')) {
      const headerMatch = trimmedLine.match(/^(#+)\s+(.*)$/);
      if (headerMatch) {
        const level = headerMatch[1].length;
        const title = headerMatch[2].trim();
        
        // Update header stack: Level 1 is #, Level 2 is ##, etc.
        // If we see a header at level n, it becomes the nth element in the stack
        while (headerStack.length >= level) {
          headerStack.pop();
        }
        headerStack.push(title);
        
        // Update section flags for JOURNAL.md format
        if (title.includes('🟢 金句区')) {
          inGoldSection = true;
          inBugSection = false;
        } else if (title.includes('🔴 纠错区')) {
          inGoldSection = false;
          inBugSection = true;
        } else {
          // Only level 1 and 2 headers should reset sections if they aren't explicit
          if (level <= 2) {
            inGoldSection = false;
            inBugSection = false;
          }
        }
        continue;
      }
    }

    // Parse Markdown Table Rows (e.g., in dialogue files)
    if (trimmedLine.startsWith('|') && trimmedLine.includes('|')) {
      const parts = trimmedLine.split('|').map(p => p.trim());
      // Basic validation: must have at least 4 parts (| Col1 | Col2 | Col3 | -> ["", "C1", "C2", "C3", ""])
      if (parts.length >= 4) {
        const col1 = parts[1]; // Original
        const col2 = parts[2]; // Suggested
        const col3 = parts[3]; // Notes

        // Skip header and separator rows
        const isHeader = col1.toLowerCase().includes('expression') || col1.includes('您的表达') || col1.includes('Original');
        const isSeparator = col1.includes('---');

        if (!isHeader && !isSeparator && col2) {
          const chunkCategories = [...headerStack];
          
          // Inline Tags: Check if Notes (col3) contains Tags: cat1, cat2
          const tagRegex = /Tags:\s*([^)]+)/i;
          const tagMatch = col3.match(tagRegex);
          let finalTranslation = col3;

          if (tagMatch) {
            const tags = tagMatch[1].split(',').map(t => t.trim());
            chunkCategories.push(...tags);
            finalTranslation = col3.replace(tagRegex, '').trim();
          }

          chunks.push({
            phrase: col2.replace(/^["“'‘]|["”'’]$/g, '').trim(),
            translation: finalTranslation || '地道表达',
            context: col1.replace(/^["“'‘]|["”'’]$/g, '').trim(),
            categories: chunkCategories
          });
          continue;
        }
      }
    }

    // Parse Bug Fixes section (JOURNAL.md format)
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
              context: '纠错',
              categories: [...headerStack]
            });
          } else {
            const phrase = opt.replace(/^["“'‘]|["”'’]$/g, '').trim();
            chunks.push({
              phrase,
              translation: '地道表达',
              context: '纠错',
              categories: [...headerStack]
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

    // Parse Gold Chunks section (JOURNAL.md format)
    if (inGoldSection && trimmedLine.startsWith('- **')) {
      const match = trimmedLine.match(/- \*\*.*?\*\*[：:]\s*["“'‘](.*?)["”'’]\s*[(（](.*?)[)）]/);
      
      if (match) {
        const phrase = match[1].trim();
        const rawContext = match[2].trim();
        
        let translation = '';
        let context = '';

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
            if (!translation) translation = context;
        } else {
            context = rawContext;
            if (!translation) translation = context;
        }

        chunks.push({
          phrase,
          translation: translation || '地道表达',
          context,
          categories: [...headerStack]
        });
      }
    }
  }

  return chunks;
}
