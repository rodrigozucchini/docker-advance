FROM node:20-alpine

WORKDIR /app

COPY package.json .
RUN npm install --omit=dev

# COPY . . copia TODO lo que no esté en .dockerignore. Sin un buen
# .dockerignore, esto arrastraría node_modules local, el .git completo,
# y el .env con secretos directo a la imagen.
COPY . .

EXPOSE 3000

CMD ["npm", "start"]
