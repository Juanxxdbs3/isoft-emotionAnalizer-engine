# 1. Imagen base - Node 18 sobre Alpine Linux (~180MB vs ~900MB de node:18)
#Corrección, sobre alpine la dependencia de xenova no puede correr, usamos slim
FROM node:18-slim

# 2. Directorio de trabajo dentro del contenedor
WORKDIR /app

# 3. Primero SOLO los archivos de dependencias
# Esto aprovecha el cache: si no tocaste package.json,
# Docker no reinstala nada en rebuilds posteriores
COPY package*.json ./

# 4. Instalar dependencias
# npm ci es más estricto que npm install: usa exactamente el lock file
RUN npm ci --omit=dev

# 5. Copiar el resto del código
# Va DESPUÉS de npm ci para aprovechar cache
COPY . .

# 6. Documentar el puerto (no expone nada por sí solo, es informativo)
EXPOSE 3000

# 7. Comando de inicio
CMD ["node", "app.js"]