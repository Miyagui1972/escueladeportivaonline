#!/bin/bash

##############################################################################
# SCRIPT DE BACKUP - Escuela de Fútbol Lobezno
# Crea un backup de la base de datos
##############################################################################

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuración
DB_NAME="escuela_futbol_lobezno"
BACKUP_DIR="/home/jvv/escuela_futbol_lobezno/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_${DB_NAME}_${DATE}.sql"

echo ""
echo -e "${BLUE}══════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}     BACKUP DE BASE DE DATOS - ESCUELA DE FÚTBOL LOBEZNO${NC}"
echo -e "${BLUE}══════════════════════════════════════════════════════════════════${NC}"
echo ""

# Crear directorio de backups si no existe
mkdir -p "$BACKUP_DIR"

# Crear backup
echo -e "${YELLOW}[→]${NC} Creando backup de la base de datos..."

if sudo -u postgres pg_dump "$DB_NAME" > "$BACKUP_FILE"; then
    # Comprimir backup
    gzip "$BACKUP_FILE"
    BACKUP_FILE="${BACKUP_FILE}.gz"
    
    # Obtener tamaño
    SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    
    echo -e "${GREEN}[✓]${NC} Backup creado exitosamente"
    echo ""
    echo -e "${BLUE}Archivo:${NC} $BACKUP_FILE"
    echo -e "${BLUE}Tamaño:${NC} $SIZE"
    echo ""
    
    # Limpiar backups antiguos (mantener últimos 7)
    echo -e "${YELLOW}[→]${NC} Limpiando backups antiguos (manteniendo últimos 7)..."
    ls -t "$BACKUP_DIR"/backup_*.sql.gz 2>/dev/null | tail -n +8 | xargs -r rm
    
    # Listar backups existentes
    echo ""
    echo -e "${BLUE}Backups disponibles:${NC}"
    ls -lh "$BACKUP_DIR"/backup_*.sql.gz 2>/dev/null | awk '{print "  " $NF " (" $5 ")"}'
    
else
    echo -e "${RED}[✗]${NC} Error al crear el backup"
    exit 1
fi

echo ""
echo -e "${GREEN}Para restaurar un backup:${NC}"
echo "  gunzip $BACKUP_FILE"
echo "  sudo -u postgres psql $DB_NAME < ${BACKUP_FILE%.gz}"
echo ""
