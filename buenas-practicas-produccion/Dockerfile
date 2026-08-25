# 1) Tag fijo, nunca "latest": así el build es reproducible y no te cambia
#    la imagen base de un día para el otro sin que nadie lo pida.
FROM node:20.16.0-alpine AS deps

WORKDIR /app

COPY package.json .

# 5) Solo dependencias de producción, y limpiar caché en el mismo RUN
#    (ver [reducir-tamano-imagen](../reducir-tamano-imagen) y [reducir-capas](../reducir-capas))
RUN npm install --omit=dev && npm cache clean --force

# 2) Multistage: la imagen final no lleva nada de lo que hizo falta para
#    instalar, solo el resultado. (ver [multistage](../multistage))
FROM node:20.16.0-alpine

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json .

# 3) Usuario no root: la imagen ya trae el usuario "node" de fábrica.
#    (ver [usuario-sin-privilegios](../usuario-sin-privilegios))
COPY --chown=node:node index.js .
USER node

# 4) Healthcheck: así el orquestador (Docker, Swarm, Kubernetes con su propio
#    probe, etc.) sabe si el contenedor está realmente sirviendo, no solo
#    si el proceso sigue vivo.
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:3000/health || exit 1

EXPOSE 3000

CMD ["npm", "start"]
