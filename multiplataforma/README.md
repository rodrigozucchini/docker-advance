# Docker multiplataforma

Construir una misma imagen para varias arquitecturas (amd64, arm64, etc.) desde un solo Dockerfile, usando `docker buildx`.

## Cómo funciona este Dockerfile

1. **Etapa `deps`** con `FROM --platform=$BUILDPLATFORM`: el `npm install` corre nativo en la arquitectura de tu máquina (no emulado), aunque después generes imágenes para otras arquitecturas. Más rápido.
2. **Etapa final**: se repite una vez por cada `TARGETPLATFORM` pedido en el build. Usamos `ARG TARGETPLATFORM` para mostrarlo en la app (endpoint `/`).

## Uso

Build multi-arch (no se puede cargar local, hay que subirlo a un registro):

```bash
docker buildx build --platform linux/amd64,linux/arm64 -t usuario/multiplataforma-demo --push .
```

Build de una sola plataforma para probar local:

```bash
docker buildx build --platform linux/arm64 -t multiplataforma-demo --load .
docker run --rm -p 3000:3000 multiplataforma-demo
```
