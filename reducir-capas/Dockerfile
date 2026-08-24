# syntax=docker/dockerfile:1

FROM node:20-slim

WORKDIR /app

# MAL (comentado, no lo hagas así):
# RUN apt-get update
# RUN apt-get install -y curl
# RUN rm -rf /var/lib/apt/lists/*
# ^ 3 RUN = 3 capas. Cada capa guarda su propio diff. Si el "update"
#   quedó en una capa y el "rm -rf" en otra, el peso de la lista de
#   paquetes descargada en la primera capa NUNCA se libera: sigue
#   ocupando espacio en el historial de la imagen aunque la borres después.

# BIEN: un solo RUN con && (o \ para cortar línea) = una sola capa,
# que ya incluye la instalación Y la limpieza. El espacio se libera
# de verdad porque todo pasa dentro del mismo diff de capa.
RUN apt-get update && \
    apt-get install -y --no-install-recommends curl && \
    rm -rf /var/lib/apt/lists/*

COPY package.json .
RUN npm install --omit=dev

# COPY de varios archivos juntos en una sola instrucción también cuenta
# como una sola capa, en vez de un COPY por archivo.
COPY index.js .

EXPOSE 3000

CMD ["npm", "start"]
