# Andres-Data

Portafolio personal de Andrés Sánchez. HTML, CSS y JavaScript planos, sin bundler ni framework. Se publica en GitHub Pages en `https://felipesach.github.io/Andres-Data/`.

La interfaz y el contenido están en español.

## Qué incluye

- Página única con siete secciones: about, stack, experience, projects, education, contact e instagram.
- Navegación con el rail lateral o con las teclas 1–7. `U`, `T` y `C` abren los popovers de acciones, trayectoria y CV.
- Datos de LinkedIn en `linkedin-data.json`, generados con Python y leídos desde el navegador.
- CV imprimible generado desde la propia página.

## Estructura

```
index.html            marcado y contenido
styles/styles.css     tokens (:root) y estilos del tema oscuro
js/app.js             navegación, búsqueda, atajos y carga de datos (módulo ES)
assets/               CV en PDF
prototipos/           prototipo de Pygame, no forma parte de la web
scripts/              script de Python que descarga los datos (CI)
linkedin-data.json    datos del perfil; los regenera el workflow
.github/workflows/    update-data.yml
```

## Ver el sitio en local

No hay paso de build. Sirve la carpeta con cualquier servidor estático, porque `fetch` y los módulos ES no funcionan con `file://`:

```bash
python -m http.server 8000
```

Abre `http://localhost:8000`.

## Actualizar los datos de LinkedIn

`scripts/linkedin_fetch.py` descarga el perfil y escribe `linkedin-data.json`. No edites ese archivo a mano.

Para ejecutarlo en local:

```bash
pip install -r requirements.txt
cp .env.example .env   # completa LINKEDIN_USERNAME y LINKEDIN_PASSWORD
python scripts/linkedin_fetch.py
```

En CI lo ejecuta `.github/workflows/update-data.yml` con secrets del repositorio. No subas credenciales.

> **Aviso:** cada push a `master` ejecuta el workflow `update-data.yml` (runner `self-hosted`) y regenera `linkedin-data.json` con el perfil de `PUBLIC_ID` (`andressanchez1013`). Si el runner está apagado, la ejecución queda en cola.

## Pendientes

- Open Graph, `canonical` y favicon.
- Decidir el dominio definitivo.

Las reglas de código, UX y UI y el flujo de PR están en [`CLAUDE.md`](CLAUDE.md).
