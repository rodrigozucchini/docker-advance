# Escaneo en Docker

Hay varios tipos de escaneo de seguridad, cada uno mira una capa distinta:

## 1. Escaneo de dependencias (SCA)

Revisa las librerías de tu `package.json` / `node_modules` contra bases de vulnerabilidades conocidas (CVEs de npm). No mira el sistema operativo ni la imagen final.

**Cómo se hace acá:** ya está integrado en el `Dockerfile`, en la etapa `scan`:

```dockerfile
FROM deps AS scan
RUN npm audit --audit-level=high
```

Si corrés el build y hay vulnerabilidades `high` o `critical`, falla ahí mismo:

```bash
docker build -t scaneo-multistage-demo .
```

## 2. Escaneo de imagen

Revisa la imagen ya construida: el SO base (alpine), sus paquetes del sistema, las capas y también las dependencias de la app. Es más completo que el escaneo de dependencias solo.

**Cómo se hace acá:**

- **Docker Desktop (Docker Scout)**: buildeás la imagen, la abrís en la pestaña *Images* y usás la opción de escanear (Scout) desde la UI.
- **Por consola con Trivy:**

```bash
docker build -t scaneo-multistage-demo .
trivy image scaneo-multistage-demo
```

## 3. Escaneo de secretos

Busca credenciales, tokens o claves hardcodeadas en el código o en las capas de la imagen (por ejemplo si quedó una `.env` copiada por error).

**Cómo se hace acá:** Trivy también lo hace de yapa:

```bash
trivy fs .
```

---

**Resumen:** dependencias → `npm audit` (en el build), imagen completa → Trivy / Docker Scout, secretos → `trivy fs`.
