#!/bin/bash

##############################################################################
# SCRIPT DE DESINSTALACIÓN - Escuela de Fútbol Lobezno
# Elimina completamente el sistema (usar con precaución)
##############################################################################

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo -e "${RED}╔══════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${RED}║     DESINSTALACIÓN DE ESCUELA DE FÚTBOL LOBEZNO                 ║${NC}"
echo -e "${RED}╚══════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Verificar root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}[ERROR]${NC} Este script debe ejecutarse como root (sudo)"
    exit 1
fi

echo -e "${YELLOW}¡ADVERTENCIA! Este script eliminará:${NC}"
echo "  - El servicio lobezno"
echo "  - La base de datos escuela_futbol_lobezno"
echo "  - El usuario de base de datos lobezno_user"
echo "  - El directorio /home/jvv/escuela_futbol_lobezno"
echo ""
echo -e "${RED}Esta acción NO se puede deshacer.${NC}"
echo ""

read -p "¿Está seguro de que desea continuar? (escriba 'SI' para confirmar): " CONFIRM

if [ "$CONFIRM" != "SI" ]; then
    echo "Desinstalación cancelada."
    exit 0
fi

echo ""
echo "Desinstalando..."
echo ""

# 1. Detener y eliminar servicio
echo "[1/4] Eliminando servicio..."
if systemctl is-active --quiet lobezno; then
    systemctl stop lobezno
fi
if [ -f /etc/systemd/system/lobezno.service ]; then
    systemctl disable lobezno 2>/dev/null
    rm /etc/systemd/system/lobezno.service
    systemctl daemon-reload
fi
echo -e "${GREEN}[✓]${NC} Servicio eliminado"

# 2. Eliminar base de datos
echo "[2/4] Eliminando base de datos..."
sudo -u postgres psql -c "DROP DATABASE IF EXISTS escuela_futbol_lobezno;" 2>/dev/null
sudo -u postgres psql -c "DROP USER IF EXISTS lobezno_user;" 2>/dev/null
echo -e "${GREEN}[✓]${NC} Base de datos eliminada"

# 3. Eliminar archivos de la aplicación
echo "[3/4] Eliminando archivos de la aplicación..."
if [ -d /home/jvv/escuela_futbol_lobezno ]; then
    rm -rf /home/jvv/escuela_futbol_lobezno
fi
echo -e "${GREEN}[✓]${NC} Archivos eliminados"

# 4. Preguntar si eliminar usuario
echo "[4/4] Usuario del sistema..."
read -p "¿Desea eliminar también el usuario 'jvv'? (s/n): " DEL_USER
if [[ "$DEL_USER" =~ ^[sSyY]$ ]]; then
    if id "jvv" &>/dev/null; then
        userdel -r jvv 2>/dev/null
        echo -e "${GREEN}[✓]${NC} Usuario eliminado"
    fi
else
    echo -e "${YELLOW}[!]${NC} Usuario 'jvv' conservado"
fi

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║     DESINSTALACIÓN COMPLETADA                                    ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo "Nota: Node.js, PostgreSQL y otras dependencias del sistema NO fueron"
echo "eliminadas. Si desea eliminarlas, ejecute:"
echo "  sudo apt remove nodejs postgresql postgresql-contrib"
echo ""
