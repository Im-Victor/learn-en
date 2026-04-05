import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const chunks = await prisma.chunk.findMany({
      orderBy: { createdAt: 'desc' }
    });
    
    // Server-side debugging
    const stats = chunks.reduce((acc: any, c) => {
      acc[c.difficulty] = (acc[c.difficulty] || 0) + 1;
      return acc;
    }, {});
    console.log(`[API] Returning ${chunks.length} chunks. Difficulty distribution:`, stats);

    return NextResponse.json(chunks);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch chunks' }, { status: 500 });
  }
}
