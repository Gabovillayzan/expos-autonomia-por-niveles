// Cambia el nivel de autonomía del agente: copia niveles/Lx.json a .claude/settings.json
const fs = require("fs");
const { ruta, registrar } = require("../hooks/comun");

const NOMBRES = {
  L1: "Observa · lee y reporta, no escribe datos",
  L2: "Aconseja · propone un plan, una persona decide",
  L3: "Actúa con aprobación · cada registro pide visto bueno",
  L4: "Actúa solo, con límites · el hook frena lo que supera el umbral",
};
const nivel = (process.argv[2] || "").toUpperCase();
if (!NOMBRES[nivel]) { console.log("Uso: .\\nivel.ps1 L1 | L2 | L3 | L4"); process.exit(1); }

fs.mkdirSync(ruta(".claude"), { recursive: true });
fs.copyFileSync(ruta("niveles", `${nivel}.json`), ruta(".claude", "settings.json"));
fs.writeFileSync(ruta("logs", "nivel_actual.json"), JSON.stringify({ nivel, nombre: NOMBRES[nivel], desde: new Date().toISOString() }, null, 2));
registrar({ herramienta: "config", archivo: ".claude/settings.json", decision: "cambio de nivel", motivo: `${nivel} · ${NOMBRES[nivel]}` });

const s = JSON.parse(fs.readFileSync(ruta(".claude", "settings.json"), "utf8")).permissions;
console.log(`\n  Nivel ${nivel} · ${NOMBRES[nivel]}\n`);
if (s.defaultMode) console.log(`  defaultMode : ${s.defaultMode}`);
for (const k of ["allow", "ask", "deny"]) if (s[k]) console.log(`  ${k.padEnd(11)} : ${s[k].join(", ")}`);
console.log("\n  Cambió la configuración, no el prompt. Abre el agente de nuevo: .\\agente.ps1\n");
