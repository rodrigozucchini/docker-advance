# Docker prune

`prune` no es algo que va en un Dockerfile: son comandos para limpiar lo que Docker va acumulando en tu máquina (imágenes viejas, contenedores parados, caché de builds), que si no se limpia puede ocupar decenas de GB.

## Los comandos

```bash
# Imágenes "dangling" (sin tag, sobrantes de builds viejos)
docker image prune

# Imágenes sin usar (con o sin tag) que no las usa ningún contenedor
docker image prune -a

# Contenedores parados
docker container prune

# Volúmenes que ningún contenedor usa
docker volume prune

# Redes sin usar
docker network prune

# Caché de builds de BuildKit (las capas cacheadas, ver [cache](../cache))
docker builder prune

# Todo junto: contenedores parados, redes, imágenes dangling y caché de build
docker system prune

# Lo mismo, pero también imágenes sin usar (no solo dangling) y volúmenes
docker system prune -a --volumes
```

## Ojo con `-a` y `--volumes`

`-a` borra **cualquier imagen sin contenedor corriendo**, no solo las sueltas — si tenés una imagen que buildeaste hace tiempo para usar después, se va. `--volumes` borra datos persistentes (por ejemplo, la base de datos de un contenedor). Sin `-a`, `docker system prune` es bastante seguro; con `-a --volumes` conviene revisar antes qué tenés.

## Probarlo

```bash
# Generá algo de basura: buildeá dos veces cambiando el código entre medio
docker build -t prune-demo .
# (cambiá index.js)
docker build -t prune-demo .

docker images        # vas a ver una imagen <none> (dangling)
docker system df     # cuánto espacio ocupa todo
docker image prune
docker system df     # comparar
```
