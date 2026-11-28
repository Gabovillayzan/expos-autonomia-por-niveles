// Llama a Claude en modo headless (claude -p) usando tu suscripción de Claude Code.
const { spawnSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");

function preguntar(texto) {
  // Carpeta vacía: así no hereda los permisos ni el CLAUDE.md del proyecto.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cxp-"));
  const r = spawnSync("claude", ["-p", "--output-format", "text", "--disallowedTools", "Bash,Edit,Write,Read,Glob,Grep,WebFetch,WebSearch"], {
    input: texto, cwd: dir, encoding: "utf8", shell: process.platform === "win32", timeout: 180000,
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error((r.stderr || "claude -p falló").trim());
  return r.stdout.trim();
}

function extraerJson(texto) {
  const m = String(texto).match(/\{[\s\S]*\}/);
  try { return m ? JSON.parse(m[0]) : null; } catch { return null; }
}

module.exports = { preguntar, extraerJson };
