import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// PUT /api/campeonatos/[id]/partidos/[partidoId] - Actualizar partido
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; partidoId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!['COORDINADOR', 'PROFESOR'].includes(session.user.rol || '')) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const { partidoId } = await params;
    const body = await request.json();
    const { fecha, rival, golesAFavor, golesEnContra } = body;

    const partido = await prisma.partidoCampeonato.update({
      where: { id: partidoId },
      data: {
        ...(fecha && { fecha: new Date(fecha) }),
        ...(rival && { rival }),
        ...(golesAFavor !== undefined && { golesAFavor }),
        ...(golesEnContra !== undefined && { golesEnContra }),
      },
    });

    return NextResponse.json({ partido });
  } catch (error) {
    console.error('Error updating partido:', error);
    return NextResponse.json({ error: 'Error al actualizar partido' }, { status: 500 });
  }
}

// DELETE /api/campeonatos/[id]/partidos/[partidoId] - Eliminar partido
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; partidoId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!['COORDINADOR', 'PROFESOR'].includes(session.user.rol || '')) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const { partidoId } = await params;

    // Eliminar estadísticas primero
    await prisma.estadisticaCampeonato.deleteMany({
      where: { partidoId },
    });

    await prisma.partidoCampeonato.delete({ where: { id: partidoId } });

    return NextResponse.json({ message: 'Partido eliminado' });
  } catch (error) {
    console.error('Error deleting partido:', error);
    return NextResponse.json({ error: 'Error al eliminar partido' }, { status: 500 });
  }
}
