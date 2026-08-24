# Caché en Docker

Docker cachea cada instrucción del Dockerfile como una "capa". Si una capa no cambió (ni sus instrucciones ni los archivos que copia), la reusa en vez de rehacerla. Estas son las técnicas más útiles para aprovechar (o forzar) eso.

## 1. Orden de capas

Lo que menos cambia va primero, lo que más cambia va al final:

```dockerfile
COPY package.json .
RUN npm install
COPY index.js .
```

Si solo cambiás `index.js`, Docker reusa la capa de `npm install` entera y no reinstala nada. Si copiaras todo el código junto (`COPY . .`) antes del `npm install`, cualquier cambio en el código invalidaría también la instalación de dependencias.

## 2. Cache mount (`--mount=type=cache`)

```dockerfile
RUN --mount=type=cache,target=/root/.npm npm install
```

Guarda la caché de npm en un volumen especial de BuildKit, separado de las capas de la imagen. Se reutiliza entre builds aunque cambie `package.json` (por ej. si agregás una dependencia, npm no vuelve a descargar todo desde cero). Y no aumenta el tamaño de la imagen final, porque nunca queda "adentro" de una capa.

## 3. Cache bust

```dockerfile
ARG CACHEBUST=1
RUN echo "Cache bust: $CACHEBUST"
```

A veces querés forzar que un paso se vuelva a ejecutar aunque nada haya cambiado (por ejemplo `apt-get update`, que Docker cachearía para siempre y te dejaría con paquetes desactualizados). Cambiando el valor de `CACHEBUST` en cada build, invalidás esa capa y todas las que siguen.

## Uso

Build normal (usa caché):

```bash
docker build -t cache-demo .
```

Forzar que se rehaga el paso de `CACHEBUST` (por ejemplo, con la fecha actual):

```bash
docker build --build-arg CACHEBUST=$(date +%s) -t cache-demo .
```

Ignorar toda la caché (rehace todo el build de cero):

```bash
docker build --no-cache -t cache-demo .
```
