import { PrismaClient } from '@prisma/client';
import { syncMarkdownToDb } from '../lib/sync';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting Data Sync (Batch Import) ---');
  
  let totalCount = 0;

  // 1. Sync the primary journal
  totalCount += await syncMarkdownToDb('JOURNAL.md');

  // 2. Sync all files in docs/import/
  const importDir = path.join(process.cwd(), 'docs', 'import');
  if (fs.existsSync(importDir)) {
    const files = fs.readdirSync(importDir).filter(f => f.endsWith('.md') && f !== 'INDEX.md');
    console.log(`[Batch] Found ${files.length} files in import directory.`);
    
    for (const file of files) {
      const count = await syncMarkdownToDb(file);
      totalCount += count;
    }
  }

  console.log(`Batch sync completed: ${totalCount} chunks processed in total.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
