# Manual de Uso — Escuelas Deportivas Online

_Última actualización: 2026-10-01 (v2.0.0)_

«Escuelas Deportivas Online» es una plataforma en la nube para la gestión integral de escuelas
deportivas. Varias escuelas conviven en el mismo sistema de forma aislada: cada usuario solo ve y
opera sobre los datos de **su** escuela (aislamiento por `escuelaId`). Una única dirección web sirve
a todas las escuelas; la escuela del usuario se determina automáticamente tras iniciar sesión.

---

## 1. Roles del sistema

| Rol | Descripción |
|-----|-------------|
| **SUPERADMINISTRADOR** | Administrador de la plataforma. Revisa y aprueba/rechaza las solicitudes de alta de nuevas escuelas. No pertenece a ninguna escuela operativa. |
| **COORDINADOR** | Encargado/dueño de una escuela. Acceso completo a la gestión de su escuela. |
| **PROFESOR** | Entrenador. Gestiona categorías, asistencias, evaluaciones y objetivos de sus alumnos. |
| **NO_PROFESOR** | Personal de apoyo (administrativo, utilería, etc.). |
| **ALUMNO** | Deportista. Acceso a su propia ficha y seguimiento. |

---

## 2. Registro de una nueva escuela (onboarding)

1. En la portada, pulsa **«Registrar mi escuela»** (o entra a `/registro`).
2. Completa los datos de la escuela y del encargado (nombre, RUT, correo y teléfono).
3. **Verificación de identidad** — para acreditar que eres el responsable legal, adjunta:
   - **Documento de constitución** (acta/estatutos con firmas legales), y
   - **Carnet/cédula de identidad** del encargado (los datos deben coincidir con las firmas).
4. Envía la solicitud. El sistema genera un **código único de escuela** (`EDO-XXXXXXXX`) que te
   permitirá dar seguimiento a tu solicitud.
5. Estados posibles de la solicitud:
   - **PENDIENTE**: enviada con ambos documentos; a la espera de revisión.
   - **VERIFICACION_MANUAL**: faltan documentos o no se pudo verificar automáticamente la identidad;
     el administrador se pondrá en contacto por correo.
   - **APROBADA**: la escuela fue creada; recibirás por correo las **credenciales de acceso iniciales**.
   - **RECHAZADA**: la solicitud no fue aprobada (se indican los motivos).

> Si no puedes acreditar tu identidad mediante documentos, igualmente puedes registrarte: quedarás en
> **verificación manual** y el administrador te enviará por correo las credenciales iniciales una vez
> validada tu identidad.

---

## 3. Primer ingreso y cambio de clave

1. Entra a **«Ingresar al Sistema»** (`/auth/signin`) con tu **RUT** y la **clave temporal** recibida.
2. En el primer acceso el sistema te obliga a **cambiar la clave** (`/cambiar-clave`).
3. Define una nueva clave (mínimo 8 caracteres). A partir de ahí, puedes cambiarla cuando quieras.

---

## 4. Panel de Superadministrador

Ruta: `/dashboard/superadmin` (solo rol `SUPERADMINISTRADOR`).

- **Listado de solicitudes** con su estado y código de escuela.
- **Ver documentos** adjuntos (se abren mediante un enlace firmado temporal).
- **Aprobar**: marca la identidad como verificada (opcional), agrega notas y confirma. El sistema:
  1. Crea la **escuela** y su primer usuario **COORDINADOR**.
  2. Genera una **clave temporal** y la envía por correo al encargado.
  3. Si el correo falla, la clave temporal también se muestra en pantalla para entrega manual.
- **Rechazar**: registra el motivo; se puede notificar al solicitante.

---

## 5. Gestión de la escuela (Coordinador / Profesor)

Una vez dentro, el panel (`/dashboard`) da acceso a los módulos según el rol:

- **Alumnos**: alta, ficha completa, categorías, apoderados, salud y pagos.
- **Profesores / Personal**: gestión del equipo de trabajo.
- **Eventos y Asistencias**: entrenamientos, amistosos y campeonatos con control de asistencia.
- **Evaluaciones**: físicas y deportivas.
- **Objetivos individuales**: seguimiento técnico/táctico/físico/psicológico.
- **Campeonatos y Fichas de partido**: planteles, partidos, goles, tarjetas y estadísticas.
- **Alineaciones**: armado de equipos por evento/partido.
- **Finanzas**: matrículas, pagos, movimientos y estado de cuenta.
- **Planificación anual**: objetivos y contenidos por temporada.
- **Equipamiento**: inventario y asignaciones.
- **Emergencias**: centros de salud y contactos.
- **Documentos**: repositorio de archivos de la escuela.
- **CMS**: personalización de los textos de la portada.

---

## 6. Personalización por escuela

Cada escuela dispone de:
- **Código único externo** (`codigoKey`) que unifica todos sus registros.
- **Color primario**, **reglas** internas y datos de contacto configurables.
- Meses activos/inactivos, categorías y modalidades de pago propias.

---

## 7. Cuentas de referencia (entorno de demostración)

> Estas credenciales son del **entorno de demostración/semilla**. Cámbialas en producción.

- **Superadministrador**: `superadmin@escuelasdeportivas.online` (clave entregada de forma privada).
- **Coordinador demo**: `john@doe.com` (RUT `12345678-9`).
- **Escuela demo**: código `EDO-DEMO0001`.

El ingreso al sistema se realiza con **RUT + clave**.
