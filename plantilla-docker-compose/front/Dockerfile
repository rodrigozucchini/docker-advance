# Placeholder — reemplazar por el Dockerfile real de tu front.
# Multistage: "dev" corre el servidor de desarrollo, "prod" sirve el build
# estático ya compilado con nginx (imagen final chica, sin toolchain de node).

FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./

FROM base AS dev
RUN npm install
COPY . .
CMD ["npm", "run", "dev"]

FROM base AS build
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS prod
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
