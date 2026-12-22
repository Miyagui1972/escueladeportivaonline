import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// POST /api/campeonatos/[id]/partidos - Agregar partido
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!['COORDINADOR', 'PROFESOR'].includes(session.user.rol || '')) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { fecha, rival, golesAFavor, golesEnContra } = body;

    if (!fecha || !rival) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    const partido = await prisma.partidoCampeonato.create({
      data: {
        campeonatoId: id,
        fecha: new Date(fecha),
        rival,
        golesAFavor: golesAFavor !== undefined ? golesAFavor : null,
        golesEnContra: golesEnContra !== undefined ? golesEnContra : null,
      },
    });

    return NextResponse.json({ partido }, { status: 201 });
  } catch (error) {
    console.error('Error creating partido:', error);
    return NextResponse.json({ error: 'Error al crear partido' }, { status: 500 });
  }
}
