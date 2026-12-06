'use strict';
// Local-first persistence: napkin.json (projects, drafts, history), settings.json
// (keys encrypted with safeStorage), bounds.json and a media/ folder for files.
const { app, safeStorage } = require('electron');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');

const IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp']);
const VIDEO_EXT = new Set(['mp4', 'mov', 'webm', 'mkv', 'm4v', 'avi']);

let dir, mediaDir, dataFile, settingsFile, boundsFile;
let pendingData = null;
let saveTimer = null;

function init() {
  dir = app.getPath('userData');
  mediaDir = path.join(dir, 'media');
  dataFile = path.join(dir, 'napkin.json');
  settingsFile = path.join(dir, 'settings.json');
  boundsFile = path.join(dir, 'bounds.json');
  fs.mkdirSync(mediaDir, { recursive: true });
}

function newId() {
  return Date.now().toString(36) + crypto.randomBytes(4).toString('hex');
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(file, obj) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 1));
  fs.renameSync(tmp, file);
}

function defaultData() {
  const id = newId();
  return {
    version: 1,
    currentProjectId: id,
    projects: [{ id, name: 'General', folder: null, draft: [], history: [] }],
  };
}

function loadData() {
  const data = readJson(dataFile, null);
  if (!data || !Array.isArray(data.projects) || data.projects.length === 0) return defaultData();
  return data;
}

// Renderer sends the whole state on every change; we coalesce writes.
function saveData(data) {
  pendingData = data;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 250);
}

function flush() {
  clearTimeout(saveTimer);
  if (!pendingData) return;
  try {
    writeJsonAtomic(dataFile, pendingData);
    pendingData = null;
  } catch (err) {
    console.error('[napkin] could not save data', err);
  }
}

// ---- Settings -------------------------------------------------------------

const DEFAULT_SETTINGS = {
  model: 'claude-haiku-5-5',
  voiceProvider: 'none',
  openAtLogin: false,
  showInTaskbar: true,
  accent: 'azul',
  language: 'en',
  anthropicKey: null,
  voiceKey: null,
};

function loadSettings() {
  return { ...DEFAULT_SETTINGS, ...readJson(settingsFile, {}) };
}

function encrypt(value) {
  if (safeStorage.isEncryptionAvailable()) {
    return { enc: 'safe', v: safeStorage.encryptString(value).toString('base64') };
  }
  return { enc: 'plain', v: Buffer.from(value, 'utf8').toString('base64') };
}

function decrypt(entry) {
  if (!entry || !entry.v) return null;
  try {
    const buf = Buffer.from(entry.v, 'base64');
    return entry.enc === 'safe' ? safeStorage.decryptString(buf) : buf.toString('utf8');
  } catch {
    return null;
  }
}

function publicSettings() {
  const s = loadSettings();
  return {
    model: s.model,
    voiceProvider: s.voiceProvider,
    openAtLogin: s.openAtLogin,
    hasAnthropicKey: Boolean(s.anthropicKey) || Boolean(process.env.ANTHROPIC_API_KEY),
    hasVoiceKey: Boolean(s.voiceKey),
    showInTaskbar: s.showInTaskbar !== false,
    accent: s.accent || DEFAULT_SETTINGS.accent,
    language: s.language === 'es' ? 'es' : 'en',
  };
}

function setSettings(patch) {
  const s = loadSettings();
  if (typeof patch.model === 'string') s.model = patch.model;
  if (typeof patch.voiceProvider === 'string') s.voiceProvider = patch.voiceProvider;
  if (typeof patch.openAtLogin === 'boolean') s.openAtLogin = patch.openAtLogin;
  if (typeof patch.showInTaskbar === 'boolean') s.showInTaskbar = patch.showInTaskbar;
  if (typeof patch.accent === 'string' && /^[a-z]{2,20}$/.test(patch.accent)) s.accent = patch.accent;
  if (['es', 'en'].includes(patch.language)) s.language = patch.language;
  if (typeof patch.anthropicKey === 'string') {
    s.anthropicKey = patch.anthropicKey.trim() ? encrypt(patch.anthropicKey.trim()) : null;
  }
  if (typeof patch.voiceKey === 'string') {
    s.voiceKey = patch.voiceKey.trim() ? encrypt(patch.voiceKey.trim()) : null;
  }
  writeJsonAtomic(settingsFile, s);
  return publicSettings();
}

function getAnthropicKey() {
  return decrypt(loadSettings().anthropicKey) || process.env.ANTHROPIC_API_KEY || null;
}

function getVoiceConfig() {
  const s = loadSettings();
  return { provider: s.voiceProvider, key: decrypt(s.voiceKey) };
}

function getModel() {
  return loadSettings().model || DEFAULT_SETTINGS.model;
}

function getShowInTaskbar() {
  return loadSettings().showInTaskbar !== false;
}

// 'es' or 'en'. English unless the user picks Spanish in Settings (older settings files may
// still say 'auto', which now means English too).
function getLanguage() {
  return loadSettings().language === 'es' ? 'es' : 'en';
}

// ---- Window bounds --------------------------------------------------------

function getBounds() {
  return readJson(boundsFile, null);
}

let boundsTimer = null;
function setBounds(bounds) {
  clearTimeout(boundsTimer);
  boundsTimer = setTimeout(() => {
    try {
      writeJsonAtomic(boundsFile, bounds);
    } catch {}
  }, 400);
}

// ---- Media ----------------------------------------------------------------

function mediaPath(file) {
  // Only plain file names inside media/ are valid; never trust a path from the renderer.
  const name = path.basename(String(file || ''));
  return path.join(mediaDir, name);
}

function kindOf(ext) {
  if (IMAGE_EXT.has(ext)) return 'image';
  if (VIDEO_EXT.has(ext)) return 'video';
  return 'file';
}

async function saveMediaBuffer(buffer, ext) {
  const safeExt = String(ext || 'png').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'png';
  const file = `${newId()}.${safeExt}`;
  await fsp.writeFile(path.join(mediaDir, file), Buffer.from(buffer));
  return { file };
}

async function importFile(src) {
  const stat = await fsp.stat(src);
  if (!stat.isFile()) throw new Error('No es un archivo');
  const ext = path.extname(src).slice(1).toLowerCase();
  const file = `${newId()}.${ext || 'bin'}`;
  await fsp.copyFile(src, path.join(mediaDir, file));
  return { file, kind: kindOf(ext), name: path.basename(src), size: stat.size };
}

async function readMedia(file) {
  return fsp.readFile(mediaPath(file));
}

// Remove files that no draft or history entry references any more.
async function gcMedia(data) {
  const used = new Set();
  for (const p of data.projects || []) {
    const all = [...(p.draft || []), ...(p.history || []).flatMap((h) => h.items || [])];
    for (const it of all) {
      if (it.file) used.add(it.file);
      if (it.thumb) used.add(it.thumb);
    }
  }
  let removed = 0;
  for (const name of await fsp.readdir(mediaDir)) {
    if (!used.has(name)) {
      await fsp.unlink(path.join(mediaDir, name)).catch(() => {});
      removed++;
    }
  }
  return removed;
}

module.exports = {
  init,
  newId,
  loadData,
  saveData,
  flush,
  publicSettings,
  setSettings,
  getAnthropicKey,
  getVoiceConfig,
  getModel,
  getShowInTaskbar,
  getLanguage,
  getBounds,
  setBounds,
  mediaPath,
  saveMediaBuffer,
  importFile,
  readMedia,
  gcMedia,
  get mediaDir() {
    return mediaDir;
  },
  get dir() {
    return dir;
  },
};
