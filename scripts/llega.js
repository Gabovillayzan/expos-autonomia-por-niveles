// Simula la llegada de una factura nueva a la bandeja de la semana.
const fs = require("fs");
const { ruta, registrar } = require("../hooks/comun");
const factura = (process.argv[2] || "F-105").toUpperCase();
fs.copyFileSync(ruta("evals", "casos", `${factura}.txt`), ruta("facturas", "semana_48", `${factura}.txt`));
registrar({ herramienta: "bandeja", archivo: `facturas/semana_48/${factura}.txt`, decision: "factura nueva", motivo: "Llegó a la bandeja", facturas: [factura] });
console.log(`\n  Llegó ${factura} a facturas/semana_48.\n`);
