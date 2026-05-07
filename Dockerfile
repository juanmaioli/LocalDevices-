# Usar una imagen ultra-ligera de Node.js basada en Alpine Linux
FROM node:20-alpine

# Instalar dependencias del sistema y tini para gestión de procesos
RUN apk add --no-cache \
    nmap \
    iproute2 \
    net-tools \
    iputils \
    tini \
    python3 \
    make \
    g++ \
    && rm -rf /var/cache/apk/*

# Crear directorio de la aplicación
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias de Node.js
RUN npm install

# Copiar el resto de los archivos del proyecto
COPY . .

# Asegurar permisos correctos para la carpeta de datos
RUN mkdir -p /app/data && chmod 777 /app/data

# Usar tini para manejar señales y evitar reinicios con código 0
ENTRYPOINT ["/sbin/tini", "--"]

# Exponer el puerto de la API
EXPOSE 8062

# Comando para iniciar la aplicación
CMD ["node", "server.js"]
