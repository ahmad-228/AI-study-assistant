import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('note') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Define absolute uploads directory in project root
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Sanitize filename
    const originalName = file.name;
    const safeName = Date.now() + '_' + path.basename(originalName).replace(/\s+/g, '_');
    const targetPath = path.join(uploadsDir, safeName);

    // Write file to local disk
    await fs.promises.writeFile(targetPath, buffer);

    return NextResponse.json({
      filename: safeName,
      originalname: originalName,
      size: file.size,
      uploadedAt: new Date().toISOString()
    });
  } catch (err: any) {
    console.error('Upload API Error:', err);
    return NextResponse.json({ error: 'Upload failed: ' + err.message }, { status: 500 });
  }
}
