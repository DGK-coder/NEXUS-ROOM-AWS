(() => {
  let clockInterval;
  let clearedRoom = null;

  function teamView(adventure) {
    const demo = Nexus.demoFor(adventure);
    if (demo.active()) return roomView(adventure);
    return (
      pageHeading(
        adventure.name.toUpperCase(),
        "Forma tu equipo",
        adventure.intro,
        adventure,
      ) +
      `<div class="game-layout"><section class="card"><form id="team-form">
        <label for="team-name">Nombre del equipo</label>
        <input id="team-name" name="name" required maxlength="32" autocomplete="off" placeholder="Ej. Vector Azul" aria-describedby="name-help">
        <p class="helper" id="name-help">Hasta 32 caracteres. El reloj comienza al entrar.</p>
        <button class="btn primary">Empezar aventura <span aria-hidden="true">→</span></button>
      </form></section>${routePanel(adventure)}</div><a class="back" href="#inicio">← Elegir otra aventura</a>`
    );
  }

  function progress(s, adventure) {
    const demo = Nexus.demoFor(adventure);
    return `<aside class="card progress"><p class="eyebrow violet">EQUIPO</p><h2>${escapeText(s.name)}</h2>
      <dl class="telemetry"><div><dt>Tiempo en sala y en tránsito</dt><dd class="live-clock" data-clock>${Nexus.time(demo.times(s).elapsed)}</dd></div>
      <div><dt>Penalizaciones</dt><dd class="penalty" data-penalty>+${Nexus.time(demo.times(s).penalty)}</dd></div></dl>
      <h3>Progreso del equipo</h3><ol class="steps">${adventure.rooms
        .map((r, i) => {
          const status =
            i < s.solved
              ? "Completada"
              : i === s.solved
                ? "En curso"
                : "Bloqueada";
          return `<li class="step-${i < s.solved ? "done" : i === s.solved ? "on" : "off"}"><b>${r.id}</b><span>${r.name}<small>${status}</small></span></li>`;
        })
        .join("")}</ol></aside>`;
  }

  function roomView(adventure) {
    const demo = Nexus.demoFor(adventure);
    const s = demo.session();
    if (!s) return teamView(adventure);
    if (s.completedAt) return victory(adventure);
    if (
      clearedRoom?.teamId === s.teamId &&
      clearedRoom.index === s.solved - 1
    ) {
      return (
        pageHeading(
          "ACCESO CONCEDIDO",
          "Prueba completada",
          "El equipo ha desbloqueado la siguiente sala.",
          adventure,
        ) +
        `<div class="game-layout"><section class="card success"><p class="eyebrow">SALA ${adventure.rooms[s.solved].id} DISPONIBLE</p>
        <h2>${adventure.rooms[s.solved].name}</h2><button class="btn primary" id="next-room">Entrar en la sala <span aria-hidden="true">→</span></button></section>${progress(s, adventure)}</div>`
      );
    }
    const r = adventure.rooms[s.solved];
    const hinted = s.hints.includes(s.solved);
    return (
      pageHeading(
        adventure.name.toUpperCase() +
          " · SALA " +
          r.id +
          " / " +
          String(adventure.rooms.length).padStart(2, "0"),
        r.name,
        r.scene,
        adventure,
      ) +
      `<div class="game-layout"><section class="card puzzle" data-room="${s.solved}">
        <p class="eyebrow violet">${r.type.toUpperCase()}</p>
        <div class="signals" aria-label="Registro de la sala">${r.signals.map((v) => `<span>${v}</span>`).join("")}</div>
        <form id="answer-form"><label for="answer">${r.question}</label>
          <input id="answer" name="answer" required maxlength="120" autocomplete="off" placeholder="Escribe tu respuesta" aria-describedby="demo-help">
          <div class="demo-setting"><label for="verdict">Resultado simulado</label><select id="verdict"><option value="accept">Respuesta aceptada</option><option value="reject">Respuesta rechazada</option></select></div>
          <p class="helper" id="demo-help">Introduce cualquier respuesta y elige qué resultado quieres probar.</p>
          <p id="feedback" role="status"></p><div class="actions"><button class="btn primary">Comprobar respuesta</button>
          <button type="button" class="btn secondary" id="hint" aria-controls="hint-text" aria-expanded="${hinted}">${hinted ? "Pista consultada" : "Solicitar pista (+60 s)"}</button></div>
        </form><p id="hint-text" class="hint" ${hinted ? "" : "hidden"}><strong>Pista</strong> ${r.hint}</p>
      </section>${progress(s, adventure)}</div>`
    );
  }

  function victory(adventure) {
    const demo = Nexus.demoFor(adventure);
    const s = demo.session();
    if (!s?.completedAt) return s ? roomView(adventure) : teamView(adventure);
    const t = demo.times(s);
    return (
      pageHeading(
        adventure.name.toUpperCase() +
          " · " +
          s.solved +
          " / " +
          adventure.rooms.length,
        adventure.win,
        escapeText(s.name) + " · " + adventure.ending,
        adventure,
      ) +
      `<section class="card result"><p class="eyebrow">TIEMPO FINAL DE DEMOSTRACIÓN</p><strong class="result-time">${Nexus.time(t.total)}</strong>
        <dl class="breakdown"><div><dt>Tiempo empleado</dt><dd>${Nexus.time(t.elapsed)}</dd></div>
        <div><dt>Penalizaciones por pistas</dt><dd>+${Nexus.time(t.penalty)}</dd></div></dl>
        <div class="actions"><a href="#ranking/${adventure.id}" class="btn primary">Ver ranking <span aria-hidden="true">→</span></a><a href="#inicio" class="btn secondary">Elegir otra aventura</a></div>
      </section>`
    );
  }

  function bindGame(adventure) {
    const demo = Nexus.demoFor(adventure);
    clearInterval(clockInterval);
    const clock = main.querySelector("[data-clock]");
    if (clock) {
      const session = demo.session();
      clockInterval = setInterval(() => {
        clock.textContent = Nexus.time(demo.times(session).elapsed);
      }, 500);
    }

    main.querySelector("#team-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = event.target.elements.name;
      if (!input.value.trim()) {
        input.setCustomValidity("Introduce el nombre del equipo.");
        input.reportValidity();
        return;
      }
      demo.create(input.value.trim());
      clearedRoom = null;
      goTo("sala/" + adventure.id);
    });

    main
      .querySelectorAll("input")
      .forEach((input) =>
        input.addEventListener("input", () => input.setCustomValidity("")),
      );
    main.querySelector("#next-room")?.addEventListener("click", () => {
      clearedRoom = null;
      goTo("sala/" + adventure.id);
    });

    const puzzle = main.querySelector("[data-room]");
    if (!puzzle) return;
    const index = Number(puzzle.dataset.room);
    const hintButton = main.querySelector("#hint");
    hintButton.addEventListener("click", () => {
      demo.hint(index);
      hintButton.textContent = "Pista consultada";
      hintButton.setAttribute("aria-expanded", "true");
      const hintText = main.querySelector("#hint-text");
      hintText.hidden = false;
      hintText.tabIndex = -1;
      hintText.focus();
      main.querySelector("[data-penalty]").textContent =
        "+" + Nexus.time(demo.times(demo.session()).penalty);
    });

    main.querySelector("#answer-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = event.target.elements.answer;
      if (!input.value.trim()) {
        input.setCustomValidity(
          "Introduce una respuesta para probar la validación.",
        );
        input.reportValidity();
        return;
      }
      if (main.querySelector("#verdict").value === "reject") {
        main.querySelector("#feedback").textContent =
          "Respuesta rechazada en la simulación. Puedes volver a intentarlo.";
        input.focus();
        return;
      }
      demo.advance(index);
      const s = demo.session();
      clearedRoom = { teamId: s.teamId, index };
      goTo((s.completedAt ? "victoria/" : "sala/") + adventure.id);
    });
  }

  function goTo(route) {
    if (location.hash === "#" + route) renderPage();
    else location.hash = route;
  }

  Nexus.gamePages = { equipo: teamView, sala: roomView, victoria: victory };
  Nexus.bindGame = bindGame;
})();
