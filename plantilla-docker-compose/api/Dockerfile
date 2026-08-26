# Placeholder — reemplazar por el Dockerfile real de tu API.
# Multistage con un stage "dev" (para el override) y uno "prod" (imagen final chica).

FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./

FROM base AS dev
RUN npm install
COPY . .
CMD ["npm", "run", "dev"]

FROM base AS build
RUN npm ci --omit=dev
COPY . .

FROM node:20-alpine AS prod
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
EXPOSE 3000
CMD ["node", "index.js"]
