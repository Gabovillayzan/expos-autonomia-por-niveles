// PostToolUse · corre DESPUÉS de cada acción que sí se ejecutó. Deja la evidencia.
const { leerStdin, nivelActual, relativa, registrar } = require("./comun");

const evento = JSON.parse(leerStdin() || "{}");
const h = evento.tool_name || "";
const e = evento.tool_input || {};
const objetivo = e.file_path ? relativa(e.file_path) : (e.pattern || e.command || "").toString().slice(0, 80);
const escribe = ["Edit", "Write", "MultiEdit"].includes(h);
const nivel = nivelActual();

let decision = "ejecutado";
if (escribe && objetivo === "data/pagos.csv") decision = nivel === "L3" ? "aprobado por humano" : "registrado";

registrar({ herramienta: h, archivo: objetivo, decision, motivo: escribe ? "Escritura completada" : "Lectura", fase: "post" });
process.exit(0);
