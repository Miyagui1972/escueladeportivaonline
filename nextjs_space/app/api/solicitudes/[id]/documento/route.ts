export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getDownloadUrl } from '@/lib/s3';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.rol !== 'SUPERADMINISTRADOR') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }
  const tipo = request.nextUrl.searchParams.get('tipo');
  const solicitud = await prisma.solicitudEscuela.findUnique({ where: { id: params.id } });
  if (!solicitud) {
    return NextResponse.json({ error: 'Solicitud no encontrada' }, { status: 404 });
  }
  const key = tipo === 'carnet' ? solicitud.docCarnet : solicitud.docConstitucion;
  if (!key) {
    return NextResponse.json({ error: 'Documento no disponible' }, { status: 404 });
  }
  const url = await getDownloadUrl(key);
  return NextResponse.json({ url });
}
