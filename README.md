<div align="center">

<img src="assets/icon.png" width="96" alt="Napkin icon">

# Napkin

**A floating notepad for your next prompt to an AI coding agent.**

Jot down bugs, ideas and screenshots while Claude Code, Codex or Cursor works.<br>
When it's done, send them all in one clean message.

<a href="https://apps.microsoft.com/detail/9NSB4585CFCR?mode=direct"><img src="https://get.microsoft.com/images/en-us%20dark.svg" width="200" alt="Get it from Microsoft"></a>

[![Download](https://img.shields.io/github/v/release/minorityre/napkin-releases?label=download&color=6E7BF2)](https://github.com/minorityre/napkin-releases/releases/latest)
![Windows 10 | 11](https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4)
![Electron 45](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)
![No account, no analytics](https://img.shields.io/badge/no%20account-no%20analytics-2ea44f)
[![MIT License](https://img.shields.io/badge/license-MIT-6E7BF2)](LICENSE)

[Website](https://napkin-landing-one.vercel.app) · [Download](#install) · [Shortcuts](#shortcuts) · [Build from source](#build-from-source) · [Español](README.es.md)

<br>

<img src="store/screenshots/1-jot.png" alt="Napkin floating next to a coding agent: notes and a screenshot wait while the agent works">

</div>

## Why

Your agent is busy. You're not. While it works you spot a bug, grab a screenshot, think of a question for later. Send each one as it comes and the agent starts new work before you've read its answer, so its questions go unanswered.

Napkin holds those thoughts until the agent is done. Read its answer, reply to it, then send everything in one go.

## How it works

### 1. Jot it down

Press **Ctrl+Shift+D** from any app. Type a note and press **Enter**. Paste or drop a screenshot, and whatever you type next is linked to it.

### 2. Improve it (optional)

**Ctrl+E** turns scattered notes into one clear prompt with Claude, using your own Anthropic API key. Choose whether it should read as a task, a reply or a note, then press **Enter** to use it.

<img src="store/screenshots/2-improve.png" alt="Improve rewrites three loose notes and two screenshots into one numbered task">

### 3. Hand it to your agent

Select notes and press **Ctrl+C**: terminals and coding agents get the text plus a path for each image. Or press **Ctrl+Enter** and Napkin pastes into the chat you were just in. You press Enter yourself.

<img src="store/screenshots/3-paste-into-agent.png" alt="The notes pasted into the agent's prompt, with a file path for each screenshot">

## Features

- **Global shortcut.** Ctrl+Shift+D shows or hides Napkin from anywhere. It lives in the system tray.
- **Screenshots with context.** Paste or drop images and link notes to them.
- **Agent-friendly copy.** One paste gives Claude Code, Codex or any terminal the text and the image paths.
- **Send.** Pastes into the window you were just in, without switching windows.
- **Improve.** Claude Haiku 5.5 by default because it feels instant, or Sonnet 5.5 if you want more care.
- **Dictation.** Windows voice typing (Win+H) with nothing to set up, or Whisper with your OpenAI or Groq key.
- **Projects.** One tab per project, each with its own history.
- **Make it yours.** Ten ink colors, light and dark themes, and a dock on the edge of the screen.

<img src="store/screenshots/4-inks.png" alt="Settings: ten ink colors, the Claude model and the dictation service">

## Install

- **[Microsoft Store](https://apps.microsoft.com/detail/9NSB4585CFCR)** (recommended). Signed by Microsoft, and it updates itself.
- **[GitHub Releases](https://github.com/minorityre/napkin-releases/releases/latest).** `Napkin-Setup-x.y.z.exe` is a one-click installer for your user. It isn't code-signed yet, so the first time Windows SmartScreen may warn you: click **More info**, then **Run anyway**.

Windows 10 and 11, 64-bit.

## Shortcuts

| Keys | Does |
|---|---|
| **Ctrl+Shift+D** | Show or hide Napkin |
| **Enter** | Add the note (Shift+Enter for a new line) |
| **Ctrl+V** | Paste a screenshot; the next note is linked to it |
| **Ctrl+E** | Improve with Claude (Enter to use the result) |
| **Ctrl+C** | Copy text and images, then Enter to mark them as sent |
| **Ctrl+Enter** | Paste into the chat you were just in |
| **Ctrl+Shift+Enter** | Pick another open window to paste into |
| **Ctrl+M** | Dictate (Win+H works with nothing to set up) |
| **Ctrl+T** | New project |
| **Ctrl+Tab**, **Ctrl+1…9** | Switch project |
| **Ctrl+H** | History |
| **Ctrl+,** | Settings |

<details>
<summary><b>Everything else</b></summary>
<br>

| To | Do |
|---|---|
| Link a note to an image | Drag the note onto the image, or double-click the image |
| Select | Click, Shift+click, Ctrl+click, drag a box from an empty spot (or Shift+drag over notes), Ctrl+A, arrow keys |
| Edit a note | Double-click it |
| Move / delete / undo | Alt+↑↓ / Del / Ctrl+Z |
| Split a note into paragraphs | The scissors on the note's toolbar, or Ctrl+Shift+Enter while typing |
| Reorder, or move to another project | Drag the note between others, or onto a tab |
| See an image full size | Hover it and click the eye. ← → to browse, click for actual size (drag to pan), Esc or click outside to close, Ctrl+C or right-click to copy |
| Copy an image or its path | Right-click the image, in the list, the viewer or the history |
| Keep Napkin open when you switch windows | The pin (blue: pinned; crossed out: it hides, or goes back to the edge if docked) |
| Dock it to the screen edge | Drag the window against the left, right or top edge. Click the little square to open it; drag it away from the edge to undock |
| Keep it on the taskbar | With Napkin open, right-click its taskbar button, then **Pin to taskbar** |
| Resize | Either bottom corner, or any edge |

</details>

## Privacy

Your notes stay on your computer. No account, no sync, no analytics.

Everything lives in the app's data folder (Settings → Open data folder): `napkin.json` for your notes, `settings.json` for settings (API keys are stored encrypted) and `media/` for images. Nothing leaves your computer except the requests you trigger to Anthropic (Improve) and to the dictation service you pick, with your own keys. Read the [privacy policy](https://napkin-landing-one.vercel.app/privacy).

## Build from source

You need Windows and [Node.js](https://nodejs.org).

```bash
git clone https://github.com/minorityre/napkin.git
cd napkin
npm install
npm start
```

| Command | What it does |
|---|---|
| `npm start` | Run the app from source |
| `npm run check` | Syntax-check the main-process modules |
| `npm run icons` | Regenerate the icons from `assets/icon.svg`, `assets/icon-small.svg` and `assets/tray.svg` |
| `npm run dist` | Build the installer and the portable `.exe` into `release/` |
| `npm run dist:store` | Build the Microsoft Store package (needs the Windows SDK) |
| `npm run store-assets` | Regenerate the Store tile images |

<details>
<summary><b>Tests and dev variables</b></summary>
<br>

- `npx electron dev/selftest.js <test-folder>` is a smoke test of the main process. It touches the clipboard and restores it. The folder needs `media/shot-login.png` and `media/shot-dash.png`.
- `npx electron dev/sendtest.js <test-folder>` tests Send against two fake chat windows and a Notepad it opens and closes itself. It only pastes into its own windows.

| Variable | Effect |
|---|---|
| `NAPKIN_USER_DATA` | Use another data folder |
| `NAPKIN_THEME` | `light` or `dark` |
| `NAPKIN_SHOT` | Save a screenshot of the window to this PNG |
| `NAPKIN_SHOT_QUIT` | `1` quits after the screenshot |
| `NAPKIN_EVAL` | JavaScript to run in the window before the screenshot |
| `NAPKIN_MAIN_EVAL` | JavaScript to run in the main process, for example to simulate mouse and keyboard with `win.webContents.sendInputEvent` |

`build/installer.nsh` makes the installer open Napkin from its `.exe` when it finishes. Without it, Windows sometimes can't find the brand-new Start menu shortcut. Keep it.

</details>

## How it's built

Electron with `contextIsolation`. The interface is plain HTML, CSS and JavaScript: no framework, no build step. Everything between the two sides goes through `src/main/preload.js`.

```
src/main/
  main.js          window, tray, global shortcut, IPC
  store.js         notes and media on disk
  clipboard.js     copy formats: text plus image paths
  sender.js        paste into the window you pick
  ai.js            Improve, through the Anthropic API
  context.js       project folder context
  transcribe.js    dictation with Whisper (OpenAI or Groq)
  preload.js       the bridge to the interface
src/renderer/      the interface: design tokens at the top of styles.css, translations in i18n.js
assets/            app and tray icons (SVG sources)
build/             installer and Store package resources
dev/               icon and package generators, smoke tests
store/             Microsoft Store listing and screenshots
METAPROMPT.md      the full product and design spec (Spanish)
AGENTS.md          notes for coding agents working on Napkin (Spanish)
```

Working on Napkin with an agent? Give it `METAPROMPT.md` first. It's the whole spec, including what's deliberately out of scope.

## License

[MIT](LICENSE). The Figtree font in `src/renderer/fonts` keeps its own [SIL Open Font License](src/renderer/fonts/Figtree-LICENSE.txt).

---

<div align="center">
<sub>Made by Armand · Interface font: <a href="https://github.com/erikdkennedy/figtree">Figtree</a>, under the SIL Open Font License</sub>
</div>
