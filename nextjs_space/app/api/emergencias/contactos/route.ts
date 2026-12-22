import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - Listar contactos de emergencia
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const alumnoId = searchParams.get('alumnoId');
    const categoria = searchParams.get('categoria');

    const where: Record<string, unknown> = {};
    if (alumnoId) where.alumnoId = alumnoId;

    // Si se busca por categoría, filtrar alumnos primero
    if (categoria) {
      const contactos = await prisma.contactoEmergencia.findMany({
        where: {
          alumno: {
            categoria,
          },
        },
        include: {
          alumno: {
            include: {
              usuario: {
                select: { nombres: true, apellidos: true, foto: true },
              },
            },
          },
        },
        orderBy: [{ esPrincipal: 'desc' }, { nombre: 'asc' }],
      });
      return NextResponse.json({ contactos });
    }

    const contactos = await prisma.contactoEmergencia.findMany({
      where,
      include: {
        alumno: {
          include: {
            usuario: {
              select: { nombres: true, apellidos: true, foto: true },
            },
          },
        },
      },
      orderBy: [{ esPrincipal: 'desc' }, { nombre: 'asc' }],
    });

    return NextResponse.json({ contactos });
  } catch (error) {
    console.error('Error al obtener contactos de emergencia:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

// POST - Crear contacto de emergencia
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
    const { alumnoId, nombre, relacion, telefonoPrincipal, telefonoSecundario, email, esPrincipal } = body;

    if (!alumnoId || !nombre || !relacion || !telefonoPrincipal) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    // Si es principal, quitar el flag de otros contactos
    if (esPrincipal) {
      await prisma.contactoEmergencia.updateMany({
        where: { alumnoId, esPrincipal: true },
        data: { esPrincipal: false },
      });
    }

    const contacto = await prisma.contactoEmergencia.create({
      data: {
        alumnoId,
        nombre,
        relacion,
        telefonoPrincipal,
        telefonoSecundario,
        email,
        esPrincipal: esPrincipal || false,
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

    return NextResponse.json({ contacto }, { status: 201 });
  } catch (error) {
    console.error('Error al crear contacto de emergencia:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
