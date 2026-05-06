# 📡 LocalDevices

Aplicación profesional de escaneo y auditoría de red local, desarrollada con **Node.js**, **Express** y **SQLite**.

## 🚀 Versión 1.5: Despliegue con Docker
La versión 1.5 añade soporte oficial para contenedores, facilitando el despliegue en servidores, NAS o cualquier entorno Linux:
- **🐳 Docker Ready:** Dockerfile y Compose configurados para un despliegue instantáneo.
- **🛡️ Network Host:** Configuración optimizada para permitir el escaneo ARP desde el contenedor.
- **📊 Dashboard & Reportes:** Mantiene todas las capacidades de análisis visual y exportación de la v1.4.

## ✨ Características Principales

- **🔍 Escaneo Profundo y Selectivo:** Motor basado en ARP optimizado para interfaces físicas reales.
- **🛡️ Auditoría Nmap Integrada:** Escaneo de puertos y servicios con visualización técnica en terminal.
- **📟 Terminal Técnica en Vivo:** Feedback detallado paso a paso durante el descubrimiento.
- **📊 Tabla Dinámica Avanzada:** Motor DataTables con búsqueda instantánea y ordenamiento por IP.
- **🛡️ Protección de Datos:** Algoritmo de persistencia para nombres de red.
- **🏢 Base de Datos OUI IEEE:** Identificación exacta con +39,000 registros oficiales.
- **📝 Gestión CRUD Completa:** Personalización de nombres, emojis de íconos y gestión de grupos.
- **🐳 Soporte Docker:** Preparado para correr en ambientes aislados con un solo comando.

## 🛠️ Tecnologías

- **Backend:** Node.js, Express, Better-SQLite3.
- **Visualización:** Chart.js para el Dashboard.
- **Frontend:** HTML5, Bootstrap 5.3, DataTables (Buttons extension), jQuery.
- **Contenedores:** Docker & Docker Compose.

## ⚙️ Instalación y Uso (Manual)

1. **Herramientas necesarias:**
   ```bash
   npm install
   sudo apt install nmap net-tools -y
   ```

2. **Ejecución:**
   ```bash
   node server.js
   ```

## 🐳 Despliegue con Docker (Recomendado)

Para correr la aplicación en un contenedor manteniendo el acceso a la red física:

```bash
docker compose up -d --build
```

**Nota:** El contenedor utiliza `network_mode: host` para poder realizar el escaneo ARP correctamente en la red local del host.

---
Desarrollado con ❤️ por **Juan Gabriel Maioli** &bull; 2026
