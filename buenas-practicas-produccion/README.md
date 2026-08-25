# 6 buenas prácticas para publicar imágenes a producción

## 1. Tag de base fijo, nunca `latest`

```dockerfile
FROM node:20.16.0-alpine
```

`latest` (o incluso `20-alpine`, que sigue moviéndose) puede cambiar de un build a otro sin que nadie lo pida, y romper algo en producción sin previo aviso. Fijar la versión hace el build reproducible: el mismo Dockerfile siempre da la misma imagen.

## 2. Multistage build

La imagen final no lleva nada de lo que hizo falta para instalar/compilar, solo el resultado. Menos tamaño, menos superficie de ataque. Ver [multistage](../multistage).

## 3. Usuario no root

```dockerfile
USER node
```

Si alguien compromete la app, que no tenga privilegios de root dentro del contenedor. Ver [usuario-sin-privilegios](../usuario-sin-privilegios).

## 4. Healthcheck

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:3000/health || exit 1
```

Sin esto, Docker/Kubernetes solo sabe si el *proceso* sigue vivo, no si la app realmente responde. Con un healthcheck, un contenedor colgado (proceso vivo pero sin responder) se puede detectar y reiniciar automáticamente.

## 5. Imagen liviana: solo deps de producción y capas limpias

```dockerfile
RUN npm install --omit=dev && npm cache clean --force
```

Nada de `devDependencies`, y la limpieza de caché en el mismo `RUN` para que no quede pesando en una capa aparte. Ver [reducir-tamano-imagen](../reducir-tamano-imagen) y [reducir-capas](../reducir-capas).

## 6. Escanear y versionar antes del `push`

Esto no va en el Dockerfile, es el paso previo a publicar:

```bash
docker build -t miapp:1.4.0 .
trivy image miapp:1.4.0        # o Docker Scout / npm audit, ver [scaneo multistage](../scaneo%20multistage)
docker push miapp:1.4.0
```

Nunca publiques con tag `latest` como único tag (mismo motivo que el punto 1, pero para tu propia imagen): si algo sale mal, no podés volver a una versión anterior por tag. Usá versionado semántico o el hash del commit, y escaneá antes de mandarla a un registro.

---

**Bonus, ya cubiertos en otras carpetas:** [.dockerignore](../dockerignore) para no filtrar secretos, [cache](../cache) para builds más rápidos, y [prune](../prune) para no acumular basura en el servidor que construye las imágenes.

## Probarlo

```bash
docker build -t buenas-practicas-produccion-demo .
docker run --rm -p 3000:3000 buenas-practicas-produccion-demo
docker ps   # después de ~30s, columna STATUS va a decir "healthy"
```
