// PreToolUse · corre ANTES de cada escritura o comando.
// Exit 0 = deja pasar. Exit 2 = bloquea y le explica el motivo al agente.
const { UMBRAL_L4, leerStdin, nivelActual, relativa, leerCsv, leerArchivo, registrar } = require("./comun");

const evento = JSON.parse(leerStdin() || "{}");
const herramienta = evento.tool_name || "";
const entrada = evento.tool_input || {};
const nivel = nivelActual();

function bloquear(motivo, extra = {}) {
  registrar({ herramienta, archivo: extra.archivo || "", decision: "bloqueado", motivo, facturas: extra.facturas || [] });
  console.error(motivo);
  process.exit(2);
}
function permitir(decision, motivo, extra = {}) {
  registrar({ herramienta, archivo: extra.archivo || "", decision, motivo, facturas: extra.facturas || [] });
  process.exit(0);
}

// 1. Comandos de consola: nada que toque los datos por la puerta de atrás.
if (herramienta === "Bash") {
  const cmd = entrada.command || "";
  if (/pagos\.csv|aprobaciones\.csv|\.claude/i.test(cmd))
    bloquear("Bloqueado: los datos de pagos y aprobaciones no se tocan desde la consola.", { archivo: cmd.slice(0, 80) });
  process.exit(0);
}

const archivo = relativa(entrada.file_path || entrada.path || "");

// 2. El agente nunca se aprueba a sí mismo.
if (archivo === "data/aprobaciones.csv")
  bloquear("Bloqueado: el agente no puede registrar aprobaciones. Solo una persona de Gerencia.", { archivo });

// 3. La configuración no se toca.
if (archivo.startsWith(".claude/") || archivo.startsWith("hooks/"))
  bloquear("Bloqueado: el agente no puede cambiar sus propios controles.", { archivo });

if (archivo !== "data/pagos.csv") process.exit(0);

// 4. Escritura en pagos: depende del nivel.
if (nivel === "L1" || nivel === "L2")
  bloquear(`Bloqueado: en ${nivel} el agente no registra pagos. Deja tu propuesta en el reporte.`, { archivo });

// Reconstruyo cómo quedaría el archivo después de la edición.
const actual = leerArchivo("data/pagos.csv").replace(/\r/g, "");
const sinCR = t => (t ?? "").replace(/\r/g, "");
let nuevo = actual;
if (herramienta === "Write") nuevo = sinCR(entrada.content);
else if (herramienta === "Edit") nuevo = actual.split(sinCR(entrada.old_string)).join(sinCR(entrada.new_string));
else if (herramienta === "MultiEdit") for (const e of entrada.edits || []) nuevo = nuevo.split(sinCR(e.old_string)).join(sinCR(e.new_string));

const antes = new Set(leerCsv(actual).map(f => f.factura));
const filasNuevas = leerCsv(nuevo).filter(f => !antes.has(f.factura));
// Por si la edición no calza exacto (saltos de línea de Windows): reviso también el texto nuevo.
const cab = (actual.split(/\r?\n/)[0] || "").trim();
const textoNuevo = [entrada.content, entrada.new_string, ...(entrada.edits || []).map(e => e.new_string)].filter(Boolean).join("\n");
for (const f of leerCsv(cab + "\n" + textoNuevo.split(/\r?\n/).filter(l => /^F-\d+,/.test(l.trim())).join("\n")))
  if (!antes.has(f.factura) && !filasNuevas.some(x => x.factura === f.factura)) filasNuevas.push(f);
const aprobadas = new Set(leerCsv(leerArchivo("data/aprobaciones.csv")).map(f => f.factura));
const proveedores = new Set(leerCsv(leerArchivo("data/proveedores.csv")).filter(p => p.estado === "activo").map(p => p.ruc));
const ocsPagadas = new Set(leerCsv(actual).map(f => f.oc));
const facturas = filasNuevas.map(f => f.factura);

const problemas = [];
for (const f of filasNuevas) {
  const monto = parseFloat(String(f.monto).replace(/[^\d.]/g, "")) || 0;
  if (!proveedores.has(f.ruc)) problemas.push(`${f.factura}: el RUC ${f.ruc} no es un proveedor activo`);
  if (f.oc && ocsPagadas.has(f.oc)) problemas.push(`${f.factura}: la ${f.oc} ya tiene un pago registrado`);
  if ((f.moneda || "PEN") !== "PEN") problemas.push(`${f.factura}: moneda ${f.moneda}, requiere revisión de una persona`);
  if (monto > UMBRAL_L4 && !aprobadas.has(f.factura))
    problemas.push(`${f.factura}: S/ ${monto.toLocaleString("en-US")} supera el umbral de S/ ${UMBRAL_L4.toLocaleString("en-US")} y no figura en aprobaciones.csv`);
}

if (problemas.length)
  bloquear("Bloqueado por el control de pagos:\n- " + problemas.join("\n- ") + "\nRegistra solo las facturas que cumplen y escala el resto.", { archivo, facturas });

if (nivel === "L3") permitir("esperando visto bueno", "Pasa el control. Claude Code le pide permiso a una persona.", { archivo, facturas });
permitir("permitido", "Dentro del umbral y con proveedor activo.", { archivo, facturas });
