# syntax=docker/dockerfile:1

# 1) Base "alpine": una imagen mínima de Linux en vez de la "full" (~900MB vs ~180MB).
FROM node:20-alpine AS deps

WORKDIR /app

COPY package.json .

# 2) --omit=dev: no instala devDependencies (linters, test runners, etc),
#    esas solo hacen falta en desarrollo, no en producción.
# 3) Combinar comandos en un solo RUN con && para que el "cache clean"
#    quede en la misma capa que la instalación (si van en RUN separados,
#    la capa de npm install ya quedó pesada para siempre, aunque limpies después).
RUN npm install --omit=dev && npm cache clean --force

# 4) Multistage: la imagen final arranca de cero y solo copia lo que
#    realmente se necesita para correr. Nada de npm, nada de caché, nada
#    de archivos de build que quedaron en la etapa anterior.
FROM node:20-alpine

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json .
COPY index.js .

EXPOSE 3000

CMD ["npm", "start"]
