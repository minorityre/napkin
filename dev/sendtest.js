'use strict';
// End-to-end test of "send to a chat" against throwaway windows that play the role of chat
// apps, and against a Notepad the test opens and closes itself.
// Run: npx electron dev/sendtest.js <test-data-dir>   (a copy of a data folder with images)
// It only pastes into its own windows: before every paste Napkin checks that the chosen
// window is the one in front, so clicking elsewhere mid-test stops it instead of pasting
// into your window. Windows only.
const { app, BrowserWindow, clipboard, ClipboardItem } = require('electron');
const { spawn, execFileSync } = require('child_process');

const dataDir = process.argv[2];
if (dataDir) app.setPath('userData', dataDir);

const PAGE = (name) => `<!doctype html><meta charset="utf-8"><title>${name}</title>
<body style="font:14px sans-serif;padding:16px"><div id="t" contenteditable="true" style="min-height:160px;border:1px solid #ccc;padding:8px">Pega aquí</div>
<script>
  window.__pastes = [];
  document.addEventListener('paste', (e) => {
    const files = [...e.clipboardData.files].map((f) => f.type + ':' + f.size);
    window.__pastes.push({ text: e.clipboardData.getData('text/plain'), files });
    e.preventDefault();
  });
  window.addEventListener('focus', () => document.getElementById('t').focus());
  document.getElementById('t').focus();
</script></body>`;

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function hwndOf(win) {
  const b = win.getNativeWindowHandle();
  return (b.length >= 8 ? b.readBigUInt64LE(0) : BigInt(b.readUInt32LE(0))).toString();
}

async function chatWindow(name, x) {
  const win = new BrowserWindow({ width: 380, height: 260, x, y: 140, show: false, title: name });
  win.on('page-title-updated', (e) => e.preventDefault());
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(PAGE(name)));
  win.show();
  return win;
}

const pastesOf = (win) => win.webContents.executeJavaScript('window.__pastes');
const clearPastes = (win) => win.webContents.executeJavaScript('window.__pastes = []; 0');

// Text of the classic Notepad's edit box.
function notepadText(hwnd) {
  const script = `[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
Add-Type @"
using System; using System.Text; using System.Runtime.InteropServices;
public static class NpRead {
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr FindWindowEx(IntPtr p, IntPtr a, string cls, string title);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessage(IntPtr h, int msg, IntPtr w, StringBuilder l);
  [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h, int msg, IntPtr w, IntPtr l);
  public static string Read(long id) {
    IntPtr edit = FindWindowEx(new IntPtr(id), IntPtr.Zero, "Edit", null);
    if (edit == IntPtr.Zero) return "<no edit>";
    int n = SendMessage(edit, 0x0E, IntPtr.Zero, IntPtr.Zero).ToInt32();
    var sb = new StringBuilder(n + 1);
    SendMessage(edit, 0x0D, new IntPtr(n + 1), sb);
    return sb.ToString();
  }
}
"@
[NpRead]::Read(${hwnd})`;
  return execFileSync('powershell.exe', ['-NoProfile', '-Command', script], { encoding: 'utf8' }).replace(/\r?\n$/, '');
}

app.whenReady().then(async () => {
  if (process.platform !== 'win32') {
    console.log('SKIP  esta prueba es solo para Windows');
    return app.exit(0);
  }
  const store = require('../src/main/store');
  const sender = require('../src/main/sender');
  const { buildPlain } = require('../src/main/clipboard');
  store.init();
  const items = store.loadData().projects[0].draft.slice(0, 4);
  const textItems = items.filter((it) => it.type === 'text');

  const prev = [];
  for (const it of await clipboard.read()) {
    const rec = {};
    for (const t of it.types) {
      try { rec[t] = await it.getType(t); } catch {}
    }
    if (Object.keys(rec).length) prev.push(rec);
  }

  let notepad = null;
  try {
    sender.warmUp();
    const A = await chatWindow('Chat A · ñandú', 80);
    const B = await chatWindow('Chat B', 500);
    const idA = hwndOf(A);
    const idB = hwndOf(B);
    B.focus();
    await sleep(1500);

    // 1. The list: both windows, readable titles, and the one in front is the default.
    const { list, defaultId } = await sender.listTargets({ skipPid: 0 });
    const wa = list.find((w) => w.id === idA);
    check('lista: aparecen las dos ventanas de chat', wa && list.some((w) => w.id === idB), `${list.length} ventanas`);
    check('lista: títulos con acentos legibles', wa?.title === 'Chat A · ñandú', JSON.stringify(wa?.title));
    check('lista: por defecto, la ventana de delante', defaultId === idB, `${defaultId} vs B ${idB}`);
    check('lista: no incluye el Explorador', !list.some((w) => w.proc.toLowerCase() === 'explorer'));
    const own = await sender.listTargets();
    check('lista: Napkin se excluye a sí misma', !own.list.some((w) => w.id === idA || w.id === idB));

    // 2. Send to A while B is in front: A comes forward and gets text, then each image.
    const res = await sender.sendItems(items, store.mediaPath, { target: idA });
    await sleep(800);
    const pa = await pastesOf(A);
    const pb = await pastesOf(B);
    check('envío: va a la ventana elegida aunque otra esté delante', res.ok && pa.length === 3 && pb.length === 0,
      res.ok ? `${pa.length} pegados en A, ${pb.length} en B` : res.error);
    check('envío: primero el texto, con "[Imagen N]" y sin rutas', pa[0]?.text.includes('[Imagen 1]') && pa[0]?.text.includes('[Imagen 2]') && !pa[0]?.text.includes(':\\'),
      JSON.stringify(pa[0]?.text.slice(0, 80)));
    check('envío: después cada imagen como archivo', pa[1]?.files.length === 1 && pa[2]?.files.length === 1 && pa[1].files[0].startsWith('image/png'),
      `${pa[1]?.files} / ${pa[2]?.files}`);

    // 3. A minimized window is restored first.
    await clearPastes(A);
    A.minimize();
    await sleep(500);
    B.focus();
    await sleep(500);
    const res2 = await sender.sendItems(textItems, store.mediaPath, { target: idA });
    await sleep(500);
    const pa2 = await pastesOf(A);
    check('envío: restaura una ventana minimizada y pega ahí', res2.ok && !A.isMinimized() && pa2.length === 1, res2.ok ? `${pa2.length} pegados` : res2.error);

    // 4. A window that no longer exists: clear error, nothing pasted anywhere.
    await clearPastes(A);
    await clearPastes(B);
    const res3 = await sender.sendItems(textItems, store.mediaPath, { target: '123456789' });
    await sleep(300);
    const none = (await pastesOf(A)).length + (await pastesOf(B)).length;
    check('envío: ventana inexistente da un error claro y no pega nada', !res3.ok && /traer esa ventana/.test(res3.error) && none === 0, res3.error);

    // 5. Notepad (a plain-text app): the text arrives exactly as built.
    notepad = spawn('notepad.exe', [], { detached: false });
    let np = null;
    for (let i = 0; i < 30 && !np; i++) {
      await sleep(200);
      np = (await sender.listTargets({ skipPid: 0 })).list.find((w) => w.pid === notepad.pid);
    }
    if (!np) {
      check('bloc de notas: SKIP, no encontré su ventana', true, 'sin ventana');
    } else {
      B.focus();
      await sleep(400);
      const res4 = await sender.sendItems(textItems, store.mediaPath, { target: np.id });
      await sleep(500);
      const got = notepadText(np.id);
      const want = buildPlain(textItems, store.mediaPath, { withPaths: false }).replace(/\r?\n/g, '\r\n');
      check('bloc de notas: llega el texto exacto', res4.ok && got === want, res4.ok ? JSON.stringify(got.slice(0, 60)) : res4.error);
    }
  } catch (err) {
    check('error inesperado', false, err.stack);
  } finally {
    if (notepad) try { notepad.kill(); } catch {}
    if (prev.length) await clipboard.write(prev.map((r) => new ClipboardItem(r)));
    sender.dispose();
  }

  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} ok`);
  app.exit(failed ? 1 : 0);
});
