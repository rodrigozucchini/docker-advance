# Optimización de RUN y scripts

Buenas prácticas para que las instrucciones `RUN` y los scripts que corren dentro del contenedor (`ENTRYPOINT`, `CMD`) sean eficientes y se comporten bien.

## 1. Combinar comandos en un solo `RUN`

```dockerfile
RUN apk add --no-cache curl && \
    rm -rf /var/cache/apk/*
```

Instalar y limpiar en el mismo `RUN` = una sola capa, sin dejar basura pesando en el historial. `--no-cache` en `apk` evita directamente guardar el índice de paquetes (ni hace falta limpiarlo después). Ver [reducir-capas](../reducir-capas).

## 2. Forma exec (`[]`) vs forma shell (sin `[]`)

```dockerfile
# forma shell: Docker ejecuta "/bin/sh -c 'node index.js'"
CMD node index.js

# forma exec: Docker ejecuta "node index.js" directo
CMD ["node", "index.js"]
```

Con la forma shell, tu proceso corre **como hijo** de `/bin/sh` (que queda como PID 1). Con la forma exec, tu proceso mismo es PID 1. Esto importa por las señales: `docker stop` manda `SIGTERM` al PID 1. Si el PID 1 es `/bin/sh`, muchas veces no reenvía la señal a su hijo, y Docker termina esperando el timeout completo (10s por default) y matando todo con `SIGKILL` — sin darle chance a tu app de cerrar conexiones prolijamente.

## 3. `ENTRYPOINT` con script + `exec "$@"`

Cuando necesitás un paso previo (leer variables, validar algo) antes de arrancar la app, es tentador escribir un script sin más. El detalle importante es terminar con `exec "$@"`:

```sh
#!/bin/sh
set -e
echo "Arrancando la app..."
exec "$@"
```

`exec` reemplaza el proceso del script por el de la app, en vez de dejarlo corriendo como hijo. Así la app queda como PID 1 y recibe `SIGTERM` directo (mismo motivo que el punto 2). Sin `exec`, tendrías el mismo problema de señales que con la forma shell.

## 4. `set -e` en los scripts

Sin `set -e`, si un comando del script falla, el script sigue igual con los que quedan — el contenedor puede terminar arrancando en un estado a medias sin que nadie se entere. Con `set -e`, el script corta apenas algo falla.

## Probarlo (señales)

```bash
docker build -t optimizacion-run-scripts-demo .
docker run -d --name demo -p 3000:3000 optimizacion-run-scripts-demo
docker stop demo
docker logs demo
# tiene que aparecer "SIGTERM recibido, cerrando el servidor prolijamente..."
# y el contenedor para casi al instante, no espera el timeout de 10s.
```
