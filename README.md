# 📡 LocalDevices v1.6.0

Suite profesional de escaneo, auditoría y análisis de red local, desarrollada con **Node.js**, **Express** y **SQLite**.

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.6.0-blue?style=for-the-badge&logo=appveyor" />
  <img src="https://img.shields.io/badge/Node.js-20+-green?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker" />
  <img src="https://img.shields.io/badge/License-ISC-orange?style=for-the-badge" />
</p>

## 🚀 Novedades de la v1.6.0
Esta versión marca un hito en la robustez y facilidad de despliegue del sistema:
- **🗄️ Auto-inicialización de DB:** El sistema ahora crea y configura automáticamente la base de datos SQLite si no existe.
- **🛡️ Gestión de Procesos con Tini:** Integración de `tini` en el contenedor Docker para un manejo correcto de señales y evitar procesos zombie.
- **📂 Persistencia Mejorada:** Nueva estructura de volúmenes orientada a carpetas (`server/data`) para una gestión de datos más limpia en Docker.
- **⚡ Puerto Configurable:** Cambio del puerto por defecto a `8062` y soporte para variables de entorno.
- **💥 Resiliencia:** Manejo de errores globales para prevenir caídas inesperadas del servidor.

## ✨ Características Principales

- **🔍 Escaneo Profundo:** Motor basado en ARP optimizado para interfaces físicas reales.
- **🛡️ Auditoría Nmap Integrada:** Escaneo de puertos y servicios directamente desde la interfaz.
- **📟 Terminal en Vivo:** Feedback técnico en tiempo real durante el proceso de descubrimiento.
- **📊 Dashboard & Reportes:** Análisis visual con Chart.js y exportación avanzada con DataTables.
- **🏢 Base de Datos OUI:** Identificación de fabricantes con más de 39,000 registros oficiales.
- **📝 Gestión Personalizada:** Edición de nombres, íconos y grupos para cada dispositivo.

## 🛠️ Stack Tecnológico

- **Backend:** Node.js, Express, Better-SQLite3.
- **Frontend:** HTML5, Bootstrap 5.3 (Dark Mode ready), DataTables, jQuery.
- **Infraestructura:** Docker (Alpine), Docker Compose.

## 🐳 Despliegue con Docker (Recomendado)

La forma más rápida y segura de ejecutar LocalDevices es mediante Docker Compose:

```bash
docker compose up -d --build
```

> [!IMPORTANT]
> El contenedor utiliza `network_mode: host`. Esto es estrictamente necesario para que las herramientas de red (ARP/Nmap) tengan acceso directo a la interfaz física del host y puedan descubrir dispositivos correctamente.

## ⚙️ Instalación Manual

Si prefieres ejecutarlo nativamente en Linux:

1. **Requisitos:**
   ```bash
   sudo apt install nmap net-tools -y
   ```

2. **Instalación:**
   ```bash
   npm install
   ```

3. **Ejecución:**
   ```bash
   node server.js
   ```

---
Desarrollado con ❤️ por **Juan Gabriel Maioli** &bull; 2026
