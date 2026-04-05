import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { chunkId, wpm, accuracy } = body;
    
    if (!chunkId) {
      return NextResponse.json({ error: 'Missing chunkId' }, { status: 400 });
    }

    const log = await prisma.practiceLog.create({
      data: {
        chunkId,
        wpm: Math.round(wpm),
        accuracy: Math.round(accuracy),
      }
    });
    return NextResponse.json(log);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to save log' }, { status: 500 });
  }
}
