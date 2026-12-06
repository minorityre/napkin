'use strict';
// Watches the landing page's live demo play on its own and saves screenshots along the way.
// Run with the site served (node dev/serve-site.js):
//   npx electron dev/site-check.js <out-dir> [seconds] [width] [height]
// Renders off-screen so it works without a visible window.
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const out = process.argv[2] || '.';
const seconds = Number(process.argv[3]) || 75;
const width = Number(process.argv[4]) || 1440;
const height = Number(process.argv[5]) || 900;

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width, height, show: false, webPreferences: { offscreen: true, backgroundThrottling: false } });
  win.webContents.setFrameRate(30);
  await win.loadURL('http://localhost:4321/');
  await new Promise((r) => setTimeout(r, 1200));
  await win.webContents.executeJavaScript(`
    window.__log = [];
    addEventListener('message', (e) => {
      const d = e.data || {};
      if (d.source === 'napkin-demo' && ['ready', 'scene', 'done', 'copied', 'agent-question', 'accent', 'takeover'].includes(d.type))
        window.__log.push((performance.now() / 1000).toFixed(1) + 's ' + d.type + ' ' + (d.scene || d.accent || ''));
    });
    scrollTo({ top: document.querySelector('.desk').getBoundingClientRect().top + scrollY - 64, behavior: 'instant' });
    true;`);
  const shots = (process.env.SHOTS || '5,15,26,36,45,54,66').split(',').map(Number);
  const start = Date.now();
  for (const t of shots.filter((s) => s < seconds)) {
    const wait = start + t * 1000 - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(out, `site-${width}-${t}s.png`), img.toPNG());
  }
  const rest = start + seconds * 1000 - Date.now();
  if (rest > 0) await new Promise((r) => setTimeout(r, rest));
  const log = await win.webContents.executeJavaScript('window.__log');
  console.log(log.join('\n'));
  app.exit(0);
});
