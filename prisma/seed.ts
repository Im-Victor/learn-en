import { PrismaClient } from '@prisma/client';
import { syncMarkdownToDb } from '../lib/sync';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting Data Sync (Markdown -> SQLite) ---');
  
  const count = await syncMarkdownToDb('JOURNAL.md');
  console.log(`Sync completed: ${count} chunks updated/created.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
