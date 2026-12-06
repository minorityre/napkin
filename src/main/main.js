'use strict';
const {
  app, BrowserWindow, globalShortcut, ipcMain, Tray, Menu, nativeImage,
  screen, dialog, shell, session, nativeTheme,
} = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const store = require('./store');
const clip = require('./clipboard');
const sender = require('./sender');
const ai = require('./ai');
const { transcribe } = require('./transcribe');

const HOTKEY = 'CommandOrControl+Shift+D';
const HOTKEY_LABEL = process.platform === 'darwin' ? '⌘⇧D' : 'Ctrl+Shift+D';
const ASSETS = path.join(__dirname, '..', '..', 'assets');

// The window is transparent with a margin around the visible panel: room for the glow.
// Keep MARGIN in sync with the body padding in styles.css.
const MARGIN = 18;
const DEFAULT_SIZE = { width: 476, height: 656 };
const MIN_SIZE = { width: 380, height: 440 };
// Docked tile window, including its glow margin (keep in sync with body.mini in styles.css).
const MINI_SIDE = { width: 60, height: 68 }; // docked to the left or right edge
const MINI_TOP = { width: 68, height: 60 }; // docked to the top edge
const miniSize = (side) => (side === 'top' ? MINI_TOP : MINI_SIDE);
const EDGE = 8; // the panel counts as "at the edge" within this many pixels

let win = null;
let tray = null;
let pinned = true;
let quitting = false;
let suppressBlur = false;

// Window layout: where it floats, how big it is, and whether it's docked to a screen edge.
let layout = { float: null, size: { ...DEFAULT_SIZE }, dock: null };
let mode = 'full'; // 'full' | 'mini'
let previewSide = null;
let ignoreMovesUntil = 0;
let clickThrough = false;

// Transparent margin around the panel lets clicks through to the app underneath.
function setClickThrough(on) {
  if (Boolean(on) === clickThrough || !win) return;
  clickThrough = Boolean(on);
  win.setIgnoreMouseEvents(clickThrough, { forward: true });
}

// Development hooks, all off unless the variable is set:
// NAPKIN_USER_DATA (separate data folder), NAPKIN_THEME (light|dark),
// NAPKIN_SHOT (save a screenshot of the window), NAPKIN_EVAL (JS run before the shot),
// NAPKIN_SHOT_QUIT (quit after the screenshot).
if (process.env.NAPKIN_USER_DATA) app.setPath('userData', process.env.NAPKIN_USER_DATA);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => showWindow());
}

if (process.platform === 'win32') app.setAppUserModelId('app.napkin');

// ---- Layout helpers ---------------------------------------------------------------

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));

function loadLayout() {
  const saved = store.getBounds();
  if (!saved) return;
  if (saved.x !== undefined) {
    // Older format: plain bounds.
    layout.float = saved;
    layout.size = { width: saved.width, height: saved.height };
    return;
  }
  layout = { float: saved.float || null, size: saved.size || { ...DEFAULT_SIZE }, dock: saved.dock || null };
}

function saveLayout() {
  store.setBounds(layout);
}

function displayFor(bounds) {
  return screen.getDisplayMatching(bounds);
}

function setBoundsQuietly(bounds) {
  ignoreMovesUntil = Date.now() + 450;
  win.setBounds({
    x: Math.round(bounds.x), y: Math.round(bounds.y),
    width: Math.round(bounds.width), height: Math.round(bounds.height),
  });
}

// Which screen edge the visible panel touches (or crosses), if any; the closest one wins.
function edgeSide(b, reach = EDGE, margin = MARGIN) {
  const wa = displayFor(b).workArea;
  const gaps = [
    ['left', b.x + margin - wa.x],
    ['right', wa.x + wa.width - (b.x + b.width - margin)],
    ['top', b.y + margin - wa.y],
  ].filter(([, gap]) => gap <= reach);
  if (!gaps.length) return null;
  return gaps.sort((a, z) => a[1] - z[1])[0][0];
}

// Where along its edge a docked tile sits: height for the sides, horizontal centre for the top.
function dockAt(side, display, b) {
  const wa = display.workArea;
  if (side === 'top') return { side, x: b ? b.x + b.width / 2 : wa.x + wa.width / 2, displayId: display.id };
  return { side, y: b ? b.y + b.height / 2 : wa.y + wa.height / 2, displayId: display.id };
}

function sendMode(extra = {}) {
  win.webContents.send('mode', { mode, side: layout.dock?.side || null, docked: Boolean(layout.dock), ...extra });
}

function floatingBounds() {
  const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const wa = display.workArea;
  const width = Math.min(layout.size.width, wa.width + 2 * MARGIN);
  const height = Math.min(layout.size.height, wa.height + 2 * MARGIN);
  const f = layout.float;
  const inside = f && f.x + MARGIN >= wa.x && f.y + MARGIN >= wa.y &&
    f.x + width - MARGIN <= wa.x + wa.width && f.y + height - MARGIN <= wa.y + wa.height;
  if (inside) return { x: f.x, y: f.y, width, height };
  return { x: wa.x + wa.width - width - 16, y: wa.y + 56, width, height };
}

function dockDisplay() {
  const d = layout.dock;
  return screen.getAllDisplays().find((x) => x.id === d.displayId) || screen.getPrimaryDisplay();
}

// ---- Window ---------------------------------------------------------------

function createWindow() {
  loadLayout();
  win = new BrowserWindow({
    ...floatingBounds(),
    frame: false,
    transparent: true,
    resizable: false, // transparent windows resize through the custom handles
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: !store.getShowInTaskbar(),
    show: false,
    fullscreenable: false,
    maximizable: false,
    minimizable: false,
    backgroundColor: '#00000000',
    icon: path.join(ASSETS, 'icon.png'),
    title: 'Napkin',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });
  win.setAlwaysOnTop(true, 'floating');
  if (process.platform === 'darwin') win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());

  win.on('focus', () => {
    win.webContents.send('focus', true);
    if (mode === 'full' && !suppressBlur) refreshTargets();
  });
  // The pin decides, docked or not: pinned stays open beside the agent; unpinned hides,
  // or tucks back into its tile when docked.
  win.on('blur', () => {
    win.webContents.send('focus', false);
    if (suppressBlur || !win.isVisible() || pinned) return;
    if (layout.dock) {
      if (mode === 'full') collapseToDock();
      return;
    }
    win.hide();
  });
  win.on('close', (e) => {
    if (!quitting) {
      e.preventDefault();
      win.hide();
    }
  });

  // While dragging the window by its header: preview docking when it reaches an edge.
  win.on('move', () => {
    if (mode !== 'full' || Date.now() < ignoreMovesUntil) return;
    const side = edgeSide(win.getBounds());
    if (side !== previewSide) {
      previewSide = side;
      win.webContents.send('dock-preview', side);
    }
  });
  win.on('moved', () => {
    if (mode !== 'full' || Date.now() < ignoreMovesUntil) return;
    onMoveEnd();
  });

  win.once('ready-to-show', () => {
    if (layout.dock) collapseToDock();
    else showWindow();
    if (process.env.NAPKIN_SHOT) devScreenshot();
  });
  win.webContents.on('console-message', (event) => {
    if (event.level === 'error' || process.env.NAPKIN_SHOT) console.log(`[renderer] ${event.message}`);
  });
}

// When a drag of the panel ends: dock if it was left at a screen edge, otherwise it floats there.
function onMoveEnd() {
  const b = win.getBounds();
  const side = edgeSide(b);
  if (previewSide) win.webContents.send('dock-preview', null);
  previewSide = null;
  if (side) {
    layout.dock = dockAt(side, displayFor(b)); // centred along that edge
    saveLayout();
    collapseToDock();
  } else {
    layout.dock = null;
    layout.float = b;
    saveLayout();
    sendMode();
  }
}

function devScreenshot() {
  setTimeout(async () => {
    try {
      // NAPKIN_MAIN_EVAL: test hook to simulate a window drag. It runs only when someone launches
      // an unpackaged dev build with NAPKIN_SHOT and this variable set; never in the installed app.
      if (process.env.NAPKIN_MAIN_EVAL && !app.isPackaged) {
        await eval(`(async () => { ${process.env.NAPKIN_MAIN_EVAL} })()`);
        await new Promise((r) => setTimeout(r, 600));
      }
      if (process.env.NAPKIN_EVAL) {
        await win.webContents.executeJavaScript(process.env.NAPKIN_EVAL);
        await new Promise((r) => setTimeout(r, 900));
      }
      const img = await win.webContents.capturePage();
      require('fs').writeFileSync(process.env.NAPKIN_SHOT, img.toPNG());
      console.log(`[napkin] screenshot saved to ${process.env.NAPKIN_SHOT}`);
    } catch (err) {
      console.error('[napkin] screenshot failed', err);
    }
    if (process.env.NAPKIN_SHOT_QUIT) {
      quitting = true;
      app.quit();
    }
  }, 1500);
}

// Docked: a small tile stuck to the screen edge.
function collapseToDock() {
  const d = layout.dock;
  if (!d) return;
  const wa = dockDisplay().workArea;
  const size = miniSize(d.side);
  let x;
  let y;
  if (d.side === 'top') {
    x = clamp(d.x - size.width / 2, wa.x, wa.x + wa.width - size.width);
    y = wa.y;
  } else {
    x = d.side === 'left' ? wa.x : wa.x + wa.width - size.width;
    y = clamp(d.y - size.height / 2, wa.y, wa.y + wa.height - size.height);
  }
  mode = 'mini';
  setClickThrough(false);
  sendMode();
  setBoundsQuietly({ x, y, ...size });
  if (!win.isVisible()) win.showInactive();
}

// Docked and opened: the full panel slides out next to its edge.
function expandFromDock() {
  const d = layout.dock;
  if (!d) return showWindow();
  const wa = dockDisplay().workArea;
  const width = Math.min(layout.size.width, wa.width + 2 * MARGIN);
  const height = Math.min(layout.size.height, wa.height + 2 * MARGIN);
  let x;
  let y;
  if (d.side === 'top') {
    x = clamp(d.x - width / 2, wa.x - MARGIN, wa.x + wa.width - width + MARGIN);
    y = wa.y + EDGE + 2 - MARGIN;
  } else {
    x = d.side === 'left' ? wa.x + EDGE + 2 - MARGIN : wa.x + wa.width - width - EDGE - 2 + MARGIN;
    y = clamp(d.y - height / 2, wa.y - MARGIN, wa.y + wa.height - height + MARGIN);
  }
  mode = 'full';
  setClickThrough(false);
  sendMode();
  setBoundsQuietly({ x, y, width, height });
  win.show();
  win.focus();
  win.webContents.send('window:shown');
}

function showWindow() {
  if (!win) return;
  if (layout.dock) return expandFromDock();
  setClickThrough(false);
  if (!win.isVisible() || mode !== 'full') {
    mode = 'full';
    sendMode();
    setBoundsQuietly(floatingBounds());
  }
  win.show();
  win.focus();
  win.webContents.send('window:shown');
}

function toggleWindow() {
  if (!win) return;
  if (layout.dock) {
    if (mode === 'full' && win.isFocused()) collapseToDock();
    else expandFromDock();
    return;
  }
  if (win.isVisible() && win.isFocused()) win.hide();
  else showWindow();
}

function hideOrCollapse() {
  if (layout.dock) collapseToDock();
  else win.hide();
}

// Where Send will paste: the open windows, front to back, and the default one (the window
// the user was in before Napkin). Refreshed whenever Napkin comes to the front.
let targetsSeq = 0;
async function refreshTargets() {
  const mine = ++targetsSeq;
  try {
    const targets = await sender.listTargets();
    if (mine === targetsSeq && win && !win.isDestroyed()) win.webContents.send('send-targets', targets);
    return targets;
  } catch (err) {
    console.error('[napkin] could not list windows', err.message);
    return { list: [], defaultId: null };
  }
}

// After a send: pinned stays visible (without taking focus back from the chat); unpinned
// hides, or goes back to its tile when docked.
function afterSend() {
  if (!pinned) return hideOrCollapse();
  if (win.isVisible()) return;
  if (layout.dock) collapseToDock();
  else win.showInactive();
}

// Microsoft Store (MSIX) build. Windows starts it at sign-in through the package's startup
// task (the user turns it off in Windows Settings > Apps > Startup), so the login-item API,
// which doesn't reach a packaged app, is left alone there.
const STORE_BUILD = process.windowsStore === true;

// In a Store build Windows keeps what the app writes to AppData in the package's own folder,
// and that is the folder Explorer has to open.
function dataFolder() {
  if (!STORE_BUILD) return store.dir;
  const m = /WindowsApps[\\/]([^\\/]+)/i.exec(process.execPath);
  if (!m) return store.dir;
  const parts = m[1].split('_'); // Name_Version_Arch_ResourceId_PublisherId
  const family = `${parts[0]}_${parts[parts.length - 1]}`;
  const local = path.join(process.env.LOCALAPPDATA || '', 'Packages', family, 'LocalCache', 'Roaming', path.basename(store.dir));
  return fs.existsSync(local) ? local : store.dir;
}

// In development the executable is plain Electron, so it needs the app path as an argument.
function setOpenAtLogin(enabled) {
  if (STORE_BUILD) return;
  const opts = { openAtLogin: enabled };
  if (!app.isPackaged) Object.assign(opts, { path: process.execPath, args: [app.getAppPath()] });
  app.setLoginItemSettings(opts);
}

function isOpenAtLogin() {
  if (STORE_BUILD) return true;
  const opts = app.isPackaged ? {} : { path: process.execPath, args: [app.getAppPath()] };
  return app.getLoginItemSettings(opts).openAtLogin;
}

// The few strings the main process shows itself (tray menu, dialogs), in the app's language.
const L = (es, en) => (store.getLanguage() === 'en' ? en : es);

// ---- Tray -----------------------------------------------------------------

function buildTrayMenu() {
  const login = isOpenAtLogin();
  return Menu.buildFromTemplate([
    { label: `${L('Mostrar Napkin', 'Show Napkin')}    ${HOTKEY_LABEL}`, click: showWindow },
    { label: L('Ajustes', 'Settings'), click: () => { showWindow(); win.webContents.send('command', 'settings'); } },
    {
      label: L('Soltar del borde', 'Undock from the edge'),
      enabled: Boolean(layout.dock),
      click: () => {
        layout.dock = null;
        saveLayout();
        showWindow();
      },
    },
    { type: 'separator' },
    ...(STORE_BUILD ? [] : [{
      label: L('Iniciar con el sistema', 'Open at sign-in'),
      type: 'checkbox',
      checked: login,
      click: (item) => {
        setOpenAtLogin(item.checked);
        store.setSettings({ openAtLogin: item.checked });
      },
    }]),
    { label: L('Abrir carpeta de datos', 'Open data folder'), click: () => shell.openPath(dataFolder()) },
    { type: 'separator' },
    { label: L('Salir', 'Quit'), click: () => { quitting = true; app.quit(); } },
  ]);
}

// Monochrome tray mark: white on a dark taskbar, black on a light one (the taskbar can use
// a different theme from apps, hence shouldUseDarkColorsForSystemIntegratedUI on Windows).
// Icons repainted in the user's accent colour by the renderer (see renderAppIcons in app.js).
let customIcons = null;
const isPngDataUrl = (s) => typeof s === 'string' && s.startsWith('data:image/png;base64,');

function trayIcon() {
  const darkBar = nativeTheme.shouldUseDarkColorsForSystemIntegratedUI ?? nativeTheme.shouldUseDarkColors;
  if (customIcons) {
    const icon = nativeImage.createFromDataURL(darkBar ? customIcons.trayDark1 : customIcons.trayLight1);
    icon.addRepresentation({ scaleFactor: 2, dataURL: darkBar ? customIcons.trayDark2 : customIcons.trayLight2 });
    return icon;
  }
  const name = darkBar ? 'tray-dark' : 'tray-light';
  const icon = nativeImage.createFromPath(path.join(ASSETS, `${name}.png`));
  const icon2x = nativeImage.createFromPath(path.join(ASSETS, `${name}@2x.png`));
  if (!icon2x.isEmpty()) icon.addRepresentation({ scaleFactor: 2, buffer: icon2x.toPNG() });
  return icon;
}

function createTray() {
  tray = new Tray(trayIcon());
  nativeTheme.on('updated', () => tray && tray.setImage(trayIcon()));
  tray.setToolTip(`Napkin (${HOTKEY_LABEL})`);
  tray.setContextMenu(buildTrayMenu());
  tray.on('click', toggleWindow);
  tray.on('right-click', () => tray.setContextMenu(buildTrayMenu()));
}

// ---- IPC ------------------------------------------------------------------

function registerIpc() {
  const absPath = (file) => store.mediaPath(file);

  ipcMain.handle('state:load', () => ({
    data: store.loadData(),
    settings: store.publicSettings(),
    models: ai.MODELS,
    mediaBase: pathToFileURL(store.mediaDir).href,
    platform: process.platform,
    hotkey: HOTKEY_LABEL,
    storeBuild: STORE_BUILD,
    pinned,
    mode,
    side: layout.dock?.side || null,
    docked: Boolean(layout.dock),
    lang: store.getLanguage(),
    iconSources: {
      icon: fs.readFileSync(path.join(ASSETS, 'icon.svg'), 'utf8'),
      tray: fs.readFileSync(path.join(ASSETS, 'tray.svg'), 'utf8'),
    },
  }));
  ipcMain.on('state:save', (_e, data) => store.saveData(data));

  ipcMain.on('app:icons', (_e, icons) => {
    const keys = ['trayDark1', 'trayDark2', 'trayLight1', 'trayLight2', 'window'];
    if (!icons || !keys.every((k) => isPngDataUrl(icons[k]))) return;
    customIcons = icons;
    if (tray) tray.setImage(trayIcon());
    win.setIcon(nativeImage.createFromDataURL(icons.window));
  });

  ipcMain.handle('media:saveData', (_e, buffer, ext) => store.saveMediaBuffer(buffer, ext));
  ipcMain.handle('media:import', (_e, filePath) => store.importFile(filePath));
  ipcMain.handle('media:read', (_e, file) => store.readMedia(file));
  ipcMain.handle('media:path', (_e, file) => absPath(file));
  // Open a saved image or video in the system viewer, or show it in its folder.
  ipcMain.on('media:open', (_e, file) => shell.openPath(absPath(file)));
  ipcMain.on('media:reveal', (_e, file) => shell.showItemInFolder(absPath(file)));

  ipcMain.handle('clip:copy', (_e, items) => clip.copyItems(items, absPath));
  ipcMain.handle('clip:image', (_e, file) => clip.writeImage(file, absPath));
  ipcMain.handle('clip:path', (_e, file) => clip.writeText(absPath(file)));

  // Right-click on an image: a native menu; resolves with the chosen action (or null).
  ipcMain.handle('menu:media', (_e, opts = {}) => new Promise((resolve) => {
    const pick = (id) => () => resolve(id);
    const template = [];
    if (opts.view) template.push({ label: L('Ver en grande', 'View large'), click: pick('view') }, { type: 'separator' });
    if (opts.image) template.push({ label: L('Copiar imagen', 'Copy image'), click: pick('copy') });
    template.push(
      { label: L('Copiar ruta del archivo', 'Copy file path'), click: pick('path') },
      { type: 'separator' },
      { label: L('Abrir con el visor del sistema', 'Open in the system viewer'), click: pick('open') },
      { label: L('Mostrar en la carpeta', 'Show in folder'), click: pick('reveal') },
    );
    Menu.buildFromTemplate(template).popup({ window: win, callback: () => setTimeout(() => resolve(null), 30) });
  }));

  ipcMain.handle('targets:list', () => refreshTargets());

  ipcMain.handle('send:active', async (_e, items, target) => {
    suppressBlur = true;
    try {
      const own = [path.parse(process.execPath).name.toLowerCase(), 'electron', 'napkin'];
      const result = await sender.sendItems(items, absPath, { target: target || null, ownNames: own, hideOwn: () => win.hide() });
      if (!result.ok) showWindow();
      else afterSend();
      return result;
    } finally {
      suppressBlur = false;
    }
  });

  ipcMain.on('ai:improve', (e, payload) => {
    const emit = (channel, data) => {
      if (!e.sender.isDestroyed()) e.sender.send(channel, data);
    };
    ai.improve(payload, { apiKey: store.getAnthropicKey(), model: store.getModel(), absPath, emit });
  });
  ipcMain.on('ai:cancel', (_e, reqId) => ai.cancel(reqId));

  ipcMain.handle('voice:transcribe', async (_e, buffer, mime) => {
    try {
      return { ok: true, text: await transcribe(buffer, mime, store.getVoiceConfig()) };
    } catch (err) {
      return { ok: false, code: err.code || 'error', message: err.message };
    }
  });

  ipcMain.handle('dialog:folder', async () => {
    suppressBlur = true;
    try {
      const res = await dialog.showOpenDialog(win, { properties: ['openDirectory'], title: L('Vincular carpeta del proyecto', 'Link project folder') });
      return res.canceled ? null : res.filePaths[0];
    } finally {
      suppressBlur = false;
      win.focus();
    }
  });

  ipcMain.handle('settings:set', (_e, patch) => {
    if (typeof patch.openAtLogin === 'boolean' && patch.openAtLogin !== isOpenAtLogin()) setOpenAtLogin(patch.openAtLogin);
    if (typeof patch.showInTaskbar === 'boolean') win.setSkipTaskbar(!patch.showInTaskbar);
    const s = store.setSettings(patch);
    if (tray) tray.setContextMenu(buildTrayMenu());
    return s;
  });

  ipcMain.on('win:hide', () => hideOrCollapse());
  ipcMain.on('win:pinned', (_e, value) => { pinned = Boolean(value); });

  // Resizing from any edge or corner handle (full mode only).
  ipcMain.on('win:bounds', (_e, b) => {
    if (mode !== 'full') return;
    const cur = win.getBounds();
    const width = Math.max(MIN_SIZE.width, Math.round(b.width));
    const height = Math.max(MIN_SIZE.height, Math.round(b.height));
    // When a left-side handle hits the minimum width, keep the right edge still.
    const x = b.x !== undefined ? (width === Math.round(b.width) ? b.x : cur.x + cur.width - width) : cur.x;
    setBoundsQuietly({ x, y: b.y ?? cur.y, width, height });
    layout.size = { width, height };
    if (!layout.dock) layout.float = win.getBounds();
    saveLayout();
  });

  ipcMain.on('win:clickThrough', (_e, on) => setClickThrough(on));

  // Dragging the docked tile: along the edge to move it, away from the edge to release it.
  ipcMain.on('win:miniMove', (_e, p) => {
    if (mode !== 'mini') return;
    ignoreMovesUntil = Date.now() + 450;
    win.setPosition(Math.round(p.x), Math.round(p.y));
  });
  ipcMain.on('win:miniDrop', () => {
    if (mode !== 'mini') return;
    const b = win.getBounds();
    const display = displayFor(b);
    const wa = display.workArea;
    const side = edgeSide(b, 56, 0);
    if (side) layout.dock = dockAt(side, display, b); // stays where it was dropped along that edge
    else {
      // Released in the open: float the full panel around where it was dropped.
      layout.dock = null;
      const width = Math.min(layout.size.width, wa.width);
      const height = Math.min(layout.size.height, wa.height);
      layout.float = {
        x: clamp(b.x + b.width / 2 - width / 2, wa.x - MARGIN, wa.x + wa.width - width + MARGIN),
        y: clamp(b.y - 24, wa.y - MARGIN, wa.y + wa.height - height + MARGIN),
        width, height,
      };
      saveLayout();
      mode = 'full';
      sendMode();
      setBoundsQuietly(layout.float);
      win.show();
      win.focus();
      win.webContents.send('window:shown');
      return;
    }
    saveLayout();
    collapseToDock();
  });
  ipcMain.on('win:expand', () => expandFromDock());

  ipcMain.on('shell:open', (_e, url) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
  });
  ipcMain.on('shell:dataDir', () => shell.openPath(dataFolder()));
}

// ---- Lifecycle ------------------------------------------------------------

app.whenReady().then(async () => {
  if (process.env.NAPKIN_THEME) nativeTheme.themeSource = process.env.NAPKIN_THEME;
  store.init();
  try {
    const removed = await store.gcMedia(store.loadData());
    if (removed) console.log(`[napkin] removed ${removed} unused media files`);
  } catch (err) {
    console.error('[napkin] media cleanup failed', err);
  }

  session.defaultSession.setPermissionRequestHandler((_wc, permission, cb) => {
    cb(['media', 'clipboard-read', 'clipboard-sanitized-write'].includes(permission));
  });

  registerIpc();
  createWindow();
  createTray();
  sender.warmUp();

  const hotkeyOk = globalShortcut.register(HOTKEY, toggleWindow);
  console.log(`[napkin] atajo ${HOTKEY_LABEL}: ${hotkeyOk ? 'activo' : 'no disponible'}`);
  if (!hotkeyOk) {
    console.error(`[napkin] could not register ${HOTKEY}; another app is using it`);
    tray.displayBalloon?.({
      title: 'Napkin',
      content: L(`Otra app ya usa ${HOTKEY_LABEL}. Abre Napkin desde el icono de la bandeja.`, `Another app already uses ${HOTKEY_LABEL}. Open Napkin from its tray icon.`),
    });
  }
});

app.on('before-quit', () => {
  quitting = true;
  store.flush();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  sender.dispose();
});

// Keep running in the tray when the window is closed.
app.on('window-all-closed', (e) => e.preventDefault());
