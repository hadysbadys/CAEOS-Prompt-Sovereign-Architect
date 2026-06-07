/**
 * CAEOS Desktop App — Electron Preload Script
 * Bridges renderer (web) and main (Node) processes securely
 */
const { contextBridge, ipcRenderer, shell } = require("electron");
const os = require("os");

// Expose limited, safe APIs to the renderer
contextBridge.exposeInMainWorld("caeos", {
  // Platform info
  platform: process.platform,
  version: process.env.npm_package_version || "2.0.0",
  arch: os.arch(),
  isDesktop: true,

  // IPC
  send: (channel, data) => {
    const allowed = ["app:minimize", "app:maximize", "app:close", "app:open-devtools"];
    if (allowed.includes(channel)) ipcRenderer.send(channel, data);
  },
  receive: (channel, fn) => {
    const allowed = ["app:update-available", "app:server-status"];
    if (allowed.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => fn(...args));
    }
  },

  // Open external URLs safely
  openExternal: (url) => {
    if (typeof url === "string" && (url.startsWith("http://") || url.startsWith("https://"))) {
      shell.openExternal(url);
    }
  },

  // System info
  getSystemInfo: () => ({
    platform: process.platform,
    arch: os.arch(),
    cpus: os.cpus().length,
    totalMemory: Math.round(os.totalmem() / 1024 / 1024 / 1024),
    freeMemory: Math.round(os.freemem() / 1024 / 1024 / 1024),
    homeDir: os.homedir(),
    nodeVersion: process.versions.node,
    electronVersion: process.versions.electron
  })
});
