# Escuelas Deportivas Online

Plataforma web **multi-tenant** para la gestión integral de escuelas deportivas: alumnos, profesores, eventos, asistencias, evaluaciones físicas y deportivas, objetivos individuales, finanzas y planificación anual. Varias escuelas comparten la misma base de datos con **aislamiento por clave (`escuelaId`)** y un **código key externo por escuela** para unificar su información.

> Versión **v2.1.0** — incluye el rediseño visual *Night Pitch*.

## Stack tecnológico

- **Next.js** (App Router) + **React** + **TypeScript**
- **Prisma ORM** — compatible con **PostgreSQL** (nube) y **MySQL** (cPanel / v2networks)
- **NextAuth.js** — autenticación y sesiones por roles (SUPERADMINISTRADOR, COORDINADOR, PROFESOR, ALUMNO)
- **Tailwind CSS** + componentes UI (shadcn/ui)
- **Yarn** como gestor de paquetes

## Instalación rápida (desarrollo)

```bash
cd nextjs_space

# 1. Copiar variables de entorno y completarlas
cp .env.example .env
# Edita .env: DATABASE_URL, NEXTAUTH_SECRET, etc.

# 2. Instalar dependencias
yarn install

# 3. Preparar la base de datos
yarn prisma generate
yarn prisma db push
yarn prisma db seed      # datos iniciales (superadmin + demo)

# 4. Levantar en desarrollo
yarn dev
```

La aplicación quedará disponible en `http://localhost:3000`.

> **Importante:** nunca subas tu archivo `.env` real al repositorio. Usa siempre `.env.example` como plantilla.

## Despliegue

- **cPanel / v2networks (MySQL):** consulta `INSTALACION_V2NETWORKS/` (incluye `instalar_v2networks.sh`, `setup_cpanel.sh`, `GUIA_V2NETWORKS_MYSQL` y `env.mysql.example`). El despliegue se realiza **íntegramente por cPanel**, respetando las reglas de la terminal MySQL.
- **Servidor Linux local (PostgreSQL):** consulta `INSTALACION_LOCAL/` (incluye `instalar_lobezno.sh`, guía completa y scripts de respaldo/restauración).

## Documentación

Toda la documentación del proyecto está en la carpeta [`DOCUMENTACION/`](./DOCUMENTACION/):

| Documento | Descripción |
|-----------|-------------|
| `CHANGELOG.md` | Historial de cambios por versión |
| `ESTRUCTURA_DEL_SISTEMA.md` | Arquitectura y estructura del sistema |
| `MANUAL_DE_USO.md` | Manual de uso para usuarios finales |
| `MANUAL_DE_INSTALACION.md` | Manual de instalación paso a paso |

(Disponibles también en formato `.docx` y `.pdf`.)

## Estructura del repositorio

```
.
├── nextjs_space/            # Aplicación Next.js (app, components, lib, prisma, public, scripts)
├── DOCUMENTACION/           # Changelog, manuales y diagrama de estructura (.md/.docx/.pdf)
├── INSTALACION_LOCAL/       # Instalación en servidor Linux (PostgreSQL)
├── INSTALACION_V2NETWORKS/  # Instalación en cPanel / v2networks (MySQL)
├── .gitignore
└── README.md
```

## Licencia

Proyecto privado. Todos los derechos reservados.
