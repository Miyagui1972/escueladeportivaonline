# CHANGELOG — Escuelas Deportivas Online

Todas las modificaciones relevantes del sistema se registran en este archivo.
Formato basado en *Keep a Changelog*. Fechas en formato AAAA-MM-DD.

---

## [2.1.0] — 2026-12-21 — Face-lift "Night Pitch"

### Resumen
Rediseño visual completo de la aplicación bajo el sistema de diseño **"Night Pitch"**: fondo
oscuro (#050B08), verde cancha (#22C55E), tipografías **Bebas Neue** (títulos) + **Barlow** (cuerpo),
imágenes de fondo deportivas, animaciones de botones e iconos, y soporte PWA.

### Añadido
- **Sistema de diseño "Night Pitch"**: tokens de color (ink, pitch, lime, surface, elev, fg, mute),
  variables CSS custom, utilidades Tailwind.
- **Tipografías** Bebas Neue (display) y Barlow (sans) vía `next/font/google`.
- **Animaciones CSS**: `btn-pitch` (brillo + elevación), `icon-tile` (wiggle), `card-hover`,
  `pulse-ring`, `marquee`, `floaty`, `keyturn`, `pitch-lines`. Respetan `prefers-reduced-motion`.
- **Imágenes de fondo**: `hero-stadium.jpg`, `training-kids.jpg`, `soccer-ball.jpg` en `public/`.
- **PWA**: `manifest.ts`, `icon-192.png`, `icon-512.png`, `viewport.themeColor`.

### Cambiado
- **Página de inicio (`/`)**: hero con imagen de estadio + overlay gradiente, ticker animado,
  tarjetas de funcionalidades con icon-tiles, banda de tagline con fondo de balón.
- **Login (`/auth/signin`)**: layout dividido (foto estadio + formulario), inputs con iconos,
  botón pitch con brillo, spinner ⚽.
- **Registro (`/registro`)**: layout dividido (entrenamiento + formulario), fieldsets con pasos,
  drop-zone para archivos con icon-tiles.
- **Cambio de clave (`/cambiar-clave`)**: layout dividido (balón + formulario), animación keyturn,
  barras de fortaleza de contraseña.
- **Dashboards (coordinador, profesor, alumno, superadmin)**: banner con imagen hero, KPI cards
  con Bebas Neue, módulos con card-hover, badges de estado con dots de color.
- **~23 sub-páginas del dashboard**: reestilizadas a tema oscuro con tokens Night Pitch.
- Footer oscuro con gradiente, toda la app usa `bg-ink text-fg font-sans`.

---

## [2.0.0] — 2026-10-01 — Rebranding + Arquitectura Multi-Escuela (SaaS)

### Resumen
Transformación de la aplicación «Escuela de Fútbol Lobezno» en **«Escuelas Deportivas Online»**,
una plataforma multi-inquilino (multi-tenant) donde varias escuelas deportivas operan sobre una
misma base de datos, aisladas por el campo `escuelaId`. Incorpora un flujo de registro/onboarding
con verificación de identidad mediante documentos y un rol de **Superadministrador** que gestiona
las solicitudes de alta.

### Añadido
- **Rol `SUPERADMINISTRADOR`** en el enum `RolUsuario` (administrador de toda la plataforma).
- **Modelo `SolicitudEscuela`** (tabla `solicitudes_escuela`): almacena las solicitudes de alta de
  nuevas escuelas (datos del encargado, documentos de constitución y carnet, estado y notas de revisión).
- **Enum `EstadoSolicitud`**: `PENDIENTE`, `VERIFICACION_MANUAL`, `APROBADA`, `RECHAZADA`.
- **Campos nuevos en `Escuela`**: `codigoKey` (código único externo, formato `EDO-XXXXXXXX`),
  `colorPrimario`, `reglas`, `verificada`.
- **Campo `debeCambiarClave`** en `Usuario` y `User`: fuerza el cambio de clave en el primer acceso.
- **Página pública `/registro`**: formulario de alta de escuela con subida de documentos (PDF/JPG/PNG/WEBP, máx. 15 MB).
- **Panel de Superadministrador `/dashboard/superadmin`**: listado de solicitudes, visualización de
  documentos, aprobación (crea la escuela + usuario coordinador con clave temporal) y rechazo.
- **Página `/cambiar-clave`**: cambio de clave obligatorio en el primer ingreso.
- **Endpoints nuevos**:
  - `POST /api/registro` — crea una solicitud de escuela.
  - `POST /api/upload` — sube documentos al almacenamiento en la nube.
  - `GET  /api/solicitudes` — lista solicitudes (solo superadmin).
  - `PATCH /api/solicitudes/[id]` — aprueba/rechaza una solicitud (solo superadmin).
  - `GET  /api/solicitudes/[id]/documento?tipo=` — URL firmada del documento (solo superadmin).
  - `POST /api/usuario/cambiar-clave` — cambio de clave del usuario autenticado.
- **Notificaciones por correo**: aviso al administrador ante una nueva solicitud y envío de
  credenciales de acceso al encargado cuando se aprueba la escuela.
- **CTA «Registrar mi escuela»** en la cabecera y el hero de la portada.
- **Almacenamiento en la nube (S3)** para los documentos de las solicitudes (`lib/s3.ts`).
- **Generador de códigos** `lib/codigo.ts` (`generarCodigoKey`, `generarClaveTemporal`).

### Cambiado
- Rebranding integral de textos: «Escuela de Fútbol Lobezno» → «Escuelas Deportivas Online»
  (portada, metadatos, panel de coordinador, CMS, pantalla de ingreso).
- Copia del hero orientada a plataforma multideporte.
- `lib/auth.ts`, `types/next-auth.d.ts`: la sesión ahora transporta `debeCambiarClave`.
- `app/dashboard/layout.tsx`: guarda de sesión que redirige a `/cambiar-clave` cuando corresponde.
- `app/dashboard/page.tsx`: el superadmin se redirige a su panel.
- `scripts/seed.ts`: crea la **escuela de sistema** + **superadministrador**, añade `codigoKey` a las
  escuelas y renombra las cuentas demo (`@escuelademo.cl`).
- Pantalla de ingreso: eliminado el bloque de credenciales de prueba fijas; añadido enlace a `/registro`.

### Corregido
- Reemplazo de `uuid` por `crypto.randomUUID()` en la subida de archivos (evitaba un error de tipos en compilación).
- Pantalla de ingreso: se elimina `router.refresh()` tras `signIn` (evitaba el rebote al login).

### Base de datos
- Migración **aditiva** (sin pérdida de datos): nuevos valores de enum, nueva tabla, nuevas columnas
  y nuevos índices únicos aplicados con sentencias idempotentes (`ADD VALUE IF NOT EXISTS`,
  `ADD COLUMN IF NOT EXISTS`, `CREATE TABLE/INDEX IF NOT EXISTS`).

---

## [1.0.0] — Versión base (heredada)
- Sistema de gestión para una escuela de fútbol: alumnos, profesores, apoderados, eventos,
  asistencias, evaluaciones físicas y deportivas, objetivos individuales, campeonatos, fichas de
  partido, finanzas, planificación anual, equipamiento, emergencias, documentos y CMS de portada.
