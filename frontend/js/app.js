const main = document.querySelector("main");
const { adventures, time } = Nexus;

function escapeText(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

function rankingRows(rows) {
  return rows
    .map(
      (row, i) => `<tr>
    <td><span class="place place-${i + 1}">${String(i + 1).padStart(2, "0")}</span></td>
    <th scope="row">${escapeText(row.name)}</th><td class="clock">${time(row.totalSeconds)}</td>
    <td class="fine">${row.penaltySeconds ? "+" + time(row.penaltySeconds) : "00:00"}</td></tr>`,
    )
    .join("");
}

function rankingTable(rows) {
  return `<table aria-label="Clasificación por tiempo final"><thead><tr><th>Pos.</th><th>Equipo</th><th>Tiempo final</th><th>Penalización</th></tr></thead><tbody>${rankingRows(rows)}</tbody></table>`;
}

const rules = [
  [
    "Forma tu equipo",
    "Elegid un nombre. El cronómetro empieza al entrar en la primera sala.",
  ],
  [
    "Supera las salas en orden",
    "Resuelve cada prueba para abrir la siguiente. El reloj sigue en marcha entre salas.",
  ],
  [
    "Decide cuándo pedir ayuda",
    "Cada sala ofrece una pista. Consultarla suma un minuto al tiempo final una sola vez.",
  ],
];

function home() {
  const summaries = {
    nexus: "Descifra las señales y abre la compuerta del laboratorio.",
    junior: "La IA va a ocupar tu puesto. Sal de la oficina con tu contrato.",
    meridiano: "Reconstruye el asesinato de la directora de un teatro.",
  };
  return `<header class="lobby">
    <div><p class="eyebrow">Escape room cooperativo</p>
    <h1>Elige tu <em>aventura</em></h1></div>
    <a class="text-link" href="#protocolo">Cómo jugar <span aria-hidden="true">↗</span></a>
    </header>
    <ul class="posters">${adventures
      .map((a) => {
        const session = Nexus.api.saved(a.id);
        const resume = session && !session.completed;
        const action = resume
          ? session.room
            ? "Continuar · Sala " + session.room
            : "Continuar"
          : "Entrar";
        return `<li><a href="#equipo/${a.id}" class="choice theme-${a.id}">
        <img src="assets/images/${a.id}-1440.jpg" alt="${a.sceneAlt}">
        <span class="room-count">${a.rooms.length} salas</span>
        <div class="poster-copy"><small>${a.genre}</small>
        <h2>${a.name}</h2><p>${summaries[a.id]}</p>
        <span class="choice-action">${action} <b aria-hidden="true">→</b></span></div>
        </a></li>`;
      })
      .join("")}</ul>
    <div class="lobby-foot"><span>Una pista por sala <b>+60 s</b></span><a class="text-link" href="#ranking">Ver ranking <span aria-hidden="true">→</span></a></div>
    <section class="records"><h2>Récords de La instalación</h2><div data-ranking role="status">Cargando tiempos…</div></section>`;
}

function pageHeading(label, title, description) {
  const scene = title === "Ranking" ? "exterior" : "protocolo";
  return `<header class="page-head"><img src="assets/images/escenas/${scene}.jpg" alt="">
    <div><p class="eyebrow">${label}</p><h1>${title}</h1><p class="lead">${description}</p></div></header>`;
}

function ranking(adventure) {
  return (
    pageHeading(
      "REGISTRO DE ESCAPES",
      "Ranking",
      "Los mejores tiempos de cada aventura, con las penalizaciones incluidas.",
    ) +
    `<nav class="ranking-tabs" aria-label="Clasificación por aventura">${adventures
      .map(
        (a) =>
          `<a href="#ranking/${a.id}" ${a === adventure ? 'aria-current="page"' : ""}>${a.name}</a>`,
      )
      .join(
        "",
      )}</nav><section class="card wide"><h2>${adventure.name}</h2><div data-ranking role="status">Cargando tiempos…</div></section><a class="back" href="#inicio">← Volver al inicio</a>`
  );
}

function protocol() {
  return (
    pageHeading(
      "ANTES DE ENTRAR",
      "Protocolo de juego",
      "Elegid una aventura y un nombre de equipo. Cada recorrido tiene su propio reloj y su propia clasificación.",
    ) +
    `<ol class="protocol">${rules.map((r, i) => `<li class="card"><span class="protocol-n">0${i + 1}</span><div><h2>${r[0]}</h2><p>${r[1]}</p></div></li>`).join("")}</ol>
    <a class="btn primary" href="#inicio">Elegir aventura <span aria-hidden="true">→</span></a>`
  );
}

async function loadRanking(container, id, limit = 10) {
  try {
    const { ranking } = await Nexus.api.rank(id);
    container.innerHTML = ranking.length
      ? rankingTable(ranking.slice(0, limit))
      : "Aún no hay equipos que hayan terminado esta aventura.";
  } catch {
    container.innerHTML =
      'No se pudo cargar el ranking. <button class="btn secondary">Reintentar</button>';
    container.querySelector("button").onclick = () =>
      loadRanking(container, id, limit);
  }
}

let navigation = 0;
async function renderPage(moveFocus = true) {
  if (location.protocol === "file:") {
    main.innerHTML = `<section class="card"><h1>NEXUS ROOM</h1>
      <p class="lead">Abre el juego desde el servidor local para conectarte a la API de partidas.</p>
      <div class="actions"><a class="btn primary" href="http://127.0.0.1:8000/">Abrir el juego</a></div></section>`;
    return;
  }
  const turn = ++navigation;
  Nexus.stopClock();
  const [route, adventureId] = location.hash.slice(1).split("/");
  const adventure =
    adventures.find((a) => a.id === adventureId) || adventures[0];
  const pages = {
    inicio: home,
    ranking,
    protocolo: protocol,
    ...Nexus.gamePages,
  };
  const page = Object.hasOwn(pages, route) ? route : "inicio";
  main.dataset.theme = Object.hasOwn(Nexus.gamePages, page) ? adventure.id : "";
  let session = null;
  if (Object.hasOwn(Nexus.gamePages, page)) {
    main.innerHTML = '<p role="status">Consultando la partida…</p>';
    try {
      session = await Nexus.api.restore(adventure.id);
    } catch (error) {
      if (turn !== navigation) return;
      main.innerHTML = `<p role="alert">${escapeText(error.message)}</p><button class="btn primary">Reintentar</button>`;
      main.querySelector("button").onclick = () => renderPage();
      return;
    }
    if (turn !== navigation) return;
  }
  main.innerHTML = pages[page](adventure, session);
  const container = main.querySelector("[data-ranking]");
  if (container) {
    if (page === "inicio") loadRanking(container, adventures[0].id, 3);
    else loadRanking(container, adventure.id);
  }
  document.querySelectorAll(".bar nav a").forEach((link) => {
    const target = link.hash.split("/")[0];
    if (target === "#ranking") link.hash = "#ranking/" + adventure.id;
    if (target === "#" + page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.title =
    (main.querySelector("h1")?.textContent.trim() || "Inicio") +
    " · NEXUS ROOM";
  Nexus.bindGame(adventure, session);
  if (moveFocus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});

window.addEventListener("hashchange", () => renderPage());
renderPage(false);
