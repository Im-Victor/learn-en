import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const chunks = await prisma.chunk.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(chunks);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch chunks' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, translation, category, difficulty } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const updatedChunk = await prisma.chunk.update({
      where: { id },
      data: {
        translation,
        category,
        difficulty: difficulty ? Number(difficulty) : undefined,
      },
    });

    return NextResponse.json(updatedChunk);
  } catch (error) {
    console.error('[Chunks API] Update error:', error);
    return NextResponse.json({ error: 'Failed to update chunk' }, { status: 500 });
  }
}
