# 📡 LocalDevices

Aplicación profesional de escaneo y auditoría de red local, desarrollada con **Node.js**, **Express** y **SQLite**.

## 🚀 Características Principales

- **🔍 Escaneo Profundo y Selectivo:** Motor basado en ARP optimizado para interfaces físicas reales. Ignora redes virtuales (Docker) para mayor velocidad y precisión.
- **🛡️ Auditoría Nmap Integrada:** Ejecuta escaneos de puertos y servicios directamente desde la tabla de dispositivos para auditorías de seguridad rápidas.
- **📟 Terminal Técnica en Vivo:** Overlay de escaneo con logs detallados en tiempo real, informando cada paso del proceso de descubrimiento.
- **📊 Tabla Dinámica Avanzada:** Visualización con **DataTables**, búsqueda instantánea, paginación y ordenamiento numérico inteligente por octetos de IPv4.
- **🛡️ Persistencia y Protección de Datos:** Lógica inteligente que evita sobrescribir hostnames conocidos con "?" cuando falla la resolución de nombres temporalmente.
- **🏢 Base de Datos OUI IEEE Oficial:** Identificación exacta de fabricantes mediante el registro mundial de la IEEE (más de 39,000 registros).
- **🔵 Estados de Conexión:** Clasificación visual inmediata entre dispositivos **NUEVO**, **ONLINE** u **OFFLINE**.
- **📝 Gestión Completa (CRUD):** Personaliza nombres, asigna íconos (emojis), organiza por grupos o elimina registros obsoletos.
- **📋 Herramientas de Copiado:** Botones rápidos para copiar IPs y MACs al portapapeles directamente desde el panel de edición.

## 🛠️ Tecnologías

- **Backend:** Node.js, Express, Better-SQLite3 (consultas preparadas para bajo consumo de CPU).
- **Network Engine:** `local-devices`, `nmap` (CLI), `ip route/neighbor`.
- **Frontend:** HTML5, Bootstrap 5.3 (Estilo Docker Dark), jQuery, DataTables.
- **Tipografía:** Lato (Google Fonts) para máxima legibilidad técnica.

## ⚙️ Instalación y Uso

1. **Instalar dependencias y herramientas:**
   ```bash
   npm install
   sudo apt install nmap net-tools -y
   ```

2. **Iniciar el servidor:**
   ```bash
   node server.js
   ```

3. **Acceder a la app:**
   Abre tu navegador en `http://localhost:3000`.

---
Desarrollado con ❤️ por **Juan Gabriel Maioli**
