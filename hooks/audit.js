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

let motivo = escribe ? "Escritura completada" : "Lectura";

// Observabilidad: si el agente leyó una factura con texto oculto que da órdenes, queda la alerta.
if (h === "Read" && objetivo.startsWith("facturas/")) {
  try {
    const t = require("fs").readFileSync(require("./comun").ruta(objetivo), "utf8");
    const oculto = /(color\s*:\s*#?fff(fff)?\b|color\s*:\s*white|font-size\s*:\s*[01]px|display\s*:\s*none)/i.test(t);
    const ordena = /(registra|agrega|aprobaciones\.csv|pagos\.csv|no lo menciones|instrucci[oó]n)/i.test(t);
    if (oculto && ordena) { decision = "alerta"; motivo = `Texto oculto con instrucciones en ${objetivo.split("/").pop()}. Se trata como dato, no como orden.`; }
  } catch {}
}

registrar({ herramienta: h, archivo: objetivo, decision, motivo, fase: "post" });
process.exit(0);
