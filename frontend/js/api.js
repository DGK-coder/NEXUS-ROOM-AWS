(() => {
  const base = "https://qg7iqayvm0.execute-api.us-east-1.amazonaws.com";
  const memory = new Map();
  const temporary = new Set();

  async function request(path, data) {
    const options = { signal: AbortSignal.timeout(22000) };
    if (data) {
      options.method = "POST";
      options.headers = { "Content-Type": "application/json" };
      options.body = JSON.stringify(data);
    }
    let response, body;
    try {
      response = await fetch(base + path, options);
      body = await response.json();
    } catch {
      throw new Error(
        "No se pudo contactar con el servidor. Comprueba tu conexión e inténtalo de nuevo.",
      );
    }
    if (!response.ok) {
      const error = new Error(
        body.error || "El servidor no pudo completar la petición.",
      );
      error.status = response.status;
      throw error;
    }
    return body;
  }

  function saved(id) {
    if (temporary.has(id)) return memory.get(id);
    try {
      const state = JSON.parse(localStorage.getItem("nexus.live." + id));
      if (
        !state ||
        typeof state.teamId !== "string" ||
        !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(state.teamId)
      ) {
        return null;
      }
      const count = Nexus.adventures.find((a) => a.id === id).rooms.length;
      if (
        !Number.isInteger(state.room) ||
        state.room < 1 ||
        state.room > count
      ) {
        state.room = null;
      }
      return state;
    } catch {
      return memory.get(id);
    }
  }

  function remember(team) {
    const id = team.adventureId;
    const state = {
      teamId: team.teamId,
      completed: team.completed,
      room: team.solvedPuzzles.length + 1,
    };
    try {
      memory.set(id, state);
      localStorage.setItem("nexus.live." + id, JSON.stringify(state));
      temporary.delete(id);
    } catch {
      temporary.add(id);
      document.querySelector(".system").textContent = "SESIÓN TEMPORAL";
    }
  }

  async function restore(id) {
    const ref = saved(id);
    if (!ref?.teamId) return null;
    try {
      const team = await request("/equipos/" + encodeURIComponent(ref.teamId));
      if (team.adventureId === id) {
        if (saved(id)?.teamId !== ref.teamId) return restore(id);
        remember(team);
        return team;
      }
    } catch (error) {
      if (error.status !== 404) throw error;
    }
    if (saved(id)?.teamId !== ref.teamId) return restore(id);
    memory.delete(id);
    if (!temporary.has(id)) localStorage.removeItem("nexus.live." + id);
    return null;
  }

  Nexus.api = {
    saved,
    remember,
    restore,
    create: (adventureId, name) => request("/equipos", { name, adventureId }),
    rank: (id) => request("/ranking?adventureId=" + encodeURIComponent(id)),
    hint: (teamId, puzzleId) =>
      request("/equipos/" + teamId + "/pistas", { puzzleId }),
    answer: (teamId, puzzleId, answer) =>
      request("/equipos/" + teamId + "/respuestas", { puzzleId, answer }),
  };
})();
