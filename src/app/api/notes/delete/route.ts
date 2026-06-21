import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function DELETE(request: Request) {
  try {
    const { filename } = await request.json();

    if (!filename) {
      return NextResponse.json({ error: 'Filename is required' }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), 'uploads');
    const targetPath = path.join(uploadsDir, path.basename(filename));

    if (!fs.existsSync(targetPath)) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    await fs.promises.unlink(targetPath);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Delete Notes API Error:', err);
    return NextResponse.json({ error: 'Failed to delete note: ' + err.message }, { status: 500 });
  }
}
