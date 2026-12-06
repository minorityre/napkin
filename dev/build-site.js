'use strict';
// Builds the website's live demo: copies the real Napkin interface (src/renderer) into
// site/app, adds the browser stand-ins from site/app-src (mock bridge, demo data, scene
// director, sample screenshots) and the icon files the page uses.
// Run: node dev/build-site.js   (then serve site/, e.g. node dev/serve-site.js)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const APP = path.join(SITE, 'app');

fs.rmSync(APP, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'src', 'renderer'), APP, { recursive: true });
fs.cpSync(path.join(SITE, 'app-src'), APP, { recursive: true });

const indexPath = path.join(APP, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
const before = '<script src="i18n.js"></script>';
const after = '<script src="app.js"></script>';
if (!html.includes(before) || !html.includes(after)) throw new Error('index.html changed: update dev/build-site.js');
html = html
  .replace(before, `<script src="demo-data.js"></script>\n  <script src="mock.js"></script>\n  ${before}`)
  .replace(after, `${after}\n  <script src="director.js"></script>`)
  .replace('<html lang="es">', '<html lang="en">');
fs.writeFileSync(indexPath, html);

const img = path.join(SITE, 'img');
fs.mkdirSync(img, { recursive: true });
fs.copyFileSync(path.join(ROOT, 'assets', 'icon.svg'), path.join(img, 'icon.svg'));
fs.copyFileSync(path.join(ROOT, 'assets', 'icon.png'), path.join(img, 'icon-256.png'));
fs.copyFileSync(path.join(ROOT, 'build', 'icon.png'), path.join(img, 'icon-1024.png'));
fs.copyFileSync(path.join(ROOT, 'src', 'renderer', 'fonts', 'figtree-latin-wght-normal.woff2'), path.join(SITE, 'figtree.woff2'));

console.log('site/app listo:', fs.readdirSync(APP).join(', '));
