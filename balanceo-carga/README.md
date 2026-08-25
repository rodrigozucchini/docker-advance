# Balanceo de carga en Docker

Repartir requests entre varias instancias iguales de una app, para que ninguna quede sobrecargada y para poder perder una instancia sin caerse.

## Cómo funciona este ejemplo

- **`app1`, `app2`, `app3`**: tres contenedores con exactamente la misma imagen, cada uno con un `INSTANCE_ID` distinto (así se ve cuál respondió).
- **`nginx`**: reverse proxy que escucha en el puerto 80 (mapeado al 8080 del host) y reparte los requests entre `app1`, `app2` y `app3` usando un `upstream` (ver [`nginx/nginx.conf`](nginx/nginx.conf)).

Nadie le pega directo a `app1`/`app2`/`app3` desde afuera: solo `nginx` está expuesta al host, las tres apps solo se ven entre sí y con nginx dentro de la red (mismo concepto que [networks](../networks)).

## Estrategias de balanceo (en nginx)

- **round robin** (default): reparte en orden, uno a uno.
- **least_conn**: manda al server con menos conexiones activas en ese momento. Mejor si algunos requests tardan más que otros.
- **ip_hash**: el mismo cliente siempre cae en el mismo server ("sticky sessions"). Útil si la app guarda estado en memoria por sesión.
- **weight**: repartir desparejo (por ej. un server con más recursos recibe más tráfico).

Todas están en `nginx.conf`, las que no se usan quedaron comentadas.

## Probarlo

```bash
cd balanceo-carga
docker compose up --build

# pegarle varias veces y ver cómo rota la instancia:
for i in 1 2 3 4 5 6; do curl -s http://localhost:8080; echo; done
```

Deberías ver `instancia` alternando entre `1`, `2` y `3`.

## Nota sobre Swarm/Kubernetes

Esto mismo (nginx a mano) es la forma más simple de verlo. En Docker Swarm o Kubernetes el balanceo entre réplicas de un mismo servicio viene incluido (routing mesh / Service), sin necesitar un nginx propio en el medio — pero el concepto de fondo es el mismo: varias instancias iguales, una sola puerta de entrada.
