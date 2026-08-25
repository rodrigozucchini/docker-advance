# Usuarios sin privilegios (no root)

Por defecto, si no ponés `USER` en el Dockerfile, todo dentro del contenedor corre como **root**. No es el root de tu máquina (el contenedor está aislado), pero si alguien logra ejecutar código dentro del contenedor (por una vulnerabilidad de la app, por ejemplo), root adentro tiene mucho más margen para explotar un escape de contenedor o tocar archivos que no debería.

## Cómo funciona este Dockerfile

1. **Instalar como root**: el `npm install` corre antes de cambiar de usuario, porque necesita escribir libremente en `/app`.
2. **Usuario `node`**: la imagen oficial de Node ya trae un usuario `node` (uid 1000) creado de fábrica. Si la base no lo trajera, se crea con:
   ```dockerfile
   RUN addgroup -S app && adduser -S app -G app
   ```
3. **`COPY --chown=node:node`**: le da la propiedad del archivo al usuario en el mismo `COPY`, en vez de copiar como root y después hacer `RUN chown ...` (eso sería una capa extra solo para cambiar permisos).
4. **`USER node`**: a partir de esta línea, todo lo que sigue (y el proceso final que corre el contenedor) usa ese usuario, no root.

## Verificarlo

```bash
docker build -t usuario-sin-privilegios-demo .
docker run --rm usuario-sin-privilegios-demo whoami
# node

docker run --rm usuario-sin-privilegios-demo id
# uid=1000(node) gid=1000(node)
```

## Ojo con los puertos

Un proceso no-root no puede escuchar en puertos por debajo del 1024 (como el 80). Por eso estas apps usan el puerto 3000 y no el 80 — es una de las razones por las que en producción normalmente hay un proxy (nginx, load balancer) adelante que sí escucha el 80/443 y redirige al contenedor.
