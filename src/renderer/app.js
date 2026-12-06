'use strict';
/* Napkin renderer. Plain JS on purpose: a small window that must open instantly. */

const api = window.napkin;
const $ = (sel, root = document) => root.querySelector(sel);

// ---- Icons (Lucide-style outlines) -----------------------------------------

const ICON_PATHS = {
  chevron: '<path d="m6 9 6 6 6-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  pinOff: '<path d="M12 17v5"/><path d="M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89"/><path d="m2 2 20 20"/><path d="M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11"/>',
  sliders: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><path d="M12 18v4"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  play: '<path d="M6 4v16l14-8z" fill="currentColor"/>',
  film: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
  unlink: '<path d="m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71"/><path d="m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71"/><path d="M8 2v3"/><path d="M2 8h3"/><path d="M16 22v-3"/><path d="M22 16h-3"/>',
};

function icon(name) {
  return `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}

function fillIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
  });
}

// ---- State -------------------------------------------------------------------

let data = null;
let settings = null;
let models = [];
let mediaBase = '';
let platform = 'win32';
let hotkey = 'Ctrl+Shift+D';

const ui = {
  selection: new Set(),
  anchor: null,
  noteTarget: null,
  editing: null,
  view: 'draft',
  confirm: null,
  improve: null,
  undo: [],
  recording: null,
  transcribing: false,
  menu: null,
  settingsOpen: false,
  openEntry: null,
  dragDepth: 0,
  drag: null,
  viewer: null,
  sendMenu: null, // { focus: index } while the "Enviar a…" list is open
  copyHintShown: false,
};

// Where Send pastes (Windows): open windows front to back, and the default one, the window
// the user was in before Napkin. Sent by the main process each time Napkin comes forward.
let sendTargets = { list: [], defaultId: null };

const els = {};
const MOD = () => (platform === 'darwin' ? '⌘' : 'Ctrl');
let lang = 'es'; // 'en' turns on the English mode in i18n.js
const LOCALE = () => (lang === 'en' ? 'en-US' : 'es-ES');

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function project() {
  return data.projects.find((p) => p.id === data.currentProjectId) || data.projects[0];
}

function persist() {
  api.save(data);
}

// Transient render flags never go to disk or to the main process.
function stripTransient(item) {
  const { fresh, ...rest } = item;
  return rest;
}

function mediaUrl(file) {
  return `${mediaBase}/${encodeURIComponent(file)}`;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function linkify(text) {
  return escapeHtml(text).replace(/(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]])/g, '<a data-href="$1">$1</a>');
}

function fmtTime(sec) {
  if (!Number.isFinite(sec)) return '';
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function fmtMoment(sec) {
  return sec < 60 ? `${sec.toFixed(1).replace('.', ',')} s` : fmtTime(sec);
}

function fmtSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const TARGET_NAMES = {
  windowsterminal: 'Windows Terminal', openconsole: 'la terminal', cmd: 'la terminal', powershell: 'PowerShell',
  pwsh: 'PowerShell', cursor: 'Cursor', code: 'VS Code', codex: 'Codex', claude: 'Claude', chatgpt: 'ChatGPT',
  chrome: 'Chrome', msedge: 'Edge', firefox: 'Firefox', brave: 'Brave', arc: 'Arc', notepad: 'el Bloc de notas',
  windsurf: 'Windsurf', zed: 'Zed', warp: 'Warp', iterm2: 'iTerm', terminal: 'Terminal', safari: 'Safari',
};
function prettyTarget(name) {
  if (!name) return 'el chat';
  const key = name.toLowerCase();
  return TARGET_NAMES[key] || name.charAt(0).toUpperCase() + name.slice(1);
}

// A window from the send list, by the name people know it by. In a browser the page title
// says more than "Chrome" (it's the ChatGPT or Claude tab).
const BROWSERS = new Set(['chrome', 'msedge', 'firefox', 'brave', 'arc', 'opera', 'vivaldi']);
const BROWSER_SUFFIX = /\s+[-—–]\s+(Google Chrome|Microsoft[​ ]*Edge|Mozilla Firefox|Brave|Opera|Vivaldi|Arc)$/i;
function targetName(t) {
  if (!t) return '';
  const key = (t.proc || '').toLowerCase();
  if (BROWSERS.has(key) || key === 'applicationframehost') {
    const page = (t.title || '').replace(BROWSER_SUFFIX, '').trim();
    if (page) return page;
  }
  return TARGET_NAMES[key] || t.desc || prettyTarget(t.proc);
}
// "a Claude", "al Bloc de notas", "a la terminal".
function toTarget(name) {
  return name.startsWith('el ') ? `al ${name.slice(3)}` : `a ${name}`;
}
// Without the article, for the list: "Bloc de notas", "Terminal".
function listName(t) {
  const n = targetName(t).replace(/^(el|la) /, '');
  return n.charAt(0).toUpperCase() + n.slice(1);
}

// ---- Structure: notes linked to an image -----------------------------------------
// A text item with parentId is a note of that image/video/file. Children always sit
// right after their parent in the draft, in their own order.

const isMedia = (it) => Boolean(it) && it.type !== 'text';

function childrenOf(p, id) {
  return p.draft.filter((it) => it.parentId === id);
}

function normalizeProject(p) {
  const byId = new Map(p.draft.map((it) => [it.id, it]));
  for (const it of p.draft) {
    if (it.parentId && !(it.type === 'text' && isMedia(byId.get(it.parentId)))) delete it.parentId;
  }
  const kids = new Map();
  for (const it of p.draft) {
    if (!it.parentId) continue;
    if (!kids.has(it.parentId)) kids.set(it.parentId, []);
    kids.get(it.parentId).push(it);
  }
  const out = [];
  for (const it of p.draft) {
    if (it.parentId) continue;
    out.push(it);
    if (!isMedia(it)) continue;
    const list = kids.get(it.id) || [];
    // Notes that arrive as fields (older data, history, pasted from Napkin) become linked items.
    const incoming = Array.isArray(it.notes) && it.notes.length ? it.notes : it.note && it.note.trim() ? [it.note] : [];
    list.unshift(...incoming.filter((t) => t && t.trim()).map((text) => ({ id: newId(), type: 'text', text, parentId: it.id })));
    it.note = '';
    delete it.notes;
    out.push(...list);
  }
  p.draft = out;
}

function withChildren(ids) {
  const p = project();
  const set = new Set(ids);
  for (const it of p.draft) if (it.parentId && set.has(it.parentId)) set.add(it.id);
  return set;
}

// What leaves Napkin (copy, send, improve, history): selected notes are folded into
// their image's note so the receiver sees which text belongs to which image.
function flattenForOutput(items) {
  const sel = new Set(items.map((it) => it.id));
  const out = [];
  for (const it of items) {
    if (it.parentId && sel.has(it.parentId)) continue;
    const clean = stripTransient(it);
    delete clean.parentId;
    if (isMedia(it)) {
      const notes = [it.note, ...items.filter((c) => c.parentId === it.id).map((c) => c.text)].filter((t) => t && t.trim());
      clean.notes = notes; // kept separate so Napkin can rebuild each linked note
      clean.note = notes.join('\n');
    }
    out.push(clean);
  }
  return out;
}

function paragraphs(text) {
  let parts = String(text || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) parts = String(text || '').split(/\n/).map((s) => s.trim()).filter(Boolean);
  return parts;
}

// ---- Undo --------------------------------------------------------------------

function pushUndo() {
  ui.undo.push({ currentProjectId: data.currentProjectId, projects: structuredClone(data.projects) });
  if (ui.undo.length > 40) ui.undo.shift();
}

function undo() {
  const snap = ui.undo.pop();
  if (!snap) return toast('No hay nada que deshacer');
  data.projects = snap.projects;
  data.currentProjectId = snap.currentProjectId;
  ui.selection.clear();
  ui.confirm = null;
  itemNodes.clear();
  els.items.innerHTML = '';
  persist();
  render();
  toast('Deshecho');
}

// ---- Rendering -----------------------------------------------------------------

function render() {
  renderTabs();
  renderHeader();
  if (ui.view === 'history') renderHistory();
  else renderItems();
  renderBars();
  renderNoteTarget();
  renderComposerHint();
}

function renderTabs() {
  const cur = project().id;
  els.tabs.innerHTML = data.projects
    .map((p, i) => {
      const on = p.id === cur;
      const pending = !on && p.draft.length ? `<span class="pending">${p.draft.length}</span>` : '';
      const shortcut = i < 9 ? ` (${MOD()}+${i + 1})` : '';
      const title = `${p.folder ? `Carpeta: ${p.folder}` : p.name}${shortcut}`;
      return `<button class="tab${on ? ' on' : ''}" role="tab" aria-selected="${on}" data-project="${p.id}" title="${escapeHtml(title)}"${on ? ` aria-haspopup="menu" aria-expanded="${Boolean(ui.menu)}"` : ''}>
        <span class="dot${p.folder ? ' linked' : ''}"></span><span>${escapeHtml(p.name)}</span>${pending}${on ? `<span class="chev">${icon('chevron')}</span>` : ''}
      </button>`;
    })
    .join('');
  const active = $('.tab.on', els.tabs);
  active?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  els.tabs.classList.toggle('overflow', els.tabs.scrollWidth > els.tabs.clientWidth + 1);
}

function renderHeader() {
  const inHistory = ui.view === 'history';
  els.historyBtn.classList.toggle('active', inHistory);
  els.historyBtn.innerHTML = icon(inHistory ? 'arrowLeft' : 'clock');
  els.historyBtn.setAttribute('aria-label', inHistory ? 'Volver al borrador' : 'Historial');
  els.list.hidden = inHistory;
  els.history.hidden = !inHistory;
}

function emptyHtml() {
  const m = MOD();
  return `<div class="empty">
    <p>Escribe, pega una captura o arrastra un archivo.</p>
    <ul>
      <li><span class="kbd">${escapeHtml(hotkey)}</span>mostrar u ocultar Napkin</li>
      <li><span class="kbd">${m}+E</span>mejorar lo seleccionado</li>
      <li><span class="kbd">${m}+Enter</span>enviar al chat que tenías abierto</li>
      <li><span class="kbd">${m}+Tab</span>siguiente proyecto</li>
    </ul>
  </div>`;
}

function itemSignature(it) {
  return JSON.stringify([it.type, it.text, it.file, it.note, it.thumb, it.duration, it.name, it.improved, it.parentId, ui.editing === it.id]);
}

function tool(action, iconName, label) {
  return `<button class="tool" data-action="${action}" aria-label="${label}" title="${label}">${icon(iconName)}</button>`;
}

function buildItemInner(it) {
  if (ui.editing === it.id) {
    return `<textarea class="editor" rows="1" spellcheck="false">${escapeHtml(it.text || '')}</textarea>`;
  }
  const tools = [];
  if (it.type === 'text') {
    const parts = paragraphs(it.text).length;
    if (parts > 1) tools.push(tool('split', 'scissors', `Separar en ${parts} notas`));
    if (it.parentId) tools.push(tool('unlink', 'unlink', 'Desvincular de la imagen'));
  }
  tools.push(tool('delete', 'x', 'Borrar'));
  const del = `<div class="tools">${tools.join('')}</div>`;
  if (it.type === 'text') return `<div class="text">${linkify(it.text)}</div>${del}`;
  const peek = (label) => `<button class="peek" data-action="view" aria-label="${label}" title="${label}">${icon('eye')}</button>`;
  if (it.type === 'image') {
    return `<span class="thumbwrap"><img class="thumb" src="${mediaUrl(it.file)}" alt="" draggable="false">${peek('Ver en grande')}</span>${del}`;
  }
  if (it.type === 'video') {
    const visual = it.thumb
      ? `<span class="thumbwrap"><img class="thumb" src="${mediaUrl(it.thumb)}" alt="" draggable="false"><span class="play">${icon('play')}</span>${peek('Abrir el vídeo')}</span>`
      : `<div class="video-placeholder">${icon('film')}</div>`;
    return `${visual}
      <div class="meta"><span class="name">${escapeHtml(it.name || 'vídeo')}</span><span>${fmtTime(it.duration)}</span></div>
      <div class="acts"><button class="act" data-action="frames">${icon('film')}Extraer fotogramas</button></div>${del}`;
  }
  return `<div class="file-row">${icon('file')}<span>${escapeHtml(it.name || 'archivo')}</span><span class="meta" style="margin:0">${fmtSize(it.size)}</span></div>${del}`;
}

const itemNodes = new Map(); // id -> { el, sig }
let ghostEl = null;

function ghost() {
  if (!ghostEl) {
    ghostEl = document.createElement('div');
    ghostEl.className = 'item child last ghost';
    ghostEl.innerHTML = '<div class="text">Escribe sobre esta imagen…</div>';
  }
  return ghostEl;
}

function renderItems() {
  const p = project();
  const container = els.items;
  if (p.draft.length === 0) {
    itemNodes.clear();
    container.innerHTML = emptyHtml();
    return;
  }
  container.querySelector('.empty')?.remove();

  const seq = [];
  const keep = new Set();
  const d = p.draft;
  for (let i = 0; i < d.length; i++) {
    const it = d[i];
    keep.add(it.id);
    const sig = itemSignature(it);
    let node = itemNodes.get(it.id);
    if (!node || node.sig !== sig) {
      const el = document.createElement('div');
      el.className = `item ${it.type}${it.improved ? ' improved' : ''}`;
      el.dataset.id = it.id;
      el.innerHTML = buildItemInner(it);
      if (node) node.el.replaceWith(el);
      else if (it.fresh) el.classList.add('entering');
      delete it.fresh;
      node = { el, sig };
      itemNodes.set(it.id, node);
      if (ui.editing === it.id) setupEditor(el, it);
    }
    const next = d[i + 1];
    const group = it.parentId || (isMedia(it) ? it.id : null);
    const endsGroup = group && !(next && next.parentId === group);
    const ghostHere = Boolean(ui.noteTarget) && endsGroup && group === ui.noteTarget;
    node.el.classList.toggle('child', Boolean(it.parentId));
    node.el.classList.toggle('last', Boolean(it.parentId) && endsGroup && !ghostHere);
    seq.push(node.el);
    if (ghostHere) seq.push(ghost());
  }

  for (const [id, node] of itemNodes) {
    if (!keep.has(id)) {
      node.el.remove();
      itemNodes.delete(id);
    }
  }
  if (ghostEl && !seq.includes(ghostEl)) ghostEl.remove();
  let ref = container.firstChild;
  for (const el of seq) {
    if (el === ref) ref = ref.nextSibling;
    else container.insertBefore(el, ref);
  }
  paintSelection();
}

function paintSelection() {
  let prevSelected = false;
  for (const it of project().draft) {
    const node = itemNodes.get(it.id);
    if (!node) continue;
    const on = ui.selection.has(it.id);
    node.el.classList.toggle('selected', on);
    node.el.classList.toggle('sel-start', on && !prevSelected);
    node.el.classList.toggle('draggable-hint', on);
    prevSelected = on;
  }
}

function selectedItems() {
  return project().draft.filter((it) => ui.selection.has(it.id));
}

function renderBars() {
  const n = ui.selection.size;
  const showConfirm = Boolean(ui.confirm) && ui.view === 'draft';
  const showActions = !showConfirm && n > 0 && ui.view === 'draft' && !ui.improve;
  els.confirm.hidden = !showConfirm;
  els.actions.hidden = !showActions;
  if (!showActions) closeSendMenu();
  if (showActions) els.selCount.textContent = n === 1 ? '1 seleccionado' : `${n} seleccionados`;
  if (showConfirm) els.confirmText.textContent = ui.confirm.count === 1 ? 'Copiado. ¿Lo marcas como enviado?' : `${ui.confirm.count} copiados. ¿Los marcas como enviados?`;
}

function renderNoteTarget() {
  const it = ui.noteTarget && project().draft.find((x) => x.id === ui.noteTarget);
  if (!it) {
    ui.noteTarget = null;
    els.noteTarget.hidden = true;
    if (!ui.recording && !ui.transcribing) els.input.placeholder = 'Escribe una idea…';
    return;
  }
  els.noteTarget.hidden = false;
  els.noteThumb.src = mediaUrl(it.type === 'video' ? it.thumb || it.file : it.file);
  els.noteLabel.textContent = 'Lo que escribas irá vinculado a esta imagen';
  els.input.placeholder = 'Escribe sobre esta imagen…';
}

function renderComposerHint() {
  const parts = paragraphs(els.input.value).length;
  const show = parts > 1 && /\n/.test(els.input.value);
  els.composerHint.hidden = !show;
  if (show) els.composerHint.innerHTML = `<span class="kbd">${MOD()}+Shift+Enter</span>lo separa en ${parts} notas`;
}

// ---- Draft operations -----------------------------------------------------------------

function scrollToEnd() {
  requestAnimationFrame(() => {
    els.list.scrollTop = els.list.scrollHeight;
  });
}

function addItem(item) {
  const p = project();
  item.id = item.id || newId();
  item.fresh = true;
  p.draft.push(item);
  persist();
  render();
  scrollToEnd();
  return item;
}

function addChildren(parentId, texts) {
  const p = project();
  const idx = p.draft.findIndex((it) => it.id === parentId);
  if (idx < 0) return [];
  const count = childrenOf(p, parentId).length;
  const items = texts.map((text) => ({ id: newId(), type: 'text', text, parentId, fresh: true }));
  p.draft.splice(idx + 1 + count, 0, ...items);
  return items;
}

function commitInput({ split = false } = {}) {
  const text = els.input.value.replace(/\s+$/, '');
  if (ui.view === 'history' && text.trim()) ui.view = 'draft';
  const parts = split ? paragraphs(text) : [text];
  const p = project();
  if (ui.noteTarget) {
    const parentId = ui.noteTarget;
    ui.noteTarget = null;
    if (text.trim()) {
      addChildren(parentId, parts);
      persist();
    }
  } else if (text.trim()) {
    for (const t of parts) p.draft.push({ id: newId(), type: 'text', text: t, fresh: true });
    persist();
    scrollToEnd();
  }
  els.input.value = '';
  autosize();
  render();
}

function deleteSelected() {
  if (!ui.selection.size) return;
  pushUndo();
  const p = project();
  const ids = withChildren([...ui.selection]);
  p.draft = p.draft.filter((it) => !ids.has(it.id));
  ui.selection.clear();
  ui.confirm = null;
  persist();
  render();
  toast(ids.size === 1 ? 'Borrado' : `${ids.size} borrados`, { action: { label: 'Deshacer', fn: undo } });
}

function splitItem(id) {
  const p = project();
  const idx = p.draft.findIndex((it) => it.id === id);
  const it = p.draft[idx];
  if (!it || it.type !== 'text') return;
  const parts = paragraphs(it.text);
  if (parts.length < 2) return;
  pushUndo();
  const items = parts.map((text) => ({ id: newId(), type: 'text', text, ...(it.parentId ? { parentId: it.parentId } : {}), fresh: true }));
  p.draft.splice(idx, 1, ...items);
  ui.selection = new Set(items.map((x) => x.id));
  persist();
  render();
  toast(`Separado en ${parts.length} notas`, { action: { label: 'Deshacer', fn: undo } });
}

function unlinkItem(id) {
  const p = project();
  const it = p.draft.find((x) => x.id === id);
  if (!it || !it.parentId) return;
  pushUndo();
  const parentId = it.parentId;
  delete it.parentId;
  // Place it right after the image's group so it stays where the user was looking.
  const rest = p.draft.filter((x) => x.id !== id);
  const pIdx = rest.findIndex((x) => x.id === parentId);
  const after = pIdx + 1 + rest.filter((x) => x.parentId === parentId).length;
  rest.splice(after, 0, it);
  p.draft = rest;
  persist();
  render();
}

// Alt+↑/↓: moves whole blocks (an image travels with its notes); notes move among siblings.
function moveSelected(dir) {
  const p = project();
  if (!ui.selection.size) return;
  const sel = selectedItems();
  const allChildrenOfOne = sel.every((it) => it.parentId) && new Set(sel.map((it) => it.parentId)).size === 1;
  pushUndo();
  const swapIn = (arr, isSel) => {
    if (dir < 0) {
      for (let i = 1; i < arr.length; i++) if (isSel(arr[i]) && !isSel(arr[i - 1])) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    } else {
      for (let i = arr.length - 2; i >= 0; i--) if (isSel(arr[i]) && !isSel(arr[i + 1])) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    }
  };
  if (allChildrenOfOne) {
    const parentId = sel[0].parentId;
    const kids = childrenOf(p, parentId);
    swapIn(kids, (it) => ui.selection.has(it.id));
    const start = p.draft.findIndex((it) => it.parentId === parentId);
    p.draft.splice(start, kids.length, ...kids);
  } else {
    const blocks = [];
    for (const it of p.draft) {
      if (it.parentId && blocks.length && blocks[blocks.length - 1].head.id === it.parentId) blocks[blocks.length - 1].items.push(it);
      else blocks.push({ head: it, items: [it] });
    }
    swapIn(blocks, (b) => b.items.some((it) => ui.selection.has(it.id)));
    p.draft = blocks.flatMap((b) => b.items);
  }
  persist();
  renderItems();
  itemNodes.get(sel[0].id)?.el.scrollIntoView({ block: 'nearest' });
}

function moveCursor(dir, extend) {
  const d = project().draft;
  if (!d.length) return;
  const ids = d.map((it) => it.id);
  let idx;
  if (!ui.anchor || !ids.includes(ui.anchor)) idx = dir < 0 ? ids.length - 1 : 0;
  else idx = Math.max(0, Math.min(ids.length - 1, ids.indexOf(ui.anchor) + dir));
  const id = ids[idx];
  if (extend) ui.selection.add(id);
  else ui.selection = new Set([id]);
  ui.anchor = id;
  paintSelection();
  renderBars();
  itemNodes.get(id)?.el.scrollIntoView({ block: 'nearest' });
}

// ---- Files: paste, drop, import ----------------------------------------------------

const EXT_BY_MIME = {
  'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/bmp': 'bmp',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov',
};

async function addFiles(fileList) {
  const files = [...fileList];
  if (!files.length) return;
  let lastImage = null;
  let added = 0;
  for (const f of files) {
    try {
      let path = '';
      try {
        path = api.pathForFile(f) || '';
      } catch {}
      let info;
      if (path) {
        info = await api.importFile(path);
      } else if (EXT_BY_MIME[f.type]) {
        // Pasted from the clipboard without a file on disk (a screenshot, for example).
        const buf = await f.arrayBuffer();
        const saved = await api.saveImageData(buf, EXT_BY_MIME[f.type]);
        const kind = f.type.startsWith('video/') ? 'video' : 'image';
        info = { file: saved.file, kind, name: f.name || (kind === 'image' ? 'captura.png' : 'vídeo'), size: f.size };
      } else {
        continue;
      }
      const item = addItem({ type: info.kind, file: info.file, name: info.name, size: info.size });
      added++;
      if (info.kind === 'image') lastImage = item;
      if (info.kind === 'video') generateVideoThumb(item);
    } catch (err) {
      toast(`No pude añadir ${f.name || 'el archivo'}: ${err.message}`);
    }
  }
  if (added === 1 && lastImage) {
    ui.noteTarget = lastImage.id;
    render();
    scrollToEnd();
  }
  els.input.focus();
}

// Pasting something copied from Napkin itself rebuilds the exact items.
function importNapkinItems(b64) {
  let items;
  try {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    items = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return false;
  }
  if (!Array.isArray(items) || !items.length) return false;
  pushUndo();
  const p = project();
  const added = [];
  for (const it of items) {
    if (it.type === 'text' && !(it.text || '').trim()) continue;
    const copy = { ...it, id: newId(), fresh: true };
    delete copy.parentId;
    p.draft.push(copy);
    added.push(copy.id);
  }
  normalizeProject(p);
  ui.selection = withChildren(added);
  ui.view = 'draft';
  persist();
  render();
  scrollToEnd();
  toast(added.length === 1 ? 'Pegado' : `${added.length} pegados`);
  return true;
}

function once(target, event, timeout = 8000) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), timeout);
    target.addEventListener(event, () => { clearTimeout(t); resolve(); }, { once: true });
    target.addEventListener('error', () => { clearTimeout(t); reject(new Error('no se pudo leer el vídeo')); }, { once: true });
  });
}

async function withVideo(file, fn) {
  const bytes = await api.readMedia(file);
  const url = URL.createObjectURL(new Blob([bytes]));
  const video = document.createElement('video');
  video.muted = true;
  video.preload = 'auto';
  video.src = url;
  try {
    await once(video, 'loadedmetadata');
    if (!Number.isFinite(video.duration)) {
      // Browser-made recordings often lack a duration until you seek to the end.
      video.currentTime = 1e7;
      await once(video, 'seeked');
      video.currentTime = 0;
      await once(video, 'seeked');
    }
    return await fn(video);
  } finally {
    URL.revokeObjectURL(url);
    video.removeAttribute('src');
  }
}

async function grabFrame(video, time) {
  video.currentTime = Math.min(Math.max(time, 0.05), Math.max(0.05, video.duration - 0.05));
  await once(video, 'seeked');
  const scale = Math.min(1, 1280 / (video.videoWidth || 1280));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round((video.videoWidth || 640) * scale);
  canvas.height = Math.round((video.videoHeight || 360) * scale);
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const saved = await api.saveImageData(await blob.arrayBuffer(), 'png');
  return saved.file;
}

async function generateVideoThumb(item) {
  if (item.size && item.size > 400 * 1024 * 1024) return;
  try {
    await withVideo(item.file, async (video) => {
      item.duration = video.duration;
      item.thumb = await grabFrame(video, Math.min(0.5, video.duration / 10));
    });
    persist();
    renderItems();
  } catch (err) {
    console.warn('thumbnail failed', err);
  }
}

async function extractFrames(id) {
  const p = project();
  const item = p.draft.find((it) => it.id === id);
  if (!item) return;
  toast('Extrayendo fotogramas…');
  try {
    const frames = await withVideo(item.file, async (video) => {
      const out = [];
      for (const f of [0.1, 0.35, 0.6, 0.85]) {
        const t = video.duration * f;
        out.push({ file: await grabFrame(video, t), t });
      }
      return out;
    });
    pushUndo();
    const idx = p.draft.findIndex((it) => it.id === id);
    const after = idx + 1 + childrenOf(p, id).length;
    const images = frames.map((fr) => ({ id: newId(), type: 'image', file: fr.file, name: `fotograma-${fmtMoment(fr.t)}.png`, fresh: true }));
    const label = { id: newId(), type: 'text', parentId: images[0].id, fresh: true,
      text: `Fotogramas de ${item.name || 'el vídeo'} en ${frames.map((fr) => fmtMoment(fr.t)).join(', ')}` };
    p.draft.splice(after, 0, images[0], label, ...images.slice(1));
    ui.selection = new Set([...images.map((it) => it.id), label.id]);
    persist();
    render();
    toast('4 fotogramas añadidos');
  } catch (err) {
    toast(`No pude leer el vídeo: ${err.message}`);
  }
}

// ---- Copy, confirm, send ------------------------------------------------------------

function itemsForAction() {
  const sel = selectedItems();
  return sel.length ? sel : project().draft.slice();
}

async function copySelection() {
  const items = itemsForAction();
  if (!items.length) return toast('No hay nada que copiar');
  try {
    await api.copy(flattenForOutput(items));
  } catch (err) {
    return toast(`No pude copiar: ${err.message}`);
  }
  ui.selection = new Set(items.map((it) => it.id));
  ui.confirm = { ids: items.map((it) => it.id), count: flattenForOutput(items).length, projectId: project().id };
  paintSelection();
  renderBars();
  // Text and images together: chat apps keep only one of the two from the clipboard.
  // Say once per session that Send pastes the text and then each image.
  const out = flattenForOutput(items);
  const withImages = out.some((it) => it.type === 'image');
  const withText = out.some((it) => (it.type === 'text' && it.text.trim()) || (it.note || '').trim());
  if (withImages && withText && !ui.copyHintShown) {
    ui.copyHintShown = true;
    toast('En un chat, si no aparece la imagen, usa Enviar: pega el texto y después cada imagen.', { duration: 6000 });
  }
}

function markSent(ids, meta) {
  const p = data.projects.find((x) => x.id === (ui.confirm?.projectId || data.currentProjectId)) || project();
  const set = new Set(ids);
  const items = p.draft.filter((it) => set.has(it.id));
  ui.confirm = null;
  if (!items.length) return renderBars();
  pushUndo();
  for (const id of ids) {
    const el = itemNodes.get(id)?.el;
    if (!el) continue;
    el.style.maxHeight = `${el.offsetHeight}px`;
    el.classList.add('folding');
  }
  els.historyBtn.classList.remove('pulse');
  void els.historyBtn.offsetWidth;
  els.historyBtn.classList.add('pulse');
  setTimeout(() => {
    p.draft = p.draft.filter((it) => !set.has(it.id));
    normalizeProject(p); // notes whose image was sent without them become loose notes
    p.history.unshift({ id: newId(), at: Date.now(), items: flattenForOutput(items), via: meta.via, target: meta.target || null });
    ui.selection.clear();
    persist();
    render();
  }, 210);
}

async function sendSelection(targetId) {
  if (els.input.value.trim()) commitInput();
  const items = itemsForAction();
  if (!items.length) return toast('No hay nada que enviar');
  closeSendMenu();
  ui.confirm = null;
  renderBars();
  const target = targetId || sendTargets.defaultId || null;
  const res = await api.sendToActive(flattenForOutput(items), target);
  if (res.ok) {
    ui.confirm = { projectId: project().id };
    markSent(items.map((it) => it.id), { via: 'send', target: res.target });
    toast(`Pegado en ${prettyTarget(res.target)}`, { action: { label: 'Deshacer', fn: undo } });
  } else {
    toast(res.error || 'No se pudo enviar', { duration: 5000 });
    listTargets().then(setTargets).catch(() => {});
  }
}

// ---- Send target: the button says where it goes, the list picks another ---------------

// The window list exists only in the desktop app (the website demo has no such bridge).
const listTargets = () => (api.listTargets ? api.listTargets() : Promise.resolve(null));
const mediaMenu = (opts) => (api.mediaMenu ? api.mediaMenu(opts) : Promise.resolve(null));

function defaultTarget() {
  return sendTargets.list.find((t) => t.id === sendTargets.defaultId) || null;
}

function setTargets(t) {
  sendTargets = t && Array.isArray(t.list) ? t : { list: [], defaultId: null };
  renderSendButton();
  if (ui.sendMenu) renderSendMenu();
}

function renderSendButton() {
  const t = defaultTarget();
  els.sendLabel.textContent = t ? `Enviar ${toTarget(targetName(t))}` : 'Enviar';
  els.sendBtn.title = t ? `${t.title} (${MOD()}+Enter)` : `Enviar al chat activo (${MOD()}+Enter)`;
  els.sendMore.hidden = !sendTargets.list.length;
  els.sendSplit.classList.toggle('has-more', !els.sendMore.hidden);
}

async function openSendMenu() {
  if (!sendTargets.list.length) {
    // The list arrives when Napkin comes to the front; ask once more in case it hasn't yet.
    setTargets(await listTargets().catch(() => null));
    if (!sendTargets.list.length) return;
  }
  closeMenu();
  const i = sendTargets.list.findIndex((t) => t.id === sendTargets.defaultId);
  ui.sendMenu = { focus: Math.max(0, i) };
  renderSendMenu();
  listTargets().then(setTargets).catch(() => {}); // refresh titles while it's open
}

function closeSendMenu() {
  if (!ui.sendMenu) return;
  ui.sendMenu = null;
  els.sendMenu.hidden = true;
  els.sendMore.setAttribute('aria-expanded', 'false');
}

function renderSendMenu() {
  const m = ui.sendMenu;
  if (!m) return;
  const list = sendTargets.list;
  m.focus = Math.min(m.focus, list.length - 1);
  let html = '<div class="sub head">Enviar a…</div>';
  list.forEach((t, i) => {
    const name = listName(t);
    const key = (t.proc || '').toLowerCase();
    // Napkin's own names ("Bloc de notas") get translated; window titles never (class "user").
    const own = Boolean(TARGET_NAMES[key]) && !BROWSERS.has(key);
    const where = BROWSERS.has(key) ? prettyTarget(key) : t.title !== name ? t.title : ''; // a tab says its browser
    const parts = [where && `<span class="user">${escapeHtml(where)}</span>`, t.minimized && '<span>minimizada</span>'].filter(Boolean);
    html += `<button class="mi target${i === m.focus ? ' focus' : ''}" role="menuitem" data-target="${escapeHtml(t.id)}" title="${escapeHtml(t.title)}">
      <span class="check">${t.id === sendTargets.defaultId ? icon('check') : ''}</span>
      <span class="label"><span class="name${own ? '' : ' user'}">${escapeHtml(name)}</span>${parts.length ? `<span class="title">${parts.join(' · ')}</span>` : ''}</span>
    </button>`;
  });
  els.sendMenu.innerHTML = html;
  els.sendMenu.hidden = false;
  els.sendMore.setAttribute('aria-expanded', 'true');
  // Above the Send button, right-aligned with it (above the composer if there's no selection).
  const shell = els.shell.getBoundingClientRect();
  const anchor = (els.actions.hidden ? $('.composer') : els.sendSplit).getBoundingClientRect();
  els.sendMenu.style.bottom = `${shell.bottom - anchor.top + 6}px`;
  els.sendMenu.style.right = `${els.actions.hidden ? 10 : Math.max(8, shell.right - anchor.right)}px`;
  els.sendMenu.querySelector('.mi.focus')?.scrollIntoView({ block: 'nearest' });
}

function moveSendFocus(dir) {
  const m = ui.sendMenu;
  if (!m || !sendTargets.list.length) return;
  m.focus = (m.focus + dir + sendTargets.list.length) % sendTargets.list.length;
  renderSendMenu();
}

// ---- Improve -------------------------------------------------------------------------

function parseImproved(raw) {
  const m = raw.match(/^\s*tipo:\s*(tarea|respuesta|nota)\s*\r?\n/i);
  if (m) return { type: m[1].toLowerCase(), body: raw.slice(m[0].length).replace(/^\s*\n/, '') };
  if (!raw.includes('\n') && /^\s*t(i(p(o(:.*)?)?)?)?$/i.test(raw)) return { type: null, body: '' };
  return { type: null, body: raw };
}

function startImprove(forceType) {
  const items = ui.improve && forceType ? ui.improve.items : itemsForAction();
  if (!items.length) return toast('Escribe algo antes de mejorarlo');
  if (ui.improve?.status === 'streaming') api.cancelImprove(ui.improve.reqId);
  const p = project();
  const reqId = newId();
  ui.improve = { reqId, items, ids: items.map((it) => it.id), raw: '', type: forceType || null, status: 'streaming', error: null };
  ui.confirm = null;
  ui.selection = new Set(ui.improve.ids);
  paintSelection();
  renderBars();
  renderImprove();
  api.improve({ reqId, items: flattenForOutput(items), project: { name: p.name, folder: p.folder }, forceType: forceType || null });
}

function renderImprove() {
  const st = ui.improve;
  els.improve.hidden = !st;
  if (!st) return;
  els.improve.style.bottom = `${$('.composer').offsetHeight + 4}px`;
  const parsed = parseImproved(st.raw);
  const type = st.type || parsed.type;
  els.typeChips.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.type === type));
  const body = els.improveBody;
  body.classList.toggle('streaming', st.status === 'streaming');
  body.classList.toggle('error', st.status === 'error');
  if (st.status === 'error') {
    body.innerHTML = `${escapeHtml(st.error)}${st.code === 'nokey' ? ' <button class="link" data-action="open-settings">Abrir ajustes</button>' : ''}`;
  } else if (!parsed.body) {
    body.innerHTML = '<span class="placeholder">Ordenando tus notas…</span>';
  } else {
    body.textContent = parsed.body;
  }
  const media = st.items.filter((it) => it.type === 'image' || (it.type === 'video' && it.thumb));
  let n = 0;
  els.improveMedia.innerHTML = media
    .map((it) => {
      n++;
      const label = it.type === 'image' ? `Imagen ${n}` : 'Vídeo';
      return `<figure><img src="${mediaUrl(it.type === 'image' ? it.file : it.thumb)}" alt=""><figcaption>${label}</figcaption></figure>`;
    })
    .join('');
  els.improveStatus.textContent = st.status === 'streaming' ? 'Escribiendo…' : '';
  els.improveAccept.hidden = st.status !== 'done';
  if (st.status === 'streaming') body.scrollTop = body.scrollHeight;
}

function acceptImprove() {
  const st = ui.improve;
  if (!st || st.status !== 'done') return;
  const text = parseImproved(st.raw).body.trim();
  if (!text) return discardImprove();
  pushUndo();
  const p = project();
  const set = new Set(st.ids);
  const firstIdx = p.draft.findIndex((it) => set.has(it.id));
  const media = p.draft.filter((it) => set.has(it.id) && isMedia(it));
  const mediaIds = new Set(media.map((m) => m.id));
  // Selected texts are replaced; notes of these images that weren't selected stay linked.
  const keptNotes = p.draft.filter((it) => it.parentId && mediaIds.has(it.parentId) && !set.has(it.id));
  const rest = p.draft.filter((it) => !set.has(it.id) && !keptNotes.includes(it));
  const insertAt = firstIdx < 0 ? rest.length : p.draft.slice(0, firstIdx).filter((it) => rest.includes(it)).length;
  const block = { id: newId(), type: 'text', text, improved: true, fresh: true };
  rest.splice(insertAt, 0, block, ...media.flatMap((m) => [m, ...keptNotes.filter((k) => k.parentId === m.id)]));
  p.draft = rest;
  normalizeProject(p);
  ui.improve = null;
  ui.selection = new Set([block.id, ...media.map((m) => m.id)]);
  ui.anchor = block.id;
  persist();
  renderImprove();
  render();
  els.input.focus();
}

function discardImprove() {
  if (ui.improve?.status === 'streaming') api.cancelImprove(ui.improve.reqId);
  ui.improve = null;
  renderImprove();
  renderBars();
  els.input.focus();
}

api.onImproveDelta(({ reqId, text }) => {
  if (ui.improve?.reqId !== reqId) return;
  ui.improve.raw += text;
  renderImprove();
});
api.onImproveDone(({ reqId }) => {
  if (ui.improve?.reqId !== reqId) return;
  ui.improve.status = 'done';
  renderImprove();
});
api.onImproveError(({ reqId, message, code }) => {
  if (ui.improve?.reqId !== reqId) return;
  ui.improve.status = 'error';
  ui.improve.error = message;
  ui.improve.code = code;
  renderImprove();
});

// ---- Dictation -------------------------------------------------------------------------

async function toggleRecording() {
  if (ui.transcribing) return;
  if (ui.recording) return stopRecording();
  if (settings.voiceProvider === 'none' || !settings.hasVoiceKey) {
    const hint = platform === 'win32' ? 'o pulsa Win+H para dictar con Windows' : 'o usa el dictado del sistema';
    return toast(`Configura el dictado en Ajustes, ${hint}.`, { action: { label: 'Ajustes', fn: openSettings }, duration: 5000 });
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    return toast('No tengo acceso al micrófono. Revisa los permisos del sistema.');
  }
  const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm';
  const rec = new MediaRecorder(stream, { mimeType: mime });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop());
    const blob = new Blob(chunks, { type: mime });
    if (blob.size < 2000) return renderNoteTarget();
    ui.transcribing = true;
    els.micBtn.classList.add('busy');
    els.input.placeholder = 'Transcribiendo…';
    const res = await api.transcribe(await blob.arrayBuffer(), mime);
    ui.transcribing = false;
    els.micBtn.classList.remove('busy');
    renderNoteTarget();
    if (!res.ok) return toast(res.code === 'nokey' ? 'Añade la clave del dictado en Ajustes.' : res.message, { duration: 5000 });
    insertAtCursor(res.text);
  };
  rec.start(250);
  const started = Date.now();
  ui.recording = {
    rec,
    timer: setInterval(() => {
      els.recTime.textContent = fmtTime((Date.now() - started) / 1000);
    }, 250),
  };
  els.recTime.textContent = '0:00';
  els.recTime.hidden = false;
  els.micBtn.classList.add('recording');
  els.input.placeholder = `Grabando. Pulsa ${MOD()}+M para terminar`;
}

function stopRecording() {
  const r = ui.recording;
  if (!r) return;
  clearInterval(r.timer);
  ui.recording = null;
  els.recTime.hidden = true;
  els.micBtn.classList.remove('recording');
  if (r.rec.state !== 'inactive') r.rec.stop();
}

function insertAtCursor(text) {
  if (!text) return;
  const el = els.input;
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const before = el.value.slice(0, start);
  const sep = before && !/\s$/.test(before) ? ' ' : '';
  el.value = before + sep + text + el.value.slice(end);
  const pos = (before + sep + text).length;
  el.setSelectionRange(pos, pos);
  el.focus();
  autosize();
}

// ---- History view --------------------------------------------------------------------

function dayLabel(ts) {
  const d = new Date(ts);
  const today = new Date();
  const y = new Date();
  y.setDate(today.getDate() - 1);
  const same = (a, b) => a.toDateString() === b.toDateString();
  if (same(d, today)) return 'Hoy';
  if (same(d, y)) return 'Ayer';
  return d.toLocaleDateString(LOCALE(), { day: 'numeric', month: 'long' });
}

function clockLabel(ts) {
  return new Date(ts).toLocaleTimeString(LOCALE(), { hour: '2-digit', minute: '2-digit' });
}

function renderHistory() {
  const p = project();
  const h = p.history;
  let html = `<p class="history-head">Historial de ${escapeHtml(p.name)}</p>`;
  if (!h.length) {
    els.history.innerHTML = `${html}<p class="empty-history">Aquí aparecerá lo que envíes o marques como enviado.</p>`;
    return;
  }
  let lastDay = '';
  for (const e of h) {
    const day = dayLabel(e.at);
    if (day !== lastDay) {
      html += `<h4>${escapeHtml(day)}</h4>`;
      lastDay = day;
    }
    const firstText = e.items.find((it) => it.type === 'text')?.text || e.items.find((it) => it.note)?.note || (e.items[0]?.type === 'image' ? 'Imagen' : e.items[0]?.name || '');
    const thumbs = e.items
      .filter((it) => it.type === 'image' || (it.type === 'video' && it.thumb))
      .slice(0, 6)
      .map((it) => `<img src="${mediaUrl(it.type === 'image' ? it.file : it.thumb)}" alt="">`)
      .join('');
    const sub = e.via === 'send' ? `Pegado en ${prettyTarget(e.target)}` : 'Copiado';
    const open = ui.openEntry === e.id;
    html += `<div class="entry${open ? ' open' : ''}" data-entry="${e.id}">
      <div class="entry-top"><div class="entry-text">${escapeHtml(firstText)}</div><span class="entry-time">${clockLabel(e.at)}</span></div>
      <div class="entry-sub">${sub}</div>
      ${!open && thumbs ? `<div class="entry-thumbs">${thumbs}</div>` : ''}
      ${open ? renderEntryFull(e) : ''}
    </div>`;
  }
  els.history.innerHTML = html;
}

function renderEntryFull(e) {
  const parts = e.items
    .map((it) => {
      if (it.type === 'text') return `<div class="text">${linkify(it.text)}</div>`;
      const visual = it.type === 'image'
        ? `<img src="${mediaUrl(it.file)}" alt="" data-view="${escapeHtml(it.file)}" title="Ver en grande">`
        : it.thumb ? `<img src="${mediaUrl(it.thumb)}" alt="">` : `<div class="file-row">${icon('file')}${escapeHtml(it.name || '')}</div>`;
      return `${visual}${it.note ? `<div class="note">${linkify(it.note)}</div>` : ''}`;
    })
    .join('');
  return `<div class="entry-full">${parts}</div>
    <div class="entry-actions">
      <button class="btn ghost" data-entry-action="copy">${icon('copy')}Copiar otra vez</button>
      <button class="btn ghost" data-entry-action="restore">${icon('undo')}Volver al borrador</button>
      <button class="btn ghost danger" data-entry-action="delete">${icon('trash')}Borrar</button>
    </div>`;
}

async function entryAction(entryId, action) {
  const p = project();
  const e = p.history.find((x) => x.id === entryId);
  if (!e) return;
  if (action === 'copy') {
    await api.copy(e.items);
    toast('Copiado');
  } else if (action === 'restore') {
    pushUndo();
    const items = e.items.map((it) => ({ ...it, id: newId(), fresh: true }));
    p.draft.push(...items);
    normalizeProject(p);
    ui.view = 'draft';
    ui.selection = withChildren(items.map((it) => it.id));
    persist();
    render();
    toast('Devuelto al borrador');
  } else if (action === 'delete') {
    pushUndo();
    p.history = p.history.filter((x) => x.id !== entryId);
    persist();
    render();
    toast('Borrado del historial', { action: { label: 'Deshacer', fn: undo } });
  }
}

function toggleHistory(force) {
  ui.view = force ?? (ui.view === 'history' ? 'draft' : 'history');
  ui.openEntry = null;
  closeMenu();
  render();
  if (ui.view === 'draft') els.input.focus();
}

// ---- Projects: tabs and menu -----------------------------------------------------------

function openMenu(mode = 'list') {
  ui.menu = { mode };
  renderTabs();
  renderMenu();
}

function closeMenu() {
  if (!ui.menu) return;
  ui.menu = null;
  els.projectMenu.hidden = true;
  renderTabs();
}

function positionMenu() {
  const active = $('.tab.on', els.tabs);
  const shell = els.shell.getBoundingClientRect();
  let left = 8;
  if (active && ui.menu?.mode !== 'new') left = Math.max(8, active.getBoundingClientRect().left - shell.left);
  left = Math.min(left, shell.width - 276);
  els.projectMenu.style.left = `${Math.max(8, left)}px`;
}

function renderMenu() {
  const m = ui.menu;
  if (!m) return;
  const p = project();
  let html = '';
  if (m.mode === 'new' || m.mode === 'rename') {
    const value = m.mode === 'rename' ? p.name : '';
    html = `<div style="padding:4px"><input id="menuInput" value="${escapeHtml(value)}" placeholder="${m.mode === 'new' ? 'Nombre del nuevo proyecto' : 'Nuevo nombre'}" spellcheck="false"></div>`;
  } else {
    if (p.folder) html += `<div class="sub" style="padding:4px 8px 6px" title="${escapeHtml(p.folder)}">${escapeHtml(p.folder)}</div>`;
    html += `<button class="mi" data-menu="folder">${icon('folder')}<span class="label">${p.folder ? 'Cambiar carpeta vinculada' : 'Vincular carpeta del proyecto'}</span></button>`;
    if (p.folder) html += `<button class="mi" data-menu="unlink">${icon('x')}<span class="label">Desvincular carpeta</span></button>`;
    html += `<button class="mi" data-menu="rename">${icon('pencil')}<span class="label">Renombrar</span></button>`;
    html += `<button class="mi" data-menu="new">${icon('plus')}<span class="label">Nuevo proyecto</span></button>`;
    if (data.projects.length > 1) {
      html += '<hr>';
      html += `<button class="mi danger" data-menu="delete">${icon('trash')}<span class="label">${m.confirmDelete ? 'Pulsa otra vez para borrarlo' : 'Borrar proyecto'}</span></button>`;
    }
  }
  els.projectMenu.innerHTML = html;
  els.projectMenu.hidden = false;
  positionMenu();
  const input = $('#menuInput', els.projectMenu);
  if (input) {
    input.focus();
    input.select();
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const name = input.value.trim();
        if (m.mode === 'new') createProject(name);
        else if (name) {
          p.name = name;
          p.autoName = false;
          persist();
        }
        closeMenu();
        render();
        els.input.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeMenu();
        els.input.focus();
      }
    });
  }
}

function createProject(name) {
  const id = newId();
  data.projects.push({ id, name: name || `${lang === 'en' ? 'Project' : 'Proyecto'} ${data.projects.length + 1}`, autoName: !name, folder: null, draft: [], history: [] });
  switchProject(id);
}

function switchProject(id) {
  if (!data.projects.some((p) => p.id === id)) return;
  if (id === data.currentProjectId) return;
  data.currentProjectId = id;
  ui.selection.clear();
  ui.confirm = null;
  ui.noteTarget = null;
  ui.openEntry = null;
  if (ui.improve) discardImprove();
  itemNodes.clear();
  els.items.innerHTML = '';
  persist();
  render();
}

function cycleProject(dir) {
  const i = data.projects.findIndex((p) => p.id === project().id);
  const next = data.projects[(i + dir + data.projects.length) % data.projects.length];
  closeMenu();
  switchProject(next.id);
}

async function menuAction(action) {
  const p = project();
  if (action === 'new' || action === 'rename') {
    ui.menu.mode = action;
    return renderMenu();
  }
  if (action === 'folder') {
    closeMenu();
    const folder = await api.pickFolder();
    if (folder) {
      p.folder = folder;
      if (p.autoName || p.name === 'General') {
        p.name = folder.split(/[\\/]/).filter(Boolean).pop() || p.name;
        p.autoName = false;
      }
      persist();
      render();
      toast('Carpeta vinculada. Mejorar usará su contexto.');
    }
    return;
  }
  if (action === 'unlink') {
    p.folder = null;
    persist();
    closeMenu();
    render();
    return;
  }
  if (action === 'delete') {
    if (!ui.menu.confirmDelete) {
      ui.menu.confirmDelete = true;
      return renderMenu();
    }
    pushUndo();
    const idx = data.projects.findIndex((x) => x.id === p.id);
    data.projects.splice(idx, 1);
    closeMenu();
    data.currentProjectId = null;
    switchProject(data.projects[Math.max(0, idx - 1)].id);
    toast('Proyecto borrado', { action: { label: 'Deshacer', fn: undo } });
  }
}

// ---- Settings ------------------------------------------------------------------------

// ---- Accent colour ----------------------------------------------------------------------
// One colour drives every tint in the app (buttons, selection, link lines, glow, the tile
// mark) and the blue drop in the tray and window icons. light/dark are the UI accent in
// each mode; dot is the brighter colour of the drop in the icons.

const ACCENTS = [
  { id: 'azul', name: 'Azul tinta', light: '#2D4FD6', dark: '#8EA3FF', dot: '#4C6BFF' },
  { id: 'rosa', name: 'Rosa', light: '#D23F83', dark: '#FF95C6', dot: '#FF5FA8' },
  { id: 'violeta', name: 'Violeta', light: '#6E46D8', dark: '#B9A2FF', dot: '#8A5CFF' },
  { id: 'cielo', name: 'Cielo', light: '#1878BC', dark: '#80C6FF', dot: '#2E9BEA' },
  { id: 'turquesa', name: 'Turquesa', light: '#0D8579', dark: '#62D4C7', dot: '#17AFA2' },
  { id: 'verde', name: 'Verde', light: '#2C873C', dark: '#88D996', dot: '#3DB35A' },
  { id: 'ambar', name: 'Ámbar', light: '#AD6C08', dark: '#F5C35F', dot: '#F0A830' },
  { id: 'naranja', name: 'Naranja', light: '#CF5426', dark: '#FFA37C', dot: '#FF7A45' },
  { id: 'rojo', name: 'Rojo', light: '#C43232', dark: '#FF9090', dot: '#EF4B4B' },
  { id: 'grafito', name: 'Grafito', light: '#45454B', dark: '#D3D3D9', dot: '#8C8C94' },
];

let iconSources = null; // { icon, tray } SVG text, sent by the main process

function accentById(id) {
  return ACCENTS.find((a) => a.id === id) || ACCENTS[0];
}

function mixHex(hex, target, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [a, b] = [p(hex), p(target)];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

function applyAccent(id) {
  const a = accentById(id);
  const s = document.documentElement.style;
  s.setProperty('--accent-light', a.light);
  s.setProperty('--accent-dark', a.dark);
  s.setProperty('--accent-dot', a.dot);
  renderAppIcons(a).catch((err) => console.warn('icon recolour failed', err));
}

async function svgToPng(svg, size) {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, size, size);
  return c.toDataURL('image/png');
}

// Repaints the blue drop of the 3D icon and the tray mark in the chosen colour.
async function renderAppIcons(a) {
  if (!iconSources) return;
  const black = '#000000';
  const white = '#FFFFFF';
  const icon = a.id === 'azul' ? iconSources.icon : iconSources.icon
    .replace(/#C3CEFF/g, mixHex(a.dot, white, 0.62))
    .replace(/#6A84FF/g, mixHex(a.dot, white, 0.18))
    .replace(/#3048E0/g, mixHex(a.dot, black, 0.14))
    .replace(/#2236B8/g, mixHex(a.dot, black, 0.32))
    .replace(/#1B2A9E/g, mixHex(a.dot, black, 0.45));
  const tray = (glyph) => iconSources.tray.replace(/GLYPH/g, glyph).replace(/#4C6BFF/g, a.dot);
  api.setAppIcons({
    trayDark1: await svgToPng(tray('#FFFFFF'), 16),
    trayDark2: await svgToPng(tray('#FFFFFF'), 32),
    trayLight1: await svgToPng(tray('#1A1A1A'), 16),
    trayLight2: await svgToPng(tray('#1A1A1A'), 32),
    window: await svgToPng(icon, 256),
  });
}

function renderSwatches() {
  const current = accentById(settings.accent).id;
  els.swatches.innerHTML = ACCENTS.map((a) => `<button class="swatch" role="radio" aria-checked="${a.id === current}"
    data-accent="${a.id}" title="${escapeHtml(a.name)}" aria-label="${escapeHtml(a.name)}"
    style="--sw:${a.light};--sw-dark:${a.dark}"></button>`).join('');
  els.accentName.textContent = accentById(current).name;
}

async function chooseAccent(id) {
  settings.accent = id;
  applyAccent(id);
  renderSwatches();
  settings = await api.setSettings({ accent: id });
}

function openSettings() {
  closeMenu();
  renderSwatches();
  ui.settingsOpen = true;
  els.settings.hidden = false;
  $('#setModel').innerHTML = models
    .map((m) => `<option value="${m.id}"${m.id === settings.model ? ' selected' : ''}>${escapeHtml(m.label)}</option>`)
    .join('');
  $('#setAnthropicKey').value = '';
  $('#setAnthropicKey').placeholder = settings.hasAnthropicKey ? 'Guardada. Escribe otra para cambiarla' : 'sk-ant-…';
  $('#anthropicKeyHint').innerHTML = settings.hasAnthropicKey
    ? 'Hay una clave guardada. <button class="link" data-clear="anthropicKey">Quitarla</button>'
    : 'Necesaria para Mejorar. Créala en platform.claude.com.';
  $('#setVoiceProvider').value = settings.voiceProvider || 'none';
  $('#setVoiceKey').value = '';
  $('#setOpenAtLogin').checked = Boolean(settings.openAtLogin);
  $('#setShowInTaskbar').checked = settings.showInTaskbar !== false;
  $('#setLanguage').value = settings.language === 'es' ? 'es' : 'en';
  $('#hotkeyLabel').textContent = hotkey;
  updateVoiceRow();
  setTimeout(() => $('#setAnthropicKey').focus(), 30);
}

function updateVoiceRow() {
  const provider = $('#setVoiceProvider').value;
  $('#voiceKeyRow').hidden = provider === 'none';
  $('#setVoiceKey').placeholder = settings.hasVoiceKey ? 'Guardada. Escribe otra para cambiarla' : provider === 'groq' ? 'gsk_…' : 'sk-…';
  $('#voiceKeyHint').textContent = provider === 'none'
    ? (platform === 'win32' ? 'Puedes dictar dentro del campo con Win+H, sin configurar nada.' : 'Puedes usar el dictado del sistema dentro del campo.')
    : 'El audio se envía a este servicio solo cuando pulsas el micrófono.';
}

function closeSettings() {
  ui.settingsOpen = false;
  els.settings.hidden = true;
  els.input.focus();
}

async function saveSettings(extra = {}) {
  const patch = {
    model: $('#setModel').value,
    voiceProvider: $('#setVoiceProvider').value,
    openAtLogin: $('#setOpenAtLogin').checked,
    showInTaskbar: $('#setShowInTaskbar').checked,
    ...extra,
  };
  const ak = $('#setAnthropicKey').value.trim();
  if (ak) patch.anthropicKey = ak;
  const vk = $('#setVoiceKey').value.trim();
  if (vk) patch.voiceKey = vk;
  settings = await api.setSettings(patch);
  toast('Ajustes guardados');
  return settings;
}

// ---- Toast ---------------------------------------------------------------------------------

let toastTimer = null;
function toast(text, { action, duration = 2600 } = {}) {
  clearTimeout(toastTimer);
  const el = els.toast;
  el.innerHTML = `<span>${escapeHtml(text)}</span>${action ? `<button>${escapeHtml(action.label)}</button>` : ''}`;
  el.classList.toggle('plain', !action);
  el.hidden = false;
  if (action) {
    $('button', el).addEventListener('click', () => {
      el.hidden = true;
      action.fn();
    });
  }
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, action ? Math.max(duration, 4500) : duration);
}

// ---- Inline editing ------------------------------------------------------------------------

function startEdit(id) {
  if (ui.editing) return;
  const it = project().draft.find((x) => x.id === id);
  if (!it || it.type !== 'text') return;
  ui.editing = id;
  renderItems();
}

function setupEditor(el, it) {
  const ta = $('textarea', el);
  const size = () => {
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
  };
  requestAnimationFrame(() => {
    size();
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  });
  ta.addEventListener('input', size);
  const finish = (save) => {
    if (ui.editing !== it.id) return;
    ui.editing = null;
    if (save) {
      const value = ta.value.replace(/\s+$/, '');
      if (!value.trim()) {
        pushUndo();
        project().draft = project().draft.filter((x) => x.id !== it.id);
      } else it.text = value;
      persist();
    }
    render();
    els.input.focus();
  };
  ta.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      finish(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      finish(false);
    }
  });
  ta.addEventListener('blur', () => finish(true));
}

// ---- Mouse: click, marquee and drag-to-move -------------------------------------------------
// Like Figma: dragging an item moves it; dragging on empty space draws a selection box.

function clickSelect(id, e) {
  const p = project();
  const ids = p.draft.map((it) => it.id);
  const it = p.draft.find((x) => x.id === id);
  if (e.shiftKey && ui.anchor && ids.includes(ui.anchor)) {
    const [a, b] = [ids.indexOf(ui.anchor), ids.indexOf(id)].sort((x, y) => x - y);
    const range = ids.slice(a, b + 1);
    ui.selection = e.ctrlKey || e.metaKey ? new Set([...ui.selection, ...range]) : new Set(range);
  } else if (e.ctrlKey || e.metaKey) {
    if (ui.selection.has(id)) ui.selection.delete(id);
    else ui.selection.add(id);
    ui.anchor = id;
  } else {
    // Clicking an image also takes its linked notes.
    const group = isMedia(it) ? withChildren([id]) : new Set([id]);
    const same = group.size === ui.selection.size && [...group].every((x) => ui.selection.has(x));
    ui.selection = same ? new Set() : group;
    ui.anchor = id;
  }
  ui.confirm = null;
  paintSelection();
  renderBars();
}

function itemAt(y, exclude) {
  for (const it of project().draft) {
    if (exclude.has(it.id)) continue;
    const r = itemNodes.get(it.id)?.el.getBoundingClientRect();
    if (r && y >= r.top - 1 && y <= r.bottom + 1) return { it, r };
  }
  return null;
}

// Where a drag would land: on a tab (another project), on an image (link), or between items.
function dropTargetAt(x, y, drag) {
  const under = document.elementFromPoint(x, y);
  const tab = under?.closest?.('.tab[data-project]');
  if (tab) return tab.dataset.project === project().id ? null : { kind: 'project', id: tab.dataset.project, el: tab };
  const lr = els.list.getBoundingClientRect();
  if (x < lr.left || x > lr.right || y < lr.top || y > lr.bottom) return null;
  const d = project().draft;
  const hit = itemAt(y, drag.ids);
  if (!hit) {
    const nextItem = d.find((it) => !drag.ids.has(it.id) && itemNodes.get(it.id).el.getBoundingClientRect().top > y);
    if (nextItem) return insertTarget(nextItem, false, drag);
    const last = [...d].reverse().find((it) => !drag.ids.has(it.id));
    return last ? { kind: 'insert', anchor: last.id, after: true, parentId: null, toEnd: true } : null;
  }
  const { it, r } = hit;
  const rel = (y - r.top) / Math.max(1, r.height);
  if (isMedia(it) && drag.onlyTexts && rel > 0.22 && rel < 0.78) return { kind: 'link', parent: it.id, el: itemNodes.get(it.id).el };
  return insertTarget(it, rel >= 0.5, drag);
}

function insertTarget(it, after, drag) {
  const p = project();
  let parentId = null;
  if (it.parentId) parentId = it.parentId; // between notes of an image: stays a note
  else if (after && isMedia(it) && childrenOf(p, it.id).some((c) => !drag.ids.has(c.id))) parentId = it.id; // just under an image with notes
  if (parentId && !drag.onlyTexts) {
    // Images can't be notes: drop the whole block after that image's group.
    const kids = childrenOf(p, parentId).filter((c) => !drag.ids.has(c.id));
    return { kind: 'insert', anchor: (kids[kids.length - 1] || { id: parentId }).id, after: true, parentId: null };
  }
  return { kind: 'insert', anchor: it.id, after, parentId };
}

function paintDropTarget(target) {
  document.querySelectorAll('.link-target, .tab.drop').forEach((el) => {
    el.classList.remove('link-target', 'drop');
    el.querySelector('.link-label')?.remove();
  });
  els.dropLine.hidden = true;
  if (!target) return;
  if (target.kind === 'project') return target.el.classList.add('drop');
  if (target.kind === 'link') {
    target.el.classList.add('link-target');
    target.el.insertAdjacentHTML('beforeend', '<span class="link-label">Vincular a esta imagen</span>');
    return;
  }
  const anchorEl = itemNodes.get(target.anchor)?.el;
  if (!anchorEl) return;
  const lr = els.list.getBoundingClientRect();
  const r = anchorEl.getBoundingClientRect();
  const y = (target.after ? r.bottom + 1 : r.top - 1) - lr.top + els.list.scrollTop;
  const left = target.parentId ? 54 : 22;
  els.dropLine.style.top = `${y - 1}px`;
  els.dropLine.style.left = `${left}px`;
  els.dropLine.style.width = `${els.list.clientWidth - left - 22}px`;
  els.dropLine.hidden = false;
}

function applyDrop(target, drag) {
  const p = project();
  if (!target) return;
  pushUndo();
  const moving = p.draft.filter((it) => drag.ids.has(it.id));
  const movingIds = new Set(moving.map((it) => it.id));
  // Notes whose image is also moving stay attached to it; the rest take the new place.
  const loose = moving.filter((it) => !(it.parentId && movingIds.has(it.parentId)));

  if (target.kind === 'project') {
    const dest = data.projects.find((x) => x.id === target.id);
    for (const it of loose) delete it.parentId;
    p.draft = p.draft.filter((it) => !movingIds.has(it.id));
    dest.draft.push(...moving);
    normalizeProject(dest);
    normalizeProject(p);
    ui.selection.clear();
    persist();
    render();
    toast(`Movido a ${dest.name}`, { action: { label: 'Deshacer', fn: undo } });
    return;
  }

  const rest = p.draft.filter((it) => !movingIds.has(it.id));
  let anchorId = target.anchor;
  let after = target.after;
  let parentId = target.parentId;
  if (target.kind === 'link') {
    parentId = target.parent;
    const kids = rest.filter((it) => it.parentId === parentId);
    anchorId = (kids[kids.length - 1] || { id: parentId }).id;
    after = true;
  }
  for (const it of loose) {
    if (parentId && it.type === 'text') it.parentId = parentId;
    else delete it.parentId;
  }
  let idx = rest.findIndex((it) => it.id === anchorId);
  idx = idx < 0 ? rest.length : idx + (after ? 1 : 0);
  // A top-level drop right after an image would land among its notes: skip past them.
  if (!parentId && after) {
    const anchor = rest.find((it) => it.id === anchorId);
    const group = anchor && (anchor.parentId || (isMedia(anchor) ? anchor.id : null));
    if (group) while (idx < rest.length && rest[idx].parentId === group) idx++;
  }
  rest.splice(idx, 0, ...moving);
  p.draft = rest;
  normalizeProject(p);
  ui.selection = movingIds;
  persist();
  render();
  if (target.kind === 'link') toast(loose.length === 1 ? 'Vinculado a la imagen' : `${loose.length} notas vinculadas`);
}

function startMoveDrag(downEvent, ids) {
  const p = project();
  const set = withChildren(ids);
  const moving = p.draft.filter((it) => set.has(it.id));
  const drag = { ids: set, onlyTexts: moving.every((it) => it.type === 'text'), target: null };
  ui.drag = drag;
  for (const id of set) itemNodes.get(id)?.el.classList.add('dragging');
  const n = flattenForOutput(moving).length;
  els.dragPill.textContent = n === 1 ? (moving[0].type === 'text' ? '1 nota' : '1 elemento') : `${n} elementos`;
  els.dragPill.hidden = false;
  let last = downEvent;
  let raf = null;
  const tick = () => {
    els.dragPill.style.left = `${last.clientX}px`;
    els.dragPill.style.top = `${last.clientY}px`;
    drag.target = dropTargetAt(last.clientX, last.clientY, drag);
    paintDropTarget(drag.target);
    const lr = els.list.getBoundingClientRect();
    if (last.clientY < lr.top + 24 && last.clientY > lr.top - 40) els.list.scrollTop -= 8;
    else if (last.clientY > lr.bottom - 24 && last.clientY < lr.bottom + 40) els.list.scrollTop += 8;
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const onMove = (ev) => { last = ev; };
  const finish = (apply) => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    window.removeEventListener('keydown', onKey, true);
    cancelAnimationFrame(raf);
    els.dragPill.hidden = true;
    paintDropTarget(null);
    for (const id of set) itemNodes.get(id)?.el.classList.remove('dragging');
    ui.drag = null;
    if (apply) applyDrop(dropTargetAt(last.clientX, last.clientY, drag), drag);
    els.input.focus();
  };
  const onUp = (ev) => { last = ev; finish(true); };
  const onKey = (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      finish(false);
    }
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  window.addEventListener('keydown', onKey, true);
}

function startMarquee(e, listRect, current) {
  const list = els.list;
  const start = { x: e.clientX, y: e.clientY + list.scrollTop };
  const base = e.ctrlKey || e.metaKey ? new Set(ui.selection) : new Set();
  let lastEvent = current || e;
  let raf = null;
  ui.confirm = null;
  const update = () => {
    const curY = lastEvent.clientY + list.scrollTop;
    const x1 = Math.min(start.x, lastEvent.clientX);
    const x2 = Math.max(start.x, lastEvent.clientX);
    const y1 = Math.min(start.y, curY);
    const y2 = Math.max(start.y, curY);
    const m = els.marquee;
    m.hidden = false;
    m.style.left = `${x1 - listRect.left}px`;
    m.style.top = `${y1 - listRect.top}px`;
    m.style.width = `${x2 - x1}px`;
    m.style.height = `${y2 - y1}px`;
    const next = new Set(base);
    for (const [id, node] of itemNodes) {
      const r = node.el.getBoundingClientRect();
      const top = r.top + list.scrollTop;
      const bottom = r.bottom + list.scrollTop;
      if (r.right >= x1 && r.left <= x2 && bottom >= y1 && top <= y2) next.add(id);
    }
    ui.selection = next;
    paintSelection();
    if (lastEvent.clientY < listRect.top + 20) list.scrollTop -= 10;
    else if (lastEvent.clientY > listRect.bottom - 20) list.scrollTop += 10;
    raf = requestAnimationFrame(update);
  };
  raf = requestAnimationFrame(update);
  const onMove = (ev) => { lastEvent = ev; };
  const onUp = () => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    cancelAnimationFrame(raf);
    els.marquee.hidden = true;
    const ids = project().draft.map((it) => it.id).filter((id) => ui.selection.has(id));
    ui.anchor = ids[ids.length - 1] || null;
    renderBars();
    els.input.focus();
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
}

function setupMouse() {
  const list = els.list;
  list.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || ui.editing) return;
    const target = e.target;
    const link = target.closest('a[data-href]');
    if (link) {
      e.preventDefault();
      api.openExternal(link.dataset.href);
      return;
    }
    const actionBtn = target.closest('[data-action]');
    const itemEl = target.closest('.item:not(.ghost)');
    if (actionBtn && itemEl) {
      e.preventDefault();
      const id = itemEl.dataset.id;
      const action = actionBtn.dataset.action;
      if (action === 'delete') {
        ui.selection = new Set([id]);
        deleteSelected();
      } else if (action === 'frames') extractFrames(id);
      else if (action === 'split') splitItem(id);
      else if (action === 'unlink') unlinkItem(id);
      else if (action === 'view') viewItem(id);
      return;
    }
    e.preventDefault(); // keep focus in the composer so typing never stops
    closeMenu();
    const listRect = list.getBoundingClientRect();
    const downId = itemEl?.dataset.id || null;
    let started = false;
    const onMove = (ev) => {
      if (started || Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) <= 4) return;
      started = true;
      cleanup();
      if (downId && !e.shiftKey) {
        const ids = ui.selection.has(downId) ? [...ui.selection] : [downId];
        startMoveDrag(ev, ids);
      } else {
        startMarquee(e, listRect, ev);
      }
    };
    const onUp = (ev) => {
      cleanup();
      if (started) return;
      if (downId) clickSelect(downId, ev);
      else if (!(ev.ctrlKey || ev.metaKey)) {
        ui.selection.clear();
        ui.confirm = null;
        paintSelection();
        renderBars();
      }
      els.input.focus();
    };
    const cleanup = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  });

  list.addEventListener('dblclick', (e) => {
    const itemEl = e.target.closest('.item:not(.ghost)');
    if (!itemEl || e.target.closest('[data-action]')) return;
    const it = project().draft.find((x) => x.id === itemEl.dataset.id);
    if (it?.type === 'text') startEdit(it.id);
    else if (isMedia(it)) {
      // Double-click an image to add a note to it.
      ui.noteTarget = it.id;
      render();
      els.input.focus();
    }
  });
}

// ---- Keyboard -----------------------------------------------------------------------------

function inputHasTextSelection() {
  const el = els.input;
  if (document.activeElement === el && el.selectionStart !== el.selectionEnd) return true;
  const sel = window.getSelection();
  return Boolean(sel && sel.toString().length && document.activeElement !== el);
}

// ---- Image viewer -----------------------------------------------------------------------
// The eye on an image opens it inside Napkin as large as the window allows, with its
// linked notes; from there it can open in the system viewer or be shown in its folder.

function draftImages() {
  const p = project();
  return p.draft
    .filter((it) => it.type === 'image')
    .map((it) => ({ id: it.id, file: it.file, notes: [it.note, ...childrenOf(p, it.id).map((c) => c.text)].filter(Boolean) }));
}

function viewItem(id) {
  const it = project().draft.find((x) => x.id === id);
  if (!it) return;
  if (it.type === 'video') return api.openMedia(it.file); // videos play in the system player
  const list = draftImages();
  openViewer(list, Math.max(0, list.findIndex((x) => x.id === id)));
}

function openViewer(list, index) {
  if (!list.length) return;
  closeMenu();
  closeSendMenu();
  ui.viewer = { list, index, zoomed: false };
  renderViewer();
}

const viewerFile = () => ui.viewer && ui.viewer.list[ui.viewer.index].file;

// Copy, copy path, open or reveal a saved image; `view` opens it in the viewer.
async function mediaAction(action, file, view) {
  if (!action || !file) return;
  if (action === 'view') return view && view();
  if (action === 'open') return api.openMedia(file);
  if (action === 'reveal') return api.revealMedia(file);
  try {
    if (action === 'copy') return toast((await api.copyImage(file)) ? 'Imagen copiada' : 'No pude copiar la imagen');
    if (action === 'path') {
      await api.copyPath(file);
      return toast('Ruta copiada');
    }
  } catch (err) {
    toast(`No pude copiar: ${err.message}`);
  }
}

// Click on the picture: actual size, keeping the clicked spot under the pointer; again to fit.
function toggleViewerZoom(ev) {
  const v = ui.viewer;
  const img = els.viewerImg;
  const stage = els.viewerStage;
  if (!v) return;
  if (!v.zoomed && img.naturalWidth <= img.clientWidth && img.naturalHeight <= img.clientHeight) return; // already full size
  const before = img.getBoundingClientRect();
  const fx = (ev.clientX - before.left) / before.width;
  const fy = (ev.clientY - before.top) / before.height;
  v.zoomed = !v.zoomed;
  els.viewer.classList.toggle('zoomed', v.zoomed);
  updateViewerCursor();
  if (v.zoomed) {
    const after = img.getBoundingClientRect();
    stage.scrollLeft += after.left + fx * after.width - ev.clientX;
    stage.scrollTop += after.top + fy * after.height - ev.clientY;
  }
}

function updateViewerCursor() {
  const v = ui.viewer;
  const img = els.viewerImg;
  const fits = Boolean(v) && !v.zoomed && img.naturalWidth <= img.clientWidth && img.naturalHeight <= img.clientHeight;
  els.viewer.classList.toggle('fits', fits);
  img.title = v?.zoomed ? 'Clic para ajustar a la ventana · arrastra para moverte' : fits ? '' : 'Clic para verla a tamaño real';
}

function closeViewer() {
  ui.viewer = null;
  els.viewer.hidden = true;
  els.input.focus();
}

function stepViewer(dir) {
  const v = ui.viewer;
  if (!v || v.list.length < 2) return;
  v.index = (v.index + dir + v.list.length) % v.list.length;
  v.zoomed = false;
  renderViewer();
}

function renderViewer() {
  const v = ui.viewer;
  if (!v) return;
  const cur = v.list[v.index];
  els.viewer.hidden = false;
  els.viewer.classList.toggle('zoomed', v.zoomed);
  els.viewer.classList.toggle('single', v.list.length < 2);
  els.viewerImg.src = mediaUrl(cur.file);
  updateViewerCursor();
  els.viewerCount.textContent = v.list.length > 1 ? `Imagen ${v.index + 1} de ${v.list.length}` : 'Imagen';
  els.viewerCaption.textContent = cur.notes.join('\n');
  els.viewerCaption.hidden = !cur.notes.length;
  els.viewerStage.scrollTop = 0;
  els.viewerStage.scrollLeft = 0;
}

function setupViewer() {
  els.viewerClose.addEventListener('click', closeViewer);
  els.viewerPrev.addEventListener('click', () => stepViewer(-1));
  els.viewerNext.addEventListener('click', () => stepViewer(1));
  els.viewerOpen.addEventListener('click', () => mediaAction('open', viewerFile()));
  els.viewerReveal.addEventListener('click', () => mediaAction('reveal', viewerFile()));
  els.viewerCopy.addEventListener('click', () => mediaAction('copy', viewerFile()));
  els.viewerImg.addEventListener('load', updateViewerCursor);
  els.viewerImg.addEventListener('contextmenu', async (e) => {
    e.preventDefault();
    const file = viewerFile();
    mediaAction(await mediaMenu({ image: true }), file);
  });
  // Thumbnails in the Mejorar panel open in the viewer too.
  els.improveMedia.addEventListener('click', (e) => {
    const fig = e.target.closest('figure');
    if (!fig || !ui.improve) return;
    const media = ui.improve.items.filter((it) => it.type === 'image' || (it.type === 'video' && it.thumb));
    const list = media.map((it) => ({ file: it.type === 'image' ? it.file : it.thumb, notes: [] }));
    openViewer(list, [...els.improveMedia.children].indexOf(fig));
  });
  // A click on the picture zooms; a click on the glass around it closes, zoomed or not.
  // Zoomed, dragging pans the picture (and doesn't count as a click).
  const stage = els.viewerStage;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !ui.viewer) return;
    const r = stage.getBoundingClientRect();
    if (e.clientX - r.left >= stage.clientWidth || e.clientY - r.top >= stage.clientHeight) return; // scrollbar
    e.preventDefault();
    const onImg = e.target === els.viewerImg;
    const start = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    let moved = false;
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {}
    const move = (ev) => {
      const dx = ev.clientX - start.x;
      const dy = ev.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      if (!ui.viewer?.zoomed) return;
      stage.classList.add('panning');
      stage.scrollLeft = start.left - dx;
      stage.scrollTop = start.top - dy;
    };
    const up = (ev) => {
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', up);
      stage.classList.remove('panning');
      if (moved || !ui.viewer || ev.type === 'pointercancel') return;
      if (onImg) toggleViewerZoom(ev);
      else closeViewer();
    };
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
  });
  window.addEventListener('resize', updateViewerCursor);
}

function handleEscape() {
  if (ui.viewer) return closeViewer();
  if (ui.sendMenu) return closeSendMenu(), els.input.focus();
  if (ui.menu) return closeMenu(), els.input.focus();
  if (ui.settingsOpen) return closeSettings();
  if (ui.improve) return discardImprove();
  if (ui.confirm) {
    ui.confirm = null;
    return renderBars();
  }
  if (ui.recording) return stopRecording();
  if (ui.noteTarget) {
    ui.noteTarget = null;
    return render();
  }
  if (ui.view === 'history') return toggleHistory('draft');
  if (ui.selection.size) {
    ui.selection.clear();
    paintSelection();
    return renderBars();
  }
  api.hide();
}

function setupKeyboard() {
  els.input.addEventListener('input', () => {
    autosize();
    renderComposerHint();
  });
  els.input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'Enter' && mod && e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      if (els.input.value.trim()) commitInput({ split: true });
      else if (ui.sendMenu) closeSendMenu();
      else openSendMenu(); // empty field: choose where to send
      return;
    }
    if (ui.sendMenu && (e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) return; // the window handler drives the list
    if (e.key === 'Enter' && !e.shiftKey && !mod && !e.altKey) {
      if (els.input.value.trim() || (ui.noteTarget && !ui.improve && !ui.confirm)) {
        e.preventDefault();
        e.stopPropagation();
        commitInput();
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.isComposing || ui.drag) return;
    if (ui.viewer && e.key !== 'Escape') {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepViewer(e.key === 'ArrowLeft' ? -1 : 1);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && !window.getSelection()?.toString()) {
        e.preventDefault();
        mediaAction('copy', viewerFile());
      }
      return;
    }
    if (ui.sendMenu && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        return moveSendFocus(e.key === 'ArrowUp' ? -1 : 1);
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const t = sendTargets.list[ui.sendMenu.focus];
        return t && sendSelection(t.id);
      }
    }
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    const inField = e.target instanceof HTMLElement && e.target.matches('input, select, .sheet textarea');
    const composerEmpty = !els.input.value;

    if (e.key === 'Escape') {
      e.preventDefault();
      return handleEscape();
    }
    if (ui.settingsOpen) {
      if (mod && key === 's') {
        e.preventDefault();
        saveSettings().then(closeSettings);
      }
      return;
    }
    if (inField) return;

    if (e.ctrlKey && (e.key === 'Tab' || e.key === 'PageDown' || e.key === 'PageUp')) {
      e.preventDefault();
      return cycleProject(e.key === 'PageUp' || (e.key === 'Tab' && e.shiftKey) ? -1 : 1);
    }
    if (mod && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (ui.improve?.status === 'done') acceptImprove();
      return sendSelection();
    }
    if (e.key === 'Enter' && !mod && !e.shiftKey && composerEmpty) {
      if (ui.improve?.status === 'done') {
        e.preventDefault();
        return acceptImprove();
      }
      if (ui.confirm) {
        e.preventDefault();
        return markSent(ui.confirm.ids, { via: 'copy' });
      }
    }
    if (mod && !e.shiftKey && !e.altKey) {
      if (key === 'e') {
        e.preventDefault();
        if (els.input.value.trim() && !ui.noteTarget) commitInput();
        return startImprove();
      }
      if (key === 'c' && !inputHasTextSelection()) {
        e.preventDefault();
        return copySelection();
      }
      if (key === 'a' && (composerEmpty || document.activeElement !== els.input)) {
        e.preventDefault();
        ui.selection = new Set(project().draft.map((it) => it.id));
        paintSelection();
        return renderBars();
      }
      if (key === 'z' && composerEmpty) {
        e.preventDefault();
        return undo();
      }
      if (key === 'h') {
        e.preventDefault();
        return toggleHistory();
      }
      if (key === 'm') {
        e.preventDefault();
        return toggleRecording();
      }
      if (key === 't') {
        e.preventDefault();
        return openMenu('new');
      }
      if (key === ',') {
        e.preventDefault();
        return openSettings();
      }
      if (/^[1-9]$/.test(key)) {
        e.preventDefault();
        const p = data.projects[Number(key) - 1];
        if (p) switchProject(p.id);
        return;
      }
    }
    if (composerEmpty && !mod) {
      if ((e.key === 'Delete' || e.key === 'Backspace') && ui.selection.size) {
        e.preventDefault();
        return deleteSelected();
      }
      if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        return moveSelected(e.key === 'ArrowUp' ? -1 : 1);
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        return moveCursor(e.key === 'ArrowUp' ? -1 : 1, e.shiftKey);
      }
    }
  });

  document.addEventListener('paste', (e) => {
    if (ui.editing || ui.settingsOpen || ui.menu) return;
    const cd = e.clipboardData;
    const html = cd?.getData('text/html') || '';
    const marker = html.match(/data-napkin="([A-Za-z0-9+/=]+)"/);
    if (marker) {
      e.preventDefault();
      if (importNapkinItems(marker[1])) return;
    }
    const files = [...(cd?.files || [])];
    if (files.length) {
      e.preventDefault();
      if (ui.view === 'history') toggleHistory('draft');
      // Keep the text too: copying from a web page can bring text and an image together.
      const text = (cd.getData('text/plain') || '').trim();
      if (text && !files.some((f) => f.name && text === f.name)) {
        project().draft.push({ id: newId(), type: 'text', text, fresh: true });
        persist();
        render();
      }
      addFiles(files);
      return;
    }
    if (document.activeElement !== els.input) {
      e.preventDefault();
      insertAtCursor(cd.getData('text/plain'));
    }
  });
}

function autosize() {
  const el = els.input;
  el.style.height = 'auto';
  el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
}

// ---- Drag and drop of files from outside -----------------------------------------------------

function setupDrop() {
  const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  window.addEventListener('dragenter', (e) => {
    e.preventDefault();
    ui.dragDepth++;
    if (hasFiles(e)) els.drop.hidden = false;
  });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('dragleave', () => {
    ui.dragDepth = Math.max(0, ui.dragDepth - 1);
    if (!ui.dragDepth) els.drop.hidden = true;
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    ui.dragDepth = 0;
    els.drop.hidden = true;
    if (ui.view === 'history') toggleHistory('draft');
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    else {
      const text = e.dataTransfer.getData('text/plain');
      if (text.trim()) addItem({ type: 'text', text: text.trim() });
    }
  });
}

// ---- Resize grip --------------------------------------------------------------------------

// ---- Resize handles: both bottom corners and the side edges ------------------------------

function setupResize() {
  document.querySelectorAll('.rz').forEach((handle) => {
    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      const edge = handle.dataset.edge;
      const start = { sx: e.screenX, sy: e.screenY, x: window.screenX, y: window.screenY, w: window.outerWidth, h: window.outerHeight };
      let raf = null;
      let last = e;
      const move = (ev) => {
        last = ev;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = null;
          const dx = last.screenX - start.sx;
          const dy = last.screenY - start.sy;
          const b = { x: start.x, y: start.y, width: start.w, height: start.h };
          if (edge.includes('l')) {
            b.x = start.x + dx;
            b.width = start.w - dx;
          }
          if (edge.includes('r')) b.width = start.w + dx;
          if (edge.includes('b')) b.height = start.h + dy;
          api.setBounds(b);
        });
      };
      const up = () => {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
        renderTabs();
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
    });
  });
}

// ---- Window modes: docked tile, focus glow, dock preview, click-through margin -----------

let clickThrough = false;

function setupWindowChrome() {
  // Clicks on the transparent margin around the panel go to the app underneath.
  document.addEventListener('mousemove', (e) => {
    if (e.buttons) return;
    const over = Boolean(e.target.closest?.('.shell:not([hidden]), .mini-tile'));
    if (over === !clickThrough) return;
    clickThrough = !over;
    api.setClickThrough(clickThrough);
  });

  api.onFocus((focused) => document.body.classList.toggle('focused', focused));
  api.onDockPreview((side) => {
    document.body.classList.toggle('dock-preview', Boolean(side));
    els.dockHint.hidden = !side;
  });
  api.onMode(applyMode);

  // The docked tile: click to open, drag along the edge to move it, drag away to release it.
  const tile = els.miniTile;
  tile.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    tile.setPointerCapture(e.pointerId);
    const start = { sx: e.screenX, sy: e.screenY, x: window.screenX, y: window.screenY };
    let moved = false;
    let raf = null;
    let last = e;
    const move = (ev) => {
      last = ev;
      if (!moved && Math.hypot(ev.screenX - start.sx, ev.screenY - start.sy) < 4) return;
      moved = true;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        api.miniMove({ x: start.x + last.screenX - start.sx, y: start.y + last.screenY - start.sy });
      });
    };
    const up = () => {
      tile.removeEventListener('pointermove', move);
      tile.removeEventListener('pointerup', up);
      if (raf) cancelAnimationFrame(raf);
      if (moved) api.miniDrop();
      else api.expand();
    };
    tile.addEventListener('pointermove', move);
    tile.addEventListener('pointerup', up);
  });
  // Keyboard activation only; pointer clicks are handled above.
  tile.addEventListener('click', (e) => {
    if (e.detail === 0) api.expand();
  });
}

function applyMode({ mode, side, docked }) {
  const mini = mode === 'mini';
  clickThrough = false;
  document.body.classList.toggle('mini', mini);
  document.body.classList.toggle('docked', Boolean(docked));
  document.body.classList.toggle('dock-left', side === 'left');
  document.body.classList.toggle('dock-right', side === 'right');
  document.body.classList.toggle('dock-top', side === 'top');
  document.body.classList.remove('dock-preview');
  els.dockHint.hidden = true;
  els.shell.hidden = mini;
  els.mini.hidden = !mini;
  if (mini) {
    closeMenu();
    closeSendMenu();
  } else renderTabs();
  if (data) applyPinned(); // its tooltip depends on whether Napkin is docked
}

// ---- Wiring --------------------------------------------------------------------------------

function setupButtons() {
  els.historyBtn.addEventListener('click', () => toggleHistory());
  els.pinBtn.addEventListener('click', () => {
    data.ui = { ...(data.ui || {}), pinned: !(data.ui?.pinned ?? true) };
    applyPinned();
    persist();
    const docked = document.body.classList.contains('docked');
    toast(data.ui.pinned ? 'Napkin se queda visible al cambiar de ventana'
      : docked ? 'Napkin vuelve al borde al cambiar de ventana' : 'Napkin se ocultará al cambiar de ventana');
  });
  els.settingsBtn.addEventListener('click', () => (ui.settingsOpen ? closeSettings() : openSettings()));
  els.newProjectBtn.addEventListener('click', () => (ui.menu?.mode === 'new' ? closeMenu() : openMenu('new')));

  els.tabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.tab[data-project]');
    if (!tab) return;
    if (tab.dataset.project === project().id) {
      if (ui.menu) closeMenu();
      else openMenu();
    } else {
      closeMenu();
      switchProject(tab.dataset.project);
      els.input.focus();
    }
  });
  els.tabs.addEventListener('dblclick', (e) => {
    const tab = e.target.closest('.tab.on');
    if (tab) openMenu('rename');
  });
  els.tabs.addEventListener('contextmenu', (e) => {
    const tab = e.target.closest('.tab[data-project]');
    if (!tab) return;
    e.preventDefault();
    switchProject(tab.dataset.project);
    openMenu();
  });
  els.tabs.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      els.tabs.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });

  els.improveBtn.addEventListener('click', () => startImprove());
  els.copyBtn.addEventListener('click', () => copySelection());
  els.sendBtn.addEventListener('click', () => sendSelection());
  els.sendMore.addEventListener('click', () => (ui.sendMenu ? closeSendMenu() : openSendMenu()));
  els.sendMenu.addEventListener('click', (e) => {
    const row = e.target.closest('[data-target]');
    if (row) sendSelection(row.dataset.target);
  });
  els.sendMenu.addEventListener('mousemove', (e) => {
    const row = e.target.closest('[data-target]');
    const i = row ? sendTargets.list.findIndex((t) => t.id === row.dataset.target) : -1;
    if (i < 0 || i === ui.sendMenu?.focus) return;
    ui.sendMenu.focus = i;
    els.sendMenu.querySelectorAll('.mi').forEach((el) => el.classList.toggle('focus', el === row));
  });
  // Mousedown keeps focus in the composer, so typing and Ctrl+Enter keep working.
  els.sendMenu.addEventListener('mousedown', (e) => e.preventDefault());
  api.onTargets?.(setTargets);
  els.confirmYes.addEventListener('click', () => ui.confirm && markSent(ui.confirm.ids, { via: 'copy' }));
  els.confirmNo.addEventListener('click', () => {
    ui.confirm = null;
    renderBars();
  });
  els.improveAccept.addEventListener('click', acceptImprove);
  els.improveDiscard.addEventListener('click', discardImprove);
  els.typeChips.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-type]');
    if (b && ui.improve) startImprove(b.dataset.type);
  });
  els.improveBody.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="open-settings"]')) {
      discardImprove();
      openSettings();
    }
  });
  els.micBtn.addEventListener('click', toggleRecording);

  els.projectMenu.addEventListener('click', (e) => {
    const act = e.target.closest('[data-menu]');
    if (act) menuAction(act.dataset.menu);
  });
  document.addEventListener('mousedown', (e) => {
    if (ui.menu && !e.target.closest('#projectMenu') && !e.target.closest('.tab.on') && !e.target.closest('#newProjectBtn')) closeMenu();
    if (ui.sendMenu && !e.target.closest('#sendMenu') && !e.target.closest('#sendMore')) closeSendMenu();
  });

  // Right-click on an image (draft or history): copy it, copy its path, open, reveal.
  document.addEventListener('contextmenu', async (e) => {
    const thumb = e.target.closest('.item .thumbwrap');
    const hist = e.target.closest('img[data-view]');
    if (thumb) {
      const it = project().draft.find((x) => x.id === thumb.closest('.item')?.dataset.id);
      if (!it || !isMedia(it)) return;
      e.preventDefault();
      const image = it.type === 'image';
      mediaAction(await mediaMenu({ view: true, image }), it.file, () => viewItem(it.id));
    } else if (hist) {
      e.preventDefault();
      const entry = hist.closest('[data-entry]');
      const file = hist.dataset.view;
      mediaAction(await mediaMenu({ view: true, image: true }), file, () => {
        const items = project().history.find((h) => h.id === entry?.dataset.entry)?.items || [];
        const list = items.filter((x) => x.type === 'image').map((x) => ({ file: x.file, notes: x.note ? [x.note] : [] }));
        openViewer(list, Math.max(0, list.findIndex((x) => x.file === file)));
      });
    }
  });

  els.history.addEventListener('click', (e) => {
    const action = e.target.closest('[data-entry-action]');
    const entry = e.target.closest('[data-entry]');
    if (!entry) return;
    if (action) return entryAction(entry.dataset.entry, action.dataset.entryAction);
    const img = e.target.closest('img[data-view]');
    if (img) {
      const items = project().history.find((h) => h.id === entry.dataset.entry)?.items || [];
      const list = items.filter((it) => it.type === 'image').map((it) => ({ file: it.file, notes: it.note ? [it.note] : [] }));
      return openViewer(list, Math.max(0, list.findIndex((x) => x.file === img.dataset.view)));
    }
    if (e.target.closest('.entry-full')) return;
    ui.openEntry = ui.openEntry === entry.dataset.entry ? null : entry.dataset.entry;
    renderHistory();
  });

  $('#settingsClose').addEventListener('click', closeSettings);
  $('#settingsSave').addEventListener('click', () => saveSettings().then(closeSettings));
  $('#setVoiceProvider').addEventListener('change', updateVoiceRow);
  // Changing the language reloads the window so every string starts fresh in the new language.
  $('#setLanguage').addEventListener('change', async (e) => {
    settings = await api.setSettings({ language: e.target.value });
    location.reload();
  });
  els.swatches.addEventListener('click', (e) => {
    const sw = e.target.closest('[data-accent]');
    if (sw) chooseAccent(sw.dataset.accent);
  });
  $('#openDataDir').addEventListener('click', () => api.openDataDir());
  els.settings.addEventListener('click', async (e) => {
    const clear = e.target.closest('[data-clear]');
    if (clear) {
      await saveSettings({ [clear.dataset.clear]: '' });
      openSettings();
    }
  });
  window.addEventListener('resize', () => renderTabs());
}

// Pinned: a pin in the accent colour. Unpinned: a crossed-out pin. The tooltip says what
// happens when you switch windows, which depends on whether Napkin is docked to an edge.
function applyPinned() {
  const pinned = data.ui?.pinned ?? true;
  const docked = document.body.classList.contains('docked');
  els.pinBtn.setAttribute('aria-pressed', String(pinned));
  els.pinBtn.innerHTML = icon(pinned ? 'pin' : 'pinOff');
  els.pinBtn.title = pinned ? 'Fijada: se queda visible al cambiar de ventana'
    : docked ? 'Sin fijar: vuelve al borde al cambiar de ventana' : 'Sin fijar: se oculta al cambiar de ventana';
  api.setPinned(pinned);
}

async function init() {
  for (const id of ['shell', 'tabs', 'newProjectBtn', 'historyBtn', 'pinBtn', 'settingsBtn',
    'list', 'items', 'marquee', 'dropLine', 'dragPill', 'history', 'improve', 'typeChips', 'improveBody', 'improveMedia',
    'improveStatus', 'improveAccept', 'improveDiscard', 'actions', 'selCount', 'improveBtn', 'copyBtn', 'sendBtn', 'confirm',
    'confirmText', 'confirmYes', 'confirmNo', 'noteTarget', 'noteThumb', 'noteLabel', 'composerHint', 'input', 'recTime',
    'micBtn', 'toast', 'projectMenu', 'settings', 'drop', 'dockHint', 'mini', 'miniTile', 'swatches', 'accentName',
    'viewer', 'viewerCount', 'viewerCopy', 'viewerOpen', 'viewerReveal', 'viewerClose', 'viewerStage', 'viewerImg', 'viewerPrev',
    'viewerNext', 'viewerCaption', 'sendSplit', 'sendLabel', 'sendMore', 'sendMenu']) {
    els[id] = document.getElementById(id);
  }
  fillIcons();

  const state = await api.load();
  data = state.data;
  settings = state.settings;
  models = state.models;
  mediaBase = state.mediaBase;
  platform = state.platform;
  hotkey = state.hotkey;
  if (state.storeBuild) {
    // Store build: Windows handles starting at sign-in, so the checkbox gives way to a hint.
    $('#setOpenAtLogin').closest('label').style.display = 'none';
    $('#startupHint').hidden = false;
  }
  iconSources = state.iconSources || null;
  lang = state.lang === 'en' ? 'en' : 'es';
  document.documentElement.lang = lang;
  if (lang === 'en') window.napkinI18n?.start();
  applyAccent(settings.accent);
  for (const p of data.projects) {
    p.draft = p.draft || [];
    p.history = p.history || [];
    normalizeProject(p);
  }

  setupMouse();
  setupKeyboard();
  setupDrop();
  setupResize();
  setupWindowChrome();
  setupButtons();
  setupViewer();
  applyPinned();
  renderSendButton();
  render();
  applyMode({ mode: state.mode, side: state.side, docked: state.docked });
  els.input.focus();

  api.onShown(() => {
    clickThrough = false;
    els.shell.classList.remove('appear');
    void els.shell.offsetWidth;
    els.shell.classList.add('appear');
    els.input.focus();
  });
  api.onCommand((cmd) => {
    if (cmd === 'settings') openSettings();
  });
}

init().catch((err) => {
  console.error(err);
  document.body.insertAdjacentHTML('beforeend', `<pre style="color:#c2412d;padding:12px">${escapeHtml(err.stack || err.message)}</pre>`);
});
