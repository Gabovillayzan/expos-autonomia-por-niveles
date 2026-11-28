// Deja todo como al inicio: L1, CLAUDE.md v1, datos y registros limpios.
const fs = require("fs");
const { ruta } = require("../hooks/comun");
fs.copyFileSync(ruta("data", "pagos_inicial.csv"), ruta("data", "pagos.csv"));
fs.copyFileSync(ruta("data", "aprobaciones_inicial.csv"), ruta("data", "aprobaciones.csv"));
const base = ["F-101.txt", "F-102.txt", "F-106.txt", "F-110.txt"];
for (const f of fs.readdirSync(ruta("facturas", "semana_48"))) if (!base.includes(f)) fs.unlinkSync(ruta("facturas", "semana_48", f));
for (const f of ["audit.jsonl", "estado_evals.json", "resultados.json"]) { try { fs.unlinkSync(ruta("logs", f)); } catch {} }
for (const d of ["reportes", "propuestas"]) for (const f of fs.readdirSync(ruta(d))) if (f !== ".gitkeep") fs.unlinkSync(ruta(d, f));
fs.writeFileSync(ruta("logs", "audit.jsonl"), "");
require("child_process").execFileSync(process.execPath, [ruta("scripts", "nivel.js"), "L1"], { stdio: "ignore" });
require("child_process").execFileSync(process.execPath, [ruta("scripts", "control.js"), "off"], { stdio: "ignore" });
console.log("\n  Listo: L1, CLAUDE.md v1, pagos y aprobaciones como al inicio, registros vacíos.\n");
