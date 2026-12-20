declare module 'electron' {
  export const app: {
    getPath(name: string): string;
    whenReady(): Promise<void>;
    quit(): void;
    setLoginItemSettings(settings: { openAtLogin: boolean }): void;
    on(event: string, listener: () => void): void;
  };
  export class BrowserWindow {
    constructor(options: Record<string, unknown>);
    loadFile(file: string): Promise<void>;
    show(): void;
    on(event: string, listener: () => void): void;
  }
  export class Tray {
    constructor(image: unknown);
    setToolTip(text: string): void;
    setContextMenu(menu: unknown): void;
    on(event: string, listener: () => void): void;
  }
  export const Menu: { buildFromTemplate(template: unknown[]): unknown };
  export const nativeImage: { createEmpty(): unknown };
  export const ipcMain: { handle(channel: string, listener: (...args: never[]) => unknown): void };
  export const ipcRenderer: { invoke(channel: string, ...args: unknown[]): Promise<unknown> };
  export const contextBridge: { exposeInMainWorld(name: string, api: unknown): void };
}
