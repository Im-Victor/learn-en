import { PrismaClient } from '@prisma/client';
import { getLatestChunks } from '../lib/parser';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting Data Sync (Markdown -> SQLite) ---');
  
  const chunks = getLatestChunks();
  console.log(`Parsed ${chunks.length} chunks from JOURNAL.md.`);

  for (const chunk of chunks) {
    await prisma.chunk.upsert({
      where: { phrase: chunk.phrase },
      update: {
        translation: chunk.translation,
        context: chunk.context,
        analysis: chunk.analysis,
      },
      create: {
        phrase: chunk.phrase,
        translation: chunk.translation,
        context: chunk.context,
        analysis: chunk.analysis,
      },
    });
  }

  console.log('Sync completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
