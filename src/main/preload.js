'use strict';
// The only bridge between the window and the system. Keep it small.
const { contextBridge, ipcRenderer, webUtils } = require('electron');

function on(channel, cb) {
  const listener = (_e, payload) => cb(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('napkin', {
  load: () => ipcRenderer.invoke('state:load'),
  save: (data) => ipcRenderer.send('state:save', data),

  saveImageData: (buffer, ext) => ipcRenderer.invoke('media:saveData', buffer, ext),
  importFile: (filePath) => ipcRenderer.invoke('media:import', filePath),
  readMedia: (file) => ipcRenderer.invoke('media:read', file),
  pathForFile: (file) => webUtils.getPathForFile(file),
  openMedia: (file) => ipcRenderer.send('media:open', file),
  revealMedia: (file) => ipcRenderer.send('media:reveal', file),

  copy: (items) => ipcRenderer.invoke('clip:copy', items),
  copyImage: (file) => ipcRenderer.invoke('clip:image', file),
  copyPath: (file) => ipcRenderer.invoke('clip:path', file),
  mediaMenu: (opts) => ipcRenderer.invoke('menu:media', opts),
  sendToActive: (items, target) => ipcRenderer.invoke('send:active', items, target),
  listTargets: () => ipcRenderer.invoke('targets:list'),
  onTargets: (cb) => on('send-targets', cb),

  improve: (payload) => ipcRenderer.send('ai:improve', payload),
  cancelImprove: (reqId) => ipcRenderer.send('ai:cancel', reqId),
  onImproveDelta: (cb) => on('ai:delta', cb),
  onImproveDone: (cb) => on('ai:done', cb),
  onImproveError: (cb) => on('ai:error', cb),

  transcribe: (buffer, mime) => ipcRenderer.invoke('voice:transcribe', buffer, mime),

  pickFolder: () => ipcRenderer.invoke('dialog:folder'),
  setSettings: (patch) => ipcRenderer.invoke('settings:set', patch),
  setAppIcons: (icons) => ipcRenderer.send('app:icons', icons),

  hide: () => ipcRenderer.send('win:hide'),
  setPinned: (value) => ipcRenderer.send('win:pinned', value),
  setBounds: (bounds) => ipcRenderer.send('win:bounds', bounds), // resize from a handle
  setClickThrough: (on) => ipcRenderer.send('win:clickThrough', on),
  miniMove: (pos) => ipcRenderer.send('win:miniMove', pos),
  miniDrop: () => ipcRenderer.send('win:miniDrop'),
  expand: () => ipcRenderer.send('win:expand'),
  onMode: (cb) => on('mode', cb),
  onFocus: (cb) => on('focus', cb),
  onDockPreview: (cb) => on('dock-preview', cb),
  openExternal: (url) => ipcRenderer.send('shell:open', url),
  openDataDir: () => ipcRenderer.send('shell:dataDir'),

  onShown: (cb) => on('window:shown', cb),
  onCommand: (cb) => on('command', cb),
});
