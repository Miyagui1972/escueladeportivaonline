import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET: Listar eventos
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo');
    const estado = searchParams.get('estado');
    const categoria = searchParams.get('categoria');

    const whereClause: any = {
      escuelaId: session.user.escuelaId
    };

    if (tipo) whereClause.tipo = tipo;
    if (estado) whereClause.estado = estado;
    if (categoria) whereClause.categorias = { has: categoria };

    const eventos = await prisma.evento.findMany({
      where: whereClause,
      include: {
        creador: {
          select: {
            nombreCorto: true
          }
        },
        asistencias: {
          include: {
            usuario: {
              select: {
                nombreCorto: true
              }
            }
          }
        },
        alineacion: true
      },
      orderBy: {
        fecha: 'desc'
      }
    });

    return NextResponse.json({ eventos, total: eventos.length });
  } catch (error: any) {
    console.error('Error al obtener eventos:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Crear nuevo evento
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!['COORDINADOR', 'PROFESOR'].includes(session.user.rol || '')) {
      return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 });
    }

    const data = await request.json();

    const nuevoEvento = await prisma.evento.create({
      data: {
        escuelaId: session.user.escuelaId!,
        tipo: data.tipo,
        descripcion: data.descripcion,
        fecha: new Date(data.fecha),
        hora: data.hora,
        lugar: data.lugar,
        categorias: data.categorias || [],
        tipoCancha: data.tipoCancha,
        jugadoresPorLado: data.jugadoresPorLado,
        numeroEquipos: data.numeroEquipos,
        rival: data.rival,
        creadorId: session.user.usuarioId!,
        estado: 'PROGRAMADO'
      },
      include: {
        creador: {
          select: {
            nombreCorto: true
          }
        }
      }
    });

    return NextResponse.json({ 
      evento: nuevoEvento, 
      message: 'Evento creado exitosamente' 
    }, { status: 201 });

  } catch (error: any) {
    console.error('Error al crear evento:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
