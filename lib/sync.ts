import { prisma } from './prisma';
import { getLatestChunks } from './parser';

/**
 * Synchronizes chunks from a markdown file to the database.
 * If chunks already exist (based on the unique phrase), they are updated.
 */
export async function syncMarkdownToDb(filename: string) {
  const chunks = getLatestChunks(filename);
  
  if (chunks.length === 0) {
    console.warn(`[Sync] No chunks found in ${filename}`);
    return 0;
  }

  console.log(`[Sync] Found ${chunks.length} chunks in ${filename}. Syncing to DB...`);

  let count = 0;
  for (const chunk of chunks) {
    try {
      // 1. Ensure all categories in the hierarchy exist and are linked
      const categoryIds: string[] = [];
      let lastCategoryId: string | null = null;
      
      // If no categories from headers, use "General" as default
      const categoriesToSync = chunk.categories.length > 0 ? chunk.categories : ['General'];

      for (const catName of categoriesToSync) {
        // Smart Icon Inference
        let icon = 'Tag';
        const nameLower = catName.toLowerCase();
        if (nameLower.includes('speaking')) icon = 'Mic';
        else if (nameLower.includes('listening')) icon = 'Headphones';
        else if (nameLower.includes('reading')) icon = 'BookOpen';
        else if (nameLower.includes('writing')) icon = 'PenTool';
        else if (nameLower.includes('ielts')) icon = 'GraduationCap';
        else if (nameLower.includes('gre')) icon = 'Trophy';
        else if (nameLower.includes('bug') || nameLower.includes('纠错')) icon = 'AlertCircle';
        else if (nameLower.includes('gold') || nameLower.includes('金句')) icon = 'Zap';
        else if (nameLower.includes('daily') || nameLower.includes('日常')) icon = 'Calendar';

        const category = await prisma.category.upsert({
          where: { name: catName },
          update: { 
            parentId: lastCategoryId,
            icon
          },
          create: {
            name: catName,
            parentId: lastCategoryId,
            icon
          }
        });
        lastCategoryId = category.id;
        categoryIds.push(category.id);
      }

      // 2. Upsert the chunk and link to categories
      await prisma.chunk.upsert({
        where: { phrase: chunk.phrase },
        update: {
          translation: chunk.translation,
          context: chunk.context,
          analysis: chunk.analysis,
          category: categoriesToSync[categoriesToSync.length - 1], // leaf category
          categories: {
            set: categoryIds.map(id => ({ id }))
          }
        },
        create: {
          phrase: chunk.phrase,
          translation: chunk.translation,
          context: chunk.context,
          analysis: chunk.analysis,
          category: categoriesToSync[categoriesToSync.length - 1],
          categories: {
            connect: categoryIds.map(id => ({ id }))
          }
        },
      });
      count++;
    } catch (error) {
      console.error(`[Sync] Failed to upsert chunk: ${chunk.phrase}`, error);
    }
  }

  console.log(`[Sync] Successfully synced ${count} chunks.`);
  return count;
}
