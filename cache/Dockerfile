# syntax=docker/dockerfile:1

FROM node:20-alpine

WORKDIR /app

# 1) Orden de capas: copiamos SOLO package.json primero.
#    Mientras no cambie este archivo, Docker reusa la capa de "npm install"
#    de un build anterior, aunque después cambiemos index.js.
COPY package.json .

# 2) Cache mount: --mount=type=cache guarda la caché de npm (~/.npm) por fuera
#    de las capas de la imagen. Se reutiliza entre builds distintos sin
#    engordar la imagen final (a diferencia de una capa cacheada normal).
RUN --mount=type=cache,target=/root/.npm \
    npm install --omit=dev

# 3) Cache bust: un ARG que cambiamos a mano (o con --build-arg) invalida
#    a propósito todo lo que viene después, aunque nada más haya cambiado.
#    Útil para forzar un paso que Docker normalmente cachearía (por ej.
#    "apt-get update" o, acá, dejar registrada la fecha del build).
ARG CACHEBUST=1
RUN echo "Cache bust: $CACHEBUST" && date > /app/build-date.txt
ENV BUILD_DATE=$CACHEBUST

# 4) Esto va al final: es lo que más cambia (código de la app), así no
#    invalida la capa de dependencias de arriba.
COPY index.js .

EXPOSE 3000

CMD ["npm", "start"]
