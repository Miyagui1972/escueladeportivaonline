import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - Listar alineaciones
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const eventoId = searchParams.get('eventoId');
    const tipo = searchParams.get('tipo');

    const where: Record<string, unknown> = {};
    if (eventoId) where.eventoId = eventoId;
    if (tipo) where.tipo = tipo;

    const alineaciones = await prisma.alineacion.findMany({
      where,
      include: {
        evento: {
          select: {
            descripcion: true,
            fecha: true,
            lugar: true,
            categorias: true,
          },
        },
        creador: {
          select: {
            nombres: true,
            apellidos: true,
          },
        },
      },
      orderBy: { fechaCreacion: 'desc' },
    });

    return NextResponse.json({ alineaciones });
  } catch (error) {
    console.error('Error al obtener alineaciones:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

// POST - Crear alineación
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!['COORDINADOR', 'PROFESOR'].includes(session.user.rol || '')) {
      return NextResponse.json({ error: 'Sin permisos suficientes' }, { status: 403 });
    }

    const body = await request.json();
    const {
      eventoId,
      tipo,
      tipoCancha,
      jugadoresPorLado,
      formacion,
      equipos,
      titulares,
      suplentes,
      considerarAsistencia,
    } = body;

    if (!eventoId || !tipo || !tipoCancha || !jugadoresPorLado || !formacion) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    // Verificar si ya existe una alineación para este evento
    const existente = await prisma.alineacion.findUnique({
      where: { eventoId },
    });

    if (existente) {
      return NextResponse.json(
        { error: 'Ya existe una alineación para este evento' },
        { status: 400 }
      );
    }

    // Obtener el usuario actual
    const usuario = await prisma.usuario.findUnique({
      where: { rut: session.user.rut || '' },
    });

    if (!usuario) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    const alineacion = await prisma.alineacion.create({
      data: {
        eventoId,
        creadorId: usuario.id,
        tipo,
        tipoCancha,
        jugadoresPorLado,
        formacion,
        equipos: equipos ? JSON.stringify(equipos) : null,
        titulares: titulares ? JSON.stringify(titulares) : null,
        suplentes: suplentes ? JSON.stringify(suplentes) : null,
        considerarAsistencia: considerarAsistencia || false,
      },
      include: {
        evento: {
          select: {
            descripcion: true,
            fecha: true,
          },
        },
        creador: {
          select: {
            nombres: true,
            apellidos: true,
          },
        },
      },
    });

    return NextResponse.json({ alineacion }, { status: 201 });
  } catch (error) {
    console.error('Error al crear alineación:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
