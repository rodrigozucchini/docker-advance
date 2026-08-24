# Reducir capas

Cada instrucción del Dockerfile queda registrada en el historial de la imagen, pero solo `RUN`, `COPY` y `ADD` agregan peso real (crean un "diff" de archivos). `ENV`, `ARG`, `LABEL`, `WORKDIR`, `EXPOSE`, `CMD` son metadata, no ocupan espacio.

## El problema

```dockerfile
RUN apt-get update
RUN apt-get install -y curl
RUN rm -rf /var/lib/apt/lists/*
```

Son 3 capas separadas. La lista de paquetes que descarga `apt-get update` queda guardada en la **primera** capa. El `rm -rf` de la tercera capa borra los archivos del sistema de archivos final, pero no puede "desflacar" una capa anterior que ya se generó — ese peso queda para siempre en la imagen.

## La solución

```dockerfile
RUN apt-get update && \
    apt-get install -y curl && \
    rm -rf /var/lib/apt/lists/*
```

Un solo `RUN` = una sola capa. Instalar y limpiar pasan dentro del mismo diff, así que el resultado final realmente no incluye los archivos temporales.

## Otras formas de reducir capas

- **Combinar `COPY`**: copiar varios archivos relacionados en una instrucción en vez de una por archivo.
- **Multistage**: en vez de instalar herramientas de build y después "limpiarlas" en capas separadas, usás una etapa completa para eso y la descartás entera (ver [multistage](../multistage)).
- **Menos capas ≠ siempre mejor**: separar `COPY package.json` de `COPY index.js` (como en este mismo Dockerfile) es *a propósito* dos capas, para aprovechar la caché (ver [cache](../cache)). Reducir capas y aprovechar caché a veces tiran para lados distintos — priorizá caché si el archivo cambia seguido, y agrupá si son pasos que siempre van juntos.

## Ver las capas de una imagen

```bash
docker build -t reducir-capas-demo .
docker history reducir-capas-demo
```
