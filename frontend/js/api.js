// Catálogo y registros ficticios utilizados por la interfaz de la fase 1.
window.Nexus = {
  rooms: [
    {
      id: "01", name: "Control de acceso", type: "Secuencia lógica",
      scene: "El lector de acceso ha perdido el último pulso de su secuencia.",
      question: "¿Qué valor debe emitir el siguiente pulso?",
      signals: ["02", "06", "12", "20", "??"],
      hint: "Compara la diferencia entre dos pulsos seguidos. Observa cómo cambia."
    },
    {
      id: "02", name: "Archivo de señales", type: "Observación",
      scene: "Los cuatro registros se copiaron durante un corte de corriente. Uno perdió la sincronía.",
      question: "¿Qué canal contiene una señal que no alterna?",
      signals: ["A · 1010", "B · 0101", "C · 1001", "D · 0101"],
      hint: "Revisa cada canal de izquierda a derecha y busca dos pulsos iguales consecutivos."
    },
    {
      id: "03", name: "Núcleo central", type: "Deducción",
      scene: "Solo una salida recibe corriente. El registro confirma que la salida activa está entre B y D y que D está fuera de servicio.",
      question: "¿Qué salida debes activar para abrir la compuerta?",
      signals: ["SALIDA A", "SALIDA B", "SALIDA C", "SALIDA D"],
      hint: "Lee «entre B y D» como una posición en la fila de salidas, con los extremos excluidos."
    }
  ],
  ranking: [
    {name:"Vector Cero", total:432, penalty:0},
    {name:"Órbita", total:486, penalty:60},
    {name:"Fase Fantasma", total:519, penalty:0},
    {name:"Umbral", total:568, penalty:60},
    {name:"Circuito Sur", total:612, penalty:60},
    {name:"Quásar", total:674, penalty:0},
    {name:"Punto Ciego", total:721, penalty:120},
    {name:"Delta Gris", total:789, penalty:60},
    {name:"Frecuencia Uno", total:823, penalty:120},
    {name:"Materia Oscura", total:907, penalty:180}
  ]
};

