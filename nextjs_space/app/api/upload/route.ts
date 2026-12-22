export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { uploadBuffer, buildKey } from '@/lib/s3';

const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
const MAX = 15 * 1024 * 1024; // 15MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const tipo = (formData.get('tipo') as string) || 'documento';

    if (!file) {
      return NextResponse.json({ error: 'No se recibió ningún archivo' }, { status: 400 });
    }
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ error: 'Formato no permitido. Use PDF, JPG o PNG.' }, { status: 400 });
    }
    if (file.size > MAX) {
      return NextResponse.json({ error: 'El archivo supera el máximo de 15MB' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = buildKey('solicitudes', randomUUID(), `${tipo}-${safeName}`);
    await uploadBuffer(key, buffer, file.type);

    return NextResponse.json({ cloud_storage_path: key });
  } catch (error) {
    console.error('Error al subir archivo:', error);
    return NextResponse.json({ error: 'Error al subir el archivo' }, { status: 500 });
  }
}
