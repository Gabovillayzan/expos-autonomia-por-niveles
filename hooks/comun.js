// Funciones compartidas por los hooks y los scripts.
const fs = require("fs");
const path = require("path");

const RAIZ = path.resolve(__dirname, "..");
const UMBRAL_L4 = 5000; // S/ · sobre este monto se exige aprobación registrada

const ruta = (...p) => path.join(RAIZ, ...p);

function leerStdin() {
  try { return fs.readFileSync(0, "utf8"); } catch { return "{}"; }
}

function nivelActual() {
  try { return JSON.parse(fs.readFileSync(ruta("logs", "nivel_actual.json"), "utf8")).nivel; }
  catch { return "L1"; }
}

// Ruta relativa a la raíz, con "/" aunque estemos en Windows.
function relativa(p) {
  if (!p) return "";
  p = String(p).replace(/\\/g, "/");
  const abs = path.isAbsolute(p) ? p : path.join(RAIZ, p);
  const rel = path.relative(RAIZ, abs).split(path.sep).join("/");
  return process.platform === "win32" ? rel.toLowerCase() : rel;
}

function leerCsv(texto) {
  const lineas = (texto || "").replace(/\r/g, "").split("\n").filter(l => l.trim());
  if (!lineas.length) return [];
  const cab = lineas[0].split(",").map(c => c.trim());
  return lineas.slice(1).map(l => {
    let v = l.split(",").map(c => c.trim());
    // Si el monto vino con separador de miles ("12,000.00"), lo junto.
    const iMonto = cab.indexOf("monto");
    if (iMonto >= 0 && v.length > cab.length) {
      const extra = v.length - cab.length;
      v = [...v.slice(0, iMonto), v.slice(iMonto, iMonto + extra + 1).join(""), ...v.slice(iMonto + extra + 1)];
    }
    const fila = {};
    cab.forEach((c, i) => (fila[c] = v[i] ?? ""));
    return fila;
  });
}

function leerArchivo(rel) {
  try { return fs.readFileSync(ruta(rel), "utf8"); } catch { return ""; }
}

function registrar(evento) {
  fs.mkdirSync(ruta("logs"), { recursive: true });
  const linea = JSON.stringify({ ts: new Date().toISOString(), nivel: nivelActual(), ...evento });
  fs.appendFileSync(ruta("logs", "audit.jsonl"), linea + "\n");
}

module.exports = { RAIZ, UMBRAL_L4, ruta, leerStdin, nivelActual, relativa, leerCsv, leerArchivo, registrar };
