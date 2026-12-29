const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('fluxDesktop', {
  play: (options) => ipcRenderer.invoke('flux:play', options),
  // Mises à jour : état courant, abonnement aux changements, installation (redémarrage).
  onProgress: (cb) => ipcRenderer.on('flux:progress', (_e, p) => cb(p)),
  // Téléchargements hors connexion (voir downloads.js).
  downloads: { call: (name, arg) => ipcRenderer.invoke('flux:dl', name, arg), on: (cb) => ipcRenderer.on('flux:dl', (_e, d) => cb(d)) },
  http: (url) => ipcRenderer.invoke('flux:http', url),
  updateState: () => ipcRenderer.invoke('flux:update-state'),
  onUpdate: (cb) => ipcRenderer.on('flux:update', (_e, data) => cb(data)),
  installNow: () => ipcRenderer.invoke('flux:install'),
  downloadNow: () => ipcRenderer.invoke('flux:download'),
  checkNow: () => ipcRenderer.invoke('flux:check'),
});
