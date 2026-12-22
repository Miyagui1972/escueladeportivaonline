import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// POST - Agregar jugador a ficha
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
      return NextResponse.json({ error: 'Sin permisos suficientes' }, { status: 403 });
    }

    const { id: fichaPartidoId } = await params;
    const body = await request.json();
    const { alumnoId, esTitular, posicion, numeroCamiseta, minutoEntrada } = body;

    if (!alumnoId || !posicion) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    const jugador = await prisma.jugadorPartido.create({
      data: {
        fichaPartidoId,
        alumnoId,
        esTitular: esTitular || false,
        posicion,
        numeroCamiseta,
        minutoEntrada: esTitular ? 0 : minutoEntrada,
      },
      include: {
        alumno: {
          include: {
            usuario: {
              select: { nombres: true, apellidos: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ jugador }, { status: 201 });
  } catch (error) {
    console.error('Error al agregar jugador:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

// PUT - Actualizar jugador (minutos, cambios)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!['COORDINADOR', 'PROFESOR'].includes(session.user.rol || '')) {
      return NextResponse.json({ error: 'Sin permisos suficientes' }, { status: 403 });
    }

    const { id: fichaPartidoId } = await params;
    const body = await request.json();
    const { jugadorId, minutosJugados, minutoEntrada, minutoSalida, posicion } = body;

    if (!jugadorId) {
      return NextResponse.json({ error: 'ID de jugador requerido' }, { status: 400 });
    }

    const jugador = await prisma.jugadorPartido.update({
      where: { id: jugadorId, fichaPartidoId },
      data: {
        minutosJugados,
        minutoEntrada,
        minutoSalida,
        posicion,
      },
      include: {
        alumno: {
          include: {
            usuario: {
              select: { nombres: true, apellidos: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ jugador });
  } catch (error) {
    console.error('Error al actualizar jugador:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
