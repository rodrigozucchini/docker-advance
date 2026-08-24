# Reducir tamaño de imágenes

Técnicas usadas en este Dockerfile, de mayor a menor impacto:

## 1. Base chica (alpine)

`node:20` pesa ~900MB, `node:20-alpine` pesa ~180MB. Alpine es una distro de Linux minimalista. Para casos extremos existe también [distroless](../distroless) (sin shell ni package manager).

## 2. Multistage

La imagen final arranca de cero y copia solo lo que hace falta para correr (`node_modules`, código). Todo lo que se usó para instalar (caché de npm, etc.) queda en la etapa `deps` y nunca llega a la imagen final. Ver también [multistage](../multistage).

## 3. Solo dependencias de producción

```dockerfile
RUN npm install --omit=dev
```

Las `devDependencies` (linters, test runners, bundlers) no hacen falta para correr la app, solo para desarrollarla.

## 4. Combinar comandos en un solo `RUN`

```dockerfile
RUN npm install --omit=dev && npm cache clean --force
```

Cada `RUN` crea una capa. Si instalás y *después*, en otro `RUN`, limpiás la caché, la capa de instalación ya quedó pesada guardada en el historial de la imagen — limpiar después no la achica. Tiene que ser el mismo `RUN`.

## 5. `.dockerignore`

Evita copiar `node_modules`, `.git`, archivos `.md`, etc. al contexto de build. No solo ahorra tamaño, también evita copiar accidentalmente un `node_modules` viejo de tu máquina que pise al instalado dentro del contenedor.

## Comparar tamaños

```bash
docker build -t reducir-tamano-demo .
docker images reducir-tamano-demo
```
