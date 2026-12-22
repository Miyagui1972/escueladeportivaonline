import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - Obtener documento específico
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    const documento = await prisma.documento.findUnique({
      where: { id: params.id }
    });
    
    if (!documento) {
      return NextResponse.json(
        { success: false, error: 'Documento no encontrado' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      documento
    });
    
  } catch (error) {
    console.error('Error obteniendo documento:', error);
    return NextResponse.json(
      { success: false, error: 'Error obteniendo documento' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar documento
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    if (session.user.rol !== 'COORDINADOR') {
      return NextResponse.json(
        { success: false, error: 'Solo coordinadores pueden eliminar documentos' },
        { status: 403 }
      );
    }
    
    await prisma.documento.delete({
      where: { id: params.id }
    });
    
    return NextResponse.json({
      success: true,
      message: 'Documento eliminado exitosamente'
    });
    
  } catch (error) {
    console.error('Error eliminando documento:', error);
    return NextResponse.json(
      { success: false, error: 'Error eliminando documento' },
      { status: 500 }
    );
  }
}
