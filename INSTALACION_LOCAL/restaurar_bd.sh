#!/bin/bash

##############################################################################
# SCRIPT DE RESTAURACIÓN - Escuela de Fútbol Lobezno
# Restaura un backup de la base de datos
##############################################################################

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

DB_NAME="escuela_futbol_lobezno"
DB_USER="lobezno_user"
BACKUP_DIR="/home/jvv/escuela_futbol_lobezno/backups"

echo ""
echo -e "${BLUE}══════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}     RESTAURAR BASE DE DATOS - ESCUELA DE FÚTBOL LOBEZNO${NC}"
echo -e "${BLUE}══════════════════════════════════════════════════════════════════${NC}"
echo ""

# Verificar root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}[ERROR]${NC} Este script debe ejecutarse como root (sudo)"
    exit 1
fi

# Listar backups disponibles
echo -e "${BLUE}Backups disponibles:${NC}"
echo ""

BACKUPS=($(ls -t "$BACKUP_DIR"/backup_*.sql* 2>/dev/null))

if [ ${#BACKUPS[@]} -eq 0 ]; then
    echo -e "${RED}No se encontraron backups en $BACKUP_DIR${NC}"
    exit 1
fi

for i in "${!BACKUPS[@]}"; do
    SIZE=$(du -h "${BACKUPS[$i]}" | cut -f1)
    echo "  [$i] $(basename "${BACKUPS[$i]}") ($SIZE)"
done

echo ""
read -p "Seleccione el número del backup a restaurar: " SELECTION

if ! [[ "$SELECTION" =~ ^[0-9]+$ ]] || [ "$SELECTION" -ge ${#BACKUPS[@]} ]; then
    echo -e "${RED}Selección inválida${NC}"
    exit 1
fi

BACKUP_FILE="${BACKUPS[$SELECTION]}"

echo ""
echo -e "${YELLOW}¡ADVERTENCIA!${NC} Esto reemplazará todos los datos actuales."
read -p "¿Está seguro? (escriba 'SI' para confirmar): " CONFIRM

if [ "$CONFIRM" != "SI" ]; then
    echo "Restauración cancelada."
    exit 0
fi

echo ""
echo -e "${YELLOW}[→]${NC} Deteniendo servicio..."
systemctl stop lobezno 2>/dev/null

echo -e "${YELLOW}[→]${NC} Preparando restauración..."

# Si está comprimido, descomprimir
if [[ "$BACKUP_FILE" == *.gz ]]; then
    echo -e "${YELLOW}[→]${NC} Descomprimiendo backup..."
    gunzip -k "$BACKUP_FILE"
    BACKUP_FILE="${BACKUP_FILE%.gz}"
fi

# Recrear base de datos
echo -e "${YELLOW}[→]${NC} Recreando base de datos..."
sudo -u postgres psql -c "DROP DATABASE IF EXISTS $DB_NAME;"
sudo -u postgres psql -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;"

# Restaurar
echo -e "${YELLOW}[→]${NC} Restaurando datos..."
if sudo -u postgres psql "$DB_NAME" < "$BACKUP_FILE"; then
    echo -e "${GREEN}[✓]${NC} Restauración completada exitosamente"
else
    echo -e "${RED}[✗]${NC} Error durante la restauración"
    exit 1
fi

# Limpiar archivo descomprimido temporal
if [[ "${BACKUPS[$SELECTION]}" == *.gz ]]; then
    rm "$BACKUP_FILE"
fi

echo -e "${YELLOW}[→]${NC} Iniciando servicio..."
systemctl start lobezno

echo ""
echo -e "${GREEN}Base de datos restaurada desde:${NC}"
echo "  $(basename "${BACKUPS[$SELECTION]}")"
echo ""
