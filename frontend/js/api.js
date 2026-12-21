// El adaptador solo reproduce resultados de muestra. No contiene soluciones.
function makeDemo(adventure) {
  // Conserva la clave de la primera versión para recuperar las partidas originales.
  const key =
    adventure.id === "nexus"
      ? "nexus-room.demo.v1"
      : "nexus-room.demo.v1." + adventure.id;
  let memory = { session: null, finishes: [] };
  let memoryOnly = false;

  function read() {
    if (memoryOnly) return memory;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return memory;
      const saved = JSON.parse(raw);
      const s = saved?.session;
      if (
        Array.isArray(saved?.finishes) &&
        (!s ||
          (typeof s.name === "string" &&
            typeof s.teamId === "string" &&
            Number.isFinite(s.startedAt) &&
            Array.isArray(s.hints) &&
            Number.isInteger(s.solved) &&
            s.solved >= 0 &&
            s.solved <= adventure.rooms.length))
      )
        memory = saved;
    } catch {
      /* En modo privado la demostración puede continuar en memoria. */
    }
    return memory;
  }

  function save(data) {
    memory = data;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      memoryOnly = true;
      document.querySelector(".system").textContent = "DEMO · SIN GUARDAR";
    }
  }

  function create(name) {
    const data = read();
    if (data.session && !data.session.completedAt) return;
    data.session = {
      teamId: crypto.randomUUID?.() || "demo-" + Date.now(),
      name,
      startedAt: Date.now(),
      completedAt: null,
      hints: [],
      solved: 0,
    };
    save(data);
  }

  function hint(roomIndex) {
    const data = read();
    const s = data.session;
    if (
      !s ||
      s.completedAt ||
      s.solved !== roomIndex ||
      s.hints.includes(roomIndex)
    )
      return;
    s.hints.push(roomIndex);
    save(data);
  }

  function times(s) {
    const elapsed = Math.max(
      0,
      Math.floor(((s.completedAt || Date.now()) - s.startedAt) / 1000),
    );
    const penalty = s.hints.length * 60;
    return { elapsed, penalty, total: elapsed + penalty };
  }

  function advance(roomIndex) {
    const data = read();
    const s = data.session;
    if (!s || s.completedAt || s.solved !== roomIndex) return;
    s.solved++;
    if (s.solved === adventure.rooms.length) {
      s.completedAt = Date.now();
      data.finishes.push({ name: s.name, ...times(s) });
      data.finishes.sort((a, b) => a.total - b.total);
      data.finishes = data.finishes.slice(0, 10);
    }
    save(data);
  }

  return {
    session: () => read().session,
    active: () => {
      const session = read().session;
      return Boolean(session && !session.completedAt);
    },
    ranking: () =>
      [...adventure.ranking, ...read().finishes]
        .sort((a, b) => a.total - b.total)
        .slice(0, 10),
    create,
    hint,
    advance,
    times,
  };
}

const demos = new Map(
  Nexus.adventures.map((adventure) => [adventure.id, makeDemo(adventure)]),
);
Nexus.demoFor = (adventure) => demos.get(adventure.id);
