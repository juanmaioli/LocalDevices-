# Usar una imagen ultra-ligera de Bun basada en Alpine Linux
FROM oven/bun:1-alpine

# Instalar dependencias del sistema y tini para gestión de procesos
RUN apk add --no-cache \
    nmap \
    iproute2 \
    net-tools \
    iputils \
    tini \
    && rm -rf /var/cache/apk/*

# Crear directorio de la aplicación
WORKDIR /app

# Copiar archivos de dependencias
COPY package.json bun.lock ./

# Instalar dependencias con Bun
RUN bun install --frozen-lockfile --production

# Copiar el resto de los archivos del proyecto
COPY . .

# Asegurar permisos correctos para la carpeta de datos
RUN mkdir -p /app/data && chmod 777 /app/data

# Usar tini para manejar señales y evitar reinicios con código 0
ENTRYPOINT ["/sbin/tini", "--"]

# Exponer el puerto de la API
EXPOSE 8082

# Comando para iniciar la aplicación
CMD ["bun", "server.js"]
