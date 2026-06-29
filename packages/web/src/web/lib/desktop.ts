/** Type definition for the Electron preload API exposed via contextBridge */
export interface ElectronAPI {
  platform: string;

  // Dialog
  showOpenDialog: (opts: {
    title?: string;
    filters?: { name: string; extensions: string[] }[];
    properties?: string[];
  }) => Promise<string[]>;
  showSaveDialog: (opts: {
    title?: string;
    defaultPath?: string;
    filters?: { name: string; extensions: string[] }[];
  }) => Promise<string | null>;

  // File system
  readFile: (path: string) => Promise<string>;
  writeFile: (path: string, data: string) => Promise<void>;

  // Terminal (node-pty)
  ptySpawn: (opts?: { cwd?: string }) => Promise<{ ok: boolean; error?: string }>;
  ptyWrite: (data: string) => Promise<void>;
  ptyResize: (cols: number, rows: number) => Promise<void>;
  ptyKill: () => Promise<void>;
  onPtyData: (cb: (data: string) => void) => () => void;
  onPtyExit: (cb: () => void) => () => void;

  // Notifications
  showNotification: (title: string, body: string) => Promise<void>;

  // Window controls
  minimize: () => Promise<void>;
  maximize: () => Promise<void>;
  close: () => Promise<void>;

  // Events
  onDeepLink: (cb: (url: string) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export function getDesktopAPI(): ElectronAPI | null {
  return window.electronAPI ?? null;
}

export function isDesktop(): boolean {
  return getDesktopAPI() !== null;
}
