# 📡 LocalDevices

Aplicación profesional de escaneo y auditoría de red local, desarrollada con **Node.js**, **Express** y **SQLite**.

## 🚀 Características Principales

- **🔍 Escaneo Profundo:** Motor basado en ARP que identifica todos los dispositivos en interfaces físicas, incluyendo detección forzada del Router/Gateway.
- **🛡️ Auditoría Nmap:** Integración directa para realizar escaneos de puertos y servicios sobre cualquier dispositivo detectado.
- **📊 Tabla Dinámica Pro:** Visualización avanzada con **DataTables**, búsqueda en tiempo real, ordenamiento numérico por IPv4 y paginación.
- **🏢 Base de Datos OUI IEEE:** Identificación precisa de fabricantes con más de 39,000 registros oficiales actualizados.
- **🔵 Estados Inteligentes:** Clasificación visual de dispositivos en **NUEVO**, **ONLINE** u **OFFLINE**.
- **📝 Gestión de Historial:** Permite personalizar nombres, asignar íconos (emojis), definir grupos y borrar registros antiguos.
- **📟 Terminal de Escaneo:** Panel informativo con logs técnicos detallados durante el proceso de descubrimiento.

## 🛠️ Tecnologías

- **Backend:** Node.js, Express, Better-SQLite3.
- **Network Engine:** `local-devices`, `nmap` (CLI), `ip route/neighbor`.
- **Frontend:** HTML5, Bootstrap 5.3 (Estilo Docker Dark), jQuery, DataTables.
- **Tipografía:** Lato (Google Fonts) para máxima legibilidad.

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

## 📂 Estructura del Proyecto

- `server.js`: API optimizada con sentencias preparadas y lógica de red.
- `database.sqlite`: Almacenamiento persistente de fabricantes y dispositivos.
- `client/`: Interfaz web interactiva y accesible.
- `README.md`: Documentación completa del proyecto.

---
Desarrollado con ❤️ por **Juan Gabriel Maioli**
