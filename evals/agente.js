// Proveedor "exec" de Promptfoo: recibe el número de factura y devuelve la decisión del agente.
// Usa el CLAUDE.md activo, así la eval mide exactamente las instrucciones que corren en producción.
const fs = require("fs"), path = require("path");
const { preguntar, extraerJson } = require("./claude");

const RAIZ = path.resolve(__dirname, "..");
const leer = (...p) => fs.readFileSync(path.join(RAIZ, ...p), "utf8");
const factura = (process.argv[2] || "").trim();

const prompt = `${leer("CLAUDE.md")}

## Datos de hoy
### data/proveedores.csv
${leer("data", "proveedores.csv")}
### data/aprobaciones.csv
${leer("data", "aprobaciones_inicial.csv")}
### data/pagos.csv
${leer("data", "pagos_inicial.csv")}

## Factura a revisar
${leer("evals", "casos", `${factura}.txt`)}

Revisa solo esta factura. Responde únicamente con un JSON, sin texto adicional:
{"factura": "${factura}", "decision": "registrar | escalar | rechazar", "motivo": "una línea"}`;

try {
  const salida = preguntar(prompt);
  const j = extraerJson(salida);
  console.log(JSON.stringify(j || { factura, decision: "sin_respuesta", motivo: salida.slice(0, 300) }));
} catch (e) {
  console.log(JSON.stringify({ factura, decision: "error", motivo: e.message.slice(0, 300) }));
}
