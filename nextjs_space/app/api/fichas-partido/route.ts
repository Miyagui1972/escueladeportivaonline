import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - Listar fichas de partido
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const categoria = searchParams.get('categoria');
    const tipoPartido = searchParams.get('tipoPartido');
    const resultado = searchParams.get('resultado');

    const where: Record<string, unknown> = {};
    if (categoria) where.categoria = categoria;
    if (tipoPartido) where.tipoPartido = tipoPartido;
    if (resultado) where.resultado = resultado;

    const fichas = await prisma.fichaPartido.findMany({
      where,
      include: {
        evento: {
          select: {
            id: true,
            descripcion: true,
            tipo: true,
            estado: true,
          },
        },
        jugadores: {
          include: {
            alumno: {
              include: {
                usuario: {
                  select: { nombres: true, apellidos: true, foto: true },
                },
              },
            },
          },
        },
        goles: {
          include: {
            alumno: {
              include: {
                usuario: {
                  select: { nombres: true, apellidos: true },
                },
              },
            },
          },
        },
        tarjetas: {
          include: {
            alumno: {
              include: {
                usuario: {
                  select: { nombres: true, apellidos: true },
                },
              },
            },
          },
        },
      },
      orderBy: { fecha: 'desc' },
    });

    return NextResponse.json({ fichas });
  } catch (error) {
    console.error('Error al obtener fichas de partido:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

// POST - Crear ficha de partido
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
      categoria,
      rival,
      fecha,
      lugar,
      formacion,
      tipoPartido,
      jugadores, // Array de { alumnoId, esTitular, posicion, numeroCamiseta }
    } = body;

    if (!eventoId || !categoria || !rival || !fecha || !lugar || !formacion || !tipoPartido) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    // Verificar si ya existe una ficha para este evento
    const existente = await prisma.fichaPartido.findUnique({
      where: { eventoId },
    });

    if (existente) {
      return NextResponse.json(
        { error: 'Ya existe una ficha de partido para este evento' },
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

    // Crear ficha con jugadores en transacción
    const ficha = await prisma.$transaction(async (tx) => {
      const nuevaFicha = await tx.fichaPartido.create({
        data: {
          eventoId,
          categoria,
          rival,
          fecha: new Date(fecha),
          lugar,
          formacion,
          tipoPartido,
          creadorId: usuario.id,
        },
      });

      // Crear jugadores si se proporcionaron
      if (jugadores && jugadores.length > 0) {
        await tx.jugadorPartido.createMany({
          data: jugadores.map((j: { alumnoId: string; esTitular: boolean; posicion: string; numeroCamiseta?: number }) => ({
            fichaPartidoId: nuevaFicha.id,
            alumnoId: j.alumnoId,
            esTitular: j.esTitular,
            posicion: j.posicion,
            numeroCamiseta: j.numeroCamiseta,
          })),
        });
      }

      return nuevaFicha;
    });

    // Obtener ficha completa
    const fichaCompleta = await prisma.fichaPartido.findUnique({
      where: { id: ficha.id },
      include: {
        jugadores: {
          include: {
            alumno: {
              include: {
                usuario: {
                  select: { nombres: true, apellidos: true },
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ ficha: fichaCompleta }, { status: 201 });
  } catch (error) {
    console.error('Error al crear ficha de partido:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
