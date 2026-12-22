# Manual de Instalación — Escuelas Deportivas Online

_Última actualización: 2026-10-01 (v2.0.0)_

Esta guía permite instalar la aplicación en prácticamente cualquier plataforma actual (VPS, servidor
dedicado, hosting Node, Docker o panel tipo cPanel) y sobre la mayoría de motores de base de datos
mediante Prisma.

---

## 1. Requisitos previos

- **Node.js 18 o superior** (recomendado 18/20 LTS).
- **Yarn** (o npm).
- Un **motor de base de datos** soportado por Prisma (ver sección 4).
- Opcional: un bucket **compatible con S3** para los documentos de las solicitudes.
- Opcional: servicio de **correo** para notificaciones (puede omitirse en una instalación mínima).

---

## 2. Obtener el código

Descomprime el paquete entregado (`escuelas_deportivas_online_vX.Y.Z.zip`). El código de la
aplicación está en la carpeta `nextjs_space/`.

```bash
unzip escuelas_deportivas_online_*.zip
cd escuelas_deportivas_online_*/nextjs_space
```

---

## 3. Configurar variables de entorno

Crea un archivo `.env` dentro de `nextjs_space/` a partir de este ejemplo:

```env
# Base de datos (ver sección 4 para el formato según el motor)
DATABASE_URL="postgresql://usuario:clave@localhost:5432/escuelas_deportivas"

# Autenticación
NEXTAUTH_URL="https://tu-dominio.com"
NEXTAUTH_SECRET="genera-uno-con: openssl rand -base64 32"

# Almacenamiento de documentos (opcional, compatible S3)
AWS_REGION="us-east-1"
AWS_BUCKET_NAME="tu-bucket"
AWS_FOLDER_PREFIX="escuelas/"
# Credenciales S3 según tu proveedor (perfil, variables AWS_ACCESS_KEY_ID/SECRET, etc.)

# Correo / notificaciones (opcional)
ABACUSAI_API_KEY="..."
WEB_APP_ID="..."
NOTIF_ID_NUEVA_SOLICITUD_DE_REGISTRO="..."
NOTIF_ID_CREDENCIALES_DE_ACCESO="..."
```

> **Importante**: nunca publiques el archivo `.env` ni lo incluyas en repositorios. Cada entorno
> (desarrollo, producción) debe tener el suyo.

---

## 4. Elegir el motor de base de datos

La aplicación usa **Prisma**, por lo que es compatible con varios motores. Ajusta dos cosas:
(a) el `provider` en `prisma/schema.prisma` y (b) el formato de `DATABASE_URL`.

| Motor | `provider` | Ejemplo de `DATABASE_URL` |
|-------|-----------|----------------------------|
| **PostgreSQL** (recomendado) | `postgresql` | `postgresql://user:pass@host:5432/basedatos` |
| **MySQL / MariaDB** | `mysql` | `mysql://user:pass@host:3306/basedatos` |
| **SQL Server** | `sqlserver` | `sqlserver://host:1433;database=basedatos;user=...;password=...` |
| **SQLite** (solo pruebas) | `sqlite` | `file:./dev.db` |

### Nota para MySQL/MariaDB
El esquema de PostgreSQL usa campos de tipo lista nativa (`String[]`). En MySQL estos campos deben
representarse como `Json`. El paquete incluye un esquema ya adaptado para MySQL en
`INSTALACION_V2NETWORKS/prisma/` (úsalo en reemplazo de `prisma/schema.prisma` si tu motor es MySQL/MariaDB).
También se incluye `INSTALACION_V2NETWORKS/env.mysql.example` y la guía `GUIA_V2NETWORKS_MYSQL.md`.

---

## 5. Instalar dependencias y preparar la base de datos

```bash
# 1) Dependencias
yarn install          # o: npm install

# 2) Generar el cliente Prisma
yarn prisma generate

# 3) Crear el esquema en la base de datos
#    - Primera instalación (base vacía):
yarn prisma db push
#    - En entornos con migraciones versionadas: yarn prisma migrate deploy

# 4) Cargar datos iniciales (escuela de sistema + superadministrador + datos demo)
yarn prisma db seed
```

Tras el seed, revisa la consola: se muestran las **credenciales del superadministrador** y de las
cuentas demo. **Cambia estas claves antes de salir a producción.**

---

## 6. Ejecutar en desarrollo

```bash
yarn dev
# Aplicación disponible en http://localhost:3000
```

---

## 7. Compilar y ejecutar en producción

```bash
yarn build
yarn start        # sirve la app compilada (por defecto en el puerto 3000)
```

Para mantener el proceso activo en un servidor, usa un gestor como **pm2**, **systemd** o el
administrador de procesos de tu panel:

```bash
npm install -g pm2
pm2 start "yarn start" --name escuelas-deportivas
pm2 save
```

### Despliegue en cPanel / hosting compartido con Node
1. Crea una «Aplicación Node.js» apuntando a la carpeta `nextjs_space/`.
2. Define las variables de entorno en el panel (sección 3).
3. Ejecuta `install` → `build` y arranca con `yarn start`.
4. Consulta `INSTALACION_V2NETWORKS/setup_cpanel.sh` y `GUIA_V2NETWORKS_MYSQL.md` para un ejemplo guiado.

### Despliegue con Docker (genérico)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY nextjs_space/ .
RUN yarn install && yarn prisma generate && yarn build
EXPOSE 3000
CMD ["yarn", "start"]
```
Proporciona `DATABASE_URL` y demás variables en tiempo de ejecución (`-e` o `--env-file`).

---

## 8. Puesta en marcha (checklist)

- [ ] `.env` configurado (BD, `NEXTAUTH_SECRET`, dominio).
- [ ] Esquema creado (`db push` / `migrate deploy`).
- [ ] Seed ejecutado y **claves por defecto cambiadas**.
- [ ] Correo/almacenamiento configurados (si se usan).
- [ ] Aplicación accesible por HTTPS en el dominio final.
- [ ] Primer ingreso del superadministrador verificado.

---

## 9. Solución de problemas

- **«Environment variable not found: DATABASE_URL»**: ejecuta los comandos desde `nextjs_space/` con
  el `.env` presente; los comandos de Prisma cargan `.env` automáticamente.
- **Error de tipos de lista en MySQL**: usa el esquema adaptado de `INSTALACION_V2NETWORKS/`.
- **No llegan correos**: verifica las variables de notificación; la app funciona sin correo, pero las
  credenciales deberán entregarse manualmente desde el panel de superadministrador.
- **Sesión que rebota al login**: confirma `NEXTAUTH_URL` y `NEXTAUTH_SECRET` correctos.
