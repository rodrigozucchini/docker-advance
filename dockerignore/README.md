# .dockerignore

Funciona igual que `.gitignore`, pero para el "contexto de build": la carpeta que le mandás a Docker cuando corrés `docker build .`. Todo lo que esté ahí y no esté ignorado, Docker lo empaqueta y lo envía, aunque tu Dockerfile nunca haga `COPY` de esos archivos.

## Por qué importa

1. **Secretos**: si tenés un `.env` con credenciales y hacés `COPY . .`, el archivo termina *dentro* de la imagen (y cualquiera que la tenga puede sacarlo, aunque lo borres en una capa posterior — ver [reducir-capas](../reducir-capas)). Este ejemplo trae un `.env` con un secreto falso justamente para mostrar el caso.
2. **Tamaño y velocidad**: mandar `node_modules`, `.git` o logs viejos al contexto de build lo hace más lento y pesado sin necesidad, aunque no se usen en el Dockerfile.
3. **Cache**: si `.dockerignore` no excluye `.git`, cualquier commit nuevo (aunque no toque tu código) puede invalidar capas de caché que no deberían cambiar.
4. **No pisar `node_modules`**: si copiás tu `node_modules` local (compilado para tu SO) encima del que se instaló dentro del contenedor (otro SO/arquitectura), rompés la app.

## Este ejemplo

`.dockerignore` acá excluye: `node_modules`, `.env`/`*.pem`/`*.key` (secretos), `.git`, `*.md`, el propio `Dockerfile`/`.dockerignore`, y basura de editor/SO.

## Probarlo

```bash
docker build -t dockerignore-demo .
docker run --rm dockerignore-demo sh -c "ls -la && cat .env 2>&1 || echo 'No existe: bien!'"
```
