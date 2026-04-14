import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    console.log('[API] Fetching chunks...');
    const chunks = await prisma.chunk.findMany({
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`[API] Found ${chunks.length} chunks`);
    return NextResponse.json(chunks);
  } catch (error) {
    console.error('[API ERROR] Failed to fetch chunks:', error);
    // Return the error message in the response for debugging purposes
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Failed to fetch chunks', details: message }, { status: 500 });
  }
}
