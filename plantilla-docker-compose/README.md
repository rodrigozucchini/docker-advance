# Plantilla docker-compose para proyectos grandes

Base genérica para un proyecto con **front + api + db + cache + reverse proxy**.
No es un demo para levantar tal cual (los Dockerfiles de `api/` y `front/` son
placeholders) — es un punto de partida para copiar dentro de un proyecto real
y adaptar.

## Estructura

```
plantilla-docker-compose/
├── docker-compose.yml                    # base (pensada para producción)
├── docker-compose.override.yml.example   # overrides de desarrollo (hot reload, puertos directos)
├── .env.db.example                       # copiar a .env.db
├── api/
│   ├── Dockerfile                        # multistage: dev / prod
│   └── .env.example                      # copiar a .env
├── front/
│   ├── Dockerfile                        # multistage: dev / prod
│   └── .env.example                      # copiar a .env
└── reverse-proxy/
    └── nginx.conf                        # rutea /api -> api, resto -> front
```

## Decisiones de diseño (y por qué)

- **Dos redes, no una** (`public` / `private`): `db` y `cache` están en `private`,
  que es `internal: true` — no tienen salida a internet ni son alcanzables desde
  el host. Solo `reverse-proxy` publica un puerto. Mismo concepto que
  [`../networks`](../networks) y [`../balanceo-carga`](../balanceo-carga), llevado
  a un proyecto con más piezas.
- **`healthcheck` + `depends_on: condition`**: `depends_on` solo por nombre de
  servicio garantiza orden de arranque, no que el servicio ya esté listo. Con
  `condition: service_healthy` la `api` espera a que `db` realmente acepte
  conexiones (no solo que el container esté "up").
- **`restart: unless-stopped`**: que un crash no tumbe el stack; pero no reinicia
  si vos lo bajaste a propósito con `docker compose stop`.
- **Límites de recursos (`deploy.resources.limits`)**: en un proyecto grande, un
  memory leak en un servicio no debería poder tirar abajo la máquina entera.
- **Multistage `dev`/`prod` en los Dockerfiles**: la imagen de prod no lleva
  devDependencies ni el toolchain de build — ver [`../multistage`](../multistage)
  y [`../reducir-tamano-imagen`](../reducir-tamano-imagen). El stage `dev` es el
  que usa el override para hot reload.
- **`docker-compose.override.yml` separado, no mezclado en el base**: así el
  compose de producción/CI queda limpio, y en local alcanza con
  `docker compose up` (compose levanta base + override automáticamente si
  el archivo se llama exactamente `docker-compose.override.yml`).
- **`env_file` por servicio, no variables sueltas en el compose**: cada servicio
  tiene su propio `.env`, más fácil de manejar por separado (y de excluir con
  `.gitignore` — ver [`../dockerignore`](../dockerignore) para la idea equivalente
  con imágenes).

## Cómo usarla en un proyecto real

1. Copiar la carpeta adentro de tu proyecto (o usarla como referencia).
2. Reemplazar `api/Dockerfile` y `front/Dockerfile` por los reales de tu app
   (mantené los stages `dev`/`prod` si querés que el override siga funcionando).
3. `cp .env.db.example .env.db`, `cp api/.env.example api/.env`,
   `cp front/.env.example front/.env` — completar con valores reales.
   **Nunca commitear los `.env` reales.**
4. Desarrollo:
   ```bash
   cp docker-compose.override.yml.example docker-compose.override.yml
   docker compose up --build
   ```
5. Producción / CI: solo el `docker-compose.yml` base, con imágenes ya
   buildeadas en un registro (no `build:` local):
   ```bash
   docker compose -f docker-compose.yml up -d
   ```

## Para escalar

Si necesitás varias réplicas de `api` balanceadas, ver el ejemplo completo
en [`../balanceo-carga`](../balanceo-carga) — el mismo patrón de
`reverse-proxy` + `upstream` aplica acá arriba de esta plantilla.
