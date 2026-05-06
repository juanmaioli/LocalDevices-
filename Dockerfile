# Usar una imagen ultra-ligera de Node.js basada en Alpine Linux
FROM node:20-alpine

# Instalar dependencias del sistema necesarias para el escaneo de red en Alpine
# apk es el gestor de paquetes de Alpine
RUN apk add --no-cache \
    nmap \
    iproute2 \
    net-tools \
    iputils \
    python3 \
    make \
    g++ \
    && rm -rf /var/cache/apk/*

# Crear directorio de la aplicación
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias de Node.js
# Alpine requiere python/make/g++ para compilar algunas librerías nativas como better-sqlite3
RUN npm install

# Copiar el resto de los archivos del proyecto
COPY . .

# Exponer el puerto de la API
EXPOSE 3000

# Comando para iniciar la aplicación
CMD ["node", "server.js"]
