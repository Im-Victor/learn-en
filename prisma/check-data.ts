import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const chunks = await prisma.chunk.findMany({
    take: 5,
    select: {
      phrase: true,
      translation: true,
      context: true,
    }
  });
  console.log(JSON.stringify(chunks, null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
