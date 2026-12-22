import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET: Listar objetivos individuales
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const alumnoId = searchParams.get('alumnoId');
    const profesorId = searchParams.get('profesorId');
    const tipo = searchParams.get('tipo');
    const completado = searchParams.get('completado');

    const whereClause: any = {};
    
    if (alumnoId) {
      whereClause.alumnoId = alumnoId;
    }
    if (profesorId) {
      whereClause.profesorId = profesorId;
    }
    if (tipo) {
      whereClause.tipo = tipo;
    }
    if (completado !== null && completado !== undefined) {
      whereClause.completado = completado === 'true';
    }

    const objetivos = await prisma.objetivosIndividuales.findMany({
      where: whereClause,
      include: {
        alumno: {
          include: {
            usuario: {
              select: {
                nombres: true,
                apellidos: true,
                nombreCorto: true
              }
            }
          }
        },
        profesor: {
          select: {
            nombres: true,
            apellidos: true,
            nombreCorto: true
          }
        }
      },
      orderBy: {
        fechaCreacion: 'desc'
      }
    });

    return NextResponse.json({ objetivos, total: objetivos.length });
  } catch (error: any) {
    console.error('Error al obtener objetivos:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Crear nuevo objetivo
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Solo profesores y coordinadores pueden crear objetivos
    if (session.user.rol !== 'COORDINADOR' && session.user.rol !== 'PROFESOR') {
      return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 });
    }

    const data = await request.json();
    const { alumnoId, tipo, objetivoFinal, objetivoInicial, objetivosIntermedios } = data;

    // Validar datos requeridos
    if (!alumnoId || !tipo || !objetivoFinal || !objetivoInicial) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 });
    }

    // Obtener el usuarioId del profesor desde la sesión
    const usuario = await prisma.usuario.findUnique({
      where: { rut: session.user.rut }
    });

    if (!usuario) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    const objetivo = await prisma.objetivosIndividuales.create({
      data: {
        alumnoId,
        profesorId: usuario.id,
        tipo,
        objetivoFinal,
        objetivoInicial,
        objetivosIntermedios: objetivosIntermedios || [],
        progreso: 0,
        completado: false
      },
      include: {
        alumno: {
          include: {
            usuario: {
              select: {
                nombres: true,
                apellidos: true
              }
            }
          }
        },
        profesor: {
          select: {
            nombres: true,
            apellidos: true
          }
        }
      }
    });

    return NextResponse.json({ 
      objetivo, 
      message: 'Objetivo creado exitosamente' 
    }, { status: 201 });

  } catch (error: any) {
    console.error('Error al crear objetivo:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
