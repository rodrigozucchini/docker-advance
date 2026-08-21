# Etapa 1: dependencias - instala node_modules (necesita npm, por eso no es distroless)
FROM node:20-alpine AS deps

WORKDIR /app

COPY package.json .

RUN npm install --omit=dev

# Etapa 2: final - imagen distroless, sin shell ni package manager
FROM gcr.io/distroless/nodejs20-debian12

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json .
COPY index.js .

EXPOSE 3000

CMD ["index.js"]
