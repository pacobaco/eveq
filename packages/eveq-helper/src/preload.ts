import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('eveqHelper', {
  status: () => ipcRenderer.invoke('status'),
  pair: (input: unknown) => ipcRenderer.invoke('pair', input),
  detectObs: () => ipcRenderer.invoke('detect-obs'),
  ensureScreenScene: (sceneName: string) => ipcRenderer.invoke('ensure-screen-scene', sceneName),
  startBridge: () => ipcRenderer.invoke('start-bridge'),
});
