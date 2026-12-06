'use strict';
// Smoke test of the main-process modules. Run: npx electron dev/selftest.js <test-data-dir>
// It touches the system clipboard and restores the previous text/image afterwards.
const { app, clipboard } = require('electron');
const path = require('path');

const dataDir = process.argv[2] || path.join(app.getPath('temp'), 'napkin-selftest');
app.setPath('userData', dataDir);

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail });

app.whenReady().then(async () => {
  const store = require('../src/main/store');
  const clip = require('../src/main/clipboard');
  const sender = require('../src/main/sender');
  const ai = require('../src/main/ai');
  const { getProjectContext } = require('../src/main/context');
  const { transcribe } = require('../src/main/transcribe');

  try {
    store.init();
    const data = store.loadData();
    check('store: loads projects', data.projects.length >= 1, `${data.projects.length} proyectos`);
    const removed = await store.gcMedia(data);
    check('store: gc keeps referenced media', removed === 0, `${removed} borrados`);

    const saved = await store.saveMediaBuffer(Buffer.from('hola'), 'txt');
    check('store: saves media buffer', saved.file.endsWith('.txt'));
    const imported = await store.importFile(store.mediaPath('shot-login.png'));
    check('store: imports image file', imported.kind === 'image', imported.file);
    check('store: mediaPath ignores directories', store.mediaPath('..\\..\\evil.txt') === path.join(store.mediaDir, 'evil.txt'));
    await store.gcMedia(data); // removes the two files created above

    // Clipboard: write all formats, read them back, then restore the user's clipboard.
    const { ClipboardItem } = require('electron');
    const prevClipboard = [];
    for (const it of await clipboard.read()) {
      const rec = {};
      for (const t of it.types) {
        try { rec[t] = await it.getType(t); } catch {}
      }
      if (Object.keys(rec).length) prevClipboard.push(rec);
    }
    const readType = async (type) => {
      for (const it of await clipboard.read()) if (it.types.includes(type)) return it.getType(type);
      return null;
    };
    const items = data.projects[0].draft;
    await clip.copyItems(items.slice(0, 4), store.mediaPath);
    const text = await clipboard.readText();
    const html = await (await readType('text/html'))?.text();
    check('clipboard: plain text has numbered images with paths', /\[Imagen 1\] .*shot-login\.png/.test(text) && /\[Imagen 2\]/.test(text));
    check('clipboard: plain text keeps notes under images', text.includes('Este botón, en pantallas de menos de 400px'));
    check('clipboard: html embeds both images', (html?.match(/<img /g) || []).length === 2, `${html?.length} chars`);
    check('clipboard: html carries the Napkin marker', /data-napkin="[A-Za-z0-9+/=]+"/.test(html || ''));
    // Chat composers that drop embedded images print the alt text instead: it must be empty,
    // so "Imagen 1" isn't written twice, and the path stays so a local agent can open the file.
    const visible = (html || '').replace(/data-napkin="[^"]*"/, '').replace(/src="data:[^"]*"/g, '');
    check('clipboard: html names each image once, with no alt text', (visible.match(/Imagen 1/g) || []).length === 1 && !/alt="[^"]/.test(visible), visible.slice(0, 120));
    check('clipboard: html keeps the image path next to its label', /\[Imagen 1\]<\/strong> [^<]*shot-login\.png/.test(visible));
    await clip.copyItems(items.slice(0, 2), store.mediaPath);
    check('clipboard: text plus image puts no bitmap (text wins)', !(await readType('image/png')));
    await clip.copyItems([{ ...items[1], note: '' }], store.mediaPath);
    const png = await readType('image/png');
    check('clipboard: a lone image also goes as bitmap', png && png.size > 1000, png ? `${png.size} bytes` : 'sin imagen');
    if (process.platform === 'win32') {
      const { execFileSync } = require('child_process');
      const out = execFileSync('powershell.exe', ['-NoProfile', '-STA', '-Command',
        'Add-Type -AssemblyName System.Windows.Forms; $c=[Windows.Forms.Clipboard]; "text=" + $c::ContainsText() + " html=" + $c::ContainsText([Windows.Forms.TextDataFormat]::Html) + " image=" + $c::ContainsImage()'],
        { encoding: 'utf8' }).trim();
      check('clipboard: other Windows apps see text, HTML and image', out === 'text=True html=True image=True', out);
    }
    console.log('\n--- texto plano copiado ---\n' + text + '\n---------------------------\n');
    if (prevClipboard.length) await clipboard.write(prevClipboard.map((rec) => new ClipboardItem(rec)));
    else await clipboard.clear();

    // Project context.
    const ctx = await getProjectContext(path.join(__dirname, '..'));
    const tree = ctx.split('\n--- ')[0]; // the docs after the tree may mention node_modules
    check('context: tree lists src/ and skips node_modules', tree.includes('src/') && !tree.includes('node_modules'), `${ctx.length} chars`);
    check('context: reads AGENTS.md or README.md', /--- (AGENTS|README)\.md ---/.test(ctx));

    // AI request shape and error paths (no real key here).
    const content = ai.buildContent(items, store.mediaPath);
    const imgBlocks = content.filter((b) => b.type === 'image');
    check('ai: builds interleaved text and image blocks', imgBlocks.length === 2 && content[0].type === 'text', `${content.length} bloques`);
    const haiku = ai.requestParams('claude-haiku-5-5', [], content, 4000);
    check('ai: haiku uses plain stream, thinking off, low effort', !haiku.beta && haiku.params.thinking.type === 'disabled' && haiku.params.output_config.effort === 'low');
    const opus = ai.requestParams('claude-opus-5-5', [], content, 4000);
    check('ai: opus omits thinking and enables fallbacks', opus.beta && !opus.params.thinking && opus.params.fallbacks === 'default');

    const events = [];
    const emit = (ch, d) => events.push({ ch, d });
    await ai.improve({ reqId: 'r1', items, project: { name: 'x' } }, { apiKey: null, model: 'claude-haiku-5-5', absPath: store.mediaPath, emit });
    check('ai: no key gives a clear message', events[0]?.d.code === 'nokey', events[0]?.d.message);
    events.length = 0;
    await ai.improve({ reqId: 'r2', items, project: { name: 'x' } }, { apiKey: 'sk-ant-invalid-for-test', model: 'claude-haiku-5-5', absPath: store.mediaPath, emit });
    const err = events.find((e) => e.ch === 'ai:error');
    check('ai: bad key maps to a friendly error', err && /clave|conexión/i.test(err.d.message), err?.d.message);

    try {
      await transcribe(Buffer.alloc(10), 'audio/webm', { provider: 'groq', key: null });
      check('voice: no key rejected', false);
    } catch (e) {
      check('voice: no key rejected', e.code === 'nokey');
    }

    if (process.platform === 'win32') {
      sender.warmUp();
      const fg = await sender.frontProcess();
      check('sender: helper reads the foreground process', typeof fg === 'string' && fg.length > 0, fg);
      sender.dispose();
    }
  } catch (err) {
    check('unexpected error', false, err.stack);
  }

  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} ok`);
  app.exit(failed ? 1 : 0);
});
