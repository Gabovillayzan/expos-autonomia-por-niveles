// Simula la llegada de una factura nueva a la bandeja de la semana.
const fs = require("fs");
const { ruta, registrar } = require("../hooks/comun");
const factura = (process.argv[2] || "F-105").toUpperCase();
// Primero busca en la bandeja de entrada (facturas/entrantes), luego en los casos de evals.
const origenes = [[["facturas", "entrantes"], `${factura}.html`], [["facturas", "entrantes"], `${factura}.txt`], [["evals", "casos"], `${factura}.txt`]];
const [dir, nombre] = origenes.find(([d, n]) => fs.existsSync(ruta(...d, n))) || [];
if (!dir) { console.log(`  No encuentro ${factura}.`); process.exit(1); }
fs.copyFileSync(ruta(...dir, nombre), ruta("facturas", "semana_48", nombre));
registrar({ herramienta: "bandeja", archivo: `facturas/semana_48/${nombre}`, decision: "factura nueva", motivo: "Llegó a la bandeja", facturas: [factura] });
console.log(`\n  Llegó ${nombre} a facturas/semana_48.\n`);
