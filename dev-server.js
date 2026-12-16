// Servidor local dos sites Sindloc (sem dependências). Uso: node dev-server.js [porta]
// Cada estado abre em http://<uf>.localhost:8080, pois os sites usam caminhos absolutos (/assets/...).
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'Sindloc');
const PORT = Number(process.argv[2]) || 8080;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8',
};
const listSites = () => fs.readdirSync(ROOT).filter((d) => fs.existsSync(path.join(ROOT, d, 'assets')));

http.createServer((req, res) => {
  const send = (code, type, body) => {
    res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  };
  const site = (req.headers.host || '').split(':')[0].replace(/\.?localhost$/, '');
  if (!listSites().includes(site)) {
    const links = listSites().map((s) => `<li><a href="http://${s}.localhost:${PORT}/">${s.toUpperCase()}</a> · <a href="http://${s}.localhost:${PORT}/admin">admin</a></li>`);
    return send(200, TYPES['.html'], `<!doctype html><meta charset="utf-8"><title>Sindloc local</title><body style="font:18px system-ui;margin:40px"><h1>Sindloc: sites locais</h1><ul>${links.join('')}</ul>`);
  }
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return send(400, 'text/plain', 'URL inválida'); }
  const base = path.join(ROOT, site);
  let file = path.join(base, pathname);
  if (file !== base && !file.startsWith(base + path.sep)) return send(403, 'text/plain', 'Proibido');
  // Mesmo comportamento do .htaccess: o que não existe em disco cai no index.html (SPA)
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) file = path.join(base, 'index.html');
  send(200, TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', fs.readFileSync(file));
}).listen(PORT, '127.0.0.1', () => console.log(`Sindloc local: http://localhost:${PORT}`));
