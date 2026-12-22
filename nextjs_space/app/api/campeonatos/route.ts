import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET /api/campeonatos - Listar campeonatos
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const categoria = searchParams.get('categoria');
    const activo = searchParams.get('activo');
    const ano = searchParams.get('ano');

    const where: Record<string, unknown> = {
      escuelaId: session.user.escuelaId || '',
    };

    if (categoria) where.categoria = categoria;
    if (activo !== null) where.activo = activo === 'true';
    if (ano) {
      where.fechaInicio = {
        gte: new Date(`${ano}-01-01`),
        lt: new Date(`${parseInt(ano) + 1}-01-01`),
      };
    }

    const campeonatos = await prisma.campeonato.findMany({
      where,
      include: {
        jugadores: {
          include: {
            usuario: {
              select: {
                nombres: true,
                apellidos: true,
              },
            },
          },
        },
        cuerpoTecnico: {
          include: {
            usuario: {
              select: {
                nombres: true,
                apellidos: true,
              },
            },
          },
        },
        partidos: {
          orderBy: { fecha: 'asc' },
        },
      },
      orderBy: { fechaInicio: 'desc' },
    });

    // Calcular estadísticas para cada campeonato
    const campeonatosConStats = campeonatos.map((c) => {
      const stats = {
        partidosJugados: c.partidos.filter((p) => p.golesAFavor !== null).length,
        victorias: c.partidos.filter(
          (p) => p.golesAFavor !== null && p.golesEnContra !== null && p.golesAFavor > p.golesEnContra
        ).length,
        empates: c.partidos.filter(
          (p) => p.golesAFavor !== null && p.golesEnContra !== null && p.golesAFavor === p.golesEnContra
        ).length,
        derrotas: c.partidos.filter(
          (p) => p.golesAFavor !== null && p.golesEnContra !== null && p.golesAFavor < p.golesEnContra
        ).length,
        golesAFavor: c.partidos.reduce((sum, p) => sum + (p.golesAFavor || 0), 0),
        golesEnContra: c.partidos.reduce((sum, p) => sum + (p.golesEnContra || 0), 0),
      };
      return { ...c, stats };
    });

    return NextResponse.json({ campeonatos: campeonatosConStats });
  } catch (error) {
    console.error('Error fetching campeonatos:', error);
    return NextResponse.json({ error: 'Error al obtener campeonatos' }, { status: 500 });
  }
}

// POST /api/campeonatos - Crear campeonato
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (session.user.rol !== 'COORDINADOR') {
      return NextResponse.json({ error: 'Solo coordinadores pueden crear campeonatos' }, { status: 403 });
    }

    const body = await request.json();
    const { nombre, categoria, fechaInicio, fechaFin, organizador, jugadoresIds, profesoresIds } = body;

    if (!nombre || !categoria || !fechaInicio || !fechaFin || !organizador) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    const campeonato = await prisma.campeonato.create({
      data: {
        escuelaId: session.user.escuelaId || '',
        nombre,
        categoria,
        fechaInicio: new Date(fechaInicio),
        fechaFin: new Date(fechaFin),
        organizador,
        jugadores: jugadoresIds?.length
          ? { connect: jugadoresIds.map((id: string) => ({ id })) }
          : undefined,
        cuerpoTecnico: profesoresIds?.length
          ? { connect: profesoresIds.map((id: string) => ({ id })) }
          : undefined,
      },
      include: {
        jugadores: true,
        cuerpoTecnico: true,
      },
    });

    return NextResponse.json({ campeonato }, { status: 201 });
  } catch (error) {
    console.error('Error creating campeonato:', error);
    return NextResponse.json({ error: 'Error al crear campeonato' }, { status: 500 });
  }
}
