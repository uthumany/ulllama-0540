import { app, BrowserWindow, ipcMain, dialog, Notification } from "electron";
import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// node-pty is a native module loaded lazily so the app still boots if the
// prebuilt binary is missing for the current platform/ABI.
type IPty = {
  write(data: string): void;
  resize(cols: number, rows: number): void;
  kill(): void;
  onData(cb: (data: string) => void): void;
  onExit(cb: () => void): void;
};
let ptyMod: {
  spawn(file: string, args: string[], opts: Record<string, unknown>): IPty;
} | null = null;
function getPty() {
  if (ptyMod) return ptyMod;
  try {
    ptyMod = require("node-pty");
  } catch (e) {
    console.error("[pty] failed to load node-pty:", e);
    ptyMod = null;
  }
  return ptyMod;
}

const isDev = process.env.NODE_ENV !== "production";
const WEB_DEV_URL = process.env.WEBSITE_URL ?? "http://localhost:3000";
const WEB_DIST = path.join(__dirname, "../web-dist");

let win: BrowserWindow | null;

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    win.loadURL(WEB_DEV_URL);
  } else {
    win.loadFile(path.join(WEB_DIST, "index.html"));
  }
}

// --- IPC Handlers ---

// Dialog
ipcMain.handle("dialog:open", async (_, opts) => {
  const result = await dialog.showOpenDialog(opts);
  return result.canceled ? [] : result.filePaths;
});

ipcMain.handle("dialog:save", async (_, opts) => {
  const result = await dialog.showSaveDialog(opts);
  return result.canceled ? null : result.filePath;
});

// File system
ipcMain.handle("fs:read", async (_, filePath: string) => {
  return fs.readFile(filePath, "utf-8");
});

ipcMain.handle("fs:write", async (_, filePath: string, data: string) => {
  await fs.writeFile(filePath, data, "utf-8");
});

// Notifications
ipcMain.handle("notification:show", (_, title: string, body: string) => {
  new Notification({ title, body }).show();
});

// --- Terminal (node-pty) ---
let ptyProc: IPty | null = null;

ipcMain.handle("pty:spawn", (_, opts?: { cwd?: string }) => {
  const mod = getPty();
  if (!mod) return { ok: false, error: "node-pty unavailable" };
  // Reuse a single shell per window; kill any previous one.
  try {
    ptyProc?.kill();
  } catch {
    /* ignore */
  }
  const shell =
    process.platform === "win32"
      ? "powershell.exe"
      : process.env.SHELL || "bash";
  ptyProc = mod.spawn(shell, [], {
    name: "xterm-256color",
    cols: 80,
    rows: 24,
    cwd: opts?.cwd || os.homedir(),
    env: process.env as Record<string, string>,
  });
  ptyProc.onData((data) => win?.webContents.send("pty:data", data));
  ptyProc.onExit(() => {
    win?.webContents.send("pty:exit");
    ptyProc = null;
  });
  return { ok: true };
});

ipcMain.handle("pty:write", (_, data: string) => {
  ptyProc?.write(data);
});

ipcMain.handle("pty:resize", (_, cols: number, rows: number) => {
  try {
    ptyProc?.resize(cols, rows);
  } catch {
    /* ignore resize errors */
  }
});

ipcMain.handle("pty:kill", () => {
  try {
    ptyProc?.kill();
  } catch {
    /* ignore */
  }
  ptyProc = null;
});

// Window controls
ipcMain.handle("window:minimize", () => win?.minimize());
ipcMain.handle("window:maximize", () => {
  if (win?.isMaximized()) {
    win.unmaximize();
  } else {
    win?.maximize();
  }
});
ipcMain.handle("window:close", () => win?.close());

// --- App lifecycle ---

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(createWindow);
