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

function routePanel(adventure) {
  return `<aside class="route-panel" aria-label="Ruta de las pruebas">
    <div class="terminal-head"><span><b class="ticks" aria-hidden="true">///</b> PLANO DE ACCESO</span><span>${adventure.rooms.length} SALAS</span></div>
    <div class="map-grid"><ol class="route-list">${adventure.rooms
      .map(
        (room) => `
      <li><span class="node">${room.id}</span><div><small>SALA ${room.id}</small><strong>${room.name}</strong></div></li>`,
      )
      .join("")}</ol></div>
    <div class="terminal-foot"><span class="dot"></span> RECORRIDO SECUENCIAL</div>
  </aside>`;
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

function adventureMenu() {
  return `<section class="route-panel adventure-menu" aria-labelledby="menu-title">
    <div class="terminal-head"><h2 id="menu-title">Elige tu escape room</h2></div>
    <ul class="map-grid adventure-list">${adventures
      .map((a) => {
        const session = Nexus.api.saved(a.id);
        const action =
          session && !session.completed
            ? session.room
              ? "Continuar · Sala " + session.room
              : "Continuar"
            : a.rooms.length + " salas";
        return `<li><a href="#equipo/${a.id}" class="choice theme-${a.id}">
        <img class="choice-photo" src="assets/images/${a.id}-480.jpg" alt="" width="480" height="270">
        <span><small>${a.genre}</small><strong>${a.name}</strong></span>
        <span class="choice-action">${action} <b aria-hidden="true">→</b></span></a></li>`;
      })
      .join("")}</ul>
  </section>`;
}

function home() {
  return `<section class="hero"><div class="hero-copy">
    <p class="eyebrow"><span class="short-line"></span> ESCAPE ROOM COOPERATIVO</p>
    <h1 class="wordmark">NEXUS <em>ROOM</em></h1>
    <p class="lead">Escapa de una instalación secreta, gánate un contrato o resuelve un asesinato entre bastidores. Elige la historia que jugará tu equipo.</p>
    <div class="actions"><a class="btn primary" href="#protocolo">Cómo jugar <span aria-hidden="true">→</span></a><a class="btn secondary" href="#ranking">Ver ranking</a></div>
  </div>${adventureMenu()}</section>
  <div class="metrics"><div><strong>03</strong><span>Aventuras<br>disponibles</span></div><div><strong>01</strong><span>Pista<br>por sala</span></div><div><strong>+60<small>s</small></strong><span>Penalización<br>por pista</span></div></div>
  <div class="home-bottom"><section class="card"><p class="eyebrow violet">REGLAMENTO</p><h2>Protocolo de juego</h2>
    <ul class="brief-rules">${rules.map((r) => `<li>${r[0]}</li>`).join("")}</ul><a class="text-link" href="#protocolo">Leer protocolo <span aria-hidden="true">→</span></a></section>
  <section class="card"><p class="eyebrow violet">CLASIFICACIÓN</p><h2>Récords de La instalación</h2><div data-ranking role="status">Cargando tiempos…</div><a class="text-link" href="#ranking">Ranking completo <span aria-hidden="true">→</span></a></section></div>`;
}

function pageHeading(label, title, description, adventure) {
  const copy = `<p class="eyebrow"><span class="short-line"></span>${label}</p><h1>${title}</h1><p class="lead">${description}</p>`;
  if (!adventure) return `<header class="page-head">${copy}</header>`;
  const path = "assets/images/" + adventure.id;
  return `<header class="page-head scene-head">
    <img class="scene-photo" src="${path}-1440.jpg" srcset="${path}-480.jpg 480w, ${path}-1440.jpg 1440w"
      sizes="(max-width: 680px) 100vw, (max-width: 1200px) 52vw, 640px" width="1440" height="810" alt="${adventure.sceneAlt}">
    <div class="scene-copy">${copy}</div></header>`;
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

async function loadRanking(container, id, limit) {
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
  if (container)
    loadRanking(
      container,
      page === "inicio" ? adventures[0].id : adventure.id,
      page === "inicio" ? 3 : 10,
    );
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
