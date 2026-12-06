'use strict';
// Builds the clipboard payloads. Several formats are written at once because every
// destination reads a different one: terminals read plain text (image paths), rich
// chat apps read HTML or a bitmap.
// Electron 45+ uses the async, W3C-style clipboard: write([new ClipboardItem({...})]).
const { clipboard, nativeImage, ClipboardItem } = require('electron');

const LABEL = { image: 'Imagen', video: 'Vídeo', file: 'Archivo' };

// Gives every non-text item its number within its own kind, in visual order.
function numbered(items) {
  const counters = { image: 0, video: 0, file: 0 };
  return items.map((it) => {
    if (it.type === 'text') return { ...it, label: null };
    counters[it.type] = (counters[it.type] || 0) + 1;
    return { ...it, label: `${LABEL[it.type] || 'Archivo'} ${counters[it.type]}` };
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Plain text. withPaths=true adds absolute file paths so a terminal agent can open them.
function buildPlain(items, absPath, { withPaths = true } = {}) {
  return numbered(items)
    .map((it) => {
      if (it.type === 'text') return it.text || '';
      const head = withPaths ? `[${it.label}] ${absPath(it.file)}` : `[${it.label}]`;
      return it.note ? `${head}\n${it.note}` : head;
    })
    .filter((s) => s.trim() !== '')
    .join('\n\n');
}

function imageDataUrl(file, absPath, maxWidth = 1600) {
  let img = nativeImage.createFromPath(absPath(file));
  if (img.isEmpty()) return null;
  const { width } = img.getSize();
  if (width > maxWidth) img = img.resize({ width: maxWidth, quality: 'good' });
  return img.toDataURL();
}

// Mirrors the plain text: "[Imagen 1] <path>", the picture, then its note. Many chat
// composers (ChatGPT, Codex, Claude) drop embedded images and print their alt text
// instead, so the alt stays empty (no "Imagen 1" twice) and the path stays in the text:
// a local agent can still open the file even when the picture didn't make it.
function buildHtml(items, absPath) {
  const parts = numbered(items).map((it) => {
    if (it.type === 'text') {
      return `<p>${escapeHtml(it.text || '').replace(/\n/g, '<br>')}</p>`;
    }
    const note = it.note ? `<p>${escapeHtml(it.note).replace(/\n/g, '<br>')}</p>` : '';
    const head = `<p><strong>[${escapeHtml(it.label)}]</strong> ${escapeHtml(absPath(it.file))}</p>`;
    if (it.type === 'image') {
      const src = imageDataUrl(it.file, absPath);
      const img = src ? `<p><img src="${src}" alt=""></p>` : '';
      return `${head}${img}${note}`;
    }
    return `${head}${note}`;
  });
  // The marker lets Napkin rebuild the exact items when you paste into another project.
  const marker = Buffer.from(JSON.stringify(items.map(({ id, type, text, file, name, note, notes, thumb, duration, size }) => (
    { id, type, text, file, name, note, notes, thumb, duration, size }
  )))).toString('base64');
  return `<meta charset="utf-8"><div data-napkin="${marker}">${parts.join('')}</div>`;
}

function hasText(items) {
  return items.some((it) => (it.type === 'text' && (it.text || '').trim()) || (it.note || '').trim());
}

function pngBlob(file, absPath) {
  const img = nativeImage.createFromPath(absPath(file));
  if (img.isEmpty()) return null;
  return new Blob([img.toPNG()], { type: 'image/png' });
}

async function writeText(text) {
  await clipboard.writeText(text);
}

async function writeImage(file, absPath) {
  const blob = pngBlob(file, absPath);
  if (!blob) return false;
  await clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}

async function copyItems(items, absPath) {
  const images = items.filter((it) => it.type === 'image');
  const payload = {
    'text/plain': buildPlain(items, absPath, { withPaths: true }),
    'text/html': buildHtml(items, absPath),
  };
  // A bitmap only when the selection is a lone image: many chat apps see an image on
  // the clipboard, attach it and drop the text, so text wins whenever there is any.
  const imageOnly = images.length === 1 && items.length === 1 && !hasText(items);
  if (imageOnly) {
    const blob = pngBlob(images[0].file, absPath);
    if (blob) payload['image/png'] = blob;
  }
  await clipboard.write([new ClipboardItem(payload)]);
  return { ok: true, images: images.length, bitmap: imageOnly };
}

module.exports = { copyItems, buildPlain, numbered, writeText, writeImage };
