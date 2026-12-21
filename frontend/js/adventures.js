window.Nexus = {};
Nexus.adventures = [
  {
    id: "nexus",
    name: "La instalación",
    sceneAlt:
      "Una pasarela iluminada en cian conduce a una compuerta de acero junto a una cabina de control.",
    genre: "Misterio tecnológico",
    intro:
      "Tres salas separan a tu equipo de la salida. Descifrad las señales, activad el núcleo y escapad de la instalación.",
    win: "¡Habéis escapado!",
    finalAlt: "Amanece entre las montañas al otro lado de la compuerta.",
    ending:
      "La compuerta del núcleo está abierta. Habéis encontrado la salida de la instalación.",
    rooms: [
      {
        id: "01",
        alt: "Teclado junto a una puerta hidráulica cubierta de hielo.",
        name: "Control de acceso",
        type: "Secuencia lógica",
        scene:
          "El lector de acceso ha perdido el último pulso de su secuencia.",
        question: "¿Qué valor debe emitir el siguiente pulso?",
        signals: ["02", "06", "12", "20", "??"],
      },
      {
        id: "02",
        alt: "Grabadoras de cinta y un osciloscopio encendido.",
        accessAlt: "Una puerta abierta deja ver el archivo.",
        name: "Archivo de señales",
        type: "Observación",
        scene:
          "Los cuatro registros se copiaron durante un corte de corriente. Uno perdió la sincronía.",
        question: "¿Qué canal contiene una señal que no alterna?",
        signals: ["A · 1010", "B · 0101", "C · 1001", "D · 0101"],
      },
      {
        id: "03",
        alt: "Una columna de luz azul en el centro del reactor.",
        accessAlt: "Pasarela de acceso a la turbina.",
        name: "Núcleo central",
        type: "Deducción",
        scene:
          "Solo una salida recibe corriente. El registro confirma que la salida activa está entre B y D y que D está fuera de servicio.",
        question: "¿Qué salida debes activar para abrir la compuerta?",
        signals: ["SALIDA A", "SALIDA B", "SALIDA C", "SALIDA D"],
      },
    ],
  },
  {
    id: "junior",
    name: "El último junior",
    sceneAlt:
      "Una silla vacía frente a un monitor violeta y un contrato bajo la lámpara del escritorio.",
    genre: "Oficina automatizada",
    intro:
      "La IA ya tiene tu puesto en su organigrama. Tu contrato sigue en la bandeja de firma: cruza las cuatro salas de la oficina y sal con él.",
    win: "¡El contrato es tuyo!",
    finalAlt: "El contrato sobre una carpeta frente a la salida de la oficina.",
    ending:
      "La puerta de la oficina se abre. Sales con tu contrato firmado y una incidencia a tu nombre: revisar los ascensos que propone la IA.",
    rooms: [
      {
        id: "01",
        alt: "Mostrador de recepción con un pase de visitante.",
        name: "Recepción",
        type: "Turnos",
        scene:
          "La IA ha cancelado tu tarjeta de visita. Recepción te deja pasar si identificas el turno que falta en el registro de entrevistas.",
        question: "¿Qué número debe llevar tu pase?",
        signals: ["09:00 · 14", "09:15 · 17", "09:30 · 20", "09:45 · ?"],
      },
      {
        id: "02",
        alt: "Auriculares y dos monitores en la mesa de soporte.",
        accessAlt: "Tornos abiertos hacia las mesas de trabajo.",
        name: "Mesa de soporte",
        type: "Prioridades",
        scene:
          "La IA ha marcado todas las incidencias como urgentes. Solo puedes llevar una al despacho: la norma exige atender primero un bloqueo total y, si hay empate, el más antiguo.",
        question: "¿Qué ticket llevas al despacho?",
        signals: [
          "T12 · 08:40 · bloqueo parcial",
          "T18 · 09:05 · bloqueo total",
          "T23 · 09:20 · bloqueo total",
        ],
      },
      {
        id: "03",
        alt: "Una mesa larga bajo la luz del proyector.",
        accessAlt: "Pasillo de cristal junto a la sala de reuniones.",
        name: "Sala de reuniones",
        type: "Agenda",
        scene:
          "El despacho de personal solo abre durante una entrevista de treinta minutos. Tú y la jefa de personal debéis estar libres a la vez, entre las 12:00 y las 13:00.",
        question: "¿A qué hora debe empezar la entrevista?",
        signals: [
          "Tu reunión · 12:00–12:10",
          "Reunión de personal · 12:40–13:00",
        ],
      },
      {
        id: "04",
        alt: "Carpetas bajo la lámpara del despacho.",
        accessAlt: "Puerta entreabierta del despacho.",
        name: "Despacho de personal",
        type: "Revisión de contrato",
        scene:
          "La IA ha preparado tres contratos para la firma. Tu oferta aprobada indicaba jornada completa, doce meses y revisión salarial al sexto mes. Solo una copia conserva las tres cláusulas.",
        question: "¿Qué expediente entregas para que se abra la salida?",
        signals: [
          "J-14 · completa · 12 meses · revisión mes 9",
          "J-27 · parcial · 12 meses · revisión mes 6",
          "J-31 · completa · 12 meses · revisión mes 6",
        ],
      },
    ],
  },
  {
    id: "meridiano",
    name: "El caso Meridiano",
    sceneAlt:
      "Desde los bastidores se ven el escenario vacío, los telones rojos y un manojo de llaves sobre la mesa de regiduría.",
    genre: "Investigación criminal",
    intro:
      "Al cerrar el teatro Meridiano encuentran asesinada a la directora. Reconstruye sus últimos minutos y descubre quién mintió antes de que caiga el telón.",
    win: "Caso resuelto",
    finalAlt: "El auditorio vacío recibe la luz de la mañana.",
    ending:
      "Entregáis la reconstrucción del crimen. La inspectora contrasta el registro de llaves con las declaraciones y cierra el caso del teatro Meridiano.",
    rooms: [
      {
        id: "01",
        alt: "Teléfono descolgado en el guardarropa del teatro.",
        name: "La llamada de cierre",
        type: "Cronología",
        scene:
          "La directora llamó en directo a conserjería para pedir su abrigo. El conserje encontró el cuerpo en cuanto terminó la última función. Ambas horas constan en el parte de cierre.",
        question: "¿Entre qué dos horas ocurrió el asesinato?",
        signals: [
          "21:06 · inicio del bis",
          "21:12 · llamada de la directora",
          "21:18 · fin de función y hallazgo",
          "21:24 · llegada de la inspectora",
        ],
      },
      {
        id: "02",
        alt: "Llaves antiguas sobre el registro de préstamos.",
        accessAlt: "Pasillo de alfombra roja hacia el guardarropa.",
        name: "El libro de llaves",
        type: "Cadena de custodia",
        scene:
          "El parte sitúa el crimen en el archivo durante el intervalo de 21:12 a 21:18. Su única entrada se abre con una llave de latón marcada con dos muescas. Las llaves se prestan por ficha numerada.",
        question: "¿Qué ficha debes rastrear?",
        signals: [
          "F12 · latón · una muesca",
          "F19 · acero · dos muescas",
          "F24 · latón · dos muescas",
        ],
      },
      {
        id: "03",
        alt: "Puesto de regiduría junto al telón.",
        accessAlt: "Escalera de hierro hacia la tramoya.",
        name: "La hoja de regiduría",
        type: "Coartadas",
        scene:
          "La ficha del archivo estaba asignada a utilería. Alguien la retiró durante el bis. Dos personas del departamento tienen testigos continuos para todo el intervalo del crimen.",
        question: "¿Qué persona carece de una coartada completa?",
        signals: [
          "Alba · en escena de 21:10 a 21:20",
          "Bruno · en cabina de 21:09 a 21:14",
          "Celia · en el foso de 21:11 a 21:19",
        ],
      },
      {
        id: "04",
        alt: "Fotografías del teatro unidas por hilos sobre un tablero.",
        accessAlt: "Puerta abierta al archivo del teatro.",
        name: "La última declaración",
        type: "Resolución del caso",
        scene:
          "El registro recuperado confirma que una sola persona entró en el archivo entre la llamada y el hallazgo. La transcripción recoge el alias de su pase a las 21:16. Identifica a esa persona y cita el dato que desmiente su declaración.",
        question: "¿A quién señalas y qué registro contradice su versión?",
        signals: [
          "Archivo · 21:16 · pase Telón",
          "Alba · pase Candil · «Estuve en escena»",
          "Bruno · pase Telón · «No salí de la cabina»",
          "Celia · pase Eco · «Estuve en el foso»",
        ],
      },
    ],
  },
];
