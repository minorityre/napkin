'use strict';
// Full-length screenshot of the landing page at a given width, for design review.
//   npx electron dev/site-page.js <out.png> [width]   (with the site served on :4321)
const { app, BrowserWindow } = require('electron');
const fs = require('fs');

const out = process.argv[2];
const width = Number(process.argv[3]) || 1440;

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width, height: 900, show: false, webPreferences: { offscreen: true, backgroundThrottling: false } });
  await win.loadURL('http://localhost:4321/');
  await new Promise((r) => setTimeout(r, 1500));
  // Reveal the scroll-triggered parts, then grow the window to the full page height.
  const height = await win.webContents.executeJavaScript(`
    document.querySelectorAll('#chatBad, #chatGood').forEach((el) => el.classList.add('play'));
    document.documentElement.style.scrollBehavior = 'auto';
    Math.ceil(document.documentElement.scrollHeight);`);
  win.setContentSize(width, Math.min(height, 16000));
  await new Promise((r) => setTimeout(r, 3500));
  const img = await win.webContents.capturePage();
  fs.writeFileSync(out, img.toPNG());
  console.log(`saved ${out} (${width}x${height})`);
  app.exit(0);
});
