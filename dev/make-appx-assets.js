'use strict';
// Renders the Microsoft Store (MSIX) tile images into build/appx/ from assets/icon.svg and
// assets/icon-small.svg (the same sources as the .ico). Every image carries a scale or
// target-size qualifier, so electron-builder builds resources.pri and Windows picks the
// sharpest one for each screen. Run: npx electron dev/make-appx-assets.js [preview.png]
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'build', 'appx');
const read = (name) => fs.readFileSync(path.join(ROOT, 'assets', name), 'utf8');
const LARGE = read('icon.svg');
const SMALL = read('icon-small.svg');

// [file, width, height, share of the shorter side the icon takes]
const ASSETS = [];
const scaled = (base, w, h, share, scales) => {
  for (const s of scales) ASSETS.push([`${base}.scale-${s}.png`, Math.round((w * s) / 100), Math.round((h * s) / 100), share]);
};
scaled('StoreLogo', 50, 50, 1, [100, 125, 150, 200, 400]);
scaled('Square44x44Logo', 44, 44, 1, [100, 125, 150, 200, 400]);
scaled('Square150x150Logo', 150, 150, 0.6, [100, 125, 150, 200, 400]);
scaled('Wide310x150Logo', 310, 150, 0.6, [100, 125, 150, 200, 400]);
scaled('SmallTile', 71, 71, 0.7, [100, 125, 150, 200, 400]);
scaled('LargeTile', 310, 310, 0.5, [100, 125, 150, 200, 400]);
// Taskbar, Start list and file dialogs ask for exact pixel sizes, plated and unplated.
for (const t of [16, 20, 24, 30, 32, 36, 40, 48, 60, 64, 72, 80, 96, 256]) {
  ASSETS.push([`Square44x44Logo.targetsize-${t}.png`, t, t, 1]);
  ASSETS.push([`Square44x44Logo.targetsize-${t}_altform-unplated.png`, t, t, 1]);
}

const PAGE = `
  const load = async (svg) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await i.decode(); return i; };
  window.renderTile = async (svg, w, h, share) => {
    const img = await load(svg);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    const s = Math.round(Math.min(w, h) * share);
    ctx.drawImage(img, Math.round((w - s) / 2), Math.round((h - s) / 2), s, s);
    return c.toDataURL('image/png');
  };
  // Tiles on a Windows accent colour and the small icons on dark and light taskbars.
  window.previewSheet = async (files) => {
    const imgs = await Promise.all(files.map(async (f) => { const i = new Image(); i.src = f.url; await i.decode(); return { ...f, i }; }));
    const c = document.createElement('canvas');
    c.width = 1100; c.height = 560;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1F1F1F'; ctx.fillRect(0, 0, 1100, 560);
    const get = (n) => imgs.find((x) => x.name === n).i;
    ctx.fillStyle = '#2D4FD6';
    ctx.fillRect(30, 30, 300, 300); ctx.drawImage(get('Square150x150Logo.scale-200.png'), 30, 30, 300, 300);
    ctx.fillRect(360, 30, 620, 300); ctx.drawImage(get('Wide310x150Logo.scale-200.png'), 360, 30, 620, 300);
    ctx.fillRect(30, 360, 142, 142); ctx.drawImage(get('SmallTile.scale-200.png'), 30, 360, 142, 142);
    ctx.fillStyle = '#202020'; ctx.fillRect(200, 380, 880, 60);
    ctx.fillStyle = '#EDEDED'; ctx.fillRect(200, 450, 880, 60);
    let x = 230;
    for (const t of [16, 24, 32, 48]) {
      const i = get('Square44x44Logo.targetsize-' + t + '_altform-unplated.png');
      ctx.drawImage(i, x, 410 - t / 2, t, t); ctx.drawImage(i, x, 480 - t / 2, t, t); x += t + 40;
    }
    return c.toDataURL('image/png');
  };
  true;`;

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false });
  await win.loadURL('about:blank');
  await win.webContents.executeJavaScript(PAGE);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const made = [];
  for (const [name, w, h, share] of ASSETS) {
    const svg = Math.min(w, h) * share <= 40 ? SMALL : LARGE;
    const url = await win.webContents.executeJavaScript(`renderTile(${JSON.stringify(svg)}, ${w}, ${h}, ${share})`);
    fs.writeFileSync(path.join(OUT, name), Buffer.from(url.split(',')[1], 'base64'));
    made.push({ name, url });
  }
  console.log(`${made.length} imágenes en build/appx`);
  if (process.argv[2]) {
    const url = await win.webContents.executeJavaScript(`previewSheet(${JSON.stringify(made)})`);
    fs.writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64'));
    console.log('preview:', process.argv[2]);
  }
  app.exit(0);
});
