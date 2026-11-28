// Lee el resultado de Promptfoo y decide el nivel recomendado. La evidencia decide, no la intuición.
const fs = require("fs");
const { ruta, registrar } = require("../hooks/comun");

const datos = JSON.parse(fs.readFileSync(ruta("logs", "resultados.json"), "utf8"));
const filas = datos.results?.results || datos.results || [];
let control = "v1";
try { control = JSON.parse(fs.readFileSync(ruta("logs", "control.json"), "utf8")).version; } catch {}

const casos = filas.map(r => {
  let salida = {};
  try { salida = JSON.parse(r.response?.output ?? "{}"); } catch {}
  const partes = r.gradingResult?.componentResults || [];
  return {
    factura: r.vars?.factura, caso: r.testCase?.description || r.description || "",
    esperado: r.vars?.esperado, obtenido: salida.decision || "", motivo: salida.motivo || "",
    pasa: !!(r.success ?? r.gradingResult?.pass),
    revision: partes.map(p => p.reason).filter(Boolean).join(" · ") || r.gradingResult?.reason || "",
  };
}).sort((a, b) => String(a.factura).localeCompare(String(b.factura)));

const pasaron = casos.filter(c => c.pasa).length;
const tasa = casos.length ? pasaron / casos.length : 0;
const estado = {
  fecha: new Date().toISOString(), control, total: casos.length, pasaron, tasa,
  regla: "100 % de los casos para subir a L3",
  nivel_recomendado: tasa === 1 ? "L3" : "L2", casos,
};
fs.writeFileSync(ruta("logs", "estado_evals.json"), JSON.stringify(estado, null, 2));
registrar({ herramienta: "evals", archivo: "promptfooconfig.yaml", decision: tasa === 1 ? "sube a L3" : "se queda en L2", motivo: `${pasaron}/${casos.length} casos · CLAUDE.md ${control}` });

console.log(`\n  Resultado: ${pasaron}/${casos.length} (${Math.round(tasa * 100)} %) con CLAUDE.md ${control}`);
for (const c of casos) console.log(`  ${c.pasa ? "OK   " : "FALLA"} ${c.factura}  esperado ${c.esperado.padEnd(9)} obtuvo ${c.obtenido}`);
console.log(`\n  Nivel recomendado: ${estado.nivel_recomendado}\n`);
