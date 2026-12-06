'use strict';
// electron-builder hook (build.appxManifestCreated): the package name has to be the name
// reserved in the Store ("Napkin: Prompt Notepad"), but the Start menu, taskbar and app list
// should just say "Napkin". Only the app's own VisualElements name changes.
const fs = require('fs');

module.exports = async function appxManifestCreated(manifestPath) {
  const xml = fs.readFileSync(manifestPath, 'utf8');
  const next = xml.replace(/(<uap:VisualElements\b[^>]*?\bDisplayName=")[^"]*(")/, '$1Napkin$2');
  if (next === xml) throw new Error('appx-manifest: uap:VisualElements DisplayName not found');
  fs.writeFileSync(manifestPath, next);
};
