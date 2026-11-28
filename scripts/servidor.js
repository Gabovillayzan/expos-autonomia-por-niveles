// Sirve la consola en http://localhost:8080 (el navegador no puede leer archivos locales por seguridad).
const http = require("http"), fs = require("fs"), path = require("path");
const { RAIZ } = require("../hooks/comun");
const TIPOS = { ".html": "text/html; charset=utf-8", ".json": "application/json; charset=utf-8", ".jsonl": "text/plain; charset=utf-8", ".csv": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".svg": "image/svg+xml" };
const PUERTO = Number(process.argv[2] || 8080);
http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") { res.writeHead(302, { Location: "/panel/" }); return res.end(); }
  if (url.endsWith("/")) url += "index.html";
  const archivo = path.join(RAIZ, path.normalize(url));
  if (!archivo.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(archivo, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(archivo)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  });
}).listen(PUERTO, () => console.log(`\n  Consola de gobierno: http://localhost:${PUERTO}\n  (Ctrl+C para cerrar)\n`));
