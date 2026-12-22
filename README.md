# Andres-Data

Portafolio personal de Andrés Sánchez. HTML, CSS y JavaScript planos, sin bundler ni framework. Se publica en GitHub Pages en `https://felipesach.github.io/Andres-Data/`.

La interfaz y el contenido están en español.

## Qué incluye

- Página única con nueve secciones: about, stack, experience, projects, education, certs, contact, instagram y spotify.
- Navegación con el rail lateral o con las teclas 1–8. `U`, `G` y `C` abren los popovers de acciones, actividad de GitHub y CV.
- Datos de LinkedIn en `linkedin-data.json`, generados con Python y leídos desde el navegador.
- CV imprimible generado desde la propia página.

## Estructura

```
index.html            marcado, contenido y script inline
styles/styles.css     estilos del tema oscuro
js/background.py      prototipo de Pygame, no forma parte de la web
scripts/              script de Python que descarga los datos (CI)
linkedin-data.json    datos del perfil; los regenera el workflow
.github/workflows/    update-data.yml
CNAME, ads.txt        dominio y ads
```

## Ver el sitio en local

No hay paso de build. Sirve la carpeta con cualquier servidor estático, porque `fetch` no funciona con `file://`:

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

> **Aviso:** cada push a `master` ejecuta el workflow y sobrescribe `linkedin-data.json` con el perfil de `PUBLIC_ID`. Hoy `PUBLIC_ID` aún apunta al perfil de origen, no al de Andrés. Trabaja en ramas (`feat/…`, `fix/…`, `chore/…`) y no hagas push directo a `master` hasta cambiarlo.

## Pendientes

- Poner el `PUBLIC_ID` real en `scripts/linkedin_fetch.py`.
- Definir el email de contacto (`EMAIL` en `index.html`).
- Extraer el JS a `js/app.js` y declarar todos los tokens `--colors-*` en un único `:root`.

Las reglas de código, UX y UI y el flujo de PR están en [`CLAUDE.md`](CLAUDE.md).
