# 🐺 Escuela de Fútbol Lobezno - Guía de Instalación Local

## Índice
1. [Requisitos del Sistema](#requisitos-del-sistema)
2. [Instalación Automática (Recomendada)](#instalación-automática)
3. [Instalación Manual Paso a Paso](#instalación-manual)
4. [Configuración Post-Instalación](#configuración-post-instalación)
5. [Credenciales de Acceso](#credenciales-de-acceso)
6. [Comandos Útiles](#comandos-útiles)
7. [Solución de Problemas](#solución-de-problemas)

---

## Requisitos del Sistema

### Hardware Mínimo
- **RAM**: 2 GB (recomendado 4 GB)
- **Disco**: 10 GB de espacio libre
- **CPU**: 2 núcleos

### Software Requerido
- **Sistema Operativo**: Ubuntu 20.04 / 22.04 / 24.04 LTS (Server o Desktop)
- **Acceso**: Usuario con privilegios sudo o root

### Puertos Necesarios
- **3000**: Aplicación web (Next.js)
- **5432**: PostgreSQL (solo acceso local)

---

## Instalación Automática (Recomendada)

### Opción 1: Script Todo-en-Uno

```bash
# 1. Descargar el paquete de instalación
cd /tmp

# 2. Copiar la carpeta INSTALACION_LOCAL al servidor
# (usar SCP, SFTP, USB, etc.)

# 3. Dar permisos de ejecución
chmod +x /tmp/INSTALACION_LOCAL/instalar_lobezno.sh

# 4. Ejecutar como root
sudo /tmp/INSTALACION_LOCAL/instalar_lobezno.sh
```

### Opción 2: Instalación desde Cero (sin archivos previos)

```bash
# El script descargará todo automáticamente
sudo bash -c "$(curl -fsSL https://raw.githubusercontent.com/escuela-lobezno/install.sh)"
```

---

## Instalación Manual Paso a Paso

### Paso 1: Preparar el Sistema

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar dependencias básicas
sudo apt install -y curl git build-essential
```

### Paso 2: Crear Usuario del Sistema

```bash
# Crear usuario 'jvv' (o el que prefieras)
sudo useradd -m -s /bin/bash jvv
sudo passwd jvv
# Ingresar contraseña: (elige una contraseña segura)

# Agregar a sudoers
sudo usermod -aG sudo jvv
```

### Paso 3: Instalar Node.js 20

```bash
# Instalar Node.js usando NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verificar instalación
node --version  # Debe mostrar v20.x.x
npm --version

# Instalar Yarn globalmente
sudo npm install -g yarn
yarn --version
```

### Paso 4: Instalar PostgreSQL

```bash
# Instalar PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Iniciar y habilitar servicio
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verificar estado
sudo systemctl status postgresql
```

### Paso 5: Configurar Base de Datos

```bash
# Acceder a PostgreSQL como superusuario
sudo -u postgres psql

# Ejecutar estos comandos SQL:
CREATE USER lobezno_user WITH PASSWORD 'lobezno2024';
CREATE DATABASE escuela_futbol_lobezno OWNER lobezno_user;
GRANT ALL PRIVILEGES ON DATABASE escuela_futbol_lobezno TO lobezno_user;
\q
```

### Paso 6: Copiar Archivos de la Aplicación

```bash
# Cambiar al usuario de la aplicación
sudo su - jvv

# Crear directorio de la aplicación
mkdir -p /home/jvv/escuela_futbol_lobezno

# Copiar archivos (desde USB, SCP, etc.)
# Los archivos deben estar en nextjs_space/
cp -r /ruta/origen/nextjs_space /home/jvv/escuela_futbol_lobezno/
```

### Paso 7: Configurar Variables de Entorno

```bash
cd /home/jvv/escuela_futbol_lobezno/nextjs_space

# Crear archivo .env
cat > .env << 'EOF'
# Base de datos local
DATABASE_URL="postgresql://lobezno_user:lobezno2024@localhost:5432/escuela_futbol_lobezno?schema=public"

# Configuración de NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="tu-secreto-seguro-cambiar-en-produccion-32-caracteres"

# Entorno
NODE_ENV="production"
EOF
```

### Paso 8: Instalar Dependencias y Configurar Prisma

```bash
cd /home/jvv/escuela_futbol_lobezno/nextjs_space

# Instalar dependencias de Node.js
yarn install

# Generar cliente de Prisma
yarn prisma generate

# Aplicar esquema a la base de datos
yarn prisma db push

# Poblar base de datos con datos iniciales
yarn prisma db seed
```

### Paso 9: Compilar la Aplicación

```bash
# Compilar para producción
yarn build
```

### Paso 10: Crear Servicio Systemd

```bash
# Crear archivo de servicio (como root)
sudo tee /etc/systemd/system/lobezno.service << 'EOF'
[Unit]
Description=Escuela de Fútbol Lobezno - Sistema de Gestión
After=network.target postgresql.service

[Service]
Type=simple
User=jvv
Group=jvv
WorkingDirectory=/home/jvv/escuela_futbol_lobezno/nextjs_space
ExecStart=/usr/bin/yarn start
Restart=on-failure
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=lobezno
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
EOF

# Recargar systemd
sudo systemctl daemon-reload

# Habilitar servicio al inicio
sudo systemctl enable lobezno

# Iniciar servicio
sudo systemctl start lobezno

# Verificar estado
sudo systemctl status lobezno
```

### Paso 11: Configurar Firewall (Opcional)

```bash
# Habilitar UFW
sudo ufw enable

# Permitir SSH
sudo ufw allow 22

# Permitir aplicación web
sudo ufw allow 3000

# Verificar reglas
sudo ufw status
```

---

## Configuración Post-Instalación

### Acceder a la Aplicación

1. Abrir navegador web
2. Ir a: `http://IP_DEL_SERVIDOR:3000`
3. Iniciar sesión con las credenciales por defecto

### Configurar IP Estática (Recomendado)

```bash
# Editar configuración de red
sudo nano /etc/netplan/00-installer-config.yaml
```

Ejemplo de configuración:
```yaml
network:
  version: 2
  ethernets:
    eth0:
      addresses:
        - 192.168.1.100/24
      gateway4: 192.168.1.1
      nameservers:
        addresses:
          - 8.8.8.8
          - 8.8.4.4
```

Aplicar cambios:
```bash
sudo netplan apply
```

---

## Credenciales de Acceso

### Sistema Operativo
| Usuario | Contraseña | Rol |
|---------|------------|-----|
| jvv | (tu contraseña) | Administrador del servidor |

### Base de Datos PostgreSQL
| Usuario | Contraseña | Base de Datos |
|---------|------------|---------------|
| lobezno_user | lobezno2024 | escuela_futbol_lobezno |

### Aplicación Web
| RUT | Contraseña | Rol |
|-----|------------|-----|
| 12345678-9 | lobezno2024 | COORDINADOR |
| 98765432-1 | profesor123 | PROFESOR |
| 11223344-5 | alumno123 | ALUMNO |

---

## Comandos Útiles

### Gestión del Servicio

```bash
# Ver estado
sudo systemctl status lobezno

# Iniciar
sudo systemctl start lobezno

# Detener
sudo systemctl stop lobezno

# Reiniciar
sudo systemctl restart lobezno

# Ver logs en tiempo real
sudo journalctl -u lobezno -f
```

### Base de Datos

```bash
# Acceder a PostgreSQL
sudo -u postgres psql -d escuela_futbol_lobezno

# Backup de la base de datos
sudo -u postgres pg_dump escuela_futbol_lobezno > backup_$(date +%Y%m%d).sql

# Restaurar backup
sudo -u postgres psql escuela_futbol_lobezno < backup_20240301.sql
```

### Actualizar Aplicación

```bash
# Detener servicio
sudo systemctl stop lobezno

# Ir al directorio
cd /home/jvv/escuela_futbol_lobezno/nextjs_space

# Actualizar dependencias
yarn install

# Regenerar Prisma si hay cambios en schema
yarn prisma generate
yarn prisma db push

# Recompilar
yarn build

# Reiniciar servicio
sudo systemctl start lobezno
```

---

## Solución de Problemas

### Error: "No se puede conectar a la base de datos"

```bash
# Verificar que PostgreSQL está corriendo
sudo systemctl status postgresql

# Verificar conexión
psql -U lobezno_user -d escuela_futbol_lobezno -h localhost

# Revisar permisos en pg_hba.conf
sudo nano /etc/postgresql/*/main/pg_hba.conf
# Asegurar que tenga: local all all md5

# Reiniciar PostgreSQL
sudo systemctl restart postgresql
```

### Error: "EACCES permission denied"

```bash
# Verificar permisos del directorio
ls -la /home/jvv/escuela_futbol_lobezno

# Corregir permisos
sudo chown -R jvv:jvv /home/jvv/escuela_futbol_lobezno
```

### Error: "Puerto 3000 en uso"

```bash
# Ver qué proceso usa el puerto
sudo lsof -i :3000

# Matar el proceso
sudo kill -9 <PID>

# O cambiar el puerto en .env
echo "PORT=3001" >> /home/jvv/escuela_futbol_lobezno/nextjs_space/.env
```

### La aplicación no inicia

```bash
# Ver logs detallados
sudo journalctl -u lobezno -n 100

# Probar manualmente
cd /home/jvv/escuela_futbol_lobezno/nextjs_space
yarn start
```

### Ejecutar Diagnóstico Completo

```bash
chmod +x /home/jvv/escuela_futbol_lobezno/INSTALACION_LOCAL/diagnostico.sh
sudo /home/jvv/escuela_futbol_lobezno/INSTALACION_LOCAL/diagnostico.sh
```

---

## Contacto y Soporte

- **Documentación**: Ver archivos en `/INSTALACION_LOCAL/`
- **Logs**: `sudo journalctl -u lobezno -f`

---

*Escuela de Fútbol Lobezno © 2024-2026*
