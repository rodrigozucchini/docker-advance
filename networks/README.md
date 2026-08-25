# Redes en Docker

Cómo se comunican los contenedores entre sí y con el exterior.

## Los drivers de red

"Custom network" no es un driver aparte: es cualquier red que vos creás a mano con `docker network create` (en vez de usar la `bridge` default), y podés elegir con qué driver crearla:

- **bridge (default)**: cada contenedor que corrés con `docker run` sin especificar red cae en la red `bridge` de Docker. Los contenedores se ven entre sí solo por IP, no por nombre. Un solo host.
- **bridge custom**: red que creás vos mismo con `docker network create` (driver `bridge` explícito o implícito). Acá los contenedores **sí se resuelven por nombre** (DNS interno de Docker). Es la que se usa en este ejemplo. Sigue siendo de un solo host.
- **overlay**: conecta contenedores entre **varios hosts/máquinas distintas** como si estuvieran en la misma red. Se usa con Docker Swarm (`docker swarm init`) o Kubernetes (que maneja sus propias redes overlay). Sin un modo swarm/cluster activo, `overlay` no tiene mucho sentido — es para cuando tus contenedores ya no viven todos en la misma máquina.
- **macvlan**: le asigna a cada contenedor una MAC e IP propias de tu red física, como si fuera un dispositivo más en la LAN (no pasa por el NAT de Docker). Sirve para apps viejas que esperan una IP real en la red, o dispositivos que necesitan ser "vistos" directamente por otros equipos de la LAN. Requiere que la interfaz de red lo soporte y suele necesitar acceso privilegiado a la red del host.
- **host**: el contenedor comparte la red de la máquina host directamente, sin aislamiento ni mapeo de puertos. Más rápido, pero pierde el aislamiento (y no funciona igual en Docker Desktop / Mac / Windows).
- **none**: sin red. Para contenedores que no necesitan hablar con nadie.

En la práctica, para un solo host casi siempre alcanza con **bridge custom** (como este ejemplo). `overlay` aparece recién cuando hay varios hosts (Swarm/Kubernetes), y `macvlan` es para casos puntuales de red física/IP fija.

## Este ejemplo

Dos servicios:

- **`api`** (puerto 4000): responde un JSON. No expone puerto al host, ya que nadie afuera necesita pegarle directo.
- **`web`** (puerto 3000): le pide a `api` usando `http://api:4000`, la URL usa el **nombre del servicio**, no una IP.

Ambos están en la red custom `demo-net`, definida en `docker-compose.yml`. Por eso `web` puede resolver `api` por nombre — si estuvieran en la red `bridge` default, esto no funcionaría así.

## Probarlo con compose

```bash
cd networks
docker compose up --build
curl http://localhost:3000
# {"web":"Hola, soy el servicio web","api_dice":"Hola, soy el servicio api"}
```

`api` no es alcanzable desde afuera (no tiene `ports:`), solo desde `web` dentro de la red.

## Probarlo a mano, sin compose

```bash
docker network create demo-net

docker build -t networks-api ./api
docker build -t networks-web ./web

docker run -d --name api --network demo-net networks-api
docker run -d --name web --network demo-net -p 3000:3000 networks-web

curl http://localhost:3000
```

## Comandos útiles

```bash
docker network ls              # listar redes
docker network inspect demo-net  # ver qué contenedores están conectados y sus IPs
docker network connect demo-net otro-contenedor  # conectar un contenedor ya corriendo
docker network rm demo-net     # borrarla (no puede tener contenedores conectados)
```

Crear con otro driver (referencia, no forma parte de este demo):

```bash
docker network create -d overlay --attachable mi-red-overlay   # requiere swarm init antes
docker network create -d macvlan --subnet=192.168.1.0/24 --gateway=192.168.1.1 -o parent=eth0 mi-red-macvlan
```
