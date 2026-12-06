'use strict';
// "Send to a chat": Napkin pastes the message into a window the user can see named on
// the Send button. By default it's the window they were in before Napkin (the first one
// behind it); they can pick another open window from a list. Napkin brings that window
// to the front, then pastes. Terminals get one plain-text paste with image paths; other
// apps get the text and then each image as a bitmap.
// Napkin never presses Enter in the target: the user reviews and sends.
const { spawn, execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const { app } = require('electron');
const { buildPlain, writeText, writeImage } = require('./clipboard');

const TERMINALS = new Set([
  'windowsterminal', 'openconsole', 'conhost', 'cmd', 'powershell', 'pwsh',
  'wezterm-gui', 'alacritty', 'mintty', 'hyper', 'tabby', 'kitty', 'ghostty',
  'terminal', 'iterm2', 'warp',
]);

// Windows that are never a place to paste a message (Napkin itself included, even another copy).
const NOT_TARGETS = new Set(['napkin', 'explorer', 'textinputhost', 'shellexperiencehost', 'searchhost', 'searchapp', 'startmenuexperiencehost', 'lockapp']);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- Windows helper: one persistent PowerShell process ----------------------

const PS_SCRIPT = String.raw`
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System;
using System.Text;
using System.Threading;
using System.Diagnostics;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class NapkinWin {
  delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint cmd);
  [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr h, uint flags);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder sb, int max);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder sb, int max);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int idx);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
  [DllImport("user32.dll")] static extern bool AttachThreadInput(uint a, uint b, bool attach);
  [DllImport("user32.dll")] static extern void SwitchToThisWindow(IntPtr h, bool altTab);
  [DllImport("kernel32.dll")] static extern uint GetCurrentThreadId();
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int attr, out int val, int size);

  // Process name and description, cached per process id (reading the description is slow).
  static readonly Dictionary<uint, string[]> procs = new Dictionary<uint, string[]>();
  static string[] ProcInfo(uint pid) {
    string[] info;
    if (procs.TryGetValue(pid, out info)) return info;
    string name = "", desc = "";
    try {
      using (var p = Process.GetProcessById((int)pid)) {
        name = p.ProcessName;
        try { desc = p.MainModule.FileVersionInfo.FileDescription ?? ""; } catch {}
      }
    } catch {}
    info = new string[] { name, desc };
    procs[pid] = info;
    return info;
  }

  static string Clean(string s) {
    return (s ?? "").Replace('\t', ' ').Replace('\r', ' ').Replace('\n', ' ').Replace('\u001e', ' ');
  }

  // The top-level window a window belongs to, following parents and owners (dialogs, popups).
  static IntPtr Root(IntPtr h) {
    IntPtr r = GetAncestor(h, 3);
    return r == IntPtr.Zero ? h : r;
  }

  // "hwnd<TAB>process" of the window in front.
  public static string Foreground() {
    IntPtr h = Root(GetForegroundWindow());
    uint pid;
    GetWindowThreadProcessId(h, out pid);
    return h.ToInt64() + "\t" + ProcInfo(pid)[0];
  }

  // The windows Alt+Tab would offer, front to back. One record per window, separated by
  // \u001e: hwnd, pid, process, description, topmost, minimized, title (tab-separated).
  public static string List(uint skipPid) {
    var rows = new List<string>();
    EnumWindows(delegate (IntPtr h, IntPtr l) {
      if (!IsWindowVisible(h) || GetWindow(h, 4) != IntPtr.Zero) return true;
      int ex = GetWindowLong(h, -20);
      if ((ex & 0x80) != 0 && (ex & 0x40000) == 0) return true;
      if ((ex & 0x08000000) != 0) return true;
      int cloaked;
      if (DwmGetWindowAttribute(h, 14, out cloaked, 4) == 0 && cloaked != 0) return true;
      var title = new StringBuilder(512);
      GetWindowText(h, title, 512);
      if (title.Length == 0) return true;
      var cls = new StringBuilder(128);
      GetClassName(h, cls, 128);
      string c = cls.ToString();
      if (c == "Progman" || c == "WorkerW" || c == "Shell_TrayWnd" || c == "Shell_SecondaryTrayWnd") return true;
      uint pid;
      GetWindowThreadProcessId(h, out pid);
      if (pid == skipPid) return true;
      string[] info = ProcInfo(pid);
      rows.Add(h.ToInt64() + "\t" + pid + "\t" + Clean(info[0]) + "\t" + Clean(info[1]) + "\t" + ((ex & 0x8) != 0 ? "1" : "0")
        + "\t" + (IsIconic(h) ? "1" : "0") + "\t" + Clean(title.ToString()));
      return true;
    }, IntPtr.Zero);
    return String.Join("\u001e", rows.ToArray());
  }

  static bool WaitFront(IntPtr h, int ms) {
    for (int t = 0; t < ms; t += 15) {
      if (Root(GetForegroundWindow()) == h) return true;
      Thread.Sleep(15);
    }
    return Root(GetForegroundWindow()) == h;
  }

  // Bring a window to the front (restoring it if minimized) so the paste lands in it.
  // Plain SetForegroundWindow first: when the user clicks Send, Napkin is in front and it
  // started this helper, so Windows normally allows it. If Windows refuses (focus lock),
  // share input with the window in front (AttachThreadInput), then SwitchToThisWindow.
  public static bool Activate(long id) {
    IntPtr h = new IntPtr(id);
    if (!IsWindow(h)) return false;
    if (IsIconic(h)) ShowWindow(h, 9);
    if (Root(GetForegroundWindow()) == h) return true;
    SetForegroundWindow(h);
    if (WaitFront(h, 250)) return true;
    uint pid;
    uint fgThread = GetWindowThreadProcessId(GetForegroundWindow(), out pid);
    uint me = GetCurrentThreadId();
    bool attached = fgThread != 0 && fgThread != me && AttachThreadInput(me, fgThread, true);
    BringWindowToTop(h);
    SetForegroundWindow(h);
    if (attached) AttachThreadInput(me, fgThread, false);
    if (WaitFront(h, 450)) return true;
    SwitchToThisWindow(h, true);
    return WaitFront(h, 700);
  }
}
"@
[Console]::Out.WriteLine("0 ok ready")
[Console]::Out.Flush()
while ($true) {
  $line = [Console]::In.ReadLine()
  if ($line -eq $null) { break }
  $parts = $line.Split(' ', 3)
  $id = $parts[0]
  $cmd = if ($parts.Length -gt 1) { $parts[1] } else { '' }
  $arg = if ($parts.Length -gt 2) { $parts[2] } else { '' }
  try {
    switch ($cmd) {
      'fg' { [Console]::Out.WriteLine("$id ok " + [NapkinWin]::Foreground()) }
      'windows' { [Console]::Out.WriteLine("$id ok " + [NapkinWin]::List([uint32]$arg)) }
      'activate' {
        if ([NapkinWin]::Activate([int64]$arg)) { [Console]::Out.WriteLine("$id ok") }
        else { [Console]::Out.WriteLine("$id err activate") }
      }
      'paste' {
        [System.Windows.Forms.SendKeys]::SendWait('^v')
        [Console]::Out.WriteLine("$id ok")
      }
      'ping' { [Console]::Out.WriteLine("$id ok pong") }
      default { [Console]::Out.WriteLine("$id err unknown") }
    }
  } catch {
    $msg = $_.Exception.Message -replace "\r?\n", ' '
    [Console]::Out.WriteLine("$id err $msg")
  }
  [Console]::Out.Flush()
}
`;

let ps = null;
let psBuffer = '';
let seq = 0;
const pending = new Map();

function ensureHelper() {
  if (ps || process.platform !== 'win32') return;
  const file = path.join(app.getPath('userData'), 'napkin-helper.ps1');
  // UTF-8 with BOM so Windows PowerShell 5.1 reads the script as UTF-8.
  fs.writeFileSync(file, '﻿' + PS_SCRIPT, 'utf8');
  ps = spawn(
    'powershell.exe',
    ['-NoProfile', '-NoLogo', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', file],
    { windowsHide: true }
  );
  ps.stdout.setEncoding('utf8');
  ps.stdout.on('data', (chunk) => {
    psBuffer += chunk;
    let i;
    while ((i = psBuffer.indexOf('\n')) >= 0) {
      const line = psBuffer.slice(0, i).replace(/\r$/, '').replace(/^﻿/, '');
      psBuffer = psBuffer.slice(i + 1);
      const sp1 = line.indexOf(' ');
      const sp2 = line.indexOf(' ', sp1 + 1);
      const id = line.slice(0, sp1);
      const status = sp2 < 0 ? line.slice(sp1 + 1) : line.slice(sp1 + 1, sp2);
      const rest = sp2 < 0 ? '' : line.slice(sp2 + 1);
      const p = pending.get(id);
      if (!p) continue;
      pending.delete(id);
      if (status === 'ok') p.resolve(rest);
      else p.reject(new Error(rest || 'error'));
    }
  });
  ps.stderr.on('data', (d) => console.error('[napkin helper]', String(d).trim()));
  ps.on('exit', () => {
    ps = null;
    for (const p of pending.values()) p.reject(new Error('El asistente de pegado se cerró'));
    pending.clear();
  });
}

function helper(cmd, timeout = 5000) {
  ensureHelper();
  const id = String(++seq);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error('timeout'));
    }, timeout);
    pending.set(id, {
      resolve: (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      reject: (e) => {
        clearTimeout(timer);
        reject(e);
      },
    });
    ps.stdin.write(`${id} ${cmd}\n`);
  });
}

// ---- macOS ------------------------------------------------------------------

function osascript(script) {
  return new Promise((resolve, reject) => {
    execFile('osascript', ['-e', script], (err, stdout) => (err ? reject(err) : resolve(String(stdout).trim())));
  });
}

// ---- Platform-neutral API ----------------------------------------------------

// The window in front: { id, proc }. On macOS only the app name is known.
async function frontWindow() {
  if (process.platform === 'win32') {
    const [id, proc = ''] = (await helper('fg')).split('\t');
    return { id, proc };
  }
  if (process.platform === 'darwin') {
    return { id: null, proc: await osascript('tell application "System Events" to get name of first application process whose frontmost is true') };
  }
  return { id: null, proc: '' };
}

async function frontProcess() {
  return (await frontWindow()).proc;
}

// Windows the user could send to, front to back, and which one is the default: the first
// ordinary window behind Napkin, i.e. the one they were using before they came to Napkin.
// Windows only; elsewhere the list is empty and sending goes to the app in front.
async function listTargets({ skipPid = process.pid } = {}) {
  if (process.platform !== 'win32') return { list: [], defaultId: null };
  const raw = await helper(`windows ${skipPid}`, 6000);
  const list = raw
    ? raw.split('\x1e').map((rec) => {
      const [id, pid, proc, desc, topmost, minimized, ...title] = rec.split('\t');
      return { id, pid: Number(pid), proc, desc, topmost: topmost === '1', minimized: minimized === '1', title: title.join(' ') };
    }).filter((w) => w.id && !NOT_TARGETS.has(w.proc.toLowerCase()))
    : [];
  const def = list.find((w) => !w.topmost && !w.minimized) || list.find((w) => !w.minimized) || null;
  return { list, defaultId: def ? def.id : null };
}

// Brings a window from listTargets to the front (Windows). Resolves true if it got there.
async function activate(id) {
  if (process.platform !== 'win32') return false;
  try {
    await helper(`activate ${id}`, 4000);
    return true;
  } catch {
    return false;
  }
}

async function paste() {
  if (process.platform === 'win32') return helper('paste');
  if (process.platform === 'darwin') {
    return osascript('tell application "System Events" to keystroke "v" using command down');
  }
  throw new Error('Plataforma no soportada');
}

function warmUp() {
  if (process.platform !== 'win32') return;
  try {
    ensureHelper();
    // The first listing compiles nothing new but fills the process cache; do it early.
    helper('ping', 15000).then(() => listTargets()).catch(() => {});
  } catch (err) {
    console.error('[napkin] helper warm-up failed', err);
  }
}

// Sends the items. With target (a window id from listTargets) Napkin brings that window to
// the front itself; if Windows refuses, hideOwn() hides Napkin so focus falls back to the
// window behind it, and the send only goes ahead if that is the chosen one. Without a
// target (macOS, or no list), hideOwn() runs first and the app left in front receives it.
async function sendItems(items, absPath, { target = null, ownNames = [], hideOwn = () => {} } = {}) {
  let front;
  if (target && process.platform === 'win32') {
    if (!(await activate(target))) {
      hideOwn();
      await sleep(250);
    }
    try {
      front = await frontWindow();
    } catch {
      front = { id: null, proc: '' };
    }
    if (front.id !== String(target)) {
      return { ok: false, error: 'No pude traer esa ventana al frente. Haz clic en ella y vuelve a probar.' };
    }
  } else {
    hideOwn();
    await sleep(200); // let the OS hand focus back to the previous window
    try {
      front = await frontWindow();
    } catch (err) {
      if (process.platform === 'darwin') {
        return { ok: false, error: 'Napkin necesita permiso de Accesibilidad para pegar. Actívalo en Ajustes del sistema → Privacidad y seguridad → Accesibilidad.' };
      }
      front = { id: null, proc: '' };
    }
  }

  const proc = front.proc || '';
  const procKey = proc.toLowerCase();
  if (!procKey || ownNames.includes(procKey)) {
    return { ok: false, error: 'No encontré a qué chat enviarlo. Haz clic en el chat del agente y vuelve a probar.' };
  }

  // Before every paste, check the same window is still in front; never paste into a
  // window the user didn't choose.
  let pasted = 0;
  const pasteIntoTarget = async () => {
    const now = await frontWindow();
    const same = front.id ? now.id === front.id : (now.proc || '').toLowerCase() === procKey;
    if (!same) {
      const err = new Error('changed');
      err.code = 'target-changed';
      throw err;
    }
    await paste();
    pasted++;
  };

  const images = items.filter((it) => it.type === 'image');
  const isTerminal = TERMINALS.has(procKey);

  try {
    if (isTerminal || images.length === 0) {
      await writeText(buildPlain(items, absPath, { withPaths: true }));
      await sleep(40);
      await pasteIntoTarget();
      return { ok: true, target: proc, mode: 'text' };
    }

    const text = buildPlain(items, absPath, { withPaths: false });
    if (text.trim()) {
      await writeText(text);
      await sleep(40);
      await pasteIntoTarget();
      await sleep(160);
    }
    for (const img of images) {
      if (!(await writeImage(img.file, absPath))) continue;
      await sleep(60);
      await pasteIntoTarget();
      await sleep(500); // chat apps need a moment to attach each image
    }
    return { ok: true, target: proc, mode: 'rich' };
  } catch (err) {
    if (err.code === 'target-changed') {
      const done = pasted ? ' Una parte ya se pegó.' : '';
      return { ok: false, error: `Cambiaste de ventana durante el envío, así que paré.${done} Vuelve a intentarlo con el chat delante.` };
    }
    return { ok: false, error: `No pude pegar en ${proc}: ${err.message}` };
  }
}

function dispose() {
  if (ps) {
    try {
      ps.stdin.end();
      ps.kill();
    } catch {}
  }
}

module.exports = { sendItems, listTargets, activate, warmUp, dispose, frontProcess, frontWindow };
