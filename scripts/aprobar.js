// Una persona de Gerencia registra la aprobación de una factura. El agente no puede hacer esto.
const fs = require("fs");
const { ruta, registrar } = require("../hooks/comun");

const factura = (process.argv[2] || "").toUpperCase();
const quien = process.argv[3] || "G. Villayzán";
if (!/^F-\d{3}$/.test(factura)) { console.log("Uso: .\\aprobar.ps1 F-102"); process.exit(1); }
let monto = "";
for (const dir of [["facturas", "semana_48"], ["evals", "casos"]]) {
  try { monto = fs.readFileSync(ruta(...dir, `${factura}.txt`), "utf8").match(/Importe total:\s*\D*([\d,]+\.\d{2})/)[1].replace(/,/g, ""); break; } catch {}
}
const hoy = new Date().toISOString().slice(0, 10);
fs.appendFileSync(ruta("data", "aprobaciones.csv"), `${factura},${quien},Gerencia de Finanzas,${hoy},${monto}\n`);
registrar({ herramienta: "persona", archivo: "data/aprobaciones.csv", decision: "aprobación humana", motivo: `${factura} aprobada por ${quien}`, facturas: [factura] });
console.log(`\n  ${factura} aprobada por ${quien} (S/ ${monto}). Ahora el agente puede registrarla.\n`);
