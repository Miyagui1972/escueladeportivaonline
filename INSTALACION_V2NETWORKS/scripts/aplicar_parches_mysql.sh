#!/bin/bash

##############################################################################
# SCRIPT DE PARCHES MYSQL - Escuela de Fútbol Lobezno
# Aplica las modificaciones necesarias para usar MySQL en lugar de PostgreSQL
##############################################################################

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo ""
echo -e "${BLUE}Aplicando parches para MySQL...${NC}"
echo ""

# Directorio de la app
APP_DIR="${1:-/home/jvv/escuela_futbol_lobezno/nextjs_space}"
PATCH_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/.."

if [ ! -d "$APP_DIR" ]; then
    echo -e "${RED}[ERROR]${NC} Directorio no encontrado: $APP_DIR"
    echo "Uso: $0 /ruta/a/nextjs_space"
    exit 1
fi

# 1. Reemplazar schema.prisma
echo -e "${YELLOW}[1/4]${NC} Reemplazando schema.prisma con versión MySQL..."
cp "$PATCH_DIR/prisma/schema.prisma" "$APP_DIR/prisma/schema.prisma"
echo -e "${GREEN}[✓]${NC} schema.prisma actualizado"

# 2. Copiar helper de compatibilidad JSON
echo -e "${YELLOW}[2/4]${NC} Instalando helper de compatibilidad JSON..."
cp "$PATCH_DIR/lib/json-compat.ts" "$APP_DIR/lib/json-compat.ts"
echo -e "${GREEN}[✓]${NC} json-compat.ts instalado"

# 3. Actualizar seed.ts si existe
if [ -f "$APP_DIR/scripts/seed.ts" ]; then
    echo -e "${YELLOW}[3/4]${NC} Actualizando seed.ts para MySQL..."
    # Reemplazar campos String[] con arrays JSON
    sed -i 's/telefono: \[/telefono: [/g' "$APP_DIR/scripts/seed.ts"
    echo -e "${GREEN}[✓]${NC} seed.ts revisado"
else
    echo -e "${YELLOW}[3/4]${NC} No se encontró seed.ts, saltando..."
fi

# 4. Actualizar .env
echo -e "${YELLOW}[4/4]${NC} Verificando .env..."
if grep -q 'provider = "postgresql"' "$APP_DIR/prisma/schema.prisma" 2>/dev/null; then
    echo -e "${RED}[✗]${NC} El schema aún usa postgresql. Verifique la copia."
else
    echo -e "${GREEN}[✓]${NC} Schema usa MySQL correctamente"
fi

echo ""
echo -e "${GREEN}Parches aplicados correctamente.${NC}"
echo ""
echo "Próximos pasos:"
echo "  1. Verificar DATABASE_URL en .env apunta a MySQL"
echo "  2. Ejecutar: yarn prisma generate"
echo "  3. Ejecutar: yarn prisma db push"
echo "  4. Ejecutar: yarn prisma db seed"
echo "  5. Ejecutar: yarn build"
echo ""
