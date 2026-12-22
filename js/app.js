// Portafolio de Andrés Sánchez: navegación, popovers, búsqueda y carga de datos.
// Se carga como módulo (<script type="module">); sin globals.

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const toastEl = $("#toast");
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-on");
  window.clearTimeout(toastEl._t);
  toastEl._t = window.setTimeout(() => toastEl.classList.remove("is-on"), 1400);
}

function seed() {
  const s = crypto?.getRandomValues ? crypto.getRandomValues(new Uint8Array(16)) : null;
  if (!s) return "d869db7f-e62f-b07c-25a0-403e-caea5503";
  return Array.from(s)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
$("#seed").textContent = seed();
$("#year").textContent = new Date().getFullYear();

const LINKS = {
  linkedin: "https://www.linkedin.com/in/andressanchez1013",
  github: "https://github.com/FelipeSaCh",
  instagram: "https://www.instagram.com/felipe.s_ch/",
};

const EMAIL = "andresfsc234@gmail.com";

// ===== LinkedIn JSON fallback =====
const defaultSummary =
  "Ingeniero de software enfocado en automatizar procesos industriales y empresariales con Python, VBA y SAP.";

const fallback = {
  firstName: "Andrés Felipe",
  lastName: "Sánchez Chavarría",
  headline: "Ingeniero de Software | Automatización de procesos",
  location: "Medellín, Antioquia",
  publicProfileUrl: LINKS.linkedin,
  summary: defaultSummary,
};

async function loadLinkedIn() {
  try {
    const res = await fetch("linkedin-data.json", { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo cargar linkedin-data.json");
    const data = await res.json();
    return { ...fallback, ...data };
  } catch (e) {
    console.warn("LinkedIn JSON fallback:", e);
    return fallback;
  }
}

// ===== Router (solo una sección visible) =====
const stage = $("#stage");
const pages = $$("[data-page]");
const railButtons = $$("#rail button");

const sectionMeta = {
  about: "Quién soy y enfoque actual.",
  stack: "Skills y herramientas. El filtro aplica aquí.",
  experience: "Rol actual y trayectoria en planta.",
  projects: "Construcción de soluciones útiles y medibles.",
  education: "Formación base + especialización.",
  contact: "Contacto rápido vía Actions (U).",
  instagram: "Previsualización del perfil + link.",
};

function setRailActive(id) {
  railButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.go === id));
}

function setSnapshot(id) {
  const names = {
    about: "Sobre mí",
    stack: "Stack",
    experience: "Experiencia",
    projects: "Proyectos",
    education: "Educación",
    contact: "Contacto",
    instagram: "Instagram",
  };
  $("#current-section").textContent = names[id] || "—";
  $("#snapshot").textContent = sectionMeta[id] || "Vista rápida.";
}

function showGlitchPulse() {
  stage.classList.add("is-glitch");
  window.clearTimeout(stage._g);
  stage._g = window.setTimeout(() => stage.classList.remove("is-glitch"), 460);
}

function navigate(id, { pushHash = true } = {}) {
  const target = document.getElementById(id);
  if (!target) return;

  const current = pages.find((p) => p.classList.contains("is-active"));
  if (current && current.id === id) return;

  const run = () => {
    if (current) current.classList.remove("is-active");
    target.classList.add("is-active");
    setRailActive(id);
    setSnapshot(id);
    stage.scrollTop = 0;
  };

  showGlitchPulse();
  if (document.startViewTransition) document.startViewTransition(run);
  else run();

  if (pushHash) history.replaceState(null, "", `#${id}`);
}

railButtons.forEach((b) => b.addEventListener("click", () => navigate(b.dataset.go)));

// ===== Actions popover =====
const popActions = $("#actions");
$("#actions").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const act = btn.dataset.action;

  if (act === "linkedin") window.open(LINKS.linkedin, "_blank", "noreferrer");
  if (act === "github") window.open(LINKS.github, "_blank", "noreferrer");
  if (act === "instagram") window.open(LINKS.instagram, "_blank", "noreferrer");
  if (act === "cv") {
    const pop = $("#cv");
    pop.showPopover();
    hydrateCvPreview(); // siempre actualizado
  }

  if (act === "copy") {
    try {
      await navigator.clipboard.writeText(EMAIL);
      toast("EMAIL COPIADO");
    } catch {
      toast("NO SE PUDO COPIAR");
    }
  }

  if (act === "close") popActions.hidePopover();
});

// ===== Trayectoria en semanas =====
// Fechas del CV (mes de inicio y fin). Una fila por año y 52 columnas por fila.
const TL_START_YEAR = 2021;
const TL_PHASES = [
  { id: "uni", label: "Estudios de Ingeniería de Software", from: new Date(2021, 0, 1), to: new Date(2026, 8, 17) },
  { id: "intern", label: "Prácticas en Postobón", from: new Date(2025, 7, 1), to: new Date(2026, 1, 1) },
  { id: "job", label: "Trabajo en Florida Nueva", from: new Date(2026, 1, 1), to: null },
];
const popTimeline = $("#timeline");
const tlDate = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric" });
let tlGeometry = null;

popTimeline.addEventListener("click", (e) => {
  if (e.target.closest("[data-action='close-timeline']")) popTimeline.hidePopover();
});
$("#tl-go-experience").addEventListener("click", () => {
  popTimeline.hidePopover();
  navigate("experience");
});

function tlPhaseAt(day) {
  const inRange = (p) => day >= p.from && (!p.to || day < p.to);
  // La etapa más reciente tapa a las anteriores en la misma semana.
  return [...TL_PHASES].reverse().find(inRange) || null;
}

function tlWeekStart(year, col) {
  return new Date(year, 0, 1 + col * 7);
}

function drawTimeline() {
  const c = $("#tl-canvas");
  if (!c) return;
  const today = new Date();
  const rows = today.getFullYear() - TL_START_YEAR + 1;
  const cols = 52;
  const gapX = 1;
  const gapY = 3;
  const cssW = c.clientWidth || c.width;
  const cellW = Math.max(2, (cssW - gapX * (cols - 1)) / cols);
  const cellH = 10;
  const cssH = rows * cellH + (rows - 1) * gapY;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  c.style.height = `${cssH}px`;
  c.width = Math.floor(cssW * dpr);
  c.height = Math.floor(cssH * dpr);
  const ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const css = getComputedStyle(document.documentElement);
  const accent = css.getPropertyValue("--accent").trim() || "#2be4ea";
  const warm = css.getPropertyValue("--colors-tertiary--500").trim() || "#fed33f";
  const fills = { uni: [accent, 0.35], intern: [warm, 1], job: [accent, 1] };

  let weeks = 0;
  let work = 0;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const start = tlWeekStart(TL_START_YEAR + r, col);
      if (start > today || start < TL_PHASES[0].from) continue;
      const phase = tlPhaseAt(start);
      weeks++;
      if (phase && phase.id !== "uni") work++;
      const [color, alpha] = phase ? fills[phase.id] : ["#ffffff", 0.12];
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(col * (cellW + gapX)), r * (cellH + gapY), Math.max(1, Math.round(cellW)), cellH);
    }
  }
  ctx.globalAlpha = 1;
  tlGeometry = { cellW, cellH, gapX, gapY, rows, cols };
  $("#tl-weeks").textContent = String(weeks);
  $("#tl-work").textContent = String(work);
}

function describeTimelineCell(ev) {
  if (!tlGeometry) return;
  const c = $("#tl-canvas");
  const box = c.getBoundingClientRect();
  const { cellW, cellH, gapX, gapY, rows, cols } = tlGeometry;
  const col = Math.floor((ev.clientX - box.left) / (cellW + gapX));
  const row = Math.floor((ev.clientY - box.top) / (cellH + gapY));
  const detail = $("#tl-detail");
  if (col < 0 || col >= cols || row < 0 || row >= rows) return;
  const start = tlWeekStart(TL_START_YEAR + row, col);
  if (start > new Date() || start < TL_PHASES[0].from) {
    detail.textContent = "Sin datos para esa semana.";
    return;
  }
  const phase = tlPhaseAt(start);
  detail.textContent = `${tlDate.format(start)} · ${phase ? phase.label : "Sin etapa"}`;
}

const tlCanvas = $("#tl-canvas");
tlCanvas.addEventListener("pointermove", describeTimelineCell);
tlCanvas.addEventListener("pointerdown", describeTimelineCell);

function showEmpty(el, query, hasResults) {
  el.hidden = hasResults || !query.trim();
  el.querySelector("[data-query]").textContent = query.trim();
}

function filterProjects(query) {
  const q = query.trim().toLowerCase();
  const cards = $$("#projects-cards .item");
  cards.forEach((card) => {
    card.hidden = !!q && !card.textContent.toLowerCase().includes(q);
  });
  showEmpty($("#projects-empty"), query, cards.some((c) => !c.hidden));
}

function filterStack(query) {
  const q = query.trim().toLowerCase();
  const chips = $$("#stack .chip");
  chips.forEach((chip) => {
    chip.hidden = !!q && !chip.textContent.toLowerCase().includes(q);
  });
  $$("#stack .stack-group").forEach((g) => {
    g.hidden = !g.querySelector(".chip:not([hidden])");
  });
  showEmpty($("#stack-empty"), query, chips.some((c) => !c.hidden));
}

document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-clear-search]")) return;
  const input = $("#search");
  input.value = "";
  input.dispatchEvent(new Event("input"));
  input.focus();
});

// Search filter
$("#search").addEventListener("input", (e) => {
  const q = e.target.value || "";
  filterProjects(q);
  filterStack(q);
});

$("#contact-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(EMAIL);
    toast("CORREO COPIADO");
  } catch {
    toast("NO SE PUDO COPIAR");
  }
});

// Instagram helpers
function normalizeInstagramEmbedUrl(url) {
  // Instagram permite /embed para perfil
  // Si el /embed falla por políticas del navegador, igual dejamos fallback al link.
  const u = new URL(url);
  const path = u.pathname.replace(/\/+$/, "");
  // /felipe.s_ch
  return `https://www.instagram.com${path}/embed`;
}

function buildInstagramBlockquote(permalink) {
  // Embed oficial via script instagram embed.js (tiende a verse mejor y sin barras raras)
  // Si IG lo bloquea, el fallback link igual queda.
  const safe = permalink.split("?")[0];
  return `
      <blockquote class="instagram-media ig-embed"
        data-instgrm-permalink="${safe}"
        data-instgrm-version="14"
        >
      </blockquote>
    `;
}

function ensureInstagramEmbed() {
  const slot = $("#ig-embed-slot");
  const mini = $("#ig-embed-mini");
  if (!slot || !mini) return;

  // Opción A: embed script (mejor aspecto)
  slot.innerHTML = buildInstagramBlockquote(LINKS.instagram);
  mini.innerHTML = buildInstagramBlockquote(LINKS.instagram);

  // Forzar re-proceso del embed si el script ya cargó
  window.setTimeout(() => {
    if (window.instgrm?.Embeds?.process) {
      try {
        window.instgrm.Embeds.process();
      } catch { }
    } else {
      // Opción B: fallback a iframe /embed si script no está disponible
      const iframeA = document.createElement("iframe");
      iframeA.className = "embed-frame";
      iframeA.loading = "lazy";
      iframeA.allow = "clipboard-write; encrypted-media; fullscreen";
      iframeA.referrerPolicy = "no-referrer-when-downgrade";
      iframeA.src = normalizeInstagramEmbedUrl(LINKS.instagram);
      slot.innerHTML = "";
      slot.appendChild(iframeA);

      const iframeB = iframeA.cloneNode();
      iframeB.src = normalizeInstagramEmbedUrl(LINKS.instagram);
      mini.innerHTML = "";
      mini.appendChild(iframeB);
    }
  }, 350);
}

// CV: el PDF de assets/ es la única fuente
const CV_URL = "assets/cv-andres-sanchez.pdf";

function hydrateCvPreview() {
  const iframe = $("#cv-iframe");
  if (iframe && !iframe.getAttribute("src")) iframe.src = CV_URL;
}

// CV popover actions
const popCv = $("#cv");
$("#cv").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  if (btn.dataset.action === "close-cv") popCv.hidePopover();
});

$("#cv-print").addEventListener("click", () => {
  const w = window.open(CV_URL, "_blank", "noreferrer");
  if (!w) toast("POPUP BLOQUEADO");
});

// Keyboard shortcuts
window.addEventListener("keydown", (e) => {
  const map = {
    "1": "about",
    "2": "projects",
    "3": "experience",
    "4": "stack",
    "5": "education",
    "6": "contact",
    "7": "instagram",
  };

  if (map[e.key]) navigate(map[e.key]);

  if (e.key === "u" || e.key === "U") {
    const pop = $("#actions");
    pop.matches(":popover-open") ? pop.hidePopover() : pop.showPopover();
  }

  if (e.key === "t" || e.key === "T") {
    const pop = $("#timeline");
    pop.matches(":popover-open") ? pop.hidePopover() : pop.showPopover();
  }

  if (e.key === "c" || e.key === "C") {
    const pop = $("#cv");
    if (pop.matches(":popover-open")) pop.hidePopover();
    else {
      pop.showPopover();
      hydrateCvPreview();
    }
  }

  if (e.key === "/") {
    e.preventDefault();
    $("#search").focus();
  }

  if (e.key === "Escape") {
    if (popActions.matches(":popover-open")) popActions.hidePopover();
    if (popTimeline.matches(":popover-open")) popTimeline.hidePopover();
    if (popCv.matches(":popover-open")) popCv.hidePopover();
  }
});

// Instagram buttons
$("#open-instagram").addEventListener("click", () => window.open(LINKS.instagram, "_blank", "noreferrer"));

$("#copy-instagram").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(LINKS.instagram);
    toast("LINK COPIADO");
  } catch {
    toast("NO SE PUDO COPIAR");
  }
});

// Init
(async function init() {
  const data = await loadLinkedIn();

  $("#name").textContent = `${data.firstName || ""} ${data.lastName || ""}`.trim() || "Andrés Sánchez";
  $("#headline").textContent = (data.headline || "Ingeniero de Software | Automatización de procesos").replace(/junior/gi, "").trim();
  $("#location").textContent = data.location || "Colombia";

  const summary = (data.summary || "").trim();
  const box = $("#summary");
  box.replaceChildren(
    ...(summary || defaultSummary).split(/\n{2,}/).map((t) => {
      const p = document.createElement("p");
      p.textContent = t.trim();
      return p;
    })
  );

  if (data.publicProfileUrl) LINKS.linkedin = data.publicProfileUrl;



  // Social UI
  $("#ig-link-text").textContent = LINKS.instagram;

  ensureInstagramEmbed();

  const start = (location.hash || "#about").replace("#", "");
  navigate(start, { pushHash: false });

  drawTimeline();

  // Recalcular grid en resize y refrescar embeds
  window.addEventListener("resize", () => {
    drawTimeline();
    ensureInstagramEmbed();
  });

  // Cuando abras CV desde acciones/atajo, siempre armado con data actual.
  $("#cv").addEventListener("toggle", (ev) => {
    // toggle: true cuando se abre
    if (ev.newState === "open") hydrateCvPreview();
  });
})();
