(() => {
  let clockInterval;
  let clearedRoom = null;

  function teamView(adventure, s) {
    if (s && !s.completed) return roomView(adventure, s);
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
    return `<aside class="card progress"><p class="eyebrow violet">EQUIPO</p><h2>${escapeText(s.name)}</h2>
      <dl class="telemetry"><div><dt>Tiempo en sala y en tránsito</dt><dd class="live-clock" data-clock>${Nexus.time(elapsed(s))}</dd></div>
      <div><dt>Penalizaciones</dt><dd class="penalty" data-penalty>+${Nexus.time(s.penaltySeconds)}</dd></div></dl>
      <h3>Progreso del equipo</h3><ol class="steps">${adventure.rooms
        .map((r, i) => {
          const status =
            i < s.solvedPuzzles.length
              ? "Completada"
              : i === s.solvedPuzzles.length
                ? "En curso"
                : "Bloqueada";
          return `<li class="step-${i < s.solvedPuzzles.length ? "done" : i === s.solvedPuzzles.length ? "on" : "off"}"><b>${r.id}</b><span>${r.name}<small>${status}</small></span></li>`;
        })
        .join("")}</ol></aside>`;
  }

  function roomView(adventure, s) {
    if (!s) return teamView(adventure, s);
    if (s.completed) return victory(adventure, s);
    if (
      clearedRoom?.teamId === s.teamId &&
      clearedRoom.index === s.solvedPuzzles.length - 1
    ) {
      return (
        pageHeading(
          "ACCESO CONCEDIDO",
          "Prueba completada",
          "El equipo ha desbloqueado la siguiente sala.",
          adventure,
        ) +
        `<div class="game-layout"><section class="card success"><p class="eyebrow">SALA ${adventure.rooms[s.solvedPuzzles.length].id} DISPONIBLE</p>
        <h2>${adventure.rooms[s.solvedPuzzles.length].name}</h2><button class="btn primary" id="next-room">Entrar en la sala <span aria-hidden="true">→</span></button></section>${progress(s, adventure)}</div>`
      );
    }
    const r = adventure.rooms[s.solvedPuzzles.length];
    const hinted = s.hintedPuzzles.includes(r.id);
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
      `<div class="game-layout"><section class="card puzzle" data-room="${s.solvedPuzzles.length}">
        <p class="eyebrow violet">${r.type.toUpperCase()}</p>
        <div class="signals" aria-label="Registro de la sala">${r.signals.map((v) => `<span>${v}</span>`).join("")}</div>
        <form id="answer-form"><label for="answer">${r.question}</label>
          <input id="answer" name="answer" required maxlength="120" autocomplete="off" placeholder="Escribe tu respuesta">
          <p id="feedback" role="status"></p><div class="actions"><button class="btn primary">Comprobar respuesta</button>
          <button type="button" class="btn secondary" id="hint" aria-controls="hint-text" aria-expanded="false">${hinted ? "Volver a ver pista" : "Solicitar pista (+60 s)"}</button></div>
        </form><p id="hint-text" class="hint" hidden><strong>Pista</strong> <span></span></p>
      </section>${progress(s, adventure)}</div>`
    );
  }

  function victory(adventure, s) {
    if (!s?.completed)
      return s ? roomView(adventure, s) : teamView(adventure, s);

    return (
      pageHeading(
        adventure.name.toUpperCase() +
          " · " +
          s.solvedPuzzles.length +
          " / " +
          adventure.rooms.length,
        adventure.win,
        escapeText(s.name) + " · " + adventure.ending,
        adventure,
      ) +
      `<section class="card result"><p class="eyebrow">TIEMPO FINAL</p><strong class="result-time">${Nexus.time(s.totalSeconds)}</strong>
        <dl class="breakdown"><div><dt>Tiempo empleado</dt><dd>${Nexus.time(s.completedAt - s.startedAt)}</dd></div>
        <div><dt>Penalizaciones por pistas</dt><dd>+${Nexus.time(s.penaltySeconds)}</dd></div></dl>
        <div class="actions"><a href="#ranking/${adventure.id}" class="btn primary">Ver ranking <span aria-hidden="true">→</span></a><a href="#inicio" class="btn secondary">Elegir otra aventura</a></div>
      </section>`
    );
  }

  function elapsed(s) {
    return Math.max(0, s.serverTime - s.startedAt);
  }

  Nexus.stopClock = () => clearInterval(clockInterval);

  function bindGame(adventure, s) {
    const clock = main.querySelector("[data-clock]");
    if (clock) {
      const receivedAt = performance.now();
      clockInterval = setInterval(() => {
        const passed = (performance.now() - receivedAt) / 1000;
        clock.textContent = Nexus.time(elapsed(s) + passed);
      }, 500);
    }

    main.querySelector("#next-room")?.addEventListener("click", () => {
      clearedRoom = null;
      goTo("sala/" + adventure.id);
    });

    const form = main.querySelector("form");
    if (!form) return;
    const input = form.querySelector("input");
    const feedback =
      form.querySelector("#feedback") || document.createElement("p");
    if (!feedback.isConnected) {
      feedback.id = "feedback";
      feedback.setAttribute("role", "status");
      form.append(feedback);
    }
    const hintButton = form.querySelector("#hint");
    const puzzleId = s?.currentPuzzleId;
    async function submit(action) {
      if (form.hasAttribute("aria-busy")) return;
      form.setAttribute("aria-busy", "true");
      const controls = form.querySelectorAll("button,input");
      controls.forEach((control) => (control.disabled = true));
      feedback.textContent = "Consultando…";
      try {
        await action();
      } catch (error) {
        if (!form.isConnected) return;
        feedback.textContent = error.message;
        if ([404, 409].includes(error.status)) renderPage();
      } finally {
        if (feedback.textContent === "Consultando…") feedback.textContent = "";
        controls.forEach((control) => (control.disabled = false));
        form.removeAttribute("aria-busy");
        if (form.isConnected && feedback.textContent) input.focus();
      }
    }

    hintButton?.addEventListener("click", () =>
      submit(async () => {
        const result = await Nexus.api.hint(s.teamId, puzzleId);
        if (!form.isConnected) return;
        const panel = main.querySelector("#hint-text");
        panel.querySelector("span").textContent = result.hint;
        panel.hidden = false;
        hintButton.textContent = "Pista consultada";
        hintButton.setAttribute("aria-expanded", "true");
        main.querySelector("[data-penalty]").textContent =
          "+" + Nexus.time(result.penaltySeconds);
        panel.tabIndex = -1;
        panel.focus();
      }),
    );

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) {
        feedback.textContent = "Completa el campo antes de continuar.";
        input.focus();
        return;
      }
      submit(async () => {
        if (form.id === "team-form") {
          const team = await Nexus.api.create(adventure.id, value);
          Nexus.api.remember(team);
          if (form.isConnected) goTo("sala/" + adventure.id);
          return;
        }
        const result = await Nexus.api.answer(s.teamId, puzzleId, value);
        if (!result.correct) {
          feedback.textContent = "Respuesta incorrecta. Vuelve a intentarlo.";
          return;
        }
        Nexus.api.remember(result);
        if (!form.isConnected) return;
        clearedRoom = { teamId: s.teamId, index: s.solvedPuzzles.length };
        goTo((result.completed ? "victoria/" : "sala/") + adventure.id);
      });
    });
  }
  function goTo(route) {
    if (location.hash === "#" + route) renderPage();
    else location.hash = route;
  }

  Nexus.gamePages = { equipo: teamView, sala: roomView, victoria: victory };
  Nexus.bindGame = bindGame;
})();
