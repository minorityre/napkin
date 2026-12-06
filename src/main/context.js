'use strict';
// Light project context for "Mejorar": folder tree + agent instruction files.
// Deliberately no source code: the coding agent already has the repo; this only
// helps spell names right and disambiguate.
const fsp = require('fs').promises;
const path = require('path');

const IGNORE = new Set([
  'node_modules', '.git', 'dist', 'build', 'out', 'release', '.next', '.nuxt', '.svelte-kit',
  'target', 'venv', '.venv', '__pycache__', '.cache', 'coverage', '.turbo', '.idea',
  '.vscode', 'vendor', 'bin', 'obj', '.gradle', 'Pods', 'DerivedData',
]);
const DOCS = ['AGENTS.md', 'CLAUDE.md', 'README.md'];
const MAX_ENTRIES = 250;
const MAX_DEPTH = 3;
const MAX_DOC_CHARS = 4000;

const cache = new Map(); // folder -> { at, text }

async function tree(root) {
  const lines = [];
  let count = 0;
  async function walk(dir, depth, prefix) {
    if (depth > MAX_DEPTH || count >= MAX_ENTRIES) return;
    let entries;
    try {
      entries = await fsp.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries = entries
      .filter((e) => !IGNORE.has(e.name) && !(e.name.startsWith('.') && e.name !== '.github'))
      .sort((a, b) => (a.isDirectory() === b.isDirectory() ? a.name.localeCompare(b.name) : a.isDirectory() ? -1 : 1));
    for (const e of entries) {
      if (count >= MAX_ENTRIES) {
        lines.push(`${prefix}…`);
        return;
      }
      count++;
      lines.push(`${prefix}${e.name}${e.isDirectory() ? '/' : ''}`);
      if (e.isDirectory()) await walk(path.join(dir, e.name), depth + 1, prefix + '  ');
    }
  }
  await walk(root, 1, '');
  return lines.join('\n');
}

async function docs(root) {
  let budget = MAX_DOC_CHARS;
  const parts = [];
  let names = [];
  try {
    names = await fsp.readdir(root);
  } catch {
    return '';
  }
  for (const wanted of DOCS) {
    if (budget <= 0) break;
    const actual = names.find((n) => n.toLowerCase() === wanted.toLowerCase());
    if (!actual) continue;
    try {
      let text = await fsp.readFile(path.join(root, actual), 'utf8');
      if (text.length > budget) text = text.slice(0, budget) + '\n…';
      budget -= text.length;
      parts.push(`--- ${actual} ---\n${text}`);
    } catch {}
  }
  return parts.join('\n\n');
}

async function getProjectContext(folder) {
  if (!folder) return null;
  const hit = cache.get(folder);
  if (hit && Date.now() - hit.at < 60_000) return hit.text;
  const [t, d] = await Promise.all([tree(folder), docs(folder)]);
  const text = [
    `Carpeta del proyecto: ${path.basename(folder)}`,
    t ? `Estructura (resumida):\n${t}` : '',
    d ? `Instrucciones y documentación del proyecto:\n${d}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
  cache.set(folder, { at: Date.now(), text });
  return text;
}

module.exports = { getProjectContext };
