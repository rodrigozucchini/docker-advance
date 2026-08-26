# GitHub Actions para Docker: test → build → deploy

Un workflow (`.github/workflows/docker.yml`) con 3 jobs encadenados. Cada uno depende del anterior con `needs`, así si algo falla antes, no se gasta tiempo/recursos en lo que sigue.

## Los 3 jobs

### 1. `test`
Corre en cada push y cada Pull Request. Instala dependencias y corre los tests (`npm test`, con el test runner nativo de Node en [`index.test.js`](index.test.js)). Todavía no toca Docker — es la validación más rápida y barata, tiene que fallar acá primero si algo está roto.

### 2. `build`
Solo arranca si `test` pasó (`needs: test`). Construye la imagen con `docker/build-push-action`. La diferencia entre un PR y un push a `main`:

- **PR**: solo construye la imagen, para confirmar que el `Dockerfile` funciona. No la publica (`push: false`).
- **push a `main`**: además la sube a GitHub Container Registry (`ghcr.io`), usando el propio `GITHUB_TOKEN` (no hace falta crear un secret aparte para esto).

También usa `cache-from`/`cache-to: type=gha` para cachear las capas entre corridas del workflow (mismo concepto que la carpeta [cache](../cache), pero la caché vive en la infra de GitHub Actions en vez de en tu disco).

### 3. `deploy`
Solo corre en push a `main` (`if: github.event_name == 'push' && github.ref == 'refs/heads/main'`) y después de que `build` haya publicado la imagen. El paso real de deploy depende de tu infra — quedó como comentario con 3 ejemplos (SSH a un servidor propio, `kubectl`, o un webhook de un servicio tipo Render/Fly.io). Elegir el que corresponda y borrar el resto.

Usa `environment: production`, lo que permite (opcional, se configura en GitHub) pedir aprobación manual antes de que corra este job — útil para no auto-deployar a producción sin que nadie lo revise.

## Piezas clave del workflow

- **`concurrency`**: si hacés dos pushes seguidos, cancela la corrida anterior en vez de dejarlas pisarse.
- **`permissions: packages: write`**: sin esto, el `GITHUB_TOKEN` no tiene permiso para publicar en `ghcr.io`.
- **`needs`**: encadena los jobs (`build` espera a `test`, `deploy` espera a `build`).
- **`outputs`**: `build` expone el tag de la imagen (`steps.meta.outputs.tag`) para que `deploy` lo use sin tener que recalcularlo.

## Cómo lo usarías en un repo real

1. Copiar `.github/workflows/docker.yml` al repo.
2. Ajustar el paso de `deploy` a tu infra real.
3. Si el deploy necesita credenciales (SSH key, kubeconfig, webhook URL), agregarlas en **Settings → Secrets and variables → Actions** del repo, y referenciarlas como `${{ secrets.NOMBRE }}`.
4. Push a `main` → se ve la corrida en la pestaña **Actions** del repo.
