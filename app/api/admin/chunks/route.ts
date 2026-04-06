import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const chunks = await prisma.chunk.findMany({
      include: {
        categories: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(chunks);
  } catch (error) {
    console.error('[Chunks API] Fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch chunks' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, translation, category, difficulty, categories } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const updatedChunk = await prisma.chunk.update({
      where: { id },
      data: {
        translation,
        category, // Keep for temporary migration
        difficulty: difficulty !== undefined ? Number(difficulty) : undefined,
        categories: categories ? {
          set: categories.map((name: string) => ({ name })),
        } : undefined,
      },
      include: {
        categories: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(updatedChunk);
  } catch (error) {
    console.error('[Chunks API] Update error:', error);
    if ((error as any).code === 'P2025') {
      return NextResponse.json(
        { error: 'Chunk not found or one or more categories do not exist' },
        { status: 404 }
      );
    }
    return NextResponse.json({ error: 'Failed to update chunk' }, { status: 500 });
  }
}
