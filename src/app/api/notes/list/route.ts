import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      return NextResponse.json([]);
    }

    const files = await fs.promises.readdir(uploadsDir);
    const list = files.map((f) => {
      const filePath = path.join(uploadsDir, f);
      const stat = fs.statSync(filePath);
      
      // Clean name from the timestamp prefix we added
      const originalname = f.includes('_') ? f.substring(f.indexOf('_') + 1) : f;

      return {
        filename: f,
        originalname,
        size: stat.size,
        uploadedAt: stat.ctime.toISOString()
      };
    });

    // Sort newest first
    list.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

    return NextResponse.json(list);
  } catch (err: any) {
    console.error('List Notes API Error:', err);
    return NextResponse.json({ error: 'Failed to list notes: ' + err.message }, { status: 500 });
  }
}
