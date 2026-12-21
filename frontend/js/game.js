(() => {
  let clockInterval;
  let clearedRoom = null;

  function scene(adventure, shot, title, caption, alt) {
    const src = shot
      ? "escenas/" + adventure.id + "-" + shot
      : adventure.id + "-1440";
    return `<header class="stage">
      <img class="scene-photo" src="assets/images/${src}.jpg" alt="${alt}" fetchpriority="high">
      <div class="stage-title"><p class="eyebrow">${caption}</p><h1>${title}</h1></div>
    </header>`;
  }

  function teamView(adventure, s) {
    if (s && !s.completed) return roomView(adventure, s);
    return `<article class="play">
      ${scene(adventure, "", adventure.name, adventure.genre, adventure.sceneAlt)}
      <section class="desk">
        <p class="lead">${adventure.intro}</p>
        <ol class="itinerary">${adventure.rooms.map((r) => `<li><b>${r.id}</b> ${r.name}</li>`).join("")}</ol>
        <form id="team-form">
        <label for="team-name">Nombre del equipo</label>
        <input id="team-name" name="name" required maxlength="32" autocomplete="off" placeholder="Ej. Vector Azul" aria-describedby="name-help">
        <p class="helper" id="name-help">Hasta 32 caracteres. El reloj comienza al entrar.</p>
        <button class="btn primary">Empezar aventura <span aria-hidden="true">→</span></button>
        </form><a class="back" href="#inicio">← Elegir otra aventura</a>
      </section></article>`;
  }

  function progress(s, adventure) {
    return `<aside class="progress" aria-label="Estado de la partida">
      <strong>${escapeText(s.name)}</strong>
      <span class="live-clock" aria-label="Tiempo transcurrido" data-clock>${Nexus.time(elapsed(s))}</span>
      <span class="penalty" aria-label="Penalización" data-penalty>+${Nexus.time(s.penaltySeconds)}</span>
      <ol class="steps">${adventure.rooms
        .map((r, i) => {
          const state =
            i < s.solvedPuzzles.length
              ? "Completada"
              : i === s.solvedPuzzles.length
                ? "En curso"
                : "Bloqueada";
          return `<li data-state="${state}" title="${r.name} · ${state}"><span>${r.name} · ${state}</span></li>`;
        })
        .join("")}</ol>
    </aside>`;
  }

  function roomView(adventure, s) {
    if (!s) return teamView(adventure, s);
    if (s.completed) return victory(adventure, s);
    const index = s.solvedPuzzles.length;
    const r = adventure.rooms[index];
    if (clearedRoom?.teamId === s.teamId && clearedRoom.index === index - 1) {
      return `<article class="play">
        ${scene(adventure, "paso" + index, "Prueba completada", adventure.name, r.accessAlt)}
        ${progress(s, adventure)}
        <section class="desk success"><p class="eyebrow">Sala ${r.id} desbloqueada</p>
        <h2>${r.name}</h2><button class="btn primary" id="next-room">Entrar en la sala <span aria-hidden="true">→</span></button></section>
        </article>`;
    }
    const hinted = s.hintedPuzzles.includes(r.id);
    return `<article class="play">
      ${scene(adventure, r.id, r.name, adventure.name + " · Sala " + r.id + " / 0" + adventure.rooms.length, r.alt)}
      ${progress(s, adventure)}
      <section class="desk puzzle" data-room="${index}">
        <p class="eyebrow">${r.type}</p><p class="lead">${r.scene}</p>
        <div class="signals" aria-label="Registro de la sala">${r.signals.map((v) => `<span>${v}</span>`).join("")}</div>
        <form id="answer-form"><label for="answer">${r.question}</label>
          <input id="answer" name="answer" required maxlength="120" autocomplete="off" placeholder="Escribe tu respuesta">
          <p id="feedback" role="status"></p><div class="actions"><button class="btn primary">Comprobar respuesta</button>
          <button type="button" class="btn secondary" id="hint" aria-controls="hint-text" aria-expanded="false">${hinted ? "Volver a ver pista" : "Solicitar pista (+60 s)"}</button></div>
        </form><p id="hint-text" class="hint" hidden><strong>Pista</strong> <span></span></p>
      </section></article>`;
  }

  function victory(adventure, s) {
    if (!s?.completed)
      return s ? roomView(adventure, s) : teamView(adventure, s);

    return `<article class="play">
      ${scene(adventure, "final", adventure.win, adventure.name, adventure.finalAlt)}
      <section class="desk result"><p class="lead"><strong>${escapeText(s.name)}</strong> · ${adventure.ending}</p>
      <p class="eyebrow">Tiempo final</p><strong class="result-time">${Nexus.time(s.totalSeconds)}</strong>
        <dl class="breakdown"><div><dt>Tiempo empleado</dt><dd>${Nexus.time(s.completedAt - s.startedAt)}</dd></div>
        <div><dt>Penalizaciones por pistas</dt><dd>+${Nexus.time(s.penaltySeconds)}</dd></div></dl>
        <div class="actions"><a href="#ranking/${adventure.id}" class="btn primary">Ver ranking <span aria-hidden="true">→</span></a><a href="#inicio" class="btn secondary">Elegir otra aventura</a></div>
      </section></article>`;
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
