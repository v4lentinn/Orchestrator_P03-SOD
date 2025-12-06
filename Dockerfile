# Imagen base ligera de Node
FROM node:22-slim

# Directorio de trabajo
WORKDIR /usr/src/app

# Copiamos dependencias
COPY package*.json ./

# Instalamos (npm ci es más rápido y seguro para entornos limpios)
RUN npm ci --omit=dev

# Copiamos el resto del código
COPY . .

# ¡OJO! El orquestador usa el puerto 8080
EXPOSE 8080

# Arrancamos
CMD ["node", "server.js"]