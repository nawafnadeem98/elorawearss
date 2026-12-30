import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { requireAdmin } from '@/lib/admin';

export const runtime = 'nodejs';

export async function POST(request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const formData = await request.formData();
    const files = formData.getAll('files').filter((item) => item instanceof File);

    if (!files.length) {
      return NextResponse.json({ error: 'Select at least one image.' }, { status: 400 });
    }

    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
    const uploads = [];

    for (const file of files) {
      if (!allowedTypes.has(file.type)) {
        return NextResponse.json({ error: 'Only JPG, PNG, WEBP or AVIF images are allowed.' }, { status: 400 });
      }
      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json({ error: 'Each image must be 5 MB or smaller.' }, { status: 400 });
      }

      const extension = path.extname(file.name).toLowerCase() || (file.type === 'image/png' ? '.png' : file.type === 'image/webp' ? '.webp' : file.type === 'image/avif' ? '.avif' : '.jpg');
      const filename = `${randomUUID()}${extension}`;
      const directory = path.join(process.cwd(), 'public', 'uploads');
      await mkdir(directory, { recursive: true });
      await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));
      uploads.push(`/uploads/${filename}`);
    }

    return NextResponse.json({ ok: true, urls: uploads });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Images could not be uploaded.' }, { status: 500 });
  }
}
