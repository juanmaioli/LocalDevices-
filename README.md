# 📡 LocalDevices

Aplicación profesional de escaneo y auditoría de red local, desarrollada con **Node.js**, **Express** y **SQLite**.

## 🚀 Versión 1.4: Análisis y Reportes
La versión 1.4 transforma LocalDevices en una herramienta de gestión completa con capacidades analíticas:
- **📊 Dashboard de Estadísticas:** Visualización en tiempo real del Top 5 de fabricantes y contadores de estado (Online/Total).
- **📂 Exportación Profesional:** Botones integrados para descargar reportes en **Excel, CSV, PDF** o copiar al portapapeles.
- **🌓 Interfaz Dual (Light/Dark):** Switch con emojis ☀️/🌙 para alternar entre temas con persistencia en el navegador.

## ✨ Características Principales

- **🔍 Escaneo Profundo y Selectivo:** Motor basado en ARP optimizado para interfaces físicas reales.
- **🛡️ Auditoría Nmap Integrada:** Escaneo de puertos y servicios con visualización técnica en terminal.
- **📟 Terminal Técnica en Vivo:** Feedback detallado paso a paso durante el descubrimiento.
- **📊 Tabla Dinámica Avanzada:** Motor DataTables con búsqueda instantánea y ordenamiento por IP.
- **🛡️ Protección de Datos:** Algoritmo de persistencia para nombres de red (evita el borrado accidental por "?").
- **🏢 Base de Datos OUI IEEE:** Identificación exacta con +39,000 registros oficiales de la IEEE.
- **📝 Gestión CRUD Completa:** Personalización de nombres, emojis de íconos y gestión de grupos.

## 🛠️ Tecnologías

- **Backend:** Node.js, Express, Better-SQLite3.
- **Visualización:** Chart.js para el Dashboard.
- **Frontend:** HTML5, Bootstrap 5.3, DataTables (Buttons extension), jQuery.
- **Tipografía:** Lato (Google Fonts).

## ⚙️ Instalación y Uso

1. **Herramientas necesarias:**
   ```bash
   npm install
   sudo apt install nmap net-tools -y
   ```

2. **Ejecución:**
   ```bash
   node server.js
   ```

---
Desarrollado con ❤️ por **Juan Gabriel Maioli** &bull; 2026
