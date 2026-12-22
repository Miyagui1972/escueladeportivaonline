#!/bin/bash

##############################################################################
# SCRIPT DE DIAGNÓSTICO - Escuela de Fútbol Lobezno
# Verifica el estado de todos los componentes del sistema
##############################################################################

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo ""
echo -e "${BLUE}══════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}     DIAGNÓSTICO DEL SISTEMA - ESCUELA DE FÚTBOL LOBEZNO${NC}"
echo -e "${BLUE}══════════════════════════════════════════════════════════════════${NC}"
echo ""

# Variables
USERNAME="jvv"
APP_DIR="/home/$USERNAME/escuela_futbol_lobezno"
DB_NAME="escuela_futbol_lobezno"
APP_PORT="3000"

# Contador de errores
ERRORS=0
WARNINGS=0

# Funciones
check_pass() {
    echo -e "${GREEN}[✓]${NC} $1"
}

check_fail() {
    echo -e "${RED}[✗]${NC} $1"
    ((ERRORS++))
}

check_warn() {
    echo -e "${YELLOW}[!]${NC} $1"
    ((WARNINGS++))
}

check_info() {
    echo -e "${BLUE}[i]${NC} $1"
}

# ============================================================================
# 1. SISTEMA OPERATIVO
# ============================================================================
echo -e "${YELLOW}▶ Sistema Operativo${NC}"

if [ -f /etc/os-release ]; then
    . /etc/os-release
    check_pass "Sistema: $NAME $VERSION"
else
    check_fail "No se pudo detectar el sistema operativo"
fi

echo ""

# ============================================================================
# 2. USUARIO DEL SISTEMA
# ============================================================================
echo -e "${YELLOW}▶ Usuario del Sistema${NC}"

if id "$USERNAME" &>/dev/null; then
    check_pass "Usuario '$USERNAME' existe"
    if groups "$USERNAME" | grep -q "sudo"; then
        check_pass "Usuario tiene permisos sudo"
    else
        check_warn "Usuario no tiene permisos sudo"
    fi
else
    check_fail "Usuario '$USERNAME' no existe"
fi

echo ""

# ============================================================================
# 3. NODE.JS Y YARN
# ============================================================================
echo -e "${YELLOW}▶ Node.js y Yarn${NC}"

if command -v node &> /dev/null; then
    NODE_VER=$(node -v)
    NODE_MAJOR=$(echo $NODE_VER | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_MAJOR" -ge 18 ]; then
        check_pass "Node.js $NODE_VER instalado"
    else
        check_warn "Node.js $NODE_VER instalado (se recomienda v18+)"
    fi
else
    check_fail "Node.js no está instalado"
fi

if command -v yarn &> /dev/null; then
    check_pass "Yarn $(yarn -v) instalado"
else
    check_fail "Yarn no está instalado"
fi

echo ""

# ============================================================================
# 4. POSTGRESQL
# ============================================================================
echo -e "${YELLOW}▶ PostgreSQL${NC}"

if command -v psql &> /dev/null; then
    check_pass "PostgreSQL instalado ($(psql --version | cut -d' ' -f3))"
else
    check_fail "PostgreSQL no está instalado"
fi

if systemctl is-active --quiet postgresql; then
    check_pass "Servicio PostgreSQL activo"
else
    check_fail "Servicio PostgreSQL no está corriendo"
fi

# Verificar base de datos
if sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'" | grep -q 1; then
    check_pass "Base de datos '$DB_NAME' existe"
else
    check_fail "Base de datos '$DB_NAME' no existe"
fi

echo ""

# ============================================================================
# 5. ARCHIVOS DE LA APLICACIÓN
# ============================================================================
echo -e "${YELLOW}▶ Archivos de la Aplicación${NC}"

if [ -d "$APP_DIR/nextjs_space" ]; then
    check_pass "Directorio de aplicación existe"
else
    check_fail "Directorio de aplicación no existe: $APP_DIR/nextjs_space"
fi

if [ -f "$APP_DIR/nextjs_space/.env" ]; then
    check_pass "Archivo .env existe"
    
    # Verificar variables requeridas
    if grep -q "DATABASE_URL" "$APP_DIR/nextjs_space/.env"; then
        check_pass "DATABASE_URL configurada"
    else
        check_fail "DATABASE_URL no está configurada en .env"
    fi
    
    if grep -q "NEXTAUTH_SECRET" "$APP_DIR/nextjs_space/.env"; then
        check_pass "NEXTAUTH_SECRET configurada"
    else
        check_fail "NEXTAUTH_SECRET no está configurada en .env"
    fi
else
    check_fail "Archivo .env no existe"
fi

if [ -d "$APP_DIR/nextjs_space/node_modules" ]; then
    check_pass "Dependencias de Node.js instaladas"
else
    check_fail "Dependencias de Node.js no instaladas (ejecutar yarn install)"
fi

if [ -d "$APP_DIR/nextjs_space/.next" ] || [ -d "$APP_DIR/nextjs_space/.build" ]; then
    check_pass "Aplicación compilada"
else
    check_warn "Aplicación no compilada (ejecutar yarn build)"
fi

echo ""

# ============================================================================
# 6. SERVICIO LOBEZNO
# ============================================================================
echo -e "${YELLOW}▶ Servicio Lobezno${NC}"

if [ -f "/etc/systemd/system/lobezno.service" ]; then
    check_pass "Archivo de servicio existe"
else
    check_fail "Archivo de servicio no existe"
fi

if systemctl is-enabled --quiet lobezno 2>/dev/null; then
    check_pass "Servicio habilitado para inicio automático"
else
    check_warn "Servicio no está habilitado para inicio automático"
fi

if systemctl is-active --quiet lobezno; then
    check_pass "Servicio lobezno activo y corriendo"
else
    check_fail "Servicio lobezno no está corriendo"
fi

echo ""

# ============================================================================
# 7. CONECTIVIDAD
# ============================================================================
echo -e "${YELLOW}▶ Conectividad${NC}"

if lsof -i :$APP_PORT > /dev/null 2>&1; then
    check_pass "Puerto $APP_PORT está en uso (aplicación corriendo)"
else
    check_fail "Puerto $APP_PORT no está en uso"
fi

# Probar conexión HTTP
if curl -s -o /dev/null -w "%{http_code}" "http://localhost:$APP_PORT" | grep -q "200\|302\|304"; then
    check_pass "Aplicación responde en http://localhost:$APP_PORT"
else
    check_warn "La aplicación puede estar iniciando o no responde"
fi

echo ""

# ============================================================================
# 8. FIREWALL
# ============================================================================
echo -e "${YELLOW}▶ Firewall (UFW)${NC}"

if command -v ufw &> /dev/null; then
    if sudo ufw status | grep -q "Status: active"; then
        check_pass "UFW activo"
        if sudo ufw status | grep -q "$APP_PORT"; then
            check_pass "Puerto $APP_PORT permitido en firewall"
        else
            check_warn "Puerto $APP_PORT no está explícitamente permitido"
        fi
    else
        check_info "UFW no está activo"
    fi
else
    check_info "UFW no está instalado"
fi

echo ""

# ============================================================================
# 9. RECURSOS DEL SISTEMA
# ============================================================================
echo -e "${YELLOW}▶ Recursos del Sistema${NC}"

# RAM
TOTAL_RAM=$(free -m | awk '/^Mem:/{print $2}')
USED_RAM=$(free -m | awk '/^Mem:/{print $3}')
RAM_PERCENT=$((USED_RAM * 100 / TOTAL_RAM))
check_info "RAM: ${USED_RAM}MB / ${TOTAL_RAM}MB (${RAM_PERCENT}%)"

# Disco
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}')
check_info "Disco: $DISK_USAGE usado"

# CPU
CPU_CORES=$(nproc)
check_info "CPU: $CPU_CORES núcleos"

echo ""

# ============================================================================
# RESUMEN
# ============================================================================
echo -e "${BLUE}══════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}     RESUMEN DEL DIAGNÓSTICO${NC}"
echo -e "${BLUE}══════════════════════════════════════════════════════════════════${NC}"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ Todo funciona correctamente${NC}"
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}! Sistema funcional con $WARNINGS advertencia(s)${NC}"
else
    echo -e "${RED}✗ Se encontraron $ERRORS error(es) y $WARNINGS advertencia(s)${NC}"
    echo ""
    echo "Revise los errores arriba y consulte la guía de solución de problemas."
fi

echo ""

# Información de acceso
SERVER_IP=$(hostname -I | awk '{print $1}')
echo -e "${CYAN}URL de acceso: http://$SERVER_IP:$APP_PORT${NC}"
echo ""
