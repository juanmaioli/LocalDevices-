# 🚀 LocalDevices v1.8.0

[![Docker](https://img.shields.io/badge/Docker-2496ed?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Bun](https://img.shields.io/badge/Bun-000000?style=for-the-badge&logo=bun&logoColor=white)](https://bun.sh/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg?style=for-the-badge)](https://opensource.org/licenses/ISC)

**LocalDevices** es una suite profesional de escaneo, auditoría y análisis de red local diseñada para ejecutarse en entornos Dockerizados basados en Alpine Linux. Permite el descubrimiento dinámico de dispositivos, identificación de fabricantes y auditoría de puertos de forma rápida y visual.

---

## 🥟 Novedades en v1.8.0

- ⚡ **Migración a Bun:** Runtime migrado de Node.js a **Bun** (`bun start` y `bun dev` con recarga nativa).
- 🗄️ **SQLite Nativo (`bun:sqlite`):** Reemplazo de `better-sqlite3` por el módulo nativo de Bun, eliminando dependencias de compilación C++.
- 🐳 **Imagen Docker más liviana:** Base actualizada a `oven/bun:1-alpine` sin `python3`, `make` ni `g++`, con `bun.lock`.

## 🌟 Novedades en v1.7.1

- 🔒 **Seguridad en Dependencias:** Actualización de `body-parser` (CVE-2026-12590), `proxy-addr` y `qs` para mitigar vulnerabilidades críticas, altas y moderadas.
- 🧹 **Mantenimiento:** Inclusión de `GEMINI.md` en `.gitignore` y sincronización de `package-lock.json`.

## ✨ Destacado de v1.7.0

- 🔐 **Soporte HTTPS Nativo:** Integración completa con certificados SSL (CRT/KEY) para un entorno de navegación seguro.
- 📋 **Portapapeles Inteligente:** Sistema híbrido de copiado (Auto + Fallback Manual) que supera las restricciones de seguridad en redes locales (HTTP) y el bloqueo de foco en modales.
- ⚡ **Acceso Rápido:** Nuevos botones de copiado directo de IP y MAC en la tabla principal.
- 🌐 **URL Personalizada:** Configurado para responder bajo el dominio `https://drawers.docker:8082`.

---

## 🛠️ Características Principales

1.  **🔍 Descubrimiento Multi-Rango:** Escaneo automático de todas las interfaces de red IPv4 activas.
2.  **🏭 Identificación de Fabricantes:** Resolución de marcas basada en prefijos de direcciones MAC.
3.  **🛡️ Auditoría con Nmap:** Ejecución de escaneos de puertos directamente desde la interfaz web.
4.  **🌓 Modo Oscuro/Claro:** Interfaz moderna y adaptable con persistencia de tema.
5.  **📊 Dashboard Estadístico:** Gráficos en tiempo real sobre el estado de la red y fabricantes predominantes.
6.  **🐳 Optimizado para Docker:** Imagen ultra-ligera basada en Alpine con gestión de señales vía `tini`.

---

## 🚀 Instalación Rápida

### Requisitos Previos
- Docker y Docker Compose instalados.
- Certificados SSL en la carpeta `./.dev` (`apache.crt` y `apache.key`).

### Desarrollo Local (Bun)
```bash
# Instalar dependencias
bun install

# Iniciar servidor
bun start

# Modo desarrollo con recarga automática
bun dev
```

### Despliegue con Docker
```bash
# Construir e iniciar el contenedor
docker compose build
docker compose up -d
```

La aplicación estará disponible en:
👉 **[https://drawers.docker:8082](https://drawers.docker:8082)**

---

## ⚙️ Estructura del Proyecto

- `server.js`: Servidor Express sobre Bun con soporte híbrido HTTP/HTTPS y base de datos SQLite nativa (`bun:sqlite`).
- `client/`: Interfaz web moderna (HTML5, Bootstrap 5.3, DataTables).
- `Dockerfile`: Configuración de imagen optimizada (Alpine + Bun 1).
- `.dev/`: Almacén de certificados y persistencia de desarrollo.

---

## 👤 Autor

Desarrollado con ❤️ por **Juan Gabriel Maioli** (2026).

---
*Nota: Este proyecto está diseñado para uso en redes locales controladas. Asegúrese de tener permisos para realizar escaneos de red.*
