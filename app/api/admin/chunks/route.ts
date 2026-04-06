import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const skip = (page - 1) * pageSize;

    const where: any = {};
    
    if (category && category !== 'all') {
      where.categories = {
        some: { name: category }
      };
    }
    
    if (search) {
      where.OR = [
        { phrase: { contains: search } },
        { translation: { contains: search } }
      ];
    }

    const [chunks, total] = await Promise.all([
      prisma.chunk.findMany({
        where,
        include: {
          categories: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.chunk.count({ where })
    ]);

    return NextResponse.json({
      chunks,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    });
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
