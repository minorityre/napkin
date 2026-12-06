'use strict';
// Minimal static server for previewing site/ locally: node dev/serve-site.js [port]
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'site');
const PORT = Number(process.argv[2]) || 4321;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.ico': 'image/x-icon',
  '.exe': 'application/octet-stream',
};

http.createServer((req, res) => {
  const parsed = new URL(req.url, 'http://x');
  const url = decodeURIComponent(parsed.pathname);
  // Same as "cleanUrls" in vercel.json: /x.html and /x/index.html redirect to /x.
  if (url.endsWith('.html')) {
    const clean = url.replace(/(\/index)?\.html$/, '') || '/';
    res.writeHead(308, { Location: clean + parsed.search }).end();
    return;
  }
  let file = path.normalize(path.join(ROOT, url));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403).end();
    return;
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  else if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
  fs.readFile(file, (err, body) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`Napkin site on http://localhost:${PORT}`));
