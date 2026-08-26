FROM node:20-alpine AS deps

WORKDIR /app

COPY package.json .
RUN npm install --omit=dev && npm cache clean --force

FROM node:20-alpine

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json .
COPY --chown=node:node index.js .
USER node

EXPOSE 3000

CMD ["npm", "start"]
