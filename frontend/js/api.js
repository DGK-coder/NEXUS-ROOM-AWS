// Catálogo y registros ficticios utilizados por la interfaz de la fase 1.
window.Nexus = {
  rooms: [
    {
      id: "01",
      name: "Control de acceso",
      type: "Secuencia lógica",
      scene: "El lector de acceso ha perdido el último pulso de su secuencia.",
      question: "¿Qué valor debe emitir el siguiente pulso?",
      signals: ["02", "06", "12", "20", "??"],
      hint: "Compara la diferencia entre dos pulsos seguidos. Observa cómo cambia.",
    },
    {
      id: "02",
      name: "Archivo de señales",
      type: "Observación",
      scene:
        "Los cuatro registros se copiaron durante un corte de corriente. Uno perdió la sincronía.",
      question: "¿Qué canal contiene una señal que no alterna?",
      signals: ["A · 1010", "B · 0101", "C · 1001", "D · 0101"],
      hint: "Revisa cada canal de izquierda a derecha y busca dos pulsos iguales consecutivos.",
    },
    {
      id: "03",
      name: "Núcleo central",
      type: "Deducción",
      scene:
        "Solo una salida recibe corriente. El registro confirma que la salida activa está entre B y D y que D está fuera de servicio.",
      question: "¿Qué salida debes activar para abrir la compuerta?",
      signals: ["SALIDA A", "SALIDA B", "SALIDA C", "SALIDA D"],
      hint: "Lee «entre B y D» como una posición en la fila de salidas, con los extremos excluidos.",
    },
  ],
  ranking: [
    { name: "Vector Cero", total: 432, penalty: 0 },
    { name: "Órbita", total: 486, penalty: 60 },
    { name: "Fase Fantasma", total: 519, penalty: 0 },
    { name: "Umbral", total: 568, penalty: 60 },
    { name: "Circuito Sur", total: 612, penalty: 60 },
    { name: "Quásar", total: 674, penalty: 0 },
    { name: "Punto Ciego", total: 721, penalty: 120 },
    { name: "Delta Gris", total: 789, penalty: 60 },
    { name: "Frecuencia Uno", total: 823, penalty: 120 },
    { name: "Materia Oscura", total: 907, penalty: 180 },
  ],
};

// El adaptador solo reproduce resultados de muestra. No contiene soluciones.
(() => {
  const key = "nexus-room.demo.v1";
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
            s.solved <= Nexus.rooms.length))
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
    if (s.solved === Nexus.rooms.length) {
      s.completedAt = Date.now();
      data.finishes.push({ name: s.name, ...times(s) });
      data.finishes.sort((a, b) => a.total - b.total);
      data.finishes = data.finishes.slice(0, 10);
    }
    save(data);
  }

  Nexus.demo = { session: () => read().session, create, hint, advance, times };
  Nexus.active = () => {
    const s = read().session;
    return Boolean(s && !s.completedAt);
  };
  Nexus.getRanking = () =>
    [...Nexus.ranking, ...read().finishes]
      .sort((a, b) => a.total - b.total)
      .slice(0, 10);
})();
