================================================================================
        ESCUELA DE FÚTBOL LOBEZNO - PAQUETE DE INSTALACIÓN LOCAL
================================================================================

CONTENIDO DE ESTE PAQUETE:
--------------------------

1. instalar_lobezno.sh     - Script de instalación automática (PRINCIPAL)
2. GUIA_INSTALACION_COMPLETA.md - Manual detallado paso a paso
3. diagnostico.sh          - Verificar estado del sistema
4. backup_bd.sh            - Crear backups de la base de datos
5. restaurar_bd.sh         - Restaurar un backup
6. desinstalar.sh          - Eliminar completamente el sistema


INSTALACIÓN RÁPIDA (5 minutos):
-------------------------------

1. Copiar este paquete al servidor Ubuntu

2. Extraer el archivo:
   tar -xzf escuela_lobezno_instalador.tar.gz

3. Ejecutar instalador como root:
   sudo ./INSTALACION_LOCAL/instalar_lobezno.sh

4. Seguir las instrucciones en pantalla

5. Acceder desde navegador:
   http://IP_DEL_SERVIDOR:3000


CREDENCIALES POR DEFECTO:
-------------------------

USUARIO SISTEMA:
  Usuario: jvv
  Contraseña: (la que definiste durante la instalación)

BASE DE DATOS:
  Usuario: lobezno_user
  Contraseña: lobezno2024
  Base de datos: escuela_futbol_lobezno

APLICACION WEB:
  COORDINADOR: RUT 12345678-9 / Pass: lobezno2024
  PROFESOR:    RUT 98765432-1 / Pass: profesor123
  ALUMNO:      RUT 11223344-5 / Pass: alumno123


REQUISITOS MÍNIMOS:
-------------------
- Ubuntu 20.04/22.04/24.04 LTS
- 2 GB RAM (recomendado 4 GB)
- 10 GB espacio en disco
- Conexión a internet (para descargar dependencias)


COMANDOS ÚTILES:
----------------

# Ver estado del servicio
sudo systemctl status lobezno

# Reiniciar servicio
sudo systemctl restart lobezno

# Ver logs en tiempo real
sudo journalctl -u lobezno -f

# Ejecutar diagnóstico
sudo ./INSTALACION_LOCAL/diagnostico.sh

# Crear backup
sudo ./INSTALACION_LOCAL/backup_bd.sh


SOPORTE:
--------
Consulte GUIA_INSTALACION_COMPLETA.md para más detalles.

================================================================================
                          Escuela de Fútbol Lobezno 2024-2026
================================================================================
