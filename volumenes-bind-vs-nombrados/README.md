# Bind mounts vs named volumes

Dos formas de "montar" almacenamiento persistente dentro de un container, y
cuándo conviene usar cada una.

## La diferencia

- **Bind mount** (`./data:/data/bind`): montás una ruta concreta del host.
  Vos elegís dónde vive, la podés abrir con un editor, versionarla, lo que
  quieras — Docker no la administra, solo la conecta al container.
- **Named volume** (`datos-app:/data/volumen`): le pedís a Docker que cree y
  administre el almacenamiento. Vive dentro del storage de Docker (no en una
  ruta que elijas vos), tiene un nombre, y sobrevive a que borres y recrees
  el container.

Este ejemplo tiene una sola app que escribe un contador en **ambos** lugares
en paralelo, para poder comparar el comportamiento lado a lado.

## Cuándo usar cada uno

| | Bind mount | Named volume |
|---|---|---|
| ¿Quién la administra? | Vos (es una carpeta del host) | Docker |
| ¿Dónde vive? | Donde vos digas | Storage interno de Docker |
| Editable directo desde el host | Sí | No (hay que entrar por un container) |
| Sobrevive a `docker compose down` | Sí (es una carpeta normal) | Sí |
| Sobrevive a `docker compose down -v` | Sí | **No**, se borra |
| Caso típico | Código fuente en dev (hot reload), configs, logs que querés leer directo | Datos de una base de datos, uploads, cualquier dato que le importe a la app pero no te importe dónde vive físicamente |

## Probarlo

```bash
cd volumenes-bind-vs-nombrados
docker compose up --build -d

for i in 1 2 3; do curl -s http://localhost:3000; echo; done
# {"bind":1,"volumen":1}
# {"bind":2,"volumen":2}
# {"bind":3,"volumen":3}
```

**1. El bind mount lo podés ver y editar directo desde el host:**

```bash
cat data/contador.txt
# 3
```

**2. Ambos sobreviven a un `down` normal** (solo se borra el container, no
los datos):

```bash
docker compose down
docker compose up -d
curl -s http://localhost:3000
# {"bind":4,"volumen":4}   <- siguen donde iban
```

**3. `down -v` borra el named volume, pero no toca el bind mount:**

```bash
docker compose down -v
docker compose up -d
curl -s http://localhost:3000
# {"bind":5,"volumen":1}   <- bind sigue la cuenta, volumen arrancó de nuevo

cat data/contador.txt
# 5   <- la carpeta del host nunca se tocó, `-v` no sabe nada de ella
```

**4. El named volume lo administra Docker, no es una carpeta que elegís vos:**

```bash
docker volume ls | grep datos-app
docker volume inspect volumenes-bind-vs-nombrados_datos-app
# fijate en "Mountpoint": es una ruta interna de Docker, no algo pensado
# para que la edites a mano
```

## Nota

En Docker Desktop (Mac/Windows) los bind mounts pasan por una capa extra de
sincronización con la VM de Linux, lo que los hace notablemente más lentos
que un named volume para I/O intenso (por ejemplo, `node_modules` con miles
de archivos chicos). En Linux nativo no hay esa penalización. Es otro motivo
para preferir named volumes en datos con mucha escritura (bases de datos)
y reservar los bind mounts para código fuente y configs.
