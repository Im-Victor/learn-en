import fs from 'fs';
import path from 'path';

export interface Chunk {
  phrase: string;
  translation: string;
  context?: string;
}

/**
 * Parses the JOURNAL.md file to extract English chunks from the "🟢 金句区" section.
 * Supports various formats including:
 * - - **词块 1**："Phrase" (场景：Context)
 * - - **词块 1**："Phrase" / "Translation" (场景：Context)
 * - - **词块 1**："Phrase" (场景：Context / Translation)
 * - - **词块 1**："Phrase" (翻译：Translation 场景：Context)
 */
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
