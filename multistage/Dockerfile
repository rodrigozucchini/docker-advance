# Etapa 1: dependencias - instala node_modules
FROM node:20-alpine AS deps

WORKDIR /app

COPY package.json .

RUN npm install --omit=dev

# Etapa 2: final - solo el código y las dependencias de producción
FROM node:20-alpine

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json .
COPY index.js .

EXPOSE 3000

CMD ["npm", "start"]
