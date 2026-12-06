'use strict';
// Renders the icon sources in build/ into every icon the app needs:
//   assets/icon.svg (48 px and up) + assets/icon-small.svg (up to 40 px) -> build/icon.ico,
//   build/icon.png and assets/icon.png;
//   assets/tray.svg -> assets/tray-dark*.png (white mark, dark taskbar) and
//   assets/tray-light*.png (black mark, light taskbar).
// Run: npx electron dev/make-icons.js [preview.png]
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(ROOT, 'assets', name), 'utf8');
const LARGE = read('icon.svg');
const SMALL = read('icon-small.svg');
const TRAY = read('tray.svg');
const TRAY_DARK = TRAY.replace(/GLYPH/g, '#FFFFFF');
const TRAY_LIGHT = TRAY.replace(/GLYPH/g, '#1A1A1A');
const ICO_SIZES = [16, 20, 24, 32, 40, 48, 64, 128, 256];
const svgFor = (size) => (size <= 40 ? SMALL : LARGE);

// ICO with PNG-compressed entries (supported since Windows Vista).
function encodeIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  const dir = Buffer.alloc(16 * entries.length);
  let offset = 6 + dir.length;
  entries.forEach((e, i) => {
    const o = i * 16;
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o);
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o + 1);
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(e.png.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += e.png.length;
  });
  return Buffer.concat([header, dir, ...entries.map((e) => e.png)]);
}

const PAGE = `
  const load = async (svg) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await i.decode(); return i; };
  window.renderSvg = async (svg, size) => {
    const img = await load(svg);
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, size, size);
    return c.toDataURL('image/png');
  };
  // A sheet to judge the icon: tiles on light and dark, and the tray mark on both taskbars.
  window.previewSheet = async (large, small, trayDark, trayLight) => {
    const [L, S, TD, TL] = await Promise.all([load(large), load(small), load(trayDark), load(trayLight)]);
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 640;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#F3F3F1'; ctx.fillRect(0, 0, 540, 470);
    ctx.fillStyle = '#1F1F1F'; ctx.fillRect(540, 0, 540, 470);
    for (const x0 of [0, 540]) {
      ctx.drawImage(L, x0 + 30, 30, 280, 280);
      ctx.drawImage(L, x0 + 340, 40, 128, 128);
      ctx.drawImage(L, x0 + 340, 190, 64, 64);
      let x = x0 + 30;
      for (const s of [48, 40, 32, 24, 20, 16]) { ctx.drawImage(s <= 40 ? S : L, x, 360 + (48 - s), s, s); x += s + 28; }
    }
    // Taskbars: dark (Windows default) and light, with the tray mark at 100 % and 200 %.
    ctx.fillStyle = '#202020'; ctx.fillRect(0, 470, 1080, 85);
    ctx.fillStyle = '#EDEDED'; ctx.fillRect(0, 555, 1080, 85);
    ctx.fillStyle = '#9A9A9A'; ctx.font = '14px Segoe UI'; ctx.fillText('barra oscura', 20, 517); ctx.fillText('barra clara', 20, 602);
    for (const [img, y] of [[TD, 470], [TL, 555]]) {
      ctx.drawImage(img, 400, y + 34, 16, 16);
      ctx.drawImage(img, 460, y + 26, 32, 32);
      ctx.drawImage(img, 540, y + 10, 64, 64);
    }
    return c.toDataURL('image/png');
  };
  true;`;

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false });
  await win.loadURL('about:blank');
  await win.webContents.executeJavaScript(PAGE);
  const render = async (svg, size) => {
    const url = await win.webContents.executeJavaScript(`renderSvg(${JSON.stringify(svg)}, ${size})`);
    return Buffer.from(url.split(',')[1], 'base64');
  };
  const out = (rel, buf) => fs.writeFileSync(path.join(ROOT, rel), buf);

  const entries = [];
  for (const size of ICO_SIZES) entries.push({ size, png: await render(svgFor(size), size) });
  out('build/icon.ico', encodeIco(entries));
  out('build/icon.png', await render(LARGE, 1024));
  out('assets/icon.png', await render(LARGE, 256));
  out('assets/tray-dark.png', await render(TRAY_DARK, 16));
  out('assets/tray-dark@2x.png', await render(TRAY_DARK, 32));
  out('assets/tray-light.png', await render(TRAY_LIGHT, 16));
  out('assets/tray-light@2x.png', await render(TRAY_LIGHT, 32));
  console.log(`icon.ico: ${ICO_SIZES.join(', ')} px; bandeja clara y oscura`);

  if (process.argv[2]) {
    const url = await win.webContents.executeJavaScript(
      `previewSheet(${JSON.stringify(LARGE)}, ${JSON.stringify(SMALL)}, ${JSON.stringify(TRAY_DARK)}, ${JSON.stringify(TRAY_LIGHT)})`
    );
    fs.writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64'));
    console.log('preview:', process.argv[2]);
  }
  app.exit(0);
});
