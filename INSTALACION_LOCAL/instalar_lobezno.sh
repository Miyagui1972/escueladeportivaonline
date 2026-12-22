#!/bin/bash

##############################################################################
# SCRIPT DE INSTALACIÓN AUTOMATIZADO - VERSIÓN ACTUALIZADA 2026
# Escuela de Fútbol Lobezno - Sistema de Gestión Integral
# 
# Este script instala y configura todo el sistema en un servidor Ubuntu local
##############################################################################

set -e  # Salir si hay algún error

# Colores para mensajes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # Sin color

# Funciones de logging
print_header() {
    echo ""
    echo -e "${PURPLE}╔══════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${PURPLE}║${NC} $1"
    echo -e "${PURPLE}╚══════════════════════════════════════════════════════════════════╝${NC}"
}

print_message() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

print_info() {
    echo -e "${BLUE}[i]${NC} $1"
}

print_step() {
    echo -e "${CYAN}[→]${NC} $1"
}

# Verificar que se ejecuta como root
if [ "$EUID" -ne 0 ]; then 
    print_error "Este script debe ejecutarse como root (sudo)"
    echo "Uso: sudo $0"
    exit 1
fi

# Banner
clear
echo -e "${GREEN}"
cat << 'EOF'
  _           _                         
 | |    ___  | |__   ___ _____ __   ___ 
 | |   / _ \ | '_ \ / _ \_  / '_ \ / _ \
 | |__| (_) || |_) |  __// /| | | | (_) |
 |_____\___/ |_.__/ \___/___|_| |_|\___/ 
                                         
   Sistema de Gestión - Escuela de Fútbol
EOF
echo -e "${NC}"

print_header "INSTALACIÓN DE ESCUELA DE FÚTBOL LOBEZNO"

# ============================================================================
# CONFIGURACIÓN
# ============================================================================

# Preguntar configuración o usar valores por defecto
echo ""
print_info "Configuración de instalación:"
echo ""

# Usuario del sistema
read -p "Usuario del sistema [jvv]: " USERNAME
USERNAME=${USERNAME:-jvv}

# Contraseña del usuario
read -s -p "Contraseña del usuario [CAMBIAR_ESTA_CLAVE]: " USER_PASSWORD
USER_PASSWORD=${USER_PASSWORD:-CAMBIAR_ESTA_CLAVE}
echo ""

# Directorio de instalación
read -p "Directorio de instalación [/home/$USERNAME/escuela_futbol_lobezno]: " APP_DIR
APP_DIR=${APP_DIR:-/home/$USERNAME/escuela_futbol_lobezno}

# Base de datos
read -p "Nombre de la base de datos [escuela_futbol_lobezno]: " DB_NAME
DB_NAME=${DB_NAME:-escuela_futbol_lobezno}

read -p "Usuario de base de datos [lobezno_user]: " DB_USER
DB_USER=${DB_USER:-lobezno_user}

read -s -p "Contraseña de base de datos [CAMBIAR_ESTA_CLAVE_BD]: " DB_PASSWORD
DB_PASSWORD=${DB_PASSWORD:-CAMBIAR_ESTA_CLAVE_BD}
echo ""

# Puerto de la aplicación
read -p "Puerto de la aplicación [3000]: " APP_PORT
APP_PORT=${APP_PORT:-3000}

NODE_VERSION="20"

echo ""
print_info "Resumen de configuración:"
echo "  ├── Usuario: $USERNAME"
echo "  ├── Directorio: $APP_DIR"
echo "  ├── Base de datos: $DB_NAME"
echo "  ├── Usuario BD: $DB_USER"
echo "  ├── Puerto: $APP_PORT"
echo "  └── Node.js: v$NODE_VERSION"
echo ""

read -p "¿Continuar con la instalación? (s/n) [s]: " CONFIRM
CONFIRM=${CONFIRM:-s}

if [[ ! "$CONFIRM" =~ ^[sSyY]$ ]]; then
    print_warning "Instalación cancelada"
    exit 0
fi

# ============================================================================
# PASO 1: ACTUALIZAR SISTEMA
# ============================================================================
print_header "Paso 1/10: Actualizando sistema Ubuntu"

print_step "Actualizando lista de paquetes..."
apt-get update -qq

print_step "Actualizando paquetes instalados..."
apt-get upgrade -y -qq

print_message "Sistema actualizado correctamente"

# ============================================================================
# PASO 2: INSTALAR DEPENDENCIAS
# ============================================================================
print_header "Paso 2/10: Instalando dependencias del sistema"

DEPENDENCIES="curl git build-essential ca-certificates gnupg lsb-release software-properties-common ufw fail2ban"

for pkg in $DEPENDENCIES; do
    print_step "Instalando $pkg..."
    apt-get install -y -qq $pkg > /dev/null 2>&1
done

print_message "Dependencias instaladas correctamente"

# ============================================================================
# PASO 3: CREAR USUARIO
# ============================================================================
print_header "Paso 3/10: Configurando usuario del sistema"

if id "$USERNAME" &>/dev/null; then
    print_info "El usuario $USERNAME ya existe"
else
    print_step "Creando usuario $USERNAME..."
    useradd -m -s /bin/bash "$USERNAME"
    echo "$USERNAME:$USER_PASSWORD" | chpasswd
    usermod -aG sudo "$USERNAME"
    print_message "Usuario $USERNAME creado correctamente"
fi

# ============================================================================
# PASO 4: INSTALAR NODE.JS
# ============================================================================
print_header "Paso 4/10: Instalando Node.js $NODE_VERSION"

if command -v node &> /dev/null; then
    CURRENT_NODE=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$CURRENT_NODE" -ge "$NODE_VERSION" ]; then
        print_info "Node.js $(node -v) ya está instalado"
    else
        print_step "Actualizando Node.js..."
        curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash - > /dev/null 2>&1
        apt-get install -y -qq nodejs
    fi
else
    print_step "Instalando Node.js $NODE_VERSION..."
    curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash - > /dev/null 2>&1
    apt-get install -y -qq nodejs
fi

print_message "Node.js $(node -v) instalado"

# Instalar Yarn
print_step "Instalando Yarn..."
if ! command -v yarn &> /dev/null; then
    npm install -g yarn > /dev/null 2>&1
fi
print_message "Yarn $(yarn -v) instalado"

# ============================================================================
# PASO 5: INSTALAR POSTGRESQL
# ============================================================================
print_header "Paso 5/10: Instalando y configurando PostgreSQL"

if ! command -v psql &> /dev/null; then
    print_step "Instalando PostgreSQL..."
    apt-get install -y -qq postgresql postgresql-contrib
else
    print_info "PostgreSQL ya está instalado"
fi

# Asegurar que PostgreSQL está corriendo
print_step "Iniciando servicio PostgreSQL..."
systemctl start postgresql
systemctl enable postgresql > /dev/null 2>&1

# Crear usuario y base de datos
print_step "Configurando base de datos..."

sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='$DB_USER'" | grep -q 1 || \
    sudo -u postgres psql -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';"

sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'" | grep -q 1 || \
    sudo -u postgres psql -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;"

sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;"

print_message "PostgreSQL configurado correctamente"

# ============================================================================
# PASO 6: CONFIGURAR FIREWALL
# ============================================================================
print_header "Paso 6/10: Configurando firewall (UFW)"

print_step "Habilitando UFW..."
ufw --force enable > /dev/null 2>&1

print_step "Configurando reglas..."
ufw allow 22/tcp > /dev/null 2>&1      # SSH
ufw allow $APP_PORT/tcp > /dev/null 2>&1  # App

print_message "Firewall configurado (puertos 22 y $APP_PORT abiertos)"

# ============================================================================
# PASO 7: COPIAR ARCHIVOS DE LA APLICACIÓN
# ============================================================================
print_header "Paso 7/10: Copiando archivos de la aplicación"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_DIR="$(dirname "$SCRIPT_DIR")"

print_step "Creando directorio de la aplicación..."
mkdir -p "$APP_DIR"

# Verificar si los archivos fuente existen
if [ -d "$SOURCE_DIR/nextjs_space" ]; then
    print_step "Copiando archivos desde $SOURCE_DIR..."
    cp -r "$SOURCE_DIR/nextjs_space" "$APP_DIR/"
    cp -r "$SCRIPT_DIR" "$APP_DIR/"
    print_message "Archivos copiados correctamente"
else
    print_warning "No se encontraron archivos fuente en $SOURCE_DIR/nextjs_space"
    print_info "Por favor, copie manualmente la carpeta nextjs_space a $APP_DIR/"
    print_info "Luego ejecute: sudo $0 --continue"
    exit 1
fi

# Cambiar propietario
chown -R "$USERNAME:$USERNAME" "$APP_DIR"

# ============================================================================
# PASO 8: CONFIGURAR VARIABLES DE ENTORNO
# ============================================================================
print_header "Paso 8/10: Configurando variables de entorno"

ENV_FILE="$APP_DIR/nextjs_space/.env"

# Generar secreto aleatorio para NextAuth
NEXTAUTH_SECRET=$(openssl rand -base64 32)

cat > "$ENV_FILE" << EOF
# ============================================
# ESCUELA DE FÚTBOL LOBEZNO - CONFIGURACIÓN
# Generado automáticamente: $(date)
# ============================================

# Base de datos PostgreSQL local
DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME?schema=public"

# Configuración de NextAuth.js
NEXTAUTH_URL="http://localhost:$APP_PORT"
NEXTAUTH_SECRET="$NEXTAUTH_SECRET"

# Entorno
NODE_ENV="production"
PORT=$APP_PORT
EOF

chown "$USERNAME:$USERNAME" "$ENV_FILE"
chmod 600 "$ENV_FILE"

print_message "Variables de entorno configuradas"

# ============================================================================
# PASO 9: INSTALAR DEPENDENCIAS Y CONFIGURAR PRISMA
# ============================================================================
print_header "Paso 9/10: Instalando dependencias de Node.js"

cd "$APP_DIR/nextjs_space"

print_step "Instalando dependencias (esto puede tomar varios minutos)..."
sudo -u "$USERNAME" yarn install

print_step "Generando cliente Prisma..."
sudo -u "$USERNAME" yarn prisma generate

print_step "Aplicando esquema de base de datos..."
sudo -u "$USERNAME" yarn prisma db push

print_step "Poblando base de datos con datos iniciales..."
sudo -u "$USERNAME" yarn prisma db seed || print_warning "Seed ya ejecutado o error menor"

print_step "Compilando aplicación para producción..."
sudo -u "$USERNAME" yarn build

print_message "Aplicación configurada correctamente"

# ============================================================================
# PASO 10: CREAR SERVICIO SYSTEMD
# ============================================================================
print_header "Paso 10/10: Creando servicio del sistema"

SERVICE_FILE="/etc/systemd/system/lobezno.service"

cat > "$SERVICE_FILE" << EOF
[Unit]
Description=Escuela de Fútbol Lobezno - Sistema de Gestión
Documentation=https://github.com/escuela-lobezno
After=network.target postgresql.service
Requires=postgresql.service

[Service]
Type=simple
User=$USERNAME
Group=$USERNAME
WorkingDirectory=$APP_DIR/nextjs_space
ExecStart=/usr/bin/yarn start
Restart=on-failure
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=lobezno
Environment=NODE_ENV=production
Environment=PORT=$APP_PORT

# Seguridad
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF

print_step "Recargando systemd..."
systemctl daemon-reload

print_step "Habilitando servicio al inicio..."
systemctl enable lobezno > /dev/null 2>&1

print_step "Iniciando servicio..."
systemctl start lobezno

# Esperar a que inicie
sleep 5

# Verificar estado
if systemctl is-active --quiet lobezno; then
    print_message "Servicio lobezno iniciado correctamente"
else
    print_warning "El servicio puede tardar unos segundos más en iniciar"
    print_info "Verifique con: sudo systemctl status lobezno"
fi

# ============================================================================
# RESUMEN FINAL
# ============================================================================
echo ""
echo -e "${GREEN}"
cat << 'EOF'
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║   ✓ INSTALACIÓN COMPLETADA EXITOSAMENTE                         ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

SERVER_IP=$(hostname -I | awk '{print $1}')

echo -e "${CYAN}┌─────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${CYAN}│${NC} ${GREEN}ACCESO A LA APLICACIÓN${NC}"
echo -e "${CYAN}├─────────────────────────────────────────────────────────────────┤${NC}"
echo -e "${CYAN}│${NC} URL Local:    ${YELLOW}http://localhost:$APP_PORT${NC}"
echo -e "${CYAN}│${NC} URL Red:      ${YELLOW}http://$SERVER_IP:$APP_PORT${NC}"
echo -e "${CYAN}└─────────────────────────────────────────────────────────────────┘${NC}"

echo ""
echo -e "${CYAN}┌─────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${CYAN}│${NC} ${GREEN}CREDENCIALES DE ACCESO${NC}"
echo -e "${CYAN}├─────────────────────────────────────────────────────────────────┤${NC}"
echo -e "${CYAN}│${NC} ${BLUE}COORDINADOR:${NC}  RUT: 12345678-9  Pass: lobezno2024"
echo -e "${CYAN}│${NC} ${BLUE}PROFESOR:${NC}     RUT: 98765432-1  Pass: profesor123"
echo -e "${CYAN}│${NC} ${BLUE}ALUMNO:${NC}       RUT: 11223344-5  Pass: alumno123"
echo -e "${CYAN}└─────────────────────────────────────────────────────────────────┘${NC}"

echo ""
echo -e "${CYAN}┌─────────────────────────────────────────────────────────────────┐${NC}"
echo -e "${CYAN}│${NC} ${GREEN}COMANDOS ÚTILES${NC}"
echo -e "${CYAN}├─────────────────────────────────────────────────────────────────┤${NC}"
echo -e "${CYAN}│${NC} Ver estado:     ${YELLOW}sudo systemctl status lobezno${NC}"
echo -e "${CYAN}│${NC} Reiniciar:      ${YELLOW}sudo systemctl restart lobezno${NC}"
echo -e "${CYAN}│${NC} Ver logs:       ${YELLOW}sudo journalctl -u lobezno -f${NC}"
echo -e "${CYAN}│${NC} Diagnóstico:    ${YELLOW}sudo $APP_DIR/INSTALACION_LOCAL/diagnostico.sh${NC}"
echo -e "${CYAN}└─────────────────────────────────────────────────────────────────┘${NC}"

echo ""
print_message "¡Gracias por instalar Escuela de Fútbol Lobezno!"
echo ""
