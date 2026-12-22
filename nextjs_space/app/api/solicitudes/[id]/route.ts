export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { generarClaveTemporal } from '@/lib/codigo';
import bcrypt from 'bcryptjs';

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.rol !== 'SUPERADMINISTRADOR') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { accion, notasRevision, identidadVerificada } = body as {
      accion: 'APROBAR' | 'RECHAZAR';
      notasRevision?: string;
      identidadVerificada?: boolean;
    };

    const solicitud = await prisma.solicitudEscuela.findUnique({ where: { id: params.id } });
    if (!solicitud) {
      return NextResponse.json({ error: 'Solicitud no encontrada' }, { status: 404 });
    }
    if (solicitud.estado === 'APROBADA') {
      return NextResponse.json({ error: 'La solicitud ya fue aprobada' }, { status: 400 });
    }

    if (accion === 'RECHAZAR') {
      await prisma.solicitudEscuela.update({
        where: { id: params.id },
        data: {
          estado: 'RECHAZADA',
          notasRevision: notasRevision || null,
          fechaRevision: new Date(),
        },
      });
      return NextResponse.json({ ok: true, estado: 'RECHAZADA' });
    }

    // APROBAR -> crear Escuela + Usuario COORDINADOR con clave temporal
    const emailExistente = await prisma.usuario.findUnique({ where: { email: solicitud.emailEncargado } });
    if (emailExistente) {
      return NextResponse.json({ error: 'Ya existe un usuario con ese email.' }, { status: 400 });
    }
    const rutExistente = await prisma.usuario.findUnique({ where: { rut: solicitud.rutEncargado } });
    if (rutExistente) {
      return NextResponse.json({ error: 'Ya existe un usuario con ese RUT.' }, { status: 400 });
    }

    const partes = solicitud.nombreEncargado.trim().split(/\s+/);
    const nombres = partes[0] || solicitud.nombreEncargado;
    const apellidos = partes.slice(1).join(' ') || '-';
    const claveTemporal = generarClaveTemporal();
    const claveHash = await bcrypt.hash(claveTemporal, 10);

    const resultado = await prisma.$transaction(async (tx) => {
      const escuela = await tx.escuela.create({
        data: {
          codigoKey: solicitud.codigoKey,
          nombre: solicitud.nombreEscuela,
          direccionCalle: 'Por definir',
          direccionNumero: 'S/N',
          direccionComuna: 'Por definir',
          direccionRegion: 'Por definir',
          telefono: solicitud.telefonoEncargado || 'Por definir',
          email: solicitud.emailEncargado,
          verificada: Boolean(identidadVerificada),
          mesesActivos: [],
          mesesInactivos: [],
          categorias: [],
          modalidadesPago: [],
        },
      });

      const usuario = await tx.usuario.create({
        data: {
          escuelaId: escuela.id,
          rut: solicitud.rutEncargado,
          nombres,
          apellidos,
          nombreCorto: solicitud.nombreEncargado,
          fechaNacimiento: new Date('1990-01-01'),
          telefono: solicitud.telefonoEncargado ? [solicitud.telefonoEncargado] : [],
          email: solicitud.emailEncargado,
          direccionCalle: 'Por definir',
          direccionNumero: 'S/N',
          direccionComuna: 'Por definir',
          direccionRegion: 'Por definir',
          rol: 'COORDINADOR',
          clave: claveHash,
          debeCambiarClave: true,
        },
      });

      await tx.solicitudEscuela.update({
        where: { id: params.id },
        data: {
          estado: 'APROBADA',
          identidadVerificada: Boolean(identidadVerificada),
          notasRevision: notasRevision || null,
          escuelaCreadaId: escuela.id,
          fechaRevision: new Date(),
        },
      });

      return { escuela, usuario };
    });

    // Enviar credenciales iniciales al encargado
    try {
      const appUrl = process.env.NEXTAUTH_URL || '';
      const hostname = appUrl ? new URL(appUrl).hostname : 'app';
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color:#2563eb;border-bottom:2px solid #2563eb;padding-bottom:10px;">¡Bienvenido a Escuelas Deportivas Online!</h2>
          <p>Su escuela <strong>${solicitud.nombreEscuela}</strong> ha sido aprobada.</p>
          <div style="background:#f9fafb;padding:20px;border-radius:8px;margin:20px 0;">
            <p><strong>Código de escuela:</strong> ${solicitud.codigoKey}</p>
            <p><strong>RUT de acceso:</strong> ${solicitud.rutEncargado}</p>
            <p><strong>Clave temporal:</strong> ${claveTemporal}</p>
          </div>
          <p>Ingrese en <a href="${appUrl}/auth/signin">${appUrl}/auth/signin</a>. Por seguridad, se le pedirá cambiar la clave en su primer ingreso.</p>
        </div>`;
      await fetch('https://apps.abacus.ai/api/sendNotificationEmail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
        },
        body: JSON.stringify({
          app_id: process.env.WEB_APP_ID,
          notification_id: process.env.NOTIF_ID_CREDENCIALES_DE_ACCESO,
          subject: `Credenciales de acceso - ${solicitud.nombreEscuela}`,
          body: htmlBody,
          is_html: true,
          recipient_email: solicitud.emailEncargado,
          sender_email: `noreply@${hostname}`,
          sender_alias: 'Escuelas Deportivas Online',
        }),
      });
    } catch (e) {
      console.error('No se pudo enviar el email de credenciales:', e);
    }

    return NextResponse.json({
      ok: true,
      estado: 'APROBADA',
      escuelaId: resultado.escuela.id,
      // Se devuelve la clave temporal para que el admin pueda comunicarla manualmente si el email falla
      claveTemporal,
      rut: solicitud.rutEncargado,
    });
  } catch (error) {
    console.error('Error al procesar solicitud:', error);
    return NextResponse.json({ error: 'Error al procesar la solicitud' }, { status: 500 });
  }
}
