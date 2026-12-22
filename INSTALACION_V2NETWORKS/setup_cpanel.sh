#!/bin/bash
# ============================================================================
# ESCUELA DE FÚTBOL LOBEZNO - Setup para cPanel (v2networks)
# ============================================================================
# Ejecutar desde la Terminal de cPanel DESPUÉS de:
# 1. Haber creado la BD MySQL en cPanel → Bases de datos MySQL
# 2. Haber creado la app Node.js en cPanel → Setup Node.js App
# 3. Haber activado el entorno Node.js (source ...nodevenv.../activate)
# ============================================================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

print_ok()   { echo -e "${GREEN}✓ $1${NC}"; }
print_warn() { echo -e "${YELLOW}⚠ $1${NC}"; }
print_error(){ echo -e "${RED}✗ $1${NC}"; }
print_step() { echo -e "  ${CYAN}→${NC} $1"; }

echo -e "${GREEN}"
cat << 'BANNER'
╔══════════════════════════════════════════════════╗
║  🐺 Escuela de Fútbol Lobezno               ║
║  Setup para cPanel + MySQL + LiteSpeed      ║
╚══════════════════════════════════════════════════╝
BANNER
echo -e "${NC}"

# ============================================================================
# Detectar rutas
# ============================================================================
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Buscar nextjs_space
if [ -d "$SCRIPT_DIR/../nextjs_space" ]; then
    APP_DIR="$(cd "$SCRIPT_DIR/../nextjs_space" && pwd)"
elif [ -d "$HOME/escuela_lobezno/nextjs_space" ]; then
    APP_DIR="$HOME/escuela_lobezno/nextjs_space"
else
    print_error "No se encontró la carpeta nextjs_space"
    echo "  Asegúrate de haber extraído el paquete completo."
    exit 1
fi

echo -e "Directorio de la app: ${CYAN}$APP_DIR${NC}"
echo ""

# ============================================================================
# PASO 1: Aplicar parches MySQL (SCHEMA + package.json + helpers)
# ============================================================================
echo -e "${CYAN}=== PASO 1/4: Aplicando parches MySQL ===${NC}"

# Reemplazar schema PostgreSQL por MySQL
if [ -f "$SCRIPT_DIR/prisma/schema.prisma" ]; then
    cp "$SCRIPT_DIR/prisma/schema.prisma" "$APP_DIR/prisma/schema.prisma"
    print_ok "Schema MySQL aplicado (reemplazó PostgreSQL)"
else
    print_error "No se encontró $SCRIPT_DIR/prisma/schema.prisma"
    exit 1
fi

# Copiar package.json corregido (sin conflicto ESLint)
if [ -f "$SCRIPT_DIR/package.json" ]; then
    cp "$SCRIPT_DIR/package.json" "$APP_DIR/package.json"
    print_ok "package.json corregido aplicado (ESLint compatible)"
fi

# Copiar helper JSON
if [ -f "$SCRIPT_DIR/lib/json-compat.ts" ]; then
    cp "$SCRIPT_DIR/lib/json-compat.ts" "$APP_DIR/lib/json-compat.ts"
    print_ok "Helper json-compat.ts aplicado"
fi

# ============================================================================
# PASO 2: Configurar .env
# ============================================================================
echo ""
echo -e "${CYAN}=== PASO 2/4: Configurando .env ===${NC}"

if [ -f "$APP_DIR/.env" ]; then
    print_warn "Ya existe un .env, se creará respaldo: .env.backup"
    cp "$APP_DIR/.env" "$APP_DIR/.env.backup"
fi

echo ""
echo -e "${YELLOW}Ingresa los datos de MySQL (creados en cPanel → Bases de datos MySQL):${NC}"
echo -e "${YELLOW}IMPORTANTE: cPanel antepone tu usuario, ej: miusuario_escuela_futbol_lobezno${NC}"
echo ""

read -p "Nombre completo de la BD (ej: miusuario_escuela_futbol_lobezno): " DB_NAME
read -p "Usuario completo MySQL (ej: miusuario_lobezno_user): " DB_USER
read -s -p "Contraseña MySQL: " DB_PASS
echo ""
read -p "URL del sitio (ej: https://escuela.midominio.cl): " SITE_URL

if [ -z "$DB_NAME" ] || [ -z "$DB_USER" ] || [ -z "$DB_PASS" ]; then
    print_error "BD, usuario y contraseña son obligatorios."
    exit 1
fi

[ -z "$SITE_URL" ] && SITE_URL="http://localhost:3000"

# Generar secret
NEXTAUTH_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('base64'))" 2>/dev/null || openssl rand -base64 32)

cat > "$APP_DIR/.env" << EOF
DATABASE_URL="mysql://${DB_USER}:${DB_PASS}@localhost:3306/${DB_NAME}"
NEXTAUTH_URL="${SITE_URL}"
NEXTAUTH_SECRET="${NEXTAUTH_SECRET}"
NODE_ENV="production"
PORT=3000
EOF

print_ok ".env configurado"
echo "  DATABASE_URL=mysql://${DB_USER}:****@localhost:3306/${DB_NAME}"
echo "  NEXTAUTH_URL=${SITE_URL}"

# ============================================================================
# PASO 3: Instalar dependencias y generar Prisma
# ============================================================================
echo ""
echo -e "${CYAN}=== PASO 3/4: Instalando dependencias ===${NC}"

cd "$APP_DIR"

# Limpiar posibles conflictos previos
print_step "Limpiando cache..."
rm -rf node_modules/.prisma node_modules/@prisma .next 2>/dev/null || true

# Eliminar package-lock.json y yarn.lock conflictivos
rm -f package-lock.json yarn.lock 2>/dev/null || true

print_step "Instalando dependencias (npm install --legacy-peer-deps)..."
npm install --legacy-peer-deps 2>&1 | tail -10
print_ok "Dependencias instaladas"

print_step "Generando cliente Prisma para MySQL..."
npx prisma generate 2>&1 | tail -5
print_ok "Prisma generado para MySQL"

print_step "Aplicando schema a la base de datos MySQL..."
npx prisma db push 2>&1 | tail -5
print_ok "Tablas creadas en MySQL"

print_step "Cargando datos iniciales..."
if npx prisma db seed 2>&1 | tail -5; then
    print_ok "Datos iniciales cargados"
else
    print_warn "Seed pudo fallar (datos pueden ya existir)"
fi

# ============================================================================
# PASO 4: Compilar
# ============================================================================
echo ""
echo -e "${CYAN}=== PASO 4/4: Compilando aplicación ===${NC}"

print_step "Compilando (npm run build)..."
echo "  ⏳ Esto puede tomar 5-15 minutos..."
npm run build 2>&1 | tail -15
print_ok "Aplicación compilada exitosamente"

# Crear archivo de inicio
cat > "$APP_DIR/start.js" << 'STARTJS'
const path = require('path');
const fs = require('fs');

// Cargar .env
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
      const m = line.match(/^([^=#]+)=["']?(.*?)["']?$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    });
  }
} catch (e) { /* ignore */ }

process.chdir(__dirname);

try {
  const { execSync } = require('child_process');
  execSync('npx next start -p ' + (process.env.PORT || 3000), { stdio: 'inherit' });
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}
STARTJS

print_ok "Archivo start.js creado"

# ============================================================================
# RESUMEN
# ============================================================================
echo ""
echo -e "${GREEN}"
cat << 'EOF'
╔══════════════════════════════════════════════════╗
║  ✅ SETUP COMPLETADO EXITOSAMENTE              ║
╚══════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

echo -e "${CYAN}PASO FINAL:${NC}"
echo "  1. Ir a cPanel → Setup Node.js App"
echo "  2. En tu aplicación, configurar:"
echo "     - Application startup file: start.js"
echo "  3. Click en RESTART"
echo ""
echo -e "${CYAN}CREDENCIALES APP:${NC}"
echo "  COORDINADOR: RUT 12345678-9 / Pass: lobezno2024"
echo "  PROFESOR:    RUT 98765432-1 / Pass: profesor123"
echo "  ALUMNO:      RUT 11223344-5 / Pass: alumno123"
echo ""
echo -e "${YELLOW}Si algo falla, revisa la guía: GUIA_V2NETWORKS_MYSQL.md${NC}"
echo ""
