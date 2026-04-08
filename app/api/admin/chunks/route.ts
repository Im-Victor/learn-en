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
        { translation: { contains: search } },
        { context: { contains: search } }
      ];
    }

    const [chunks, total] = await Promise.all([
      prisma.chunk.findMany({
        where,
        include: {
          categories: {
            select: { id: true, name: true }
          }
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
  let body: any;
  try {
    body = await req.json();
    const { id, phrase, translation, context, analysis, difficulty, categories } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    // Robust category sync: use connectOrCreate to avoid "record not found" errors
    const categoriesUpdate = categories ? {
      set: [], // Clear existing relations first
      connectOrCreate: categories.map((name: string) => ({
        where: { name: name.trim() },
        create: { 
          name: name.trim(),
          icon: 'Tag' 
        }
      }))
    } : undefined;

    const updatedChunk = await prisma.chunk.update({
      where: { id },
      data: {
        phrase: phrase !== undefined ? phrase : undefined,
        translation: translation !== undefined ? translation : undefined,
        context: context !== undefined ? context : undefined,
        analysis: analysis !== undefined ? analysis : undefined,
        difficulty: (difficulty !== undefined && difficulty !== "") ? Number(difficulty) : undefined,
        categories: categoriesUpdate,
      },
      include: {
        categories: {
          select: { id: true, name: true }
        }
      }
    });

    return NextResponse.json(updatedChunk);
  } catch (error: any) {
    console.error('[Chunks API] Update error:', error);
    
    if (error.code === 'P2002') {
      const duplicatedPhrase = body?.phrase ? ` "${body.phrase}"` : "";
      return NextResponse.json({ 
        error: `The phrase${duplicatedPhrase} already exists in your library. Please use a unique phrase.`,
        code: 'UNIQUE_CONSTRAINT_VIOLATION' 
      }, { status: 409 });
    }

    return NextResponse.json({ error: error.message || 'Failed to update chunk' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    // Delete related practice logs first (if not cascading in DB)
    await prisma.practiceLog.deleteMany({
      where: { chunkId: id }
    });

    await prisma.chunk.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: 'Chunk deleted successfully' });
  } catch (error: any) {
    console.error('[Chunks API] Delete error:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete chunk' }, { status: 500 });
  }
}
