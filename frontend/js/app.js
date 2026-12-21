const main = document.querySelector("main");
const { rooms, time } = Nexus;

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

function routePanel() {
  return `<aside class="route-panel" aria-label="Ruta de las pruebas">
    <div class="terminal-head"><span><b class="ticks" aria-hidden="true">///</b> PLANO DE ACCESO</span><span>NR—03</span></div>
    <div class="map-grid"><ol class="route-list">${rooms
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
    <th scope="row">${escapeText(row.name)}</th><td class="clock">${time(row.total)}</td>
    <td class="fine">${row.penalty ? "+" + time(row.penalty) : "00:00"}</td></tr>`,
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
    "Supera las tres salas",
    "Resuelve cada prueba para abrir la siguiente. El reloj sigue en marcha entre salas.",
  ],
  [
    "Decide cuándo pedir ayuda",
    "Cada sala ofrece una pista. Consultarla suma un minuto al tiempo final una sola vez.",
  ],
];

function home() {
  return `<section class="hero"><div class="hero-copy">
    <p class="eyebrow"><span class="short-line"></span> ESCAPE ROOM COOPERATIVO</p>
    <h1 class="wordmark">NEXUS <em>ROOM</em></h1>
    <p class="lead">Tres salas separan a tu equipo de la salida. Descifrad las señales, activad el núcleo y escapad en el menor tiempo posible.</p>
    <div class="actions"><a class="btn primary" href="#equipo">${Nexus.active?.() ? "Continuar partida" : "Iniciar partida"} <span aria-hidden="true">→</span></a><a class="btn secondary" href="#ranking">Ver ranking</a></div>
  </div>${routePanel()}</section>
  <div class="metrics"><div><strong>03</strong><span>Salas<br>consecutivas</span></div><div><strong>01</strong><span>Pista<br>por sala</span></div><div><strong>+60<small>s</small></strong><span>Penalización<br>por pista</span></div></div>
  <div class="home-bottom"><section class="card"><p class="eyebrow violet">REGLAMENTO</p><h2>Protocolo de juego</h2>
    <ul class="brief-rules">${rules.map((r) => `<li>${r[0]}</li>`).join("")}</ul><a class="text-link" href="#protocolo">Leer protocolo <span aria-hidden="true">→</span></a></section>
  <section class="card"><p class="eyebrow violet">CLASIFICACIÓN DE EJEMPLO</p><h2>Mejores tiempos</h2>${rankingTable(getRanking().slice(0, 3))}<a class="text-link" href="#ranking">Ranking completo <span aria-hidden="true">→</span></a></section></div>`;
}

function getRanking() {
  return Nexus.getRanking?.() || Nexus.ranking;
}

function pageHeading(label, title, description) {
  return `<header class="page-head"><p class="eyebrow"><span class="short-line"></span>${label}</p><h1>${title}</h1><p class="lead">${description}</p></header>`;
}

function ranking() {
  return (
    pageHeading(
      "REGISTRO DE ESCAPES",
      "Ranking",
      "Los diez mejores tiempos de la simulación, con las penalizaciones incluidas.",
    ) +
    `<section class="card wide">${rankingTable(getRanking())}</section><a class="back" href="#inicio">← Volver al inicio</a>`
  );
}

function protocol() {
  return (
    pageHeading(
      "ANTES DE ENTRAR",
      "Protocolo de juego",
      "Una partida por equipo, tres salas en orden y un reloj compartido.",
    ) +
    `<ol class="protocol">${rules.map((r, i) => `<li class="card"><span class="protocol-n">0${i + 1}</span><div><h2>${r[0]}</h2><p>${r[1]}</p></div></li>`).join("")}</ol>
    <a class="btn primary" href="#equipo">${Nexus.active?.() ? "Continuar partida" : "Iniciar partida"} <span aria-hidden="true">→</span></a>`
  );
}

function renderPage(moveFocus = true) {
  const route = location.hash.slice(1) || "inicio";
  const pages = {
    inicio: home,
    ranking,
    protocolo: protocol,
    ...Nexus.gamePages,
  };
  const page = Object.hasOwn(pages, route) ? route : "inicio";
  main.innerHTML = pages[page]();
  document.querySelectorAll("nav a").forEach((link) => {
    if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.title =
    (main.querySelector("h1")?.textContent.trim() || "Inicio") +
    " · NEXUS ROOM";
  Nexus.bindGame?.();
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
