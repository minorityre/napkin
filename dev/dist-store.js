'use strict';
// Builds the Microsoft Store package (release/Napkin-<version>-store.appx) with the newest
// Windows SDK installed on this PC: the makeappx.exe bundled with electron-builder (2019)
// doesn't start on current Windows. Extra arguments go to electron-builder.
// Run: npm run dist:store
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Windows Kits', '10', 'bin');
const num = (v) => v.split('.').map(Number);
const newer = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
const versions = fs.existsSync(root)
  ? fs.readdirSync(root).filter((d) => /^10\.\d+\.\d+\.\d+$/.test(d) && fs.existsSync(path.join(root, d, 'x64', 'makeappx.exe'))).sort(newer)
  : [];
if (!versions.length) {
  console.error('No Windows 10/11 SDK with makeappx.exe under ' + root + '. Install the Windows SDK.');
  process.exit(1);
}
const kit = path.join(root, versions[versions.length - 1], 'x64');
console.log('Windows SDK tools: ' + kit);
const r = spawnSync('npx', ['electron-builder', '--win', 'appx', ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, ELECTRON_BUILDER_WINDOWS_KITS_PATH: kit },
});
process.exit(r.status ?? 1);
