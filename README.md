# 📡 LocalDevices

Aplicación de escaneo de red local inspirada en Fing, desarrollada con **Node.js**, **Express** y **SQLite**.

## 🚀 Características
- **Escaneo bajo demanda:** Detecta dispositivos conectados a tu red con un solo clic.
- **Identificación de fabricantes:** Base de datos integrada con más de 19,000 prefijos MAC para identificar marcas (Apple, Samsung, Cisco, etc.).
- **Historial infinito:** Los dispositivos se guardan permanentemente. Si vuelven a aparecer, se actualiza su última hora de conexión e IP.
- **Interfaz Mobile-First:** Diseñada con Bootstrap 5.3, modo oscuro y optimizada para dispositivos móviles (Android/iOS).
- **Accesibilidad:** Cumple con estándares de contraste y navegación para lectores de pantalla.

## 🛠️ Tecnologías
- **Backend:** Node.js, Express, Better-SQLite3.
- **Network Engine:** `local-devices` (escaneo abstracto y eficiente).
- **Frontend:** HTML5, CSS3 (Vanilla), Bootstrap 5.3, Bootstrap Icons.

## ⚙️ Instalación y Uso

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Iniciar el servidor:**
   ```bash
   node server.js
   ```

3. **Acceder a la app:**
   Abre tu navegador en `http://localhost:3000`.

## 📂 Estructura del Proyecto
- `server.js`: Lógica de la API y motor de escaneo.
- `database.sqlite`: Base de datos local persistente.
- `client/`: Archivos del frontend (HTML, JS, CSS).
- `admin_localdevices.sql`: Fuente original de datos de fabricantes.

## 📝 Notas
- El escaneo puede requerir privilegios de administrador en algunos sistemas para acceder a la tabla ARP.
- El identificador único de cada dispositivo es su dirección **MAC**.

---
Desarrollado con ❤️ por **Juan Gabriel Maioli**
