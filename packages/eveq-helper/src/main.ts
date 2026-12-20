import { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectObs } from '../../eveq-bridge/src/obs-detect';
import { pairWithEveq, testBridgeConnection } from '../../eveq-bridge/src/pairing';
import { createObsAdapter } from '../../eveq-bridge/src/adapters/obs';
import { startBridge, stopBridge } from '../../eveq-bridge/src/runtime';
import { publicHelperStatus, readHelperStore, writeHelperStore, type HelperStore } from './store';

const here = path.dirname(fileURLToPath(import.meta.url));
let tray: Tray | null = null;
let windowRef: BrowserWindow | null = null;
let bridgeStarted = false;

function storeDir(): string {
  return app.getPath('userData');
}

function loadStore(): HelperStore {
  return readHelperStore(storeDir());
}

function applyEnv(store: HelperStore): void {
  if (store.bridgeSecret) process.env.EVEQ_BRIDGE_SECRET = store.bridgeSecret;
  if (store.obsPassword) process.env.OBS_WEBSOCKET_PASSWORD = store.obsPassword;
  if (store.screenScene) process.env.EVEQ_SCENE_SCREEN = store.screenScene;
  if (store.baseUrl) process.env.EVEQ_BRIDGE_BASE_URL = store.baseUrl;
}

async function startPairedBridge(): Promise<{ ok: boolean; error?: string }> {
  const store = loadStore();
  if (!store.baseUrl || !store.bridgeSecret) return { ok: false, error: 'Pair the helper first.' };
  applyEnv(store);
  const probe = await testBridgeConnection({ baseUrl: store.baseUrl, secret: store.bridgeSecret });
  if (!probe.ok) return { ok: false, error: probe.error || 'Bridge connection failed.' };
  if (!bridgeStarted) {
    await startBridge({
      bindHost: '127.0.0.1',
      bindPort: 4455,
      eveqBaseUrl: store.baseUrl,
      adapters: {
        obs: { url: 'ws://127.0.0.1:4455', screenScene: store.screenScene },
      },
    });
    bridgeStarted = true;
  }
  return { ok: true };
}

function createWindow(): void {
  if (windowRef) {
    windowRef.show();
    return;
  }
  windowRef = new BrowserWindow({
    width: 460,
    height: 640,
    title: 'eveq Helper',
    webPreferences: {
      preload: path.join(here, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  void windowRef.loadFile(path.join(here, '../renderer/index.html'));
  windowRef.on('closed', () => {
    windowRef = null;
  });
}

function createTray(): void {
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setToolTip('eveq Helper');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Open eveq Helper', click: () => createWindow() },
      { label: 'Detect OBS', click: () => void detectObs({ password: loadStore().obsPassword, screenScene: loadStore().screenScene }) },
      { label: 'Start bridge', click: () => void startPairedBridge() },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() },
    ]),
  );
  tray.on('click', () => createWindow());
}

app.whenReady().then(() => {
  const store = loadStore();
  applyEnv(store);
  app.setLoginItemSettings({ openAtLogin: store.autoStart });
  createTray();
  createWindow();
  if (store.baseUrl && store.bridgeSecret) void startPairedBridge();
});

app.on('window-all-closed', () => {
  /* keep running in the tray */
});

app.on('before-quit', () => {
  void stopBridge();
});

ipcMain.handle('status', () => publicHelperStatus(loadStore()));

ipcMain.handle('pair', async (_event, input: { baseUrl?: string; code?: string; obsPassword?: string; screenScene?: string; autoStart?: boolean }) => {
  const paired = await pairWithEveq({ baseUrl: String(input.baseUrl ?? ''), code: String(input.code ?? '') });
  if (!paired.ok || !paired.bridgeSecret) return { ok: false, error: paired.error || 'Pairing failed.' };
  const next: HelperStore = {
    baseUrl: String(input.baseUrl ?? '').replace(/\/$/, ''),
    bridgeSecret: paired.bridgeSecret,
    obsPassword: String(input.obsPassword ?? ''),
    autoStart: Boolean(input.autoStart),
    screenScene: String(input.screenScene ?? 'Screen') || 'Screen',
  };
  writeHelperStore(storeDir(), next);
  applyEnv(next);
  app.setLoginItemSettings({ openAtLogin: next.autoStart });
  return { ok: true };
});

ipcMain.handle('detect-obs', async () => detectObs({ password: loadStore().obsPassword, screenScene: loadStore().screenScene }));

ipcMain.handle('ensure-screen-scene', async (_event, sceneName?: string) => {
  const store = loadStore();
  const adapter = createObsAdapter();
  try {
    await adapter.start({ url: 'ws://127.0.0.1:4455', password: store.obsPassword, screenScene: sceneName || store.screenScene }, { emit() {}, log() {} });
    const result = await adapter.ensureScreenScene(sceneName || store.screenScene);
    await adapter.stop();
    return result;
  } catch {
    return { scene: sceneName || store.screenScene, created: false, captures: [] };
  }
});

ipcMain.handle('start-bridge', async () => startPairedBridge());
