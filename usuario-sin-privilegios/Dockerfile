FROM node:20-alpine

WORKDIR /app

# Instalar dependencias como root (necesita escribir en /app sin restricciones).
COPY package.json .
RUN npm install --omit=dev

# La imagen oficial de Node ya trae un usuario "node" (uid 1000) creado
# de fábrica. Si la imagen base no lo trajera, se crearía así:
#   RUN addgroup -S app && adduser -S app -G app

# COPY --chown le da la propiedad de los archivos al usuario "node" en el
# mismo paso, en vez de copiar como root y hacer un "chown" en un RUN
# aparte (eso agregaría otra capa completa solo para cambiar permisos).
COPY --chown=node:node index.js .

# A partir de acá, todo lo que siga (CMD, o cualquier RUN posterior)
# corre como el usuario "node", no como root.
USER node

EXPOSE 3000

CMD ["npm", "start"]
