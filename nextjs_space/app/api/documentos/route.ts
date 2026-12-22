import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - Listar documentos generados
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo');
    const estado = searchParams.get('estado');
    
    const where: Record<string, unknown> = {
      escuelaId: session.user.escuelaId
    };
    
    if (tipo) where.tipo = tipo;
    if (estado) where.estado = estado;
    
    const documentos = await prisma.documento.findMany({
      where,
      orderBy: { fechaGeneracion: 'desc' },
      take: 50
    });
    
    return NextResponse.json({
      success: true,
      documentos
    });
    
  } catch (error) {
    console.error('Error obteniendo documentos:', error);
    return NextResponse.json(
      { success: false, error: 'Error obteniendo documentos' },
      { status: 500 }
    );
  }
}

// POST - Solicitar generación de documento
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    if (!['COORDINADOR', 'PROFESOR'].includes(session.user.rol!)) {
      return NextResponse.json(
        { success: false, error: 'No tiene permisos para generar documentos' },
        { status: 403 }
      );
    }
    
    const body = await request.json();
    const { tipo, titulo, descripcion, filtros, formato } = body;
    
    if (!tipo || !titulo) {
      return NextResponse.json(
        { success: false, error: 'Tipo y título son requeridos' },
        { status: 400 }
      );
    }
    
    const documento = await prisma.documento.create({
      data: {
        escuelaId: session.user.escuelaId!,
        tipo,
        titulo,
        descripcion,
        filtros: filtros || {},
        formato: formato || 'PDF',
        estado: 'GENERANDO',
        generadoPor: session.user.id
      }
    });
    
    return NextResponse.json({
      success: true,
      documento
    }, { status: 201 });
    
  } catch (error) {
    console.error('Error creando documento:', error);
    return NextResponse.json(
      { success: false, error: 'Error creando documento' },
      { status: 500 }
    );
  }
}
