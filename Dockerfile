# Usar una imagen ligera de Node.js
FROM node:20-slim

# Instalar dependencias del sistema necesarias para el escaneo de red
RUN apt-get update && apt-get install -y \
    nmap \
    iproute2 \
    net-tools \
    iputils-ping \
    && rm -rf /var/lib/apt/lists/*

# Crear directorio de la aplicación
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias de Node.js
# Usamos --build-from-source para better-sqlite3 por seguridad en diferentes arquitecturas
RUN npm install

# Copiar el resto de los archivos del proyecto
COPY . .

# Exponer el puerto de la API
EXPOSE 3000

# Comando para iniciar la aplicación
CMD ["node", "server.js"]
