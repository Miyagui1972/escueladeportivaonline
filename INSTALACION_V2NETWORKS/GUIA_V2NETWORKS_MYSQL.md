# 🐺 Escuela de Fútbol Lobezno - Guía de Instalación en v2networks (cPanel + MySQL + LiteSpeed)

## Índice
1. [Requisitos](#requisitos)
2. [Paso 1: Subir Archivos al Servidor](#paso-1-subir-archivos)
3. [Paso 2: Crear Base de Datos MySQL en cPanel](#paso-2-crear-base-de-datos)
4. [Paso 3: Configurar Node.js en cPanel](#paso-3-configurar-nodejs)
5. [Paso 4: Configurar la Aplicación vía Terminal](#paso-4-terminal)
6. [Paso 5: Configurar Dominio y SSL](#paso-5-dominio-ssl)
7. [Paso 6: Verificar Funcionamiento](#paso-6-verificar)
8. [Diferencias PostgreSQL vs MySQL](#diferencias)
9. [Backups](#backups)
10. [Credenciales](#credenciales)
11. [Actualizar la Aplicación](#actualizar)
12. [Solución de Problemas](#solucion-de-problemas)

---

## Requisitos

### Hosting en v2networks
- **Plan** con soporte para **Node.js** (verificar en cPanel que exista "Setup Node.js App")
- **MySQL** disponible (incluido en cPanel)
- **Terminal** habilitada en cPanel
- **LiteSpeed** como servidor web (ya viene configurado por v2networks)
- **Acceso a cPanel** con credenciales proporcionadas por v2networks

### Acceso necesario
- URL de cPanel: `https://tudominio.cl:2083` o la URL proporcionada por v2networks
- Usuario y contraseña de cPanel

---

## Paso 1: Subir Archivos al Servidor

### Opción A: Vía Administrador de Archivos de cPanel

1. Ingresar a **cPanel → Administrador de Archivos**
2. Navegar a la carpeta `home` del usuario (normalmente `/home/TU_USUARIO/`)
3. Crear una carpeta llamada `escuela_lobezno`
4. Subir el archivo `escuela_lobezno_v2networks.tar.gz` a esa carpeta
5. Click derecho sobre el archivo → **Extraer** → Extraer a la carpeta actual
6. Verificar que exista `/home/TU_USUARIO/escuela_lobezno/nextjs_space/`

### Opción B: Vía Terminal de cPanel

1. Ir a **cPanel → Terminal**
2. Ejecutar:

```bash
mkdir -p ~/escuela_lobezno
cd ~/escuela_lobezno
# Si subiste el tar.gz al home:
tar -xzf ~/escuela_lobezno_v2networks.tar.gz
```

### Opción C: Vía SFTP/SCP

```bash
# Desde tu computador local:
scp escuela_lobezno_v2networks.tar.gz TU_USUARIO@tudominio.cl:~/

# Luego en la Terminal de cPanel:
cd ~
mkdir -p escuela_lobezno
tar -xzf escuela_lobezno_v2networks.tar.gz -C escuela_lobezno/
```

---

## Paso 2: Crear Base de Datos MySQL en cPanel

cPanel tiene su propia interfaz para administrar MySQL. **No usar la terminal para crear bases de datos** (cPanel las gestiona internamente).

### 2.1 Crear la Base de Datos

1. Ir a **cPanel → Bases de datos MySQL** (o "MySQL Databases")
2. En **"Crear nueva base de datos"**:
   - Nombre: `escuela_futbol_lobezno`
   - Click en **"Crear base de datos"**
   - ⚠️ cPanel antepondrá tu usuario: el nombre real será `TU_USUARIO_escuela_futbol_lobezno`

### 2.2 Crear el Usuario MySQL

1. En la misma página, sección **"Usuarios MySQL"** → **"Agregar nuevo usuario"**:
   - Nombre de usuario: `lobezno_user`
   - Contraseña: `lobezno2024` (o generar una segura)
   - Click en **"Crear usuario"**
   - ⚠️ El nombre real del usuario será `TU_USUARIO_lobezno_user`

### 2.3 Asignar Usuario a la Base de Datos

1. En la sección **"Agregar usuario a base de datos"**:
   - Seleccionar usuario: `TU_USUARIO_lobezno_user`
   - Seleccionar base de datos: `TU_USUARIO_escuela_futbol_lobezno`
   - Click en **"Agregar"**
2. En la pantalla de privilegios:
   - Marcar **"TODOS LOS PRIVILEGIOS"**
   - Click en **"Realizar cambios"**

### 2.4 Anotar los Datos de Conexión

```
Host:     localhost
Puerto:   3306
Base:     TU_USUARIO_escuela_futbol_lobezno
Usuario:  TU_USUARIO_lobezno_user
Password: lobezno2024
```

> **IMPORTANTE**: Reemplazar `TU_USUARIO` con tu usuario real de cPanel en todos los pasos siguientes.

---

## Paso 3: Configurar Node.js en cPanel

### 3.1 Crear Aplicación Node.js

1. Ir a **cPanel → Setup Node.js App** (o "Configurar aplicación Node.js")
2. Click en **"CREATE APPLICATION"** (Crear aplicación)
3. Completar:
   - **Node.js version**: `20.x.x` (seleccionar la versión 20 más reciente disponible)
   - **Application mode**: `Production`
   - **Application root**: `escuela_lobezno/nextjs_space`
   - **Application URL**: Seleccionar el dominio deseado (ej: `escuela.tudominio.cl`)
   - **Application startup file**: `node_modules/next/dist/bin/next` (**O bien** usar un archivo custom, ver paso 3.2)
4. Click en **"CREATE"**

### 3.2 Archivo de Inicio Personalizado (Recomendado)

Crear un archivo `start.js` en `~/escuela_lobezno/nextjs_space/`:

**Vía Terminal de cPanel:**
```bash
cd ~/escuela_lobezno/nextjs_space
cat > start.js << 'EOF'
const { execSync } = require('child_process');
const path = require('path');

process.chdir(__dirname);

try {
  require('./.next/standalone/server.js');
} catch (e) {
  console.error('Error starting server:', e.message);
  console.log('Attempting to start with next start...');
  execSync('npx next start -p ' + (process.env.PORT || 3000), { stdio: 'inherit' });
}
EOF
```

Luego en **Setup Node.js App**, editar la app y cambiar:
- **Application startup file**: `start.js`

### 3.3 Variables de Entorno

En la misma pantalla de **Setup Node.js App**, en la sección **"Environment variables"**, agregar:

| Variable | Valor |
|----------|-------|
| `DATABASE_URL` | `mysql://TU_USUARIO_lobezno_user:lobezno2024@localhost:3306/TU_USUARIO_escuela_futbol_lobezno` |
| `NEXTAUTH_URL` | `https://escuela.tudominio.cl` (tu URL final) |
| `NEXTAUTH_SECRET` | *(generar con: `openssl rand -base64 32` en terminal)* |
| `NODE_ENV` | `production` |
| `PORT` | `3000` |

> ⚠️ Reemplazar `TU_USUARIO` con tu prefijo real de cPanel.

Click en **"SAVE"** después de agregar todas las variables.

---

## Paso 4: Configurar la Aplicación vía Terminal

### 4.1 Abrir Terminal

Ir a **cPanel → Terminal**

### 4.2 Activar el Entorno Node.js

cPanel requiere activar el entorno virtual de Node.js antes de usar `node`, `npm`, `npx`, etc.

El comando de activación aparece en **Setup Node.js App** al lado de tu aplicación. Generalmente es:

```bash
source /home/TU_USUARIO/nodevenv/escuela_lobezno/nextjs_space/20/bin/activate
```

> ⚠️ **IMPORTANTE**: Ejecutar este comando SIEMPRE al inicio de cada sesión de terminal. Sin esto, los comandos de node/npm no funcionarán correctamente.

### 4.3 Ejecutar Setup Automático (Recomendado)

El script `setup_cpanel.sh` hace todo automáticamente (aplica parches MySQL, configura .env, instala, compila):

```bash
cd ~/escuela_lobezno/INSTALACION_V2NETWORKS
chmod +x setup_cpanel.sh
bash setup_cpanel.sh
```

El script te pedirá:
- Nombre de la BD MySQL (ej: `miusuario_escuela_futbol_lobezno`)
- Usuario MySQL (ej: `miusuario_lobezno_user`)
- Contraseña MySQL
- URL del sitio (ej: `https://escuela.midominio.cl`)

> Si el setup automático funciona, saltar al **Paso 5**.

---

### 4.4 Instalación Manual (Si el setup automático falla)

#### 4.4.1 Aplicar Parches MySQL (MUY IMPORTANTE)

**El paquete original usa PostgreSQL. DEBES reemplazar estos archivos ANTES de instalar:**

```bash
# Reemplazar schema PostgreSQL → MySQL
cp ~/escuela_lobezno/INSTALACION_V2NETWORKS/prisma/schema.prisma \
   ~/escuela_lobezno/nextjs_space/prisma/schema.prisma

# Reemplazar package.json (corrige error de ESLint)
cp ~/escuela_lobezno/INSTALACION_V2NETWORKS/package.json \
   ~/escuela_lobezno/nextjs_space/package.json

# Copiar helper de compatibilidad JSON
cp ~/escuela_lobezno/INSTALACION_V2NETWORKS/lib/json-compat.ts \
   ~/escuela_lobezno/nextjs_space/lib/json-compat.ts
```

> ⚠️ **Si omites este paso, verás el error `provider = "postgresql"` y el conflicto de ESLint.**

#### 4.4.2 Configurar .env

```bash
cd ~/escuela_lobezno/nextjs_space

cat > .env << EOF
DATABASE_URL="mysql://TU_USUARIO_lobezno_user:lobezno2024@localhost:3306/TU_USUARIO_escuela_futbol_lobezno"
NEXTAUTH_URL="https://escuela.tudominio.cl"
NEXTAUTH_SECRET="$(node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")"
NODE_ENV="production"
PORT=3000
EOF
```

> Reemplazar `TU_USUARIO` con tu prefijo real de cPanel.

#### 4.4.3 Instalar Dependencias

```bash
cd ~/escuela_lobezno/nextjs_space

# Limpiar posibles conflictos previos
rm -f package-lock.json yarn.lock
rm -rf node_modules/.prisma node_modules/@prisma

# Instalar con --legacy-peer-deps para evitar conflictos
npm install --legacy-peer-deps
```

> ⚠️ Si npm da errores de dependencias, usar `npm install --legacy-peer-deps --force`

#### 4.4.4 Generar Prisma y Migrar

```bash
npx prisma generate
npx prisma db push
```

#### 4.4.5 Cargar Datos Iniciales (Seed)

```bash
npx prisma db seed
```

#### 4.4.6 Compilar la Aplicación

```bash
npm run build
```

> ⏳ Este paso puede tomar 5-15 minutos dependiendo de los recursos del plan.

#### 4.4.7 Reiniciar la Aplicación

Volver a **cPanel → Setup Node.js App**:
1. Verificar que **Application startup file** sea `start.js`
2. Click en **"RESTART"**

Si no existe `start.js`, crearlo:
```bash
cd ~/escuela_lobezno/nextjs_space
cat > start.js << 'EOF'
const { execSync } = require('child_process');
process.chdir(__dirname);
execSync('npx next start -p ' + (process.env.PORT || 3000), { stdio: 'inherit' });
EOF
```

---

## Paso 5: Configurar Dominio y SSL

### 5.1 Dominio

#### Si usas un dominio propio:
1. Ir a **cPanel → Dominios** (o "Domains")
2. Agregar el dominio o subdominio (ej: `escuela.tudominio.cl`)
3. Configurar los **DNS** en tu registrador apuntando a la IP de v2networks:
   - Registro **A**: `escuela.tudominio.cl` → `IP_DEL_SERVIDOR`

#### Si usas el dominio proporcionado por v2networks:
Generalmente ya estará configurado automáticamente.

### 5.2 SSL/HTTPS

1. Ir a **cPanel → SSL/TLS** o **"Let's Encrypt SSL"** (o "AutoSSL")
2. Si existe **AutoSSL**: está habilitado por defecto en v2networks, el certificado se genera automáticamente
3. Si existe **Let's Encrypt™ SSL**:
   - Seleccionar tu dominio
   - Click en **"Issue"** o **"Emitir"**
4. Verificar en el navegador: `https://escuela.tudominio.cl`

> AutoSSL de cPanel renueva los certificados automáticamente. No necesitas configurar cron.

### 5.3 Configurar LiteSpeed como Proxy

**LiteSpeed en cPanel ya gestiona el proxy automáticamente** cuando configuras la aplicación Node.js en "Setup Node.js App". No necesitas configurar nada adicional.

cPanel + LiteSpeed se encarga de:
- ✅ Enrutar el tráfico del dominio a la app Node.js
- ✅ Manejar SSL/HTTPS
- ✅ Servir archivos estáticos
- ✅ Proxy inverso automático

---

## Paso 6: Verificar Funcionamiento

### En el navegador:
```
https://escuela.tudominio.cl
```

### Desde Terminal de cPanel:
```bash
curl -I http://localhost:3000
# Debe responder HTTP/1.1 200 OK
```

### Probar Login:
- RUT: `12345678-9`
- Contraseña: `lobezno2024`
- Debe ingresar como COORDINADOR

---

## Diferencias PostgreSQL vs MySQL

| Aspecto | PostgreSQL (original) | MySQL (v2networks/cPanel) |
|---------|----------------------|---------------------------|
| Provider Prisma | `postgresql` | `mysql` |
| Campos array `String[]` | Nativo | Convertidos a `Json` |
| Puerto por defecto | 5432 | 3306 |
| DATABASE_URL | `postgresql://...` | `mysql://...` |
| Collation | por defecto | `utf8mb4_unicode_ci` |
| Web Server | - | LiteSpeed (gestionado por cPanel) |
| Administración | Terminal/pgAdmin | cPanel + phpMyAdmin |

### Campos convertidos de `String[]` a `Json`:
- `Escuela`: mesesActivos, mesesInactivos, categorias, modalidadesPago
- `Usuario`: telefono
- `Alumno`: posicionesSecundarias, modalidadesFutbol11/9/7/5
- `Apoderado`: telefono, email
- `Profesor`: categoriasACargo, titulos
- `Evento`: categorias
- `EvaluacionDeportiva`: posicionesPreferentes
- `ObjetivosIndividuales`: objetivosIntermedios

> **Nota**: Los campos `Json` se comportan igual que arrays en la API.
> El código lee/escribe arrays JavaScript normalmente — MySQL los almacena como JSON.

---

## Backups

### Backup Manual vía phpMyAdmin

1. Ir a **cPanel → phpMyAdmin**
2. Seleccionar la base de datos `TU_USUARIO_escuela_futbol_lobezno`
3. Click en **"Exportar"**
4. Formato: **SQL**
5. Click en **"Continuar"** → Se descarga el archivo `.sql`

### Backup Manual vía Terminal

```bash
cd ~/backups
mysqldump -u TU_USUARIO_lobezno_user -p TU_USUARIO_escuela_futbol_lobezno > \
  backup_$(date +%Y%m%d_%H%M%S).sql
```

### Backup Automático (si cron está disponible)

1. Ir a **cPanel → Tareas Cron** ("Cron Jobs")
2. Agregar tarea:
   - **Frecuencia**: Una vez al día (0 2 * * *)
   - **Comando**:
```bash
mysqldump -u TU_USUARIO_lobezno_user -plobezno2024 TU_USUARIO_escuela_futbol_lobezno | gzip > /home/TU_USUARIO/backups/backup_$(date +\%Y\%m\%d).sql.gz
```

> Crear previamente la carpeta: `mkdir -p ~/backups`

### Restaurar Backup

#### Vía phpMyAdmin:
1. Seleccionar la base de datos
2. Click en **"Importar"**
3. Seleccionar archivo `.sql`
4. Click en **"Continuar"**

#### Vía Terminal:
```bash
mysql -u TU_USUARIO_lobezno_user -p TU_USUARIO_escuela_futbol_lobezno < backup.sql
```

---

## Credenciales

### Base de Datos MySQL (cPanel)
| Dato | Valor |
|------|-------|
| Host | localhost |
| Puerto | 3306 |
| Base de datos | TU_USUARIO_escuela_futbol_lobezno |
| Usuario | TU_USUARIO_lobezno_user |
| Contraseña | lobezno2024 |
| phpMyAdmin | Acceso desde cPanel |

### Aplicación Web
| RUT | Contraseña | Rol |
|-----|------------|-----|
| 12345678-9 | lobezno2024 | COORDINADOR |
| 98765432-1 | profesor123 | PROFESOR |
| 11223344-5 | alumno123 | ALUMNO |

---

## Actualizar la Aplicación

Cuando haya una nueva versión:

### 1. Subir archivos nuevos
Vía **Administrador de Archivos** o **SFTP**, reemplazar el contenido de `~/escuela_lobezno/nextjs_space/`

### 2. Abrir Terminal y activar entorno
```bash
source /home/TU_USUARIO/nodevenv/escuela_lobezno/nextjs_space/20/bin/activate
cd ~/escuela_lobezno/nextjs_space
```

### 3. Aplicar parches MySQL (SIEMPRE hacer esto)
```bash
cp ~/escuela_lobezno/INSTALACION_V2NETWORKS/prisma/schema.prisma ./prisma/schema.prisma
cp ~/escuela_lobezno/INSTALACION_V2NETWORKS/package.json ./package.json
cp ~/escuela_lobezno/INSTALACION_V2NETWORKS/lib/json-compat.ts ./lib/json-compat.ts
```

### 4. Reinstalar y recompilar
```bash
rm -f package-lock.json
npm install --legacy-peer-deps
npx prisma generate
npx prisma db push
npm run build
```

### 5. Reiniciar
En **cPanel → Setup Node.js App** → Click **"RESTART"**

---

## Solución de Problemas

### La app no carga / Error 503

```bash
# 1. Verificar que Node.js esté corriendo:
# cPanel → Setup Node.js App → debe decir "Running"

# 2. En Terminal:
source /home/TU_USUARIO/nodevenv/escuela_lobezno/nextjs_space/20/bin/activate
cd ~/escuela_lobezno/nextjs_space
node start.js
# Ver errores en consola
```

### Error de conexión a MySQL

```bash
# 1. Verificar credenciales en phpMyAdmin
# cPanel → phpMyAdmin → intentar conectar con los datos

# 2. Verificar .env o variables de entorno en Setup Node.js App
cat ~/escuela_lobezno/nextjs_space/.env

# 3. Verificar que el usuario tiene permisos
# cPanel → Bases de datos MySQL → verificar que el usuario esté asignado con TODOS LOS PRIVILEGIOS
```

### Error "Access denied for user"

1. Ir a **cPanel → Bases de datos MySQL**
2. Verificar que `TU_USUARIO_lobezno_user` esté asignado a `TU_USUARIO_escuela_futbol_lobezno`
3. Si no: agregar el usuario a la BD con **TODOS LOS PRIVILEGIOS**
4. Verificar la contraseña: cambiarla en cPanel y actualizar en `.env` / variables de entorno

### Error de compilación (build)

```bash
source /home/TU_USUARIO/nodevenv/escuela_lobezno/nextjs_space/20/bin/activate
cd ~/escuela_lobezno/nextjs_space

# Limpiar cache
rm -rf .next

# Reinstalar
rm -f package-lock.json
npm install --legacy-peer-deps
npx prisma generate
npm run build 2>&1 | tail -50
```

### Error ESLint / conflicto de dependencias

```bash
# Asegurarse de usar el package.json corregido:
cp ~/escuela_lobezno/INSTALACION_V2NETWORKS/package.json ~/escuela_lobezno/nextjs_space/package.json

# Limpiar e instalar:
cd ~/escuela_lobezno/nextjs_space
rm -f package-lock.json
rm -rf node_modules
npm install --legacy-peer-deps
```

### Error "provider = postgresql" / Schema apunta a PostgreSQL

```bash
# Reemplazar schema por la versión MySQL:
cp ~/escuela_lobezno/INSTALACION_V2NETWORKS/prisma/schema.prisma \
   ~/escuela_lobezno/nextjs_space/prisma/schema.prisma

npx prisma generate
npx prisma db push
```

### Prisma no encuentra la BD

```bash
# Verificar que DATABASE_URL usa el formato correcto:
# mysql://USUARIO_cpanel_lobezno_user:CONTRASEÑA@localhost:3306/USUARIO_cpanel_escuela_futbol_lobezno

# Regenerar cliente Prisma:
npx prisma generate
npx prisma db push
```

### Cómo ver logs de la app

En **cPanel → Setup Node.js App**, algunos paneles muestran logs.

Alternativa vía Terminal:
```bash
# Buscar archivos de log
find ~/escuela_lobezno/nextjs_space -name "*.log" 2>/dev/null

# Verificar stderr del proceso
ls -la ~/escuela_lobezno/nextjs_space/tmp/
```

### La app funciona localmente pero no por el dominio

1. Verificar DNS: `dig escuela.tudominio.cl +short` (debe mostrar la IP del servidor)
2. Verificar SSL: **cPanel → SSL/TLS** o **AutoSSL**
3. Verificar que el dominio está asociado correctamente en **Setup Node.js App**
4. Esperar propagación DNS (puede tomar hasta 24-48 horas)

---

## Arquitectura del Sistema

```
                    ┌─────────────────────┐
                    │   Internet / DNS    │
                    └──────────┬──────────┘
                               │
                    ┌──────────┴──────────┐
                    │   LiteSpeed (cPanel) │
                    │   Puerto 80 / 443   │
                    │   (Proxy Automático) │
                    └──────────┬──────────┘
                               │
                    ┌──────────┴──────────┐
                    │   Next.js App       │
                    │   (Node.js vía      │
                    │    Setup Node.js)    │
                    └──────────┬──────────┘
                               │
                    ┌──────────┴──────────┐
                    │   MySQL (cPanel)    │
                    │   Puerto 3306       │
                    │   phpMyAdmin        │
                    └─────────────────────┘
```

**Todo gestionado por cPanel** — No se requiere acceso root ni instalar paquetes del sistema.

---

## Resumen de Pasos Rápidos

```
1. Subir archivos → cPanel Administrador de Archivos
2. Crear BD MySQL → cPanel Bases de datos MySQL
3. Crear app Node.js → cPanel Setup Node.js App
4. Terminal: yarn install → prisma generate → db push → seed → build
5. Dominio + SSL → cPanel Dominios + AutoSSL
6. Reiniciar app → cPanel Setup Node.js App → RESTART
```

---

*Escuela de Fútbol Lobezno © 2024-2026 - v2networks + cPanel + MySQL + LiteSpeed*
