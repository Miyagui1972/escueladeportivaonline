export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { generarCodigoKey } from '@/lib/codigo';

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const {
      nombreEscuela,
      nombreEncargado,
      rutEncargado,
      emailEncargado,
      telefonoEncargado,
      docConstitucion,
      docCarnet,
    } = data;

    if (!nombreEscuela || !nombreEncargado || !rutEncargado || !emailEncargado) {
      return NextResponse.json(
        { error: 'Faltan datos obligatorios (escuela, encargado, RUT y email).' },
        { status: 400 }
      );
    }

    let codigoKey = generarCodigoKey();
    // Garantizar unicidad
    for (let i = 0; i < 5; i++) {
      const existe = await prisma.solicitudEscuela.findUnique({ where: { codigoKey } });
      if (!existe) break;
      codigoKey = generarCodigoKey();
    }

    const tieneDocumentos = Boolean(docConstitucion && docCarnet);

    const solicitud = await prisma.solicitudEscuela.create({
      data: {
        codigoKey,
        nombreEscuela,
        nombreEncargado,
        rutEncargado,
        emailEncargado,
        telefonoEncargado: telefonoEncargado || null,
        docConstitucion: docConstitucion || null,
        docCarnet: docCarnet || null,
        // Si no adjunta documentos, requiere verificación manual del administrador
        estado: tieneDocumentos ? 'PENDIENTE' : 'VERIFICACION_MANUAL',
      },
    });

    // Notificar al superadministrador (no bloquea el flujo si falla)
    try {
      const appUrl = process.env.NEXTAUTH_URL || '';
      const hostname = appUrl ? new URL(appUrl).hostname : 'app';
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color:#2563eb;border-bottom:2px solid #2563eb;padding-bottom:10px;">Nueva Solicitud de Registro</h2>
          <p><strong>Escuela:</strong> ${nombreEscuela}</p>
          <p><strong>Encargado:</strong> ${nombreEncargado}</p>
          <p><strong>RUT:</strong> ${rutEncargado}</p>
          <p><strong>Email:</strong> ${emailEncargado}</p>
          <p><strong>Teléfono:</strong> ${telefonoEncargado || 'No indicado'}</p>
          <p><strong>Código key:</strong> ${codigoKey}</p>
          <p><strong>Documentos adjuntos:</strong> ${tieneDocumentos ? 'Sí' : 'No (requiere verificación manual)'}</p>
          <p style="margin-top:20px;">Revísala en el panel de superadministración.</p>
        </div>`;
      await fetch('https://apps.abacus.ai/api/sendNotificationEmail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
        },
        body: JSON.stringify({
          app_id: process.env.WEB_APP_ID,
          notification_id: process.env.NOTIF_ID_NUEVA_SOLICITUD_DE_REGISTRO,
          subject: `Nueva solicitud de registro: ${nombreEscuela}`,
          body: htmlBody,
          is_html: true,
          recipient_email: 'analisisweb.mkb2b@gmail.com',
          sender_email: `noreply@${hostname}`,
          sender_alias: 'Escuelas Deportivas Online',
        }),
      });
    } catch (e) {
      console.error('No se pudo enviar notificación al administrador:', e);
    }

    return NextResponse.json({
      ok: true,
      codigoKey: solicitud.codigoKey,
      estado: solicitud.estado,
    });
  } catch (error) {
    console.error('Error al crear solicitud:', error);
    return NextResponse.json({ error: 'Error al enviar la solicitud' }, { status: 500 });
  }
}
