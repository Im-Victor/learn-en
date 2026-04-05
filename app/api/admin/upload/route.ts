import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { syncMarkdownToDb } from '@/lib/sync';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (!file.name.endsWith('.md')) {
      return NextResponse.json({ error: 'Only .md files are allowed' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Prepend date to filename
    const date = new Date().toISOString().split('T')[0];
    const filename = `${date}-${file.name}`;
    const filePath = path.join(process.cwd(), 'docs/import', filename);

    // Ensure directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Save the file
    fs.writeFileSync(filePath, buffer);
    console.log(`[Upload] File saved to ${filePath}`);

    // Trigger sync
    const syncCount = await syncMarkdownToDb(filename);

    return NextResponse.json({ 
      success: true, 
      message: `File uploaded and synced successfully!`, 
      filename,
      syncCount 
    });
  } catch (error) {
    console.error('[Upload] Error processing upload:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
