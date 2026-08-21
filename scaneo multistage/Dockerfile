# Etapa 1: dependencias - instala node_modules
FROM node:20-alpine AS deps

WORKDIR /app

COPY package.json .

RUN npm install --omit=dev

# Etapa 2: escaneo - audita las dependencias en busca de vulnerabilidades
# Si npm audit encuentra vulnerabilidades HIGH o superiores, el build falla acá
# y nunca se llega a construir la imagen final.
FROM deps AS scan

RUN npm audit --audit-level=high

# Etapa 3: final - solo el código y las dependencias ya escaneadas
FROM node:20-alpine

WORKDIR /app

COPY --from=scan /app/node_modules ./node_modules
COPY package.json .
COPY index.js .

EXPOSE 3000

CMD ["npm", "start"]
