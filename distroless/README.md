# Distroless

Una imagen distroless no tiene shell, gestor de paquetes ni herramientas de sistema, solo lo mínimo para correr la app. Menos superficie de ataque, pero no podés entrar con `sh` a debuggear.

## Cómo funciona este Dockerfile

1. **Etapa `deps`** (`node:20-alpine`): instala `node_modules` con `npm install`. Necesita esta imagen "completa" porque distroless no tiene `npm`.
2. **Etapa final** (`gcr.io/distroless/nodejs20-debian12`): copia solo `node_modules`, `package.json` e `index.js`. Nada de npm, nada de shell.

Por eso el `CMD` es `["index.js"]` y no `["npm", "start"]`: la imagen ya trae `node` como entrypoint fijo, no hay shell para ejecutar el script de npm.

## Uso

```bash
docker build -t distroless-demo .
docker run --rm -p 3000:3000 distroless-demo
```
