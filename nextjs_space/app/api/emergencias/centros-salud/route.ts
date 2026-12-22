import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - Listar centros de salud
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo');
    const activo = searchParams.get('activo');

    const where: Record<string, unknown> = {};
    if (tipo) where.tipoAtencion = tipo;
    if (activo !== null) where.activo = activo === 'true';

    const centros = await prisma.centroSalud.findMany({
      where,
      orderBy: { nombre: 'asc' },
    });

    return NextResponse.json({ centros });
  } catch (error) {
    console.error('Error al obtener centros de salud:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

// POST - Crear centro de salud
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Solo coordinadores pueden crear centros de salud
    if (session.user.rol !== 'COORDINADOR') {
      return NextResponse.json({ error: 'Sin permisos suficientes' }, { status: 403 });
    }

    const body = await request.json();
    const { nombre, direccion, telefono, telefonoUrgencia, horarioAtencion, tipoAtencion } = body;

    if (!nombre || !direccion || !telefono || !tipoAtencion) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    const centro = await prisma.centroSalud.create({
      data: {
        escuelaId: session.user.escuelaId || '',
        nombre,
        direccion,
        telefono,
        telefonoUrgencia,
        horarioAtencion,
        tipoAtencion,
      },
    });

    return NextResponse.json({ centro }, { status: 201 });
  } catch (error) {
    console.error('Error al crear centro de salud:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
