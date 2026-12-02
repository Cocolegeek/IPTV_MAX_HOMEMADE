const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('fluxDesktop', {
  play: (options) => ipcRenderer.invoke('flux:play', options),
});
