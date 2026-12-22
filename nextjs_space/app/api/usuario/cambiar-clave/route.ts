export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.usuarioId) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const { claveActual, claveNueva } = await request.json();
    if (!claveNueva || claveNueva.length < 8) {
      return NextResponse.json({ error: 'La nueva clave debe tener al menos 8 caracteres.' }, { status: 400 });
    }

    const usuario = await prisma.usuario.findUnique({ where: { id: session.user.usuarioId } });
    if (!usuario) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    const valida = await bcrypt.compare(claveActual || '', usuario.clave);
    if (!valida) {
      return NextResponse.json({ error: 'La clave actual es incorrecta.' }, { status: 400 });
    }

    const nuevaHash = await bcrypt.hash(claveNueva, 10);
    await prisma.usuario.update({
      where: { id: usuario.id },
      data: { clave: nuevaHash, debeCambiarClave: false },
    });
    await prisma.user.updateMany({
      where: { email: usuario.email },
      data: { debeCambiarClave: false },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error al cambiar clave:', error);
    return NextResponse.json({ error: 'Error al cambiar la clave' }, { status: 500 });
  }
}
