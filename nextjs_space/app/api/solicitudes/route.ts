export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.rol !== 'SUPERADMINISTRADOR') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const solicitudes = await prisma.solicitudEscuela.findMany({
    orderBy: { fechaSolicitud: 'desc' },
  });
  return NextResponse.json({ solicitudes });
}
