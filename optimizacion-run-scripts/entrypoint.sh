#!/bin/sh
# set -e: corta el script si cualquier comando falla, en vez de seguir
#         como si nada (evita que un error silencioso deje el contenedor
#         corriendo en un estado a medias).
set -e

echo "Arrancando la app..."

# exec reemplaza el proceso del shell por el de node, en vez de dejar
# a node corriendo como hijo del script. Así node queda como PID 1 y
# recibe las señales (SIGTERM de "docker stop") directamente.
exec "$@"
