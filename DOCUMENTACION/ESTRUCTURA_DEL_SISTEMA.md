# Estructura del Sistema — Escuelas Deportivas Online

_Última actualización: 2026-10-01 (v2.0.0)_

## 1. Visión general

Aplicación web full-stack construida con **Next.js 14 (App Router)** y **Prisma ORM**.
Arquitectura **multi-inquilino**: una sola base de datos compartida, con aislamiento lógico de cada
escuela mediante la clave foránea `escuelaId` presente en las tablas de datos. Una única URL sirve a
todas las escuelas; la pertenencia del usuario se resuelve tras la autenticación (estrategia apta
para hosting compartido / cPanel).

- **Frontend**: React (App Router), Tailwind CSS, componentes UI propios (`components/ui`).
- **Backend**: Route Handlers de Next.js (`app/api/**/route.ts`).
- **Autenticación**: NextAuth (credenciales RUT + clave), JWT de sesión.
- **ORM / BD**: Prisma sobre PostgreSQL (compatible con MySQL/MariaDB mediante el esquema alterno).
- **Almacenamiento de archivos**: compatible S3 (documentos de solicitudes).
- **Correo**: notificaciones transaccionales (nueva solicitud, credenciales de acceso).

## 2. Árbol de directorios (resumen)

```
nextjs_space/
├─ app/
│  ├─ page.tsx                  # Portada pública (con CTA "Registrar mi escuela")
│  ├─ layout.tsx                # Layout raíz + metadatos + script de asistente
│  ├─ registro/page.tsx         # Formulario público de alta de escuela
│  ├─ cambiar-clave/page.tsx    # Cambio de clave obligatorio en primer ingreso
│  ├─ auth/signin/page.tsx      # Ingreso (RUT + clave)
│  ├─ dashboard/
│  │  ├─ layout.tsx             # Guarda de sesión (redirige a /cambiar-clave si aplica)
│  │  ├─ page.tsx               # Enrutado por rol
│  │  ├─ superadmin/page.tsx    # Panel del superadministrador
│  │  └─ ...                    # Módulos: alumnos, eventos, finanzas, campeonatos, etc.
│  └─ api/                      # Endpoints (ver sección 4)
├─ components/
│  ├─ dashboards/               # Paneles por rol (incl. superadmin-panel.tsx)
│  └─ ui/                       # Librería de componentes (button, input, dialog, table, ...)
├─ lib/
│  ├─ auth.ts                   # Configuración NextAuth
│  ├─ db.ts                     # Cliente Prisma (singleton)
│  ├─ s3.ts                     # Cliente de almacenamiento + helpers de subida/descarga
│  ├─ codigo.ts                 # Generación de código de escuela y clave temporal
│  └─ types.ts / utils.ts
├─ prisma/
│  └─ schema.prisma             # Modelo de datos
├─ scripts/
│  └─ seed.ts                   # Datos iniciales (escuela de sistema + superadmin + demo)
└─ types/next-auth.d.ts         # Tipos de sesión extendidos
```

## 3. Modelo de datos (Prisma)

### Enums
`RolUsuario` (SUPERADMINISTRADOR, COORDINADOR, PROFESOR, NO_PROFESOR, ALUMNO) ·
`EstadoSolicitud` (PENDIENTE, VERIFICACION_MANUAL, APROBADA, RECHAZADA) ·
`PiernaHabil` · `ModalidadPago` · `EstadoPago` · `TipoEvento` · `EstadoEvento` · `TipoObjetivo` ·
`TipoFinanciero` · `ResultadoPartido` · `TipoPlanificacion` · `EstadoPlanificacion` ·
`EstadoEquipamiento` · `TipoContenido` · `TipoDocumento` · `EstadoDocumento`.

### Modelos principales
- **Autenticación (NextAuth)**: `User`, `Account`, `Session`, `VerificationToken`.
- **Plataforma / multi-tenant**: `Escuela` (con `codigoKey`, `colorPrimario`, `reglas`, `verificada`),
  `SolicitudEscuela` (alta de escuelas), `Usuario` (usuario operativo con `escuelaId` y `debeCambiarClave`).
- **Personas**: `Alumno`, `Apoderado`, `Profesor`, `NoProfesor`.
- **Actividad deportiva**: `Evento`, `Asistencia`, `EvaluacionFisica`, `EvaluacionDeportiva`,
  `ObjetivosIndividuales`, `Alineacion`.
- **Competencia**: `Campeonato`, `PartidoCampeonato`, `EstadoEstadisticaCampeonato`, `FichaPartido`,
  `JugadorPartido`, `GolPartido`, `TarjetaPartido`.
- **Gestión**: `RegistroFinanciero`, `PagoDetalle`, `PlanificacionAnual`, `Equipamiento`,
  `AsignacionEquipamiento`, `CentroSalud`, `ContactoEmergencia`, `ContenidoWeb` (CMS), `Documento`.

> Aislamiento multi-escuela: las tablas de datos incluyen `escuelaId`. Toda consulta de datos de
> negocio debe filtrarse por la escuela del usuario autenticado.

## 4. Endpoints de la API (`app/api`)

**Plataforma / onboarding**
- `POST /api/registro` — crea una `SolicitudEscuela` (público).
- `POST /api/upload` — sube un documento al almacenamiento en la nube (público, validado).
- `GET  /api/solicitudes` — lista solicitudes (superadmin).
- `PATCH /api/solicitudes/[id]` — aprobar/rechazar (superadmin).
- `GET  /api/solicitudes/[id]/documento?tipo=constitucion|carnet` — URL firmada (superadmin).
- `POST /api/usuario/cambiar-clave` — cambio de clave del usuario autenticado.
- `GET/POST /api/auth/[...nextauth]` — NextAuth.

**Gestión (requieren sesión; filtran por escuela)**
- Alumnos: `/api/alumnos`, `/api/alumnos/[id]`, `/api/alumnos/[id]/perfil`
- Profesores: `/api/profesores`
- Eventos/Asistencias: `/api/eventos`, `/api/eventos/[id]`, `/api/asistencias`
- Evaluaciones: `/api/evaluaciones/fisicas`, `/api/evaluaciones/deportivas`
- Objetivos: `/api/objetivos`, `/api/objetivos/[id]`
- Alineaciones: `/api/alineaciones`, `/api/alineaciones/[id]`
- Campeonatos: `/api/campeonatos`, `/api/campeonatos/[id]`, `/api/campeonatos/[id]/partidos`, …
- Fichas de partido: `/api/fichas-partido`, `/api/fichas-partido/[id]` (+ goles, jugadores, tarjetas)
- Finanzas: `/api/finanzas`, `/api/finanzas/resumen`, `/api/pagos`, `/api/pagos/[id]`
- Planificación: `/api/planificacion`, `/api/planificacion/[id]`
- Emergencias: `/api/emergencias/centros-salud`, `/api/emergencias/contactos`, `/api/emergencias/lista`
- Documentos: `/api/documentos`, `/api/documentos/[id]`
- Estadísticas/Reportes: `/api/estadisticas`, `/api/reportes/alumno`, `/api/reportes/asistencia`, `/api/reportes/evaluaciones`
- CMS: `/api/cms`, `/api/cms/[id]`, `/api/cms/inicializar`

## 5. Variables de entorno

| Variable | Propósito |
|----------|-----------|
| `DATABASE_URL` | Cadena de conexión a la base de datos. |
| `NEXTAUTH_URL` | URL base de la aplicación (la gestiona el entorno de despliegue). |
| `NEXTAUTH_SECRET` | Secreto de firma de sesiones. |
| `AWS_REGION`, `AWS_BUCKET_NAME`, `AWS_FOLDER_PREFIX` | Almacenamiento de documentos (S3). |
| `ABACUSAI_API_KEY`, `WEB_APP_ID` | Envío de notificaciones por correo. |
| `NOTIF_ID_NUEVA_SOLICITUD_DE_REGISTRO`, `NOTIF_ID_CREDENCIALES_DE_ACCESO` | Identificadores de notificación. |

## 6. Flujos clave

1. **Alta de escuela**: `/registro` → `POST /api/registro` (+ `POST /api/upload`) → correo al admin.
2. **Aprobación**: superadmin en `/dashboard/superadmin` → `PATCH /api/solicitudes/[id]` → crea
   `Escuela` + `Usuario` COORDINADOR con clave temporal → correo de credenciales.
3. **Primer ingreso**: login → `debeCambiarClave=true` → `/cambiar-clave` → operación normal.
