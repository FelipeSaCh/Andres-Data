# CLAUDE.md — Portafolio dinámico (Andres-Data)

Portafolio personal en HTML/CSS/JS plano, publicado en GitHub Pages (dominio en `CNAME`).
Los datos de LinkedIn se generan con Python y se leen en el navegador desde `linkedin-data.json`.
Idioma de la interfaz y del contenido: **español**. Código y nombres de clases: inglés/BEM como ya existe.

## 1. Estado actual (leer antes de tocar nada)

| Pieza | Dónde | Notas |
|---|---|---|
| Página única | `index.html` (~1750 líneas) | Esqueleto `app-skeleton` → `app-header`, `aside` con `nav-rail`, `main#stage` |
| Secciones | `<section class="page" data-page>` | `about`, `stack`, `experience`, `projects`, `education`, `certs`, `contact`, `instagram`, `spotify`. Solo una tiene `is-active` |
| Navegación | `button[data-go="id"]` + teclas 1–9 | `U` acciones, `M` memento, `C` CV (popovers nativos con `popover="auto"`) |
| Datos | `linkedin-data.json` | Lo regenera `scripts/linkedin_fetch.py` vía `.github/workflows/update-data.yml`. **No editar a mano** |
| JS | `<script>` inline al final de `index.html` | Helpers `$`, `$$`, `toast()`; `fetch("linkedin-data.json", {cache:"no-store"})` |
| CSS | `styles/styles.css` (~1340 líneas) | Tema oscuro con tokens `--colors-*`. El `<style>` de `index.html` (≈ líneas 1292–1447) **no es de la página**: está dentro de la plantilla JS del CV imprimible (hoja clara de dos columnas) y debe quedarse ahí |
| Fuentes | Google Fonts: Rajdhani (UI) + VT323 (acentos retro) | |
| Tema | `<html data-theme="dark">` | Tokens `--colors-*` referenciados en el HTML pero sin definición central |

### Deuda conocida (resolver antes de añadir funciones)
1. ~~CSS sin dueño~~ Resuelto: el CSS vive en `styles/styles.css` con `<link>` relativo. No volver a meter estilos de la página en `index.html`.
2. **CV imprimible.** Su CSS inline es independiente del tema oscuro; no mezclar clases (`.page` existe en ambos: en la web es la sección, en el CV es la hoja). Si se refactoriza, prefijar las del CV (`cv-page`, `cv-left`).
3. **Identidad.** El nombre definitivo es **Andrés Sánchez**. «César Reyes» viene del repo clonado como origen y no debe aparecer. Quedan por actualizar con datos reales: el email de contacto (`EMAIL` en `index.html`), `PUBLIC_ID` en `scripts/linkedin_fetch.py` y el contenido de `linkedin-data.json`, que hoy es el perfil de César.
4. **Tokens sin definir.** Declarar todas las `--colors-*` usadas (p. ej. `--colors-tertiary--500`) en un único `:root`.
5. **Estilos inline** (`style="…"`, ~40) → pasar a clases.
6. `js/background.py` es un prototipo de Pygame, no forma parte de la web. Moverlo fuera o documentarlo.

## 2. Estructura objetivo

```
index.html          marcado + contenido; sin CSS ni lógica larga
styles/styles.css   tokens, base, layout, componentes (en ese orden)
js/app.js           navegación, búsqueda, atajos, carga de datos
js/                 un archivo por módulo si crece (memento.js, instagram.js…)
assets/             imágenes, íconos, CV en PDF
scripts/            solo Python de datos (CI)
```
Sin bundler ni framework: ES modules nativos (`<script type="module">`). Una dependencia nueva necesita justificación escrita.

## 3. Reglas de código

- **HTML semántico.** `header`, `nav`, `main`, `section` con `h2`, `ul` para listas. Un solo `h1` (el nombre en `about`). Niveles de encabezado sin saltos.
- **CSS:** clases en BEM (`block__elem--mod`), nada de selectores por id ni `!important`. Especificidad plana: una clase por selector. Espaciado y color siempre con variables.
- **Tokens en `:root`** en tres grupos: color, tipografía/escala, espaciado/radio/sombra. Prohibido un hex o px suelto fuera de `:root` salvo en canvas.
- **JS:** `const`/`let`, funciones pequeñas, sin globals nuevos. Datos del DOM con `textContent`; `innerHTML` solo con contenido propio y escapado, **nunca** con texto de `linkedin-data.json`.
- **Datos:** el JSON puede traer campos vacíos (`summary: ""`) o duplicados (skills repetidas). El render debe tolerar vacío y esconder el bloque en vez de mostrar «—» o «Cargando…» para siempre.
- **Secretos:** jamás credenciales en el repo. Local usa `.env` (ver `.env.example`); CI usa secrets.
- **Rutas relativas** siempre (el sitio vive en GitHub Pages).

## 4. Reglas de UX

1. **Una pregunta por sección.** Cada sección responde algo concreto: quién eres (about), con qué trabajas (stack), dónde has trabajado (experience), qué has hecho (projects), cómo contactarte (contact). Si una sección no responde nada, se elimina.
2. **Orden por valor para quien contrata:** about → projects → experience → stack → education/certs → contact. Instagram y Spotify son personalidad: van al final del rail y nunca antes de los proyectos.
3. **Navegación predecible.** El rail izquierdo es la única navegación principal. Cada botón muestra su atajo numérico. Cambiar de sección actualiza el hash de la URL (`#projects`) para poder compartir enlaces y usar «atrás».
4. **Contacto en dos clics como máximo** desde cualquier sección (botón fijo en el header o atajo).
5. **Teclado completo.** Todo lo que hace el ratón lo hace el teclado. Los atajos no se activan al escribir en `input`/`textarea`. La pista `hint-pill` se oculta en móvil, donde no hay teclado.
6. **Búsqueda (`#search`)** filtra skills y proyectos al escribir, resalta coincidencias y muestra un estado vacío con acción («Sin resultados para "x". Borrar búsqueda»).
7. **Estados siempre definidos:** cargando (esqueleto, no texto «Cargando…»), vacío, error de red (qué falló y cómo reintentar) y éxito. Los toasts usan el mismo verbo que el botón que los dispara («Copiado» tras «Copiar»).
8. **Proyectos con evidencia:** título, qué problema resuelve, stack, resultado medible si existe y un enlace verificable (repo o demo). Sin descripciones genéricas.
9. **Contenido de terceros (Instagram, Spotify)** carga bajo demanda al abrir su sección, nunca en la carga inicial.
10. **Texto:** frases cortas, voz activa, minúsculas tras la primera letra, sin relleno. Botones = verbo + objeto («Descargar CV», no «Enviar»).

## 5. Reglas de UI

### Dirección visual
Estética de **consola de datos / HUD retro** sobre fondo oscuro: ya está en la base (Rajdhani técnica, VT323 de terminal, acentos cian tipo `rgba(43,228,234,…)`). Es la identidad; se refina, no se reemplaza por «portafolio genérico».

- **Un solo elemento memorable por vista.** En `about` es el nombre en grande con tratamiento tipográfico propio. El resto es sobrio y disciplinado.
- **Paleta cerrada (definir como tokens):** fondo oscuro, superficie elevada, texto principal, texto atenuado, **un** acento primario (cian actual), **un** acento secundario para estados (éxito/aviso/error). Nada más. Prohibido añadir gradientes decorativos y el azul `#2563eb` del bloque claro.
- **Contraste:** texto normal ≥ 4.5:1, texto grande y bordes de controles ≥ 3:1. El atenuado nunca por debajo de eso.
- **Tipografía:** Rajdhani para UI y títulos, VT323 solo para datos cortos (atajos, fechas, métricas), nunca párrafos. Escala fija: 12 / 14 / 16 / 20 / 28 / 44 px (rem). Cuerpo ≥ 16 px, interlineado 1.5, líneas ≤ 70 caracteres.
- **Sin recursos de plantilla:** nada de etiquetas en mayúsculas sobre cada título, numeración 01/02/03 donde no hay secuencia (solo la línea de tiempo de experiencia/educación lo es), ni un énfasis de una sola palabra en cada título.
- **Estructura con significado:** bordes y divisores marcan jerarquía real (agrupan, separan estado activo); no se ponen por decorar. Un radio de borde por nivel (controles, tarjetas, modales), no uno para todo.
- **Layout:** rejilla de 8 px. Rail fijo de ancho constante a la izquierda, contenido con `max-width` ~ 960 px alineado a la izquierda. Texto alineado a la izquierda siempre; centrado solo en el hero si aporta.
- **Chips y listas** (`chip-list`): deduplicar, ordenar por relevancia y limitar a ~12 visibles con «Ver más».
- **Íconos/emoji:** el emoji del hero (💼 📍 ⚡) se sustituye por SVG inline coherentes o se elimina; no mezclar estilos.

### Movimiento
- Un único momento orquestado: la entrada del hero al cargar. Nada de fade-in en cada sección ni hover en cada tarjeta.
- Movimiento que responde a una acción (cambiar de sección, abrir un popover, copiar) sí: 150–250 ms, `ease-out`, y solo `opacity`/`transform`.
- `prefers-reduced-motion: reduce` desactiva todo lo anterior y los fondos animados.
- El canvas de fondo / memento no puede bloquear la interacción ni bajar de 60 fps en un móvil medio; pausar si la pestaña no está visible.

### Responsive y accesibilidad (mínimo exigible)
- Probar a 360, 768, 1280 y 1920 px. Sin scroll horizontal.
- **< 900 px:** el rail pasa a barra inferior o menú; las secciones se apilan.
- **Foco visible** en todo control (`:focus-visible`, contorno de 2 px con el acento). Mantener el enlace «Saltar al contenido».
- Áreas táctiles ≥ 44 × 44 px. `aria-label` en botones solo-ícono, `aria-current="page"` en la sección activa, `aria-live="polite"` en el toast.
- Popovers/modales cierran con `Esc`, devuelven el foco al disparador y atrapan el foco mientras están abiertos.
- Imágenes con `alt` real (o `alt=""` si son decorativas), `width`/`height` definidos y `loading="lazy"`.

## 6. SEO y rendimiento
- `<title>` y `description` únicos con el nombre definitivo; añadir Open Graph (`og:title`, `og:description`, `og:image`) y `canonical` con el dominio del `CNAME`.
- Un solo `preconnect` por origen; `font-display: swap`; cargar solo los pesos usados.
- Peso objetivo de la primera carga < 300 KB sin contar embeds.
- `ads.txt` permanece en la raíz; no tocar sin motivo.

## 7. Flujo de trabajo
- Antes de cambiar la UI, abrir `index.html` en el navegador y comprobar las 9 secciones, los 3 popovers y el modo móvil. Si no puedes verlo renderizado, dilo en vez de afirmar que funciona.
- Cambios pequeños y de un solo propósito por commit. Mensajes en español, en imperativo.
- `linkedin-data.json` solo lo toca el workflow; los commits automáticos llevan `[skip ci]`.
- No introducir contenido inventado (cargos, métricas, certificados). Si falta un dato, dejar el campo vacío y avisar.

### Commits y pull requests
- **Nunca push directo a `master`/`main`.** Cada push a esas ramas ejecuta el workflow `update-data.yml`, que **sobrescribe `linkedin-data.json`** con el perfil de `PUBLIC_ID`. Mientras ese ID no sea el de Andrés, un push a `master` destruye los datos propios.
- Trabajar en ramas (`feat/…`, `fix/…`, `chore/…`). Los pushes a ramas no disparan el workflow.
- **Se hace commit** al terminar una unidad coherente y verificada (se vio renderizada). **Se abre pull request** cuando el cambio toca `index.html`, `styles/styles.css`, `scripts/` o `.github/`, o cuando cambia datos de contacto/enlaces públicos. Para cambios solo de `CLAUDE.md` o de documentación basta commit en rama.
- Un PR = un propósito. Descripción con: qué cambia, cómo se comprobó (viewport y secciones vistas) y riesgos conocidos.
- **No se hace merge sin que Andrés lo apruebe.** Claude abre el PR y se detiene.
- Antes de pedir merge, comprobar que `PUBLIC_ID` apunta al perfil de Andrés o que el workflow está desactivado.

## 8. Orden de trabajo recomendado
1. Sanear la base: mover CSS a `styles/styles.css`, arreglar el `<link>`, unificar identidad y tokens (sección 1).
2. Extraer el JS a `js/app.js` sin cambiar comportamiento.
3. Hash en la URL, estados vacío/carga/error, búsqueda con resaltado.
4. Rediseñar `about` (hero) y `projects` con evidencia real.
5. Responsive móvil, accesibilidad y reduced-motion.
6. SEO, Open Graph y rendimiento.
