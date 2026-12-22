#!/bin/bash
# ============================================================================
# ESCUELA DE FÚTBOL LOBEZNO - Script de Instalación para cPanel (v2networks)
# ============================================================================
# Este script se ejecuta desde la TERMINAL de cPanel.
# No requiere acceso root ni sudo.
# MySQL debe crearse PREVIAMENTE desde cPanel → Bases de datos MySQL.
# Node.js debe configurarse PREVIAMENTE desde cPanel → Setup Node.js App.
# ============================================================================

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

print_header() { echo -e "\n${CYAN}=== $1 ===${NC}"; }
print_ok()     { echo -e "${GREEN}✓ $1${NC}"; }
print_warn()   { echo -e "${YELLOW}⚠ $1${NC}"; }
print_error()  { echo -e "${RED}✗ $1${NC}"; }
print_step()   { echo -e "  → $1"; }
print_info()   { echo -e "  ${CYAN}i${NC} $1"; }

echo -e "${GREEN}"
cat << 'EOF'
╔══════════════════════════════════════════════════════════╗
║    🐺 Escuela de Fútbol Lobezno                      ║
║    Instalador para cPanel (v2networks + MySQL)     ║
╚══════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

# ============================================================================
# VERIFICAR PREREQUISITOS
# ============================================================================
print_header "Verificando prerequisitos"

# Detectar directorio del script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOME_DIR="$HOME"
APP_BASE="$HOME_DIR/escuela_lobezno"
APP_DIR="$APP_BASE/nextjs_space"

# Verificar que no se esté ejecutando como root
if [ "$(id -u)" = "0" ]; then
    print_warn "Este script está diseñado para ejecutarse desde Terminal de cPanel (sin root)."
    print_info "Si estás en un VPS con acceso root, considera usar el instalador estándar."
    read -p "¿Continuar de todos modos? (s/n): " CONT
    [ "$CONT" != "s" ] && exit 1
fi

# Verificar node
if ! command -v node &> /dev/null; then
    print_error "Node.js no encontrado."
    echo ""
    echo "  SOLUCIÓN: Configurar Node.js en cPanel:"
    echo "  1. Ir a cPanel → Setup Node.js App"
    echo "  2. Crear una aplicación con Node.js versión 20"
    echo "  3. Ejecutar el comando de activación que aparece en la app:"
    echo "     source /home/TU_USUARIO/nodevenv/RUTA/20/bin/activate"
    echo "  4. Volver a ejecutar este script"
    echo ""
    exit 1
fi

NODE_VER=$(node -v)
print_ok "Node.js encontrado: $NODE_VER"

# Verificar yarn
if ! command -v yarn &> /dev/null; then
    print_step "Instalando yarn..."
    npm install -g yarn 2>/dev/null || {
        print_error "No se pudo instalar yarn. Intentar manualmente: npm install -g yarn"
        exit 1
    }
fi
print_ok "Yarn encontrado: $(yarn -v)"

# ============================================================================
# SOLICITAR DATOS DE MYSQL
# ============================================================================
print_header "Configuración de MySQL"

echo -e "${YELLOW}IMPORTANTE: La base de datos MySQL debe estar creada PREVIAMENTE en cPanel.${NC}"
echo "  Ir a cPanel → Bases de datos MySQL para crearla."
echo ""

read -p "Nombre de la BD (ej: miusuario_escuela_futbol_lobezno): " DB_NAME
read -p "Usuario MySQL (ej: miusuario_lobezno_user): " DB_USER
read -s -p "Contraseña MySQL: " DB_PASS
echo ""

if [ -z "$DB_NAME" ] || [ -z "$DB_USER" ] || [ -z "$DB_PASS" ]; then
    print_error "Todos los campos de MySQL son obligatorios."
    exit 1
fi

DATABASE_URL="mysql://${DB_USER}:${DB_PASS}@localhost:3306/${DB_NAME}"

# Verificar conexión MySQL
print_step "Verificando conexión a MySQL..."
if mysql -u "$DB_USER" -p"$DB_PASS" -e "USE $DB_NAME;" 2>/dev/null; then
    print_ok "Conexión a MySQL exitosa"
else
    print_warn "No se pudo verificar la conexión MySQL (puede funcionar igualmente)"
    print_info "Verifica las credenciales en cPanel → Bases de datos MySQL"
fi

# ============================================================================
# SOLICITAR URL DEL SITIO
# ============================================================================
print_header "URL del sitio"

read -p "URL del sitio (ej: https://escuela.tudominio.cl): " SITE_URL
if [ -z "$SITE_URL" ]; then
    SITE_URL="http://localhost:3000"
    print_warn "Usando URL por defecto: $SITE_URL"
fi

# ============================================================================
# PASO 1: PREPARAR DIRECTORIO
# ============================================================================
print_header "Paso 1/5: Preparando directorio"

if [ ! -d "$APP_DIR" ]; then
    print_step "Creando directorio de la aplicación..."
    mkdir -p "$APP_BASE"

    # Buscar nextjs_space en el directorio del script o en el padre
    SOURCE_DIR="$(dirname "$SCRIPT_DIR")"

    if [ -d "$SOURCE_DIR/nextjs_space" ]; then
        print_step "Copiando archivos desde $SOURCE_DIR/nextjs_space/..."
        cp -r "$SOURCE_DIR/nextjs_space" "$APP_BASE/"
    elif [ -d "$SCRIPT_DIR/../nextjs_space" ]; then
        print_step "Copiando archivos..."
        cp -r "$SCRIPT_DIR/../nextjs_space" "$APP_BASE/"
    else
        print_error "No se encontró la carpeta nextjs_space."
        echo "  Asegúrate de que la estructura sea:"
        echo "  ├── INSTALACION_V2NETWORKS/"
        echo "  │   └── instalar_v2networks.sh (este script)"
        echo "  └── nextjs_space/"
        exit 1
    fi

    # Copiar carpeta INSTALACION_V2NETWORKS también
    if [ -d "$SCRIPT_DIR" ] && [ ! -d "$APP_BASE/INSTALACION_V2NETWORKS" ]; then
        cp -r "$SCRIPT_DIR" "$APP_BASE/INSTALACION_V2NETWORKS"
    fi
else
    print_info "Directorio ya existe: $APP_DIR"
fi

print_ok "Archivos preparados en $APP_DIR"

# ============================================================================
# PASO 2: APLICAR PARCHES MYSQL
# ============================================================================
print_header "Paso 2/5: Aplicando parches para MySQL"

# Schema MySQL
if [ -f "$SCRIPT_DIR/prisma/schema.prisma" ]; then
    print_step "Instalando schema MySQL..."
    cp "$SCRIPT_DIR/prisma/schema.prisma" "$APP_DIR/prisma/schema.prisma"
    print_ok "Schema MySQL aplicado"
else
    print_warn "No se encontró schema MySQL en $SCRIPT_DIR/prisma/"
fi

# Helper de compatibilidad JSON
if [ -f "$SCRIPT_DIR/lib/json-compat.ts" ]; then
    print_step "Instalando helper de compatibilidad JSON..."
    cp "$SCRIPT_DIR/lib/json-compat.ts" "$APP_DIR/lib/json-compat.ts"
    print_ok "Helper JSON aplicado"
fi

# ============================================================================
# PASO 3: CONFIGURAR ENTORNO
# ============================================================================
print_header "Paso 3/5: Configurando entorno"

NEXTAUTH_SECRET=$(openssl rand -base64 32 2>/dev/null || node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")

cat > "$APP_DIR/.env" << EOF
DATABASE_URL="${DATABASE_URL}"
NEXTAUTH_URL="${SITE_URL}"
NEXTAUTH_SECRET="${NEXTAUTH_SECRET}"
NODE_ENV="production"
PORT=3000
EOF

print_ok "Archivo .env configurado"
print_info "DATABASE_URL: mysql://${DB_USER}:****@localhost:3306/${DB_NAME}"
print_info "NEXTAUTH_URL: ${SITE_URL}"

# ============================================================================
# PASO 4: INSTALAR Y COMPILAR
# ============================================================================
print_header "Paso 4/5: Instalando dependencias y compilando"

cd "$APP_DIR"

print_step "Instalando dependencias (yarn install)..."
yarn install 2>&1 | tail -5
print_ok "Dependencias instaladas"

print_step "Generando cliente Prisma..."
yarn prisma generate 2>&1 | tail -3
print_ok "Prisma generado"

print_step "Aplicando schema a la base de datos..."
yarn prisma db push 2>&1 | tail -5
print_ok "Schema aplicado a MySQL"

print_step "Cargando datos iniciales (seed)..."
if yarn prisma db seed 2>&1 | tail -5; then
    print_ok "Datos iniciales cargados"
else
    print_warn "Seed pudo haber fallado (puede ser que los datos ya existan)"
fi

print_step "Compilando aplicación (yarn build)..."
echo "  ⏳ Esto puede tomar varios minutos..."
yarn build 2>&1 | tail -10
print_ok "Aplicación compilada"

# ============================================================================
# PASO 5: CREAR ARCHIVO DE INICIO
# ============================================================================
print_header "Paso 5/5: Creando archivo de inicio"

cat > "$APP_DIR/start.js" << 'STARTEOF'
const path = require('path');

// Cargar .env
try {
  const fs = require('fs');
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([^=]+)=["']?(.*?)["']?$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2];
      }
    });
  }
} catch (e) { /* ignore */ }

process.chdir(__dirname);

try {
  // Intentar standalone build primero
  const standaloneServer = path.join(__dirname, '.next', 'standalone', 'server.js');
  const fs = require('fs');
  if (fs.existsSync(standaloneServer)) {
    console.log('Starting standalone server...');
    require(standaloneServer);
  } else {
    // Fallback a next start
    console.log('Starting with next start...');
    const { execSync } = require('child_process');
    execSync('npx next start -p ' + (process.env.PORT || 3000), { stdio: 'inherit' });
  }
} catch (e) {
  console.error('Error starting server:', e.message);
  process.exit(1);
}
STARTEOF

print_ok "Archivo start.js creado"

# ============================================================================
# RESUMEN FINAL
# ============================================================================
echo ""
echo -e "${GREEN}"
cat << 'EOF'
╔══════════════════════════════════════════════════════════╗
║  ✅  INSTALACIÓN COMPLETADA EXITOSAMENTE              ║
╚══════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

echo -e "${CYAN}PASOS SIGUIENTES:${NC}"
echo ""
echo "  1. Ir a cPanel → Setup Node.js App"
echo "  2. Si aún no has creado la app Node.js:"
echo "     - Click 'CREATE APPLICATION'"
echo "     - Node.js version: 20.x.x"
echo "     - Application mode: Production"
echo "     - Application root: escuela_lobezno/nextjs_space"
echo "     - Application startup file: start.js"
echo "     - Application URL: seleccionar tu dominio"
echo "  3. Si ya existe, click en 'RESTART'"
echo ""
echo -e "${CYAN}CREDENCIALES APP:${NC}"
echo "  COORDINADOR: RUT 12345678-9 / Pass: lobezno2024"
echo "  PROFESOR:    RUT 98765432-1 / Pass: profesor123"
echo "  ALUMNO:      RUT 11223344-5 / Pass: alumno123"
echo ""
echo -e "${CYAN}BASE DE DATOS MySQL:${NC}"
echo "  Base:     $DB_NAME"
echo "  Usuario:  $DB_USER"
echo "  Host:     localhost:3306"
echo ""
echo -e "${CYAN}ARCHIVOS:${NC}"
echo "  App:      $APP_DIR"
echo "  .env:     $APP_DIR/.env"
echo "  Inicio:   $APP_DIR/start.js"
echo ""
echo -e "${YELLOW}NOTA: Recuerda configurar las variables de entorno también en${NC}"
echo -e "${YELLOW}      cPanel → Setup Node.js App → Environment variables${NC}"
echo -e "${YELLOW}      si tu plan de hosting lo requiere.${NC}"
echo ""
