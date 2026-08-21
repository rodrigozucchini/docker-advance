# syntax=docker/dockerfile:1

# Etapa 1: dependencias - se ejecuta en la arquitectura del host (BUILDPLATFORM),
# así npm install corre nativo y rápido aunque el target sea otra arquitectura.
FROM --platform=$BUILDPLATFORM node:20-alpine AS deps

WORKDIR /app

COPY package.json .

RUN npm install --omit=dev

# Etapa 2: final - se construye para cada TARGETPLATFORM pedido en el build
FROM node:20-alpine

ARG TARGETPLATFORM

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json .
COPY index.js .

ENV APP_PLATFORM=$TARGETPLATFORM

EXPOSE 3000

CMD ["npm", "start"]
