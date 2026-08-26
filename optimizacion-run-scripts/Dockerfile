FROM node:20-alpine

WORKDIR /app

# Forma "exec" (array) para RUN/CMD/ENTRYPOINT: no pasa por /bin/sh,
# se ejecuta directo. Un comando menos en el árbol de procesos.
#
# Combinar todo en un solo RUN, en la misma capa (ver reducir-capas):
RUN apk add --no-cache curl && \
    rm -rf /var/cache/apk/*

COPY package.json .
RUN npm install --omit=dev && npm cache clean --force

COPY index.js .
COPY entrypoint.sh .
RUN chmod +x entrypoint.sh

EXPOSE 3000

# Forma "exec": no arranca un /bin/sh de más para interpretar el comando.
ENTRYPOINT ["./entrypoint.sh"]
CMD ["node", "index.js"]
