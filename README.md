# 📡 LocalDevices

Aplicación profesional de escaneo y auditoría de red local, desarrollada con **Node.js**, **Express** y **SQLite**.

## 🚀 Identidad Visual: Premium Dark
La versión 1.3 introduce una renovación estética total diseñada para ofrecer una experiencia de usuario de alto nivel:
- **Hero Section:** Encabezado con degradado moderno y tipografía de impacto.
- **Favicon Dinámico:** Ícono de cohete 🚀 integrado vía SVG para una identificación rápida en el navegador.
- **Visualización Optimizada:** Iconografía de dispositivos aumentada a **3rem** para una identificación visual instantánea.
- **Docker Dark Style:** Interfaz coherente basada en una paleta de colores profesionales.

## ✨ Características Principales

- **🔍 Escaneo Profundo y Selectivo:** Motor basado en ARP optimizado para interfaces físicas reales. Ignora redes virtuales para máxima precisión.
- **🛡️ Auditoría Nmap Integrada:** Ejecuta escaneos de puertos y servicios directamente desde la tabla de dispositivos.
- **📟 Terminal Técnica en Vivo:** Overlay de escaneo con logs detallados en tiempo real.
- **📊 Tabla Dinámica Avanzada:** Visualización con **DataTables**, búsqueda instantánea y ordenamiento numérico por IPv4.
- **🛡️ Protección de Datos:** Evita la pérdida de nombres conocidos durante fallas temporales de red.
- **🏢 Base de Datos OUI IEEE:** Identificación exacta con más de 39,000 registros oficiales.
- **📝 Gestión CRUD Completa:** Personaliza nombres, emojis, grupos o elimina registros.

## 🛠️ Tecnologías

- **Backend:** Node.js, Express, Better-SQLite3.
- **Network Engine:** `local-devices`, `nmap`, `ip route/neighbor`.
- **Frontend:** HTML5, Bootstrap 5.3, DataTables, jQuery.
- **Tipografía:** Lato (Google Fonts).

## ⚙️ Instalación y Uso

1. **Instalar herramientas:**
   ```bash
   npm install
   sudo apt install nmap net-tools -y
   ```

2. **Iniciar:**
   ```bash
   node server.js
   ```

---
Desarrollado con ❤️ por **Juan Gabriel Maioli** &bull; 2026
